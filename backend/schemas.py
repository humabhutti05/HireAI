from datetime import datetime
from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional, List
from models import UserRole, ApplicationStatus

class UserBase(BaseModel):
    email: EmailStr

class UserCreate(UserBase):
    password: str
    role: UserRole
    company_name: Optional[str] = None # For companies
    full_name: Optional[str] = None    # For candidates

class UserLogin(UserBase):
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class UserResponse(UserBase):
    user_id: int
    role: UserRole
    
    model_config = ConfigDict(from_attributes=True)

# Job Schemas
class JobBase(BaseModel):
    job_title: str
    job_description: str
    location: Optional[str] = None

class JobCreate(JobBase):
    pass

class JobResponse(JobBase):
    job_id: int
    company_id: int
    posted_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

# Application Schemas
class ApplicationBase(BaseModel):
    job_id: int

class ApplicationCreate(ApplicationBase):
    submitted_resume_path: Optional[str] = None

class ApplicationResponse(ApplicationBase):
    app_id: int
    candidate_id: int
    submitted_resume_path: Optional[str] = None
    ai_match_score: Optional[float] = None
    status: ApplicationStatus
    
    model_config = ConfigDict(from_attributes=True)

# Detail responses
class JobWithApplicantsResponse(JobResponse):
    applications: List[ApplicationResponse] = []
