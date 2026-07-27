from fastapi import APIRouter, Depends, Body, HTTPException
from controllers.ai_controller import AIController
from middleware.auth import get_current_user

router = APIRouter(prefix="/api/ai", tags=["AI"])

@router.post("/score-resume")
async def score_resume(
    job_id: str = Body(...),
    resume_url: str = Body(...),
    current_user: dict = Depends(get_current_user)
):
    return await AIController.analyze_resume(job_id, resume_url)

@router.post("/cover-letter")
async def cover_letter(
    job_id: str = Body(...),
    applicant: dict = Body(...),
    current_user: dict = Depends(get_current_user)
):
    return await AIController.create_cover_letter(job_id, applicant)

@router.post("/generate-job-description")
async def job_description(
    title: str = Body(...),
    keywords: str = Body(...),
    company: str = Body(...),
    current_user: dict = Depends(get_current_user)
):
    return await AIController.create_job_description(title, keywords, company)

@router.post("/extract-skills")
async def skills(
    text: str = Body(...),
    current_user: dict = Depends(get_current_user)
):
    return await AIController.parse_skills(text)

@router.post("/generate-requirements")
async def job_requirements(
    description: str = Body(...),
    current_user: dict = Depends(get_current_user)
):
    return await AIController.job_requirements(description)

@router.post("/auto-fill-job")
async def fill_job(
    title: str = Body(...),
    company: str = Body(...),
    current_user: dict = Depends(get_current_user)
):
    return await AIController.fill_job(title, company)

@router.post("/parse-resume")
async def parse_resume(
    current_user: dict = Depends(get_current_user)
):
    from database import Database
    from bson import ObjectId
    db = Database.get_db()
    user = await db.users.find_one({"_id": ObjectId(current_user["user_id"])})
    if not user or not user.get("resume_url"):
        raise HTTPException(status_code=400, detail="No resume found. Upload a resume first.")
    return await AIController.resume_parse(user["resume_url"])

@router.post("/rank-applications/{job_id}")
async def rank_applications(
    job_id: str,
    current_user: dict = Depends(get_current_user)
):
    return await AIController.rank_apps(job_id)
