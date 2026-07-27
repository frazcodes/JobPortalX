import os, io, json, re
import httpx
from io import BytesIO
from pathlib import Path
from urllib.parse import unquote
from dotenv import load_dotenv
import cloudinary
import cloudinary.utils
from pdfminer.high_level import extract_text_to_fp
from pdfminer.layout import LAParams

env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)

XAI_API_KEY = os.getenv("XAI_API_KEY") or os.getenv("GROQ_API_KEY", "")
XAI_BASE_URL = "https://api.groq.com/openai/v1"
XAI_MODEL = "llama-3.3-70b-versatile"

CLOUD_NAME = os.getenv("CLOUDINARY_CLOUD_NAME", "")
API_KEY = os.getenv("CLOUDINARY_API_KEY", "")
API_SECRET = os.getenv("CLOUDINARY_API_SECRET", "")
cloudinary.config(cloud_name=CLOUD_NAME, api_key=API_KEY, api_secret=API_SECRET)

async def call_grok(system_prompt: str, user_prompt: str) -> str:
    if not XAI_API_KEY:
        return json.dumps({"error": "XAI_API_KEY not configured"})

    async with httpx.AsyncClient(timeout=60.0) as client:
        resp = await client.post(
            f"{XAI_BASE_URL}/chat/completions",
            headers={
                "Authorization": f"Bearer {XAI_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": XAI_MODEL,
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                "temperature": 0.3,
                "max_tokens": 2000,
            },
        )
        resp.raise_for_status()
        data = resp.json()
        return data["choices"][0]["message"]["content"]


def get_cloudinary_public_id(url: str) -> str:
    try:
        segments = url.split('/')
        if 'cloudinary' in url and 'upload' in url:
            upload_idx = [i for i, s in enumerate(segments) if s == 'upload'][0]
            raw = '/'.join(segments[upload_idx + 2:])
            return unquote(raw)
    except Exception:
        pass
    return ""

async def extract_pdf_text(url: str) -> str:
    download_url = url
    try:
        pub_id = get_cloudinary_public_id(url)
        if pub_id:
            download_url = cloudinary.utils.private_download_url(
                pub_id, format="", resource_type="raw", type="upload", attachment=False
            )
    except Exception:
        pass

    async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
        resp = await client.get(download_url)
        resp.raise_for_status()
        buf = BytesIO(resp.content)
        out = io.StringIO()
        extract_text_to_fp(buf, out, laparams=LAParams())
        text = out.getvalue()
        text = re.sub(r'\s+', ' ', text).strip()
        return text[:8000]


async def score_resume(resume_url: str, job: dict) -> dict:
    try:
        resume_text = await extract_pdf_text(resume_url)
    except Exception as e:
        return {"error": f"Failed to extract resume text: {str(e)}", "score": 0}

    job_reqs = f"""
Title: {job.get('title', 'N/A')}
Company: {job.get('company_name', 'N/A')}
Location: {job.get('location', 'N/A')}
Employment Type: {job.get('employment_type', 'N/A')}
Experience Required: {job.get('experience_required', 'N/A')}
Remote: {'Yes' if job.get('remote') else 'No'}
Salary Range: {job.get('salary_range', 'N/A')}
Description: {job.get('description', 'N/A')}
Requirements: {', '.join(job.get('requirements', []) if isinstance(job.get('requirements'), list) else [])}
"""

    system_prompt = """You are an expert ATS (Applicant Tracking System) evaluator. Analyze the resume against the job requirements and return ONLY valid JSON (no markdown, no code fences) with this exact structure:
{
  "score": <0-100>,
  "matched_skills": ["skill1", "skill2"],
  "missing_skills": ["skill3", "skill4"],
  "experience_match": "<brief assessment>",
  "strengths": ["strength1", "strength2"],
  "gaps": ["gap1", "gap2"],
  "suggestions": ["suggestion1", "suggestion2"],
  "summary": "<2-3 sentence overall assessment>"
}"""

    user_prompt = f"""JOB REQUIREMENTS:
{job_reqs}

RESUME:
{resume_text}

Evaluate how well this resume matches the job requirements. Be honest and constructive."""

    raw = ""
    try:
        raw = await call_grok(system_prompt, user_prompt)
        raw = raw.strip()
        if raw.startswith("```"):
            raw = re.sub(r'^```(?:json)?\s*', '', raw)
            raw = re.sub(r'\s*```$', '', raw)
        return json.loads(raw)
    except Exception as e:
        return {"error": f"AI parsing failed: {str(e)}", "score": 0, "raw_response": raw[:500] if raw else ""}


async def generate_cover_letter(job: dict, applicant: dict) -> str:
    system_prompt = "You are a professional cover letter writer. Write a compelling, concise cover letter."
    user_prompt = f"""Write a professional cover letter for this job:

JOB: {job.get('title')} at {job.get('company_name')}
LOCATION: {job.get('location')}
DESCRIPTION: {job.get('description')}

APPLICANT INFO:
Name: {applicant.get('first_name')} {applicant.get('last_name')}
Email: {applicant.get('email')}
Experience: {applicant.get('years_of_experience', 'Not specified')}
Skills/interests mentioned: {applicant.get('skills', '')}

Write 3-4 paragraphs. Be specific to the role and company. Do not use placeholders."""

    try:
        return await call_grok(system_prompt, user_prompt)
    except Exception as e:
        return f"Error generating cover letter: {str(e)}"


