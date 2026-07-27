import hashlib, secrets, base64, bcrypt
from fastapi import HTTPException, status
from database import Database
from models.user import UserModel, UserCreate, UserResponse
from datetime import datetime
from bson import ObjectId

def _hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    key = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 100000)
    return f"{salt}${key.hex()}"

def _verify_password(password: str, stored: str) -> bool:
    try:
        if stored.startswith("$2b$") or stored.startswith("$2a$"):
            return bcrypt.checkpw(password.encode(), stored.encode())
        if stored.startswith("$"):
            parts = stored.split("$")
            if len(parts) >= 5 and parts[1] == "pbkdf2-sha256":
                rounds = int(parts[2])
                def _ab64_decode(s: str) -> bytes:
                    if len(s) % 4:
                        s += "=" * (4 - len(s) % 4)
                    s = s.replace(".", "+")
                    return base64.b64decode(s.encode())
                salt_bytes = _ab64_decode(parts[3])
                expected = _ab64_decode(parts[4])
                key = hashlib.pbkdf2_hmac("sha256", password.encode(), salt_bytes, rounds)
                return key == expected
            return False
        salt, key_hex = stored.split("$", 1)
        key = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 100000)
        return key.hex() == key_hex
    except Exception:
        return False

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
        
        hashed_password = _hash_password(user_data.password)
        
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
        if not user or not _verify_password(password, user["password"]):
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
