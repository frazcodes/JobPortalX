import hashlib, secrets
from fastapi import HTTPException, status
from database import Database
from models.user import UserResponse
from datetime import datetime
from bson import ObjectId

def _hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    key = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 100000)
    return f"{salt}${key.hex()}"

class AdminController:
    @staticmethod
    async def seed_admin():
        db = Database.get_db()
        existing = await db.users.find_one({"role": "admin"})
        hashed = _hash_password("admin123")
        if existing:
            await db.users.update_one(
                {"_id": existing["_id"]},
                {"$set": {"password": hashed, "updated_at": datetime.utcnow()}}
            )
            return {"message": "Admin password reset", "email": "admin@jobportal.com", "password": "admin123"}
        admin = {
            "email": "admin@jobportal.com",
            "password": hashed,
            "name": "Super Admin",
            "role": "admin",
            "is_active": True,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
        }
        await db.users.insert_one(admin)
        return {"message": "Admin created", "email": "admin@jobportal.com", "password": "admin123"}

    @staticmethod
    async def get_dashboard_stats():
        db = Database.get_db()
        total_users = await db.users.count_documents({})
        total_job_seekers = await db.users.count_documents({"role": "job_seeker"})
        total_employers = await db.users.count_documents({"role": "employer"})
        total_jobs = await db.jobs.count_documents({})
        active_jobs = await db.jobs.count_documents({"active": True})
        total_applications = await db.applications.count_documents({})
        return {
            "total_users": total_users,
            "total_job_seekers": total_job_seekers,
            "total_employers": total_employers,
            "total_jobs": total_jobs,
            "active_jobs": active_jobs,
            "total_applications": total_applications,
        }

    @staticmethod
    async def get_all_users(search: str = None):
        db = Database.get_db()
        query = {}
        if search:
            query["$or"] = [
                {"name": {"$regex": search, "$options": "i"}},
                {"email": {"$regex": search, "$options": "i"}},
            ]
        cursor = db.users.find(query).sort("created_at", -1)
        users = await cursor.to_list(length=200)
        result = []
        for u in users:
            result.append({
                "id": str(u["_id"]),
                "email": u["email"],
                "name": u["name"],
                "role": u["role"],
                "is_active": u.get("is_active", True),
                "company_name": u.get("company_name"),
                "created_at": u["created_at"],
            })
        return result

    @staticmethod
    async def toggle_user_status(user_id: str):
        db = Database.get_db()
        user = await db.users.find_one({"_id": ObjectId(user_id)})
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        new_status = not user.get("is_active", True)
        await db.users.update_one({"_id": ObjectId(user_id)}, {"$set": {"is_active": new_status}})
        return {"id": user_id, "is_active": new_status}

    @staticmethod
    async def delete_user(user_id: str):
        db = Database.get_db()
        user = await db.users.find_one({"_id": ObjectId(user_id)})
        if not user:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
        if user["role"] == "admin":
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cannot delete admin")
        await db.users.delete_one({"_id": ObjectId(user_id)})
        await db.jobs.delete_many({"employer_id": user_id})
        await db.applications.delete_many({"job_seeker_id": user_id})
        return {"message": "User deleted successfully"}

    @staticmethod
    async def get_all_jobs():
        db = Database.get_db()
        cursor = db.jobs.find({}).sort("created_at", -1)
        jobs = await cursor.to_list(length=200)
        for job in jobs:
            job["_id"] = str(job["_id"])
        return jobs

    @staticmethod
    async def delete_job(job_id: str):
        db = Database.get_db()
        result = await db.jobs.delete_one({"_id": ObjectId(job_id)})
        if result.deleted_count == 0:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
        await db.applications.delete_many({"job_id": job_id})
        return {"message": "Job deleted successfully"}

    @staticmethod
    async def get_all_applications():
        db = Database.get_db()
        cursor = db.applications.find({}).sort("applied_at", -1)
        applications = await cursor.to_list(length=200)
        for app in applications:
            app["_id"] = str(app["_id"])
            job = await db.jobs.find_one({"_id": ObjectId(app["job_id"])})
            if job:
                app["job_title"] = job["title"]
                app["company_name"] = job["company_name"]
            user = await db.users.find_one({"_id": ObjectId(app["job_seeker_id"])})
            if user:
                app["applicant_name"] = user["name"]
                app["applicant_email"] = user["email"]
        return applications
