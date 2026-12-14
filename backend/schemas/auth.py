from typing import Literal, Optional
from pydantic import BaseModel, EmailStr, Field, field_validator


class UserRegister(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    role: Literal["student", "college", "recruiter"]
    organization_name: Optional[str] = Field(default=None, max_length=200)
    institution_student_id: Optional[str] = Field(default=None, max_length=100)

    @field_validator("full_name")
    @classmethod
    def trim_name(cls, value):
        value = value.strip()
        if len(value) < 2:
            raise ValueError("Full name must contain at least two characters")
        return value

    @field_validator("institution_student_id")
    @classmethod
    def trim_institution_student_id(cls, value):
        if value is not None:
            value = value.strip()
            return value or None
        return value

    @field_validator("organization_name")
    @classmethod
    def trim_organization(cls, value):
        if value is not None:
            value = value.strip()
            return value or None
        return value


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)
