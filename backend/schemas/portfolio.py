from datetime import date
from typing import Optional, List
from pydantic import BaseModel, Field, ConfigDict, HttpUrl


class ProjectCreate(BaseModel):
    title: str = Field(min_length=2, max_length=180)
    description: str = Field(min_length=5, max_length=10000)
    technologies: List[str] = Field(default_factory=list, max_length=30)
    github_url: Optional[HttpUrl] = None
    demo_url: Optional[HttpUrl] = None


class ProjectUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=180)
    description: Optional[str] = Field(default=None, min_length=5, max_length=10000)
    technologies: Optional[List[str]] = Field(default=None, max_length=30)
    github_url: Optional[HttpUrl] = None
    demo_url: Optional[HttpUrl] = None


class ProjectResponse(BaseModel):
    id: int
    title: str
    description: str
    technologies: List[str]
    github_url: Optional[str] = None
    demo_url: Optional[str] = None
    model_config = ConfigDict(from_attributes=True)


class AchievementCreate(BaseModel):
    title: str = Field(min_length=2, max_length=180)
    category: str = Field(min_length=2, max_length=100)
    achieved_on: Optional[date] = None
    description: Optional[str] = Field(default=None, max_length=5000)


class AchievementResponse(BaseModel):
    id: int
    title: str
    category: str
    achieved_on: Optional[date] = None
    description: Optional[str] = None
    model_config = ConfigDict(from_attributes=True)


class CertificateResponse(BaseModel):
    id: int
    title: str
    issuer: str
    issue_date: Optional[date] = None
    original_filename: str
    content_type: str
    file_size: int
    verification_status: str
    verification_note: Optional[str] = None
    uploaded_at: Optional[str] = None


class CertificateReview(BaseModel):
    status: str = Field(pattern="^(approved|rejected)$")
    note: Optional[str] = Field(default=None, max_length=2000)


class StudentRatingCreate(BaseModel):
    rating: int = Field(ge=1, le=5)
    review: Optional[str] = Field(default=None, max_length=3000)


class StudentSummary(BaseModel):
    student_id: str
    user_id: int
    institution_student_id: Optional[str] = None
    full_name: str
    email: str
    college: Optional[str] = None
    department: Optional[str] = None
    course: Optional[str] = None
    year: Optional[str] = None
    skills: List[str] = Field(default_factory=list)
    project_count: int = 0
    achievement_count: int = 0
    certificate_count: int = 0
    verified_certificate_count: int = 0
    average_rating: float = 0
    rating_count: int = 0
