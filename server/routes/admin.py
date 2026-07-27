from fastapi import APIRouter, Depends, Query
from controllers.admin_controller import AdminController
from middleware.auth import require_admin

router = APIRouter(prefix="/api/admin", tags=["Admin"])

@router.post("/seed")
async def seed_admin():
    return await AdminController.seed_admin()

@router.get("/stats")
async def get_stats(admin: dict = Depends(require_admin)):
    return await AdminController.get_dashboard_stats()

@router.get("/users")
async def get_users(search: str = Query(None), admin: dict = Depends(require_admin)):
    return await AdminController.get_all_users(search)

@router.put("/users/{user_id}/toggle-status")
async def toggle_user_status(user_id: str, admin: dict = Depends(require_admin)):
    return await AdminController.toggle_user_status(user_id)

@router.delete("/users/{user_id}")
async def delete_user(user_id: str, admin: dict = Depends(require_admin)):
    return await AdminController.delete_user(user_id)

@router.get("/jobs")
async def get_all_jobs(admin: dict = Depends(require_admin)):
    return await AdminController.get_all_jobs()

@router.delete("/jobs/{job_id}")
async def delete_job(job_id: str, admin: dict = Depends(require_admin)):
    return await AdminController.delete_job(job_id)

@router.get("/applications")
async def get_all_applications(admin: dict = Depends(require_admin)):
    return await AdminController.get_all_applications()
