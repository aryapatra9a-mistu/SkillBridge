
import os

import cloudinary

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text

from database.connection import Base, engine

# --------------------------------------------------
# CLOUDINARY CONFIGURATION
# --------------------------------------------------

CLOUDINARY_CLOUD_NAME = os.getenv("CLOUDINARY_CLOUD_NAME")
CLOUDINARY_API_KEY = os.getenv("CLOUDINARY_API_KEY")
CLOUDINARY_API_SECRET = os.getenv("CLOUDINARY_API_SECRET")

if all([
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET
]):
    cloudinary.config(
        cloud_name=CLOUDINARY_CLOUD_NAME,
        api_key=CLOUDINARY_API_KEY,
        api_secret=CLOUDINARY_API_SECRET,
        secure=True
    )
else:
    print("WARNING: Cloudinary credentials are not configured.")


# --------------------------------------------------
# IMPORT MODELS
# --------------------------------------------------

from models.user import User  # noqa: F401
from models.student_profile import StudentProfile  # noqa: F401

from models.portfolio import (
    StudentProject,
    StudentAchievement,
    StudentCertificate,
    CollegeStudentRating,
    SavedStudent,
)


# --------------------------------------------------
# IMPORT ROUTERS
# --------------------------------------------------

from routers.auth import router as auth_router
from routers.student_profile import router as student_profile_router
from routers.student_resources import router as student_resources_router
from routers.college import router as college_router
from routers.recruiter import router as recruiter_router
from routers.career import router as career_router
from routers.interview import router as interview_router
from routers.learning import router as learning_router


# --------------------------------------------------
# FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="SkillBridge API",
    description=(
        "Backend API for SkillBridge student portfolios, "
        "college administration, recruitment and career guidance."
    ),
    version="2.0.0",
)


# --------------------------------------------------
# DATABASE INITIALIZATION
# --------------------------------------------------

@app.on_event("startup")
def initialize_database():

    Base.metadata.create_all(bind=engine)

    inspector = inspect(engine)

    if "users" in inspector.get_table_names():

        columns = {
            column["name"]
            for column in inspector.get_columns("users")
        }

        missing = []

        if "organization_name" not in columns:
            missing.append("organization_name VARCHAR(200)")

        if "institution_student_id" not in columns:
            missing.append("institution_student_id VARCHAR(100)")

        with engine.begin() as connection:

            for column in missing:
                connection.execute(
                    text(f"ALTER TABLE users ADD COLUMN {column}")
                )

            connection.execute(text(
                "CREATE UNIQUE INDEX IF NOT EXISTS uq_users_org_student_id "
                "ON users (lower(organization_name), "
                "lower(institution_student_id)) "
                "WHERE institution_student_id IS NOT NULL"
            ))


# --------------------------------------------------
# CORS CONFIGURATION
# --------------------------------------------------

origins = [
    item.strip()
    for item in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if item.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=[
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],
    allow_headers=[
        "Authorization",
        "Content-Type"
    ],
)


# --------------------------------------------------
# REGISTER ROUTERS
# --------------------------------------------------

app.include_router(auth_router)
app.include_router(student_profile_router)
app.include_router(student_resources_router)
app.include_router(college_router)
app.include_router(recruiter_router)
app.include_router(career_router)
app.include_router(interview_router)
app.include_router(learning_router)


# --------------------------------------------------
# HOME ENDPOINT
# --------------------------------------------------

@app.get("/")
def home():

    return {
        "message": "Welcome to SkillBridge Backend!",
        "status": "Running",
        "version": "2.0.0"
    }


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/health")
def health():

    return {
        "status": "healthy",
        "service": "SkillBridge API"
    }
