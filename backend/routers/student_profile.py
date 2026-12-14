
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from database.connection import get_db
from models.user import User
from models.student_profile import StudentProfile
from schemas.student_profile import (
    StudentProfileUpdate,
    StudentProfileResponse
)
from core.dependencies import get_current_user

router = APIRouter(
    prefix="/student",
    tags=["Student Profile"]
)


def check_student_role(current_user: User):
    if current_user.role != "student":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only student accounts can access this profile"
        )


# GET STUDENT PROFILE
@router.get("/profile")
def get_student_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    check_student_role(current_user)

    profile = db.query(StudentProfile).filter(
        StudentProfile.user_id == current_user.id
    ).first()

    if not profile:
        return {
            "message": "Profile not created yet",
            "profile": None
        }

    return {
        "message": "Profile fetched successfully",
        "profile": StudentProfileResponse.model_validate(profile)
    }


# CREATE OR UPDATE STUDENT PROFILE
@router.put("/profile")
def update_student_profile(
    profile_data: StudentProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    check_student_role(current_user)

    profile = db.query(StudentProfile).filter(
        StudentProfile.user_id == current_user.id
    ).first()

    if not profile:
        profile = StudentProfile(
            user_id=current_user.id
        )
        db.add(profile)

    update_data = profile_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(profile, field, value)

    try:
        db.commit()
        db.refresh(profile)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Could not save student profile"
        )

    return {
        "message": "Student profile saved successfully!",
        "profile": StudentProfileResponse.model_validate(profile)
    }
