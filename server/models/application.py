from pydantic import BaseModel, Field
from typing import Optional, Literal
from datetime import datetime
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return ObjectId(v)

class ApplicationModel(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    job_id: str
    job_seeker_id: str
    employer_id: str
    first_name: str
    last_name: str
    email: str
    phone: str
    linkedin: Optional[str] = ""
    github: Optional[str] = ""
    portfolio: Optional[str] = ""
    resume_url: str
    cover_letter: Optional[str] = ""
    expected_salary: Optional[str] = ""
    available_from: Optional[str] = ""
    years_of_experience: Optional[str] = ""
    status: Literal["applied", "under_review", "interview_scheduled", "selected", "rejected"] = "applied"
    applied_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class ApplicationCreate(BaseModel):
    job_id: str
    first_name: str
    last_name: str
    email: str
    phone: str
    linkedin: Optional[str] = ""
    github: Optional[str] = ""
    portfolio: Optional[str] = ""
    resume_url: str
    cover_letter: Optional[str] = ""
    expected_salary: Optional[str] = ""
    available_from: Optional[str] = ""
    years_of_experience: Optional[str] = ""

class ApplicationUpdate(BaseModel):
    status: Literal["applied", "under_review", "interview_scheduled", "selected", "rejected"]
