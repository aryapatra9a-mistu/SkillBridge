
from typing import Optional, List

from pydantic import BaseModel, Field, ConfigDict


class StudentProfileUpdate(BaseModel):
    phone: Optional[str] = Field(default=None, max_length=20)
    location: Optional[str] = Field(default=None, max_length=150)
    bio: Optional[str] = None

    college: Optional[str] = Field(default=None, max_length=200)
    department: Optional[str] = Field(default=None, max_length=150)
    course: Optional[str] = Field(default=None, max_length=150)
    year: Optional[str] = Field(default=None, max_length=50)

    skills: List[str] = Field(default_factory=list)

    linkedin: Optional[str] = Field(default=None, max_length=500)
    github: Optional[str] = Field(default=None, max_length=500)


class StudentProfileResponse(BaseModel):
    id: int
    user_id: int

    phone: Optional[str] = None
    location: Optional[str] = None
    bio: Optional[str] = None

    college: Optional[str] = None
    department: Optional[str] = None
    course: Optional[str] = None
    year: Optional[str] = None

    skills: List[str] = Field(default_factory=list)

    linkedin: Optional[str] = None
    github: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
