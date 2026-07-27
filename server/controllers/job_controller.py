from fastapi import HTTPException, status
from database import Database
from models.job import JobModel, JobCreate, JobUpdate
from datetime import datetime
from bson import ObjectId
from typing import List, Optional

class JobController:
    @staticmethod
    async def create_job(job_data: JobCreate, employer_id: str):
        db = Database.get_db()
        
        job_dict = job_data.dict()
        job_dict["employer_id"] = employer_id
        job_dict["created_at"] = datetime.utcnow()
        job_dict["updated_at"] = datetime.utcnow()
        job_dict["active"] = True
        
        result = await db.jobs.insert_one(job_dict)
        
        created_job = await db.jobs.find_one({"_id": result.inserted_id})
        created_job["_id"] = str(created_job["_id"])
        
        return created_job

    @staticmethod
    async def get_all_jobs(
        search: Optional[str] = None,
        location: Optional[str] = None,
        employment_type: Optional[str] = None,
        remote: Optional[bool] = None,
        skip: int = 0,
        limit: int = 50
    ):
        db = Database.get_db()
        
        filter_query = {"active": True}
        
        if search:
            filter_query["$or"] = [
                {"title": {"$regex": search, "$options": "i"}},
                {"company_name": {"$regex": search, "$options": "i"}},
                {"description": {"$regex": search, "$options": "i"}}
            ]
        
        if location:
            filter_query["location"] = {"$regex": location, "$options": "i"}
        
        if employment_type:
            filter_query["employment_type"] = employment_type
        
        if remote is not None:
            filter_query["remote"] = remote
        
        cursor = db.jobs.find(filter_query).skip(skip).limit(limit).sort("created_at", -1)
        jobs = await cursor.to_list(length=limit)
        
        for job in jobs:
            job["_id"] = str(job["_id"])
            employer = await db.users.find_one({"_id": ObjectId(job["employer_id"])})
            if employer:
                job["employer_avatar"] = employer.get("avatar_url")
                job["company_url"] = employer.get("company_url")
        
        return jobs

    @staticmethod
    async def get_job_by_id(job_id: str):
        db = Database.get_db()
        job = await db.jobs.find_one({"_id": ObjectId(job_id)})
        if not job:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Job not found"
            )
        job["_id"] = str(job["_id"])
        employer = await db.users.find_one({"_id": ObjectId(job["employer_id"])})
        if employer:
            job["employer_avatar"] = employer.get("avatar_url")
            job["company_url"] = employer.get("company_url")
        return job

    @staticmethod
    async def update_job(job_id: str, job_data: JobUpdate, employer_id: str):
        db = Database.get_db()
        
        job = await db.jobs.find_one({"_id": ObjectId(job_id)})
        if not job:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Job not found"
            )
        
        if job["employer_id"] != employer_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to update this job"
            )
        
        update_dict = {k: v for k, v in job_data.dict().items() if v is not None}
        update_dict["updated_at"] = datetime.utcnow()
        
        await db.jobs.update_one({"_id": ObjectId(job_id)}, {"$set": update_dict})
        
        updated_job = await db.jobs.find_one({"_id": ObjectId(job_id)})
        updated_job["_id"] = str(updated_job["_id"])
        
        return updated_job

    @staticmethod
    async def delete_job(job_id: str, employer_id: str):
        db = Database.get_db()
        
        job = await db.jobs.find_one({"_id": ObjectId(job_id)})
        if not job:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Job not found"
            )
        
        if job["employer_id"] != employer_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not authorized to delete this job"
            )
        
        await db.jobs.delete_one({"_id": ObjectId(job_id)})
        
        return {"message": "Job deleted successfully"}

    @staticmethod
    async def get_employer_jobs(employer_id: str):
        db = Database.get_db()
        
        cursor = db.jobs.find({"employer_id": employer_id}).sort("created_at", -1)
        jobs = await cursor.to_list(length=100)
        
        for job in jobs:
            job["_id"] = str(job["_id"])
        
        return jobs
