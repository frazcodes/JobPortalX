from fastapi import HTTPException, status
from database import Database
from models.application import ApplicationModel, ApplicationCreate, ApplicationUpdate
from datetime import datetime
from bson import ObjectId

class ApplicationController:
    @staticmethod
    async def create_application(application_data: ApplicationCreate, job_seeker_id: str):
        db = Database.get_db()

        job = await db.jobs.find_one({"_id": ObjectId(application_data.job_id)})
        if not job:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

        existing = await db.applications.find_one({
            "job_id": application_data.job_id,
            "job_seeker_id": job_seeker_id
        })
        if existing:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Already applied to this job")

        application_dict = application_data.dict()
        application_dict["job_seeker_id"] = job_seeker_id
        application_dict["employer_id"] = job["employer_id"]
        application_dict["status"] = "applied"
        application_dict["applied_at"] = datetime.utcnow()
        application_dict["updated_at"] = datetime.utcnow()

        result = await db.applications.insert_one(application_dict)

        created = await db.applications.find_one({"_id": result.inserted_id})
        created["_id"] = str(created["_id"])
        return created

    @staticmethod
    async def get_job_applications(job_id: str, employer_id: str):
        db = Database.get_db()
        job = await db.jobs.find_one({"_id": ObjectId(job_id)})
        if not job:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
        if job["employer_id"] != employer_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

        cursor = db.applications.find({"job_id": job_id}).sort("applied_at", -1)
        applications = await cursor.to_list(length=100)
        for app in applications:
            app["_id"] = str(app["_id"])
            user = await db.users.find_one({"_id": ObjectId(app["job_seeker_id"])})
            if user:
                app["applicant_name"] = user["name"]
                app["applicant_email"] = user["email"]
        return applications

    @staticmethod
    async def get_user_applications(user_id: str, user_role: str):
        db = Database.get_db()
        if user_role == "job_seeker":
            cursor = db.applications.find({"job_seeker_id": user_id}).sort("applied_at", -1)
        else:
            cursor = db.applications.find({"employer_id": user_id}).sort("applied_at", -1)

        applications = await cursor.to_list(length=100)
        for app in applications:
            app["_id"] = str(app["_id"])
            job = await db.jobs.find_one({"_id": ObjectId(app["job_id"])})
            if job:
                app["job_title"] = job["title"]
                app["company_name"] = job["company_name"]
                app["job_location"] = job["location"]
        return applications

    @staticmethod
    async def update_application_status(application_id: str, status_data: ApplicationUpdate, employer_id: str):
        db = Database.get_db()
        app = await db.applications.find_one({"_id": ObjectId(application_id)})
        if not app:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")
        if app["employer_id"] != employer_id:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")

        await db.applications.update_one(
            {"_id": ObjectId(application_id)},
            {"$set": {"status": status_data.status, "updated_at": datetime.utcnow()}}
        )
        updated = await db.applications.find_one({"_id": ObjectId(application_id)})
        updated["_id"] = str(updated["_id"])
        return updated

    @staticmethod
    async def get_application_by_id(application_id: str):
        db = Database.get_db()
        app = await db.applications.find_one({"_id": ObjectId(application_id)})
        if not app:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Application not found")
        app["_id"] = str(app["_id"])
        return app
