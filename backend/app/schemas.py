from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class CompanyBase(BaseModel):
    name: str
    description: str
    website: Optional[str] = None
    location: str


class CompanyCreate(CompanyBase):
    pass


class Company(CompanyBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class JobBase(BaseModel):
    company_id: int
    title: str
    description: str
    location: str
    employment_type: str = Field(pattern="^(full_time|part_time|contract|internship)$")
    work_mode: str = Field(pattern="^(remote|onsite|hybrid)$")
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None


class JobCreate(JobBase):
    pass


class JobUpdate(BaseModel):
    company_id: Optional[int] = None
    title: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    employment_type: Optional[str] = Field(default=None, pattern="^(full_time|part_time|contract|internship)$")
    work_mode: Optional[str] = Field(default=None, pattern="^(remote|onsite|hybrid)$")
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None


class Job(JobBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
    company: Company


class ApplicationCreate(BaseModel):
    full_name: str
    email: EmailStr
    cover_letter: str


class Application(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: Optional[int]
    job_id: int
    full_name: str
    email: EmailStr
    cover_letter: str
    status: str
    created_at: datetime


class SavedJob(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    job_id: int
    created_at: datetime
    job: Job

