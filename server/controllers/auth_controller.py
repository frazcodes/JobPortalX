from fastapi import HTTPException, status
from passlib.context import CryptContext
from database import Database
from models.user import UserModel, UserCreate, UserResponse
from datetime import datetime
from bson import ObjectId

pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")

class AuthController:
    @staticmethod
    async def register(user_data: UserCreate):
        db = Database.get_db()
        
        existing_user = await db.users.find_one({"email": user_data.email})
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        
        hashed_password = pwd_context.hash(user_data.password)
        
        user_dict = user_data.dict()
        user_dict["password"] = hashed_password
        user_dict["created_at"] = datetime.utcnow()
        user_dict["updated_at"] = datetime.utcnow()
        
        if user_data.role == "job_seeker":
            user_dict["skills"] = []
            user_dict["resume_url"] = None
        elif user_data.role == "employer":
            user_dict["company_name"] = user_data.company_name
        
        result = await db.users.insert_one(user_dict)
        
        created_user = await db.users.find_one({"_id": result.inserted_id})
        
        return UserResponse(
            id=str(created_user["_id"]),
            email=created_user["email"],
            name=created_user["name"],
            role=created_user["role"],
            company_name=created_user.get("company_name"),
            company_url=created_user.get("company_url"),
            avatar_url=created_user.get("avatar_url"),
            resume_url=created_user.get("resume_url"),
            skills=created_user.get("skills", []),
            is_active=created_user.get("is_active", True),
            created_at=created_user["created_at"]
        )

    @staticmethod
    async def login(email: str, password: str):
        db = Database.get_db()
        
        user = await db.users.find_one({"email": email})
        if not user or not pwd_context.verify(password, user["password"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )
        
        return UserResponse(
            id=str(user["_id"]),
            email=user["email"],
            name=user["name"],
            role=user["role"],
            company_name=user.get("company_name"),
            company_url=user.get("company_url"),
            avatar_url=user.get("avatar_url"),
            resume_url=user.get("resume_url"),
            skills=user.get("skills", []),
            is_active=user.get("is_active", True),
            created_at=user["created_at"]
        )

    @staticmethod
    async def get_user_by_id(user_id: str):
        db = Database.get_db()
        user = await db.users.find_one({"_id": ObjectId(user_id)})
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        return UserResponse(
            id=str(user["_id"]),
            email=user["email"],
            name=user["name"],
            role=user["role"],
            company_name=user.get("company_name"),
            company_url=user.get("company_url"),
            avatar_url=user.get("avatar_url"),
            resume_url=user.get("resume_url"),
            skills=user.get("skills", []),
            is_active=user.get("is_active", True),
            created_at=user["created_at"]
        )

    @staticmethod
    async def update_profile(user_id: str, update_data: dict):
        db = Database.get_db()
        update_data["updated_at"] = datetime.utcnow()
        await db.users.update_one({"_id": ObjectId(user_id)}, {"$set": update_data})
        user = await db.users.find_one({"_id": ObjectId(user_id)})
        return UserResponse(
            id=str(user["_id"]),
            email=user["email"],
            name=user["name"],
            role=user["role"],
            company_name=user.get("company_name"),
            company_url=user.get("company_url"),
            avatar_url=user.get("avatar_url"),
            resume_url=user.get("resume_url"),
            skills=user.get("skills", []),
            is_active=user.get("is_active", True),
            created_at=user["created_at"]
        )
