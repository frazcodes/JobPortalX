import base64
import httpx
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
import cloudinary
import cloudinary.uploader
import os
from pathlib import Path
from datetime import datetime
from dotenv import load_dotenv
from bson import ObjectId
from database import Database
from middleware.auth import get_current_user

env_path = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=env_path)

router = APIRouter(prefix="/api/upload", tags=["Upload"])

CLOUD_NAME = os.getenv("CLOUDINARY_CLOUD_NAME")
API_KEY = os.getenv("CLOUDINARY_API_KEY")
API_SECRET = os.getenv("CLOUDINARY_API_SECRET")

if not CLOUD_NAME or not API_KEY or not API_SECRET:
    raise RuntimeError(f"Cloudinary credentials missing from {env_path}")

cloudinary.config(
    cloud_name=CLOUD_NAME,
    api_key=API_KEY,
    api_secret=API_SECRET
)

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}

@router.post("/photo")
async def upload_photo(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    if file.content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only JPG, PNG, WebP, and GIF images are allowed"
        )

    if not CLOUD_NAME:
        raise HTTPException(status_code=500, detail="Cloudinary not configured (missing CLOUDINARY_CLOUD_NAME)")

    contents = await file.read()
    b64 = base64.b64encode(contents).decode()

    try:
        result = cloudinary.uploader.upload(
            f"data:{file.content_type};base64,{b64}",
            resource_type="image",
            folder="avatars",
            public_id=f"user_{current_user['user_id']}",
            overwrite=True,
            transformation=[{"width": 300, "height": 300, "crop": "fill", "gravity": "face"}]
        )

        url = result["secure_url"]
        db = Database.get_db()
        await db.users.update_one(
            {"_id": ObjectId(current_user["user_id"])},
            {"$set": {"avatar_url": url, "updated_at": datetime.utcnow()}}
        )

        return {
            "url": url,
            "public_id": result["public_id"]
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to upload photo: {str(e)}"
        )

@router.post("/resume")
async def upload_resume(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    contents = await file.read()
    b64 = base64.b64encode(contents).decode()

    try:
        result = cloudinary.uploader.upload(
            f"data:application/octet-stream;base64,{b64}",
            resource_type="raw",
            folder="resumes",
            public_id=f"{current_user['user_id']}_{file.filename}"
        )

        url = result["secure_url"]
        from database import Database
        from datetime import datetime
        db = Database.get_db()
        await db.users.update_one(
            {"_id": ObjectId(current_user["user_id"])},
            {"$set": {"resume_url": url, "updated_at": datetime.utcnow()}}
        )

        return {
            "url": url,
            "public_id": result["public_id"]
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to upload file: {str(e)}"
        )


from urllib.parse import unquote

def _extract_public_id(url: str) -> str:
    try:
        segments = url.split('/')
        if 'cloudinary' in url and 'upload' in url:
            upload_idx = [i for i, s in enumerate(segments) if s == 'upload'][0]
            raw = '/'.join(segments[upload_idx + 2:])
            return unquote(raw)
    except Exception:
        pass
    return ""

@router.get("/resume-proxy")
async def resume_proxy(url: str = ""):
    if not url:
        raise HTTPException(status_code=400, detail="url parameter required")

    download_url = url
    try:
        pub_id = _extract_public_id(url)
        if pub_id:
            download_url = cloudinary.utils.private_download_url(
                pub_id, format="", resource_type="raw", type="upload", attachment=False
            )
    except Exception:
        pass

    async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
        resp = await client.get(download_url)

    from fastapi.responses import Response
    return Response(
        content=resp.content,
        media_type=resp.headers.get("content-type", "application/octet-stream"),
        headers={
            "Content-Disposition": "inline",
            "Access-Control-Allow-Origin": "*",
        }
    )


@router.post("/sign-url")
async def sign_cloudinary_url(data: dict):
    url = data.get("url", "")
    if not url:
        raise HTTPException(status_code=400, detail="url is required")
    try:
        segments = url.split("/")
        if "cloudinary" in url and "upload" in url:
            upload_idx = [i for i, s in enumerate(segments) if s == "upload"][0]
            raw = "/".join(segments[upload_idx + 2:])
            public_id = unquote(raw)
            signed, _ = cloudinary.utils.cloudinary_url(
                public_id, resource_type="raw", type="upload", sign_url=True, secure=True
            )
            return {"signed_url": signed}
        return {"signed_url": url}
    except Exception as e:
        return {"signed_url": url, "error": str(e)}
