from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from models.user import User
from models.student_profile import StudentProfile
from models.portfolio import StudentProject, StudentAchievement, StudentCertificate, CollegeStudentRating


def parse_student_identifier(value: str) -> int:
    raw = str(value).strip()
    if raw.upper().startswith("SB"):
        raw = raw[2:]
    if not raw.isdigit():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")
    return int(raw)


def get_student_user(db: Session, student_identifier: str) -> User:
    student_id = parse_student_identifier(student_identifier)
    user = db.query(User).filter(User.id == student_id, User.role == "student").first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student not found")
    return user


def ensure_college_student_access(db: Session, college_user: User, student_user: User):
    if not college_user.organization_name:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="College account has no organization name")
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == student_user.id).first()
    if not profile or not profile.college or profile.college.strip().casefold() != college_user.organization_name.strip().casefold():
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Student is not associated with this institution")
    return profile


def student_summary(db: Session, user: User, profile: StudentProfile | None = None):
    profile = profile or db.query(StudentProfile).filter(StudentProfile.user_id == user.id).first()
    project_count = db.query(StudentProject).filter(StudentProject.user_id == user.id).count()
    achievement_count = db.query(StudentAchievement).filter(StudentAchievement.user_id == user.id).count()
    certificate_count = db.query(StudentCertificate).filter(StudentCertificate.user_id == user.id).count()
    verified_count = db.query(StudentCertificate).filter(
        StudentCertificate.user_id == user.id,
        StudentCertificate.verification_status == "approved",
    ).count()
    rating_stats = db.query(
        func.avg(CollegeStudentRating.rating),
        func.count(CollegeStudentRating.id),
    ).filter(CollegeStudentRating.student_user_id == user.id).first()
    return {
        "student_id": f"SB{user.id:03d}",
        "user_id": user.id,
        "institution_student_id": user.institution_student_id,
        "full_name": user.full_name,
        "email": user.email,
        "college": profile.college if profile else None,
        "department": profile.department if profile else None,
        "course": profile.course if profile else None,
        "year": profile.year if profile else None,
        "skills": profile.skills or [] if profile else [],
        "project_count": project_count,
        "achievement_count": achievement_count,
        "certificate_count": certificate_count,
        "verified_certificate_count": verified_count,
        "average_rating": round(float(rating_stats[0] or 0), 2),
        "rating_count": int(rating_stats[1] or 0),
    }


def portfolio_payload(db: Session, user: User, profile: StudentProfile | None = None):
    profile = profile or db.query(StudentProfile).filter(StudentProfile.user_id == user.id).first()
    projects = db.query(StudentProject).filter(StudentProject.user_id == user.id).order_by(StudentProject.created_at.desc()).all()
    achievements = db.query(StudentAchievement).filter(StudentAchievement.user_id == user.id).order_by(StudentAchievement.created_at.desc()).all()
    certificates = db.query(StudentCertificate).filter(StudentCertificate.user_id == user.id).order_by(StudentCertificate.uploaded_at.desc()).all()
    return {
        "student": student_summary(db, user, profile),
        "profile": {
            "bio": profile.bio if profile else None,
            "phone": profile.phone if profile else None,
            "location": profile.location if profile else None,
            "college": profile.college if profile else None,
            "department": profile.department if profile else None,
            "course": profile.course if profile else None,
            "year": profile.year if profile else None,
            "skills": profile.skills or [] if profile else [],
            "linkedin": profile.linkedin if profile else None,
            "github": profile.github if profile else None,
        },
        "projects": [{
            "id": p.id, "title": p.title, "description": p.description,
            "technologies": p.technologies or [], "github_url": p.github_url,
            "demo_url": p.demo_url,
        } for p in projects],
        "achievements": [{
            "id": a.id, "title": a.title, "category": a.category,
            "achieved_on": a.achieved_on.isoformat() if a.achieved_on else None,
            "description": a.description,
            "verification_status": a.verification_status,
            "verification_note": a.verification_note,
        } for a in achievements],
        "certificates": [{
            "id": c.id, "title": c.title, "issuer": c.issuer,
            "issue_date": c.issue_date.isoformat() if c.issue_date else None,
            "original_filename": c.original_filename,
            "content_type": c.content_type,
            "verification_status": c.verification_status,
            "verification_note": c.verification_note,
        } for c in certificates],
    }
