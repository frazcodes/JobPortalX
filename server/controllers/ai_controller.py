from fastapi import HTTPException, status
from database import Database
from bson import ObjectId
from services.ai_service import (
    score_resume, generate_cover_letter, generate_job_description,
    extract_skills, generate_requirements, auto_fill_job, parse_resume,
    rank_applications
)

class AIController:
    @staticmethod
    async def analyze_resume(job_id: str, resume_url: str):
        db = Database.get_db()
        try:
            job = await db.jobs.find_one({"_id": ObjectId(job_id)})
        except Exception:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid job ID")
        if not job:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
        job["_id"] = str(job["_id"])

        result = await score_resume(resume_url, job)
        if "error" in result and result.get("score") == 0:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=result["error"])
        return result

    @staticmethod
    async def create_cover_letter(job_id: str, applicant: dict):
        db = Database.get_db()
        job = await db.jobs.find_one({"_id": ObjectId(job_id)})
        if not job:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
        job["_id"] = str(job["_id"])

        letter = await generate_cover_letter(job, applicant)
        return {"cover_letter": letter}

    @staticmethod
    async def create_job_description(title: str, keywords: str, company: str):
        desc = await generate_job_description(title, keywords, company)
        return {"description": desc}

    @staticmethod
    async def parse_skills(text: str):
        skills = await extract_skills(text)
        return {"skills": skills}

    @staticmethod
    async def job_requirements(description: str):
        reqs = await generate_requirements(description)
        return {"requirements": reqs}

    @staticmethod
    async def fill_job(title: str, company: str):
        result = await auto_fill_job(title, company)
        if "error" in result:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=result["error"])
        return result

    @staticmethod
    async def resume_parse(resume_url: str):
        result = await parse_resume(resume_url)
        if "error" in result:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=result["error"])
        return result

    @staticmethod
    async def rank_apps(job_id: str):
        db = Database.get_db()
        try:
            job = await db.jobs.find_one({"_id": ObjectId(job_id)})
        except Exception:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid job ID")
        if not job:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
        job["_id"] = str(job["_id"])

        applications = await db.applications.find({"job_id": job_id}).to_list(length=100)
        if not applications:
            return {"rankings": [], "message": "No applications found"}

        ranked = await rank_applications(applications, job)
        return {"rankings": ranked}