async def generate_job_description(title: str, keywords: str, company: str) -> str:
    system_prompt = "You are an expert HR professional who writes compelling job descriptions."
    user_prompt = f"""Write a complete job description for:
Role: {title}
Company: {company}
Keywords/context: {keywords}

Include: role overview, responsibilities (bullet points), requirements (bullet points), benefits, and about the company."""

    try:
        return await call_grok(system_prompt, user_prompt)
    except Exception as e:
        return f"Error generating job description: {str(e)}"


async def generate_requirements(description: str) -> list:
    system_prompt = "You are an expert hiring manager. Extract 5-8 key job requirements from the job description. Return ONLY a valid JSON array of strings, no markdown."
    user_prompt = f"Extract the key requirements from this job description as a list:\n\n{description[:4000]}"

    try:
        raw = await call_grok(system_prompt, user_prompt)
        raw = raw.strip()
        if raw.startswith("```"):
            raw = re.sub(r'^```(?:json)?\s*', '', raw)
            raw = re.sub(r'\s*```$', '', raw)
        return json.loads(raw) if isinstance(json.loads(raw), list) else []
    except Exception:
        return []


async def auto_fill_job(title: str, company: str) -> dict:
    system_prompt = """You are an expert HR assistant. Given a job title, suggest realistic job details. Return ONLY valid JSON (no markdown) with this structure:
{
  "location": "<city, country>",
  "salary_range": "<min-max in USD>",
  "experience_required": "<years>",
  "employment_type": "full-time|part-time|contract|internship",
  "description": "<3-4 paragraph description>",
  "requirements": ["req1", "req2", "req3", "req4", "req5"]
}"""
    user_prompt = f"Suggest complete job details for: {title} at {company}. Be realistic and specific."

    try:
        raw = await call_grok(system_prompt, user_prompt)
        raw = raw.strip()
        if raw.startswith("```"):
            raw = re.sub(r'^```(?:json)?\s*', '', raw)
            raw = re.sub(r'\s*```$', '', raw)
        return json.loads(raw)
    except Exception as e:
        return {"error": str(e)}


async def extract_skills(text: str) -> list:
    system_prompt = "Extract a list of technical and professional skills from the given text. Return ONLY a JSON array of strings, no markdown."
    user_prompt = f"Extract all skills from this text:\n\n{text[:6000]}"

    try:
        raw = await call_grok(system_prompt, user_prompt)
        raw = raw.strip()
        if raw.startswith("```"):
            raw = re.sub(r'^```(?:json)?\s*', '', raw)
            raw = re.sub(r'\s*```$', '', raw)
        return json.loads(raw) if isinstance(json.loads(raw), list) else []
    except Exception:
        return []


async def parse_resume(resume_url: str) -> dict:
    resume_text = await extract_pdf_text(resume_url)
    if not resume_text:
        return {"error": "Could not extract text from resume"}

    system_prompt = """You are a resume parsing AI. Given the text extracted from a resume, extract structured information. Return ONLY valid JSON (no markdown, no code fences) with this structure:
{
  "name": "<full name>",
  "email": "<email>",
  "phone": "<phone>",
  "skills": ["skill1", "skill2", ...],
  "summary": "<brief professional summary>"
}"""

    user_prompt = f"Parse this resume text and extract the requested fields:\n\n{resume_text[:5000]}"

    try:
        raw = await call_grok(system_prompt, user_prompt)
        raw = raw.strip()
        if raw.startswith("```"):
            raw = re.sub(r'^```(?:json)?\s*', '', raw)
            raw = re.sub(r'\s*```$', '', raw)
        parsed = json.loads(raw)
        if isinstance(parsed, dict):
            parsed.setdefault("skills", [])
            return parsed
        return {"error": "Unexpected response format"}
    except Exception as e:
        return {"error": str(e)}


async def rank_applications(applications: list, job: dict) -> list:
    results = []
    for app in applications:
        score_data = await score_resume(app["resume_url"], job)
        results.append({
            "application_id": str(app["_id"]),
            "applicant_name": app.get("applicant_name", "Unknown"),
            "applicant_email": app.get("applicant_email", ""),
            "score": score_data.get("score", 0),
            "matched_skills": score_data.get("matched_skills", []),
            "missing_skills": score_data.get("missing_skills", []),
            "strengths": score_data.get("strengths", []),
            "gaps": score_data.get("gaps", []),
            "suggestions": score_data.get("suggestions", []),
            "summary": score_data.get("summary", ""),
            "experience_match": score_data.get("experience_match", ""),
            "current_status": app.get("status", "applied"),
        })
    results.sort(key=lambda r: r.get("score", 0), reverse=True)
    return results
