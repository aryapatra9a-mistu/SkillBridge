from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from sqlalchemy.exc import IntegrityError

from database.connection import get_db
from models.user import User
from models.student_profile import StudentProfile
from schemas.auth import UserRegister, UserLogin
from core.security import hash_password, verify_password, create_access_token

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_user(user_data: UserRegister, db: Session = Depends(get_db)):
    email = str(user_data.email).strip().lower()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")
    if user_data.role in {"college", "recruiter"} and not user_data.organization_name:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail="Organization name is required for this account type")
    if user_data.role == "student" and user_data.organization_name and user_data.institution_student_id:
        duplicate_student_id = db.query(User).filter(
            User.role == "student",
            func.lower(User.organization_name) == user_data.organization_name.casefold(),
            func.lower(User.institution_student_id) == user_data.institution_student_id.casefold(),
        ).first()
        if duplicate_student_id:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Student ID is already registered for this institution")

    user = User(
        full_name=user_data.full_name,
        email=email,
        hashed_password=hash_password(user_data.password),
        role=user_data.role,
        organization_name=user_data.organization_name,
        institution_student_id=user_data.institution_student_id if user_data.role == "student" else None,
    )
    try:
        db.add(user)
        db.flush()
        if user.role == "student" and user.organization_name:
            db.add(StudentProfile(user_id=user.id, college=user.organization_name))
        db.commit()
        db.refresh(user)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")
    except Exception:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Registration failed")

    return {
        "message": "Registration successful!",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
            "organization_name": user.organization_name,
            "institution_student_id": user.institution_student_id,
        },
    }


@router.post("/login")
def login_user(user_data: UserLogin, db: Session = Depends(get_db)):
    email = str(user_data.email).strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(user_data.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password")
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="This account is inactive")

    return {
        "message": "Login successful!",
        "access_token": create_access_token(user.id, user.role),
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
            "organization_name": user.organization_name,
            "institution_student_id": user.institution_student_id,
        },
    }
