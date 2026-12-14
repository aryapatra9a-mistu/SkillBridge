from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from database.connection import get_db
from models.user import User
from models.student_profile import StudentProfile
from models.portfolio import SavedStudent, CollegeStudentRating
from core.dependencies import require_roles
from core.portfolio_utils import get_student_user, student_summary, portfolio_payload

router = APIRouter(prefix="/recruiter", tags=["Recruiter"])
recruiter_user = require_roles("recruiter")


def _student_query(db: Session):
    return db.query(User, StudentProfile).join(StudentProfile, StudentProfile.user_id == User.id).filter(User.role == "student")


@router.get("/students")
def search_students(
    q: str | None = Query(default=None, max_length=150),
    skill: str | None = Query(default=None, max_length=100),
    college: str | None = Query(default=None, max_length=200),
    department: str | None = Query(default=None, max_length=150),
    year: str | None = Query(default=None, max_length=50),
    sort_by: str = Query(default="rating", pattern="^(rating|projects|certificates|achievements|name)$"),
    db: Session = Depends(get_db),
    user: User = Depends(recruiter_user),
):
    query = _student_query(db)
    if q:
        pattern = f"%{q.strip()}%"
        query = query.filter(or_(User.full_name.ilike(pattern), User.email.ilike(pattern)))
    if college:
        query = query.filter(StudentProfile.college.ilike(f"%{college.strip()}%"))
    if department:
        query = query.filter(StudentProfile.department.ilike(f"%{department.strip()}%"))
    if year:
        query = query.filter(StudentProfile.year.ilike(f"%{year.strip()}%"))
    rows = query.all()
    results = [student_summary(db, student, profile) for student, profile in rows]
    if q:
        needle = q.strip().casefold()
        results = [item for item in results if needle in item["student_id"].casefold() or needle in (item.get("institution_student_id") or "").casefold() or needle in item["full_name"].casefold() or needle in item["email"].casefold()]
    if skill:
        needle = skill.strip().casefold()
        results = [item for item in results if any(needle in str(value).casefold() for value in item["skills"])]
    if sort_by == "rating":
        results.sort(key=lambda item: item["average_rating"], reverse=True)
    elif sort_by == "projects":
        results.sort(key=lambda item: item["project_count"], reverse=True)
    elif sort_by == "certificates":
        results.sort(key=lambda item: item["certificate_count"], reverse=True)
    elif sort_by == "achievements":
        results.sort(key=lambda item: item["achievement_count"], reverse=True)
    else:
        results.sort(key=lambda item: item["full_name"].casefold())
    return results


@router.get("/students/{student_identifier}/portfolio")
def recruiter_student_portfolio(student_identifier: str, db: Session = Depends(get_db), user: User = Depends(recruiter_user)):
    student = get_student_user(db, student_identifier)
    return portfolio_payload(db, student)


@router.get("/saved-students")
def list_saved_students(db: Session = Depends(get_db), user: User = Depends(recruiter_user)):
    saved = db.query(SavedStudent).filter(SavedStudent.recruiter_user_id == user.id).order_by(SavedStudent.created_at.desc()).all()
    results = []
    for item in saved:
        student = db.query(User).filter(User.id == item.student_user_id, User.role == "student").first()
        if student:
            results.append(student_summary(db, student))
    return results


@router.post("/saved-students/{student_identifier}", status_code=status.HTTP_201_CREATED)
def save_student(student_identifier: str, db: Session = Depends(get_db), user: User = Depends(recruiter_user)):
    student = get_student_user(db, student_identifier)
    existing = db.query(SavedStudent).filter(
        SavedStudent.recruiter_user_id == user.id,
        SavedStudent.student_user_id == student.id,
    ).first()
    if existing:
        return {"message": "Student is already saved", "student_id": f"SB{student.id:03d}"}
    row = SavedStudent(recruiter_user_id=user.id, student_user_id=student.id)
    db.add(row)
    db.commit()
    return {"message": "Student saved", "student_id": f"SB{student.id:03d}"}


@router.delete("/saved-students/{student_identifier}", status_code=status.HTTP_204_NO_CONTENT)
def unsave_student(student_identifier: str, db: Session = Depends(get_db), user: User = Depends(recruiter_user)):
    student = get_student_user(db, student_identifier)
    row = db.query(SavedStudent).filter(
        SavedStudent.recruiter_user_id == user.id,
        SavedStudent.student_user_id == student.id,
    ).first()
    if not row:
        raise HTTPException(status_code=404, detail="Saved student not found")
    db.delete(row)
    db.commit()
    return None
