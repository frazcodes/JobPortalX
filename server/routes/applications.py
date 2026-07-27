from fastapi import APIRouter, Depends
from controllers.application_controller import ApplicationController
from models.application import ApplicationCreate, ApplicationUpdate
from middleware.auth import get_current_user, require_employer, require_job_seeker

router = APIRouter(prefix="/api/applications", tags=["Applications"])

@router.post("/", status_code=201)
async def create_application(
    application_data: ApplicationCreate,
    current_user: dict = Depends(require_job_seeker)
):
    application = await ApplicationController.create_application(application_data, current_user["user_id"])
    return application

@router.get("/job/{job_id}")
async def get_job_applications(
    job_id: str,
    current_user: dict = Depends(require_employer)
):
    applications = await ApplicationController.get_job_applications(job_id, current_user["user_id"])
    return applications

@router.get("/my-applications")
async def get_my_applications(current_user: dict = Depends(get_current_user)):
    applications = await ApplicationController.get_user_applications(current_user["user_id"], current_user["role"])
    return applications

@router.put("/{application_id}")
async def update_application_status(
    application_id: str,
    status_data: ApplicationUpdate,
    current_user: dict = Depends(require_employer)
):
    application = await ApplicationController.update_application_status(application_id, status_data, current_user["user_id"])
    return application

@router.get("/{application_id}")
async def get_application(application_id: str):
    application = await ApplicationController.get_application_by_id(application_id)
    return application
