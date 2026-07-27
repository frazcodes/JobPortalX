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

class JobModel(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    title: str
    company_name: str
    company_url: Optional[str] = None
    location: str
    salary_range: str
    experience_required: str
    employment_type: Literal["full-time", "part-time", "internship", "contract"]
    description: str
    requirements: list
    remote: bool = False
    employer_id: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    active: bool = True

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class JobCreate(BaseModel):
    title: str
    company_name: str
    company_url: Optional[str] = None
    location: str
    salary_range: str
    experience_required: str
    employment_type: Literal["full-time", "part-time", "internship", "contract"]
    description: str
    requirements: list
    remote: bool = False

class JobUpdate(BaseModel):
    title: Optional[str] = None
    company_name: Optional[str] = None
    company_url: Optional[str] = None
    location: Optional[str] = None
    salary_range: Optional[str] = None
    experience_required: Optional[str] = None
    employment_type: Optional[Literal["full-time", "part-time", "internship", "contract"]] = None
    description: Optional[str] = None
    requirements: Optional[list] = None
    remote: Optional[bool] = None
    active: Optional[bool] = None
