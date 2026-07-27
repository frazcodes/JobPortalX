import hashlib, base64
from fastapi import APIRouter, Depends, HTTPException, status
from controllers.auth_controller import AuthController, _verify_password
from models.user import UserCreate, UserLogin, UserResponse, UserProfileUpdate
from middleware.auth import create_access_token, get_current_user
from datetime import timedelta
from database import Database

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserCreate):
    user = await AuthController.register(user_data)
    return user

@router.get("/debug-admin")
async def debug_admin():
    db = Database.get_db()
    admin = await db.users.find_one({"role": "admin"})
    if not admin:
        return {"error": "No admin user found in DB"}
    stored = admin["password"]
    info = {
        "admin_exists": True,
        "email": admin["email"],
        "hash_prefix": stored[:25],
        "hash_suffix": stored[-10:],
        "format": "passlib_old" if stored.startswith("$") else "new_hashlib",
    }
    try:
        info["verify_admin123"] = _verify_password("admin123", stored)
    except Exception as e:
        info["verify_error"] = str(e)
    try:
        info["verify_wrong"] = _verify_password("wrongpass", stored)
    except Exception as e:
        info["verify_wrong_error"] = str(e)
    return info

@router.post("/login")
async def login(user_data: UserLogin):
    user = await AuthController.login(user_data.email, user_data.password)
    access_token = create_access_token(
        data={"sub": user.email, "user_id": user.id, "role": user.role},
        expires_delta=timedelta(hours=24)
    )
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user.model_dump() if hasattr(user, 'model_dump') else user.dict()
    }

@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    user = await AuthController.get_user_by_id(current_user["user_id"])
    return user

@router.put("/profile", response_model=UserResponse)
async def update_profile(
    update_data: UserProfileUpdate,
    current_user: dict = Depends(get_current_user)
):
    filtered = {k: v for k, v in update_data.dict().items() if v is not None}
    if not filtered:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No fields to update")
    user = await AuthController.update_profile(current_user["user_id"], filtered)
    return user
