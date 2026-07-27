from fastapi import APIRouter, Depends, Query
from controllers.job_controller import JobController
from models.job import JobCreate, JobUpdate
from middleware.auth import get_current_user, require_employer
from typing import Optional

router = APIRouter(prefix="/api/jobs", tags=["Jobs"])

@router.post("/", status_code=201)
async def create_job(
    job_data: JobCreate,
    current_user: dict = Depends(require_employer)
):
    job = await JobController.create_job(job_data, current_user["user_id"])
    return job

@router.get("/")
async def get_jobs(
    search: Optional[str] = Query(None),
    location: Optional[str] = Query(None),
    employment_type: Optional[str] = Query(None),
    remote: Optional[bool] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100)
):
    jobs = await JobController.get_all_jobs(search, location, employment_type, remote, skip, limit)
    return jobs

@router.get("/{job_id}")
async def get_job(job_id: str):
    job = await JobController.get_job_by_id(job_id)
    return job

@router.put("/{job_id}")
async def update_job(
    job_id: str,
    job_data: JobUpdate,
    current_user: dict = Depends(require_employer)
):
    job = await JobController.update_job(job_id, job_data, current_user["user_id"])
    return job

@router.delete("/{job_id}")
async def delete_job(
    job_id: str,
    current_user: dict = Depends(require_employer)
):
    result = await JobController.delete_job(job_id, current_user["user_id"])
    return result

@router.get("/employer/my-jobs")
async def get_employer_jobs(current_user: dict = Depends(require_employer)):
    jobs = await JobController.get_employer_jobs(current_user["user_id"])
    return jobs
