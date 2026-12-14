from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import FileResponse
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from database.connection import get_db
from models.user import User
from models.student_profile import StudentProfile
from models.portfolio import StudentProject, StudentAchievement, StudentCertificate, CollegeStudentRating
from core.dependencies import require_roles
from core.portfolio_utils import get_student_user, ensure_college_student_access, student_summary, portfolio_payload
from schemas.portfolio import CertificateReview, StudentRatingCreate

router = APIRouter(prefix="/college", tags=["College Dashboard"])
college_user = require_roles("college")


def _college_students_query(db: Session, user: User):
    if not user.organization_name:
        raise HTTPException(status_code=403, detail="College account has no organization name")
    return db.query(User, StudentProfile).join(
        StudentProfile, StudentProfile.user_id == User.id
    ).filter(
        User.role == "student",
        func.lower(StudentProfile.college) == user.organization_name.strip().casefold(),
    )


@router.get("/dashboard")
def college_dashboard(db: Session = Depends(get_db), user: User = Depends(college_user)):
    rows = _college_students_query(db, user).all()
    student_ids = [student.id for student, _ in rows]
    if not student_ids:
        return {"student_count": 0, "department_count": 0, "project_count": 0,
                "achievement_count": 0, "certificate_count": 0, "pending_verifications": 0,
                "verified_certificates": 0}
    return {
        "student_count": len(student_ids),
        "department_count": len({profile.department for _, profile in rows if profile.department}),
        "project_count": db.query(StudentProject).filter(StudentProject.user_id.in_(student_ids)).count(),
        "achievement_count": db.query(StudentAchievement).filter(StudentAchievement.user_id.in_(student_ids)).count(),
        "certificate_count": db.query(StudentCertificate).filter(StudentCertificate.user_id.in_(student_ids)).count(),
        "pending_verifications": (
            db.query(StudentCertificate).filter(StudentCertificate.user_id.in_(student_ids), StudentCertificate.verification_status == "pending").count()
            + db.query(StudentAchievement).filter(StudentAchievement.user_id.in_(student_ids), StudentAchievement.verification_status == "pending").count()
        ),
        "verified_certificates": db.query(StudentCertificate).filter(
            StudentCertificate.user_id.in_(student_ids), StudentCertificate.verification_status == "approved"
        ).count(),
    }


@router.get("/students")
def list_college_students(
    q: str | None = Query(default=None, max_length=150),
    department: str | None = None,
    year: str | None = None,
    db: Session = Depends(get_db),
    user: User = Depends(college_user),
):
    query = _college_students_query(db, user)
    if q:
        pattern = f"%{q.strip()}%"
        query = query.filter(or_(User.full_name.ilike(pattern), User.email.ilike(pattern)))
    if department:
        query = query.filter(StudentProfile.department == department)
    if year:
        query = query.filter(StudentProfile.year == year)
    rows = query.order_by(User.full_name.asc()).all()
    results = [student_summary(db, student, profile) for student, profile in rows]
    if q:
        needle = q.strip().casefold()
        results = [item for item in results if needle in item["student_id"].casefold() or needle in (item.get("institution_student_id") or "").casefold() or needle in item["full_name"].casefold() or needle in item["email"].casefold()]
    return results


@router.get("/students/{student_identifier}/portfolio")
def college_student_portfolio(student_identifier: str, db: Session = Depends(get_db), user: User = Depends(college_user)):
    student = get_student_user(db, student_identifier)
    profile = ensure_college_student_access(db, user, student)
    return portfolio_payload(db, student, profile)


@router.get("/projects")
def college_projects(db: Session = Depends(get_db), user: User = Depends(college_user)):
    rows = _college_students_query(db, user).all()
    ids = [student.id for student, _ in rows]
    projects = db.query(StudentProject).filter(StudentProject.user_id.in_(ids)).order_by(StudentProject.created_at.desc()).all() if ids else []
    students = {student.id: student for student, _ in rows}
    return [{"id": item.id, "student_id": f"SB{item.user_id:03d}",
             "student_name": students[item.user_id].full_name, "title": item.title,
             "description": item.description, "technologies": item.technologies or [],
             "github_url": item.github_url, "demo_url": item.demo_url} for item in projects]


@router.get("/achievements")
def college_achievements(db: Session = Depends(get_db), user: User = Depends(college_user)):
    rows = _college_students_query(db, user).all()
    ids = [student.id for student, _ in rows]
    achievements = db.query(StudentAchievement).filter(StudentAchievement.user_id.in_(ids)).order_by(StudentAchievement.created_at.desc()).all() if ids else []
    students = {student.id: student for student, _ in rows}
    return [{"id": item.id, "student_id": f"SB{item.user_id:03d}",
             "student_name": students[item.user_id].full_name, "title": item.title,
             "category": item.category, "date": item.achieved_on.isoformat() if item.achieved_on else "",
             "description": item.description or "", "verification_status": item.verification_status,
             "verification_note": item.verification_note} for item in achievements]


@router.get("/certificates")
def college_certificates(
    verification_status: str | None = Query(default=None, pattern="^(pending|approved|rejected)$"),
    db: Session = Depends(get_db),
    user: User = Depends(college_user),
):
    rows = _college_students_query(db, user).all()
    ids = [student.id for student, _ in rows]
    query = db.query(StudentCertificate).filter(StudentCertificate.user_id.in_(ids)) if ids else db.query(StudentCertificate).filter(False)
    if verification_status:
        query = query.filter(StudentCertificate.verification_status == verification_status)
    certificates = query.order_by(StudentCertificate.uploaded_at.desc()).all()
    students = {student.id: student for student, _ in rows}
    return [{"id": item.id, "student_id": f"SB{item.user_id:03d}",
             "student_name": students[item.user_id].full_name, "title": item.title,
             "issuer": item.issuer, "issue_date": item.issue_date.isoformat() if item.issue_date else None,
             "original_filename": item.original_filename, "content_type": item.content_type,
             "verification_status": item.verification_status, "verification_note": item.verification_note,
             "file_url": f"/college/certificates/{item.id}/file"} for item in certificates]


@router.get("/verifications")
def list_verifications(
    verification_status: str | None = Query(default=None, pattern="^(pending|approved|rejected)$"),
    db: Session = Depends(get_db),
    user: User = Depends(college_user),
):
    rows = _college_students_query(db, user).all()
    ids = [student.id for student, _ in rows]
    students = {student.id: student for student, _ in rows}
    certificate_query = db.query(StudentCertificate).filter(StudentCertificate.user_id.in_(ids)) if ids else db.query(StudentCertificate).filter(False)
    achievement_query = db.query(StudentAchievement).filter(StudentAchievement.user_id.in_(ids)) if ids else db.query(StudentAchievement).filter(False)
    if verification_status:
        certificate_query = certificate_query.filter(StudentCertificate.verification_status == verification_status)
        achievement_query = achievement_query.filter(StudentAchievement.verification_status == verification_status)
    certificates = certificate_query.all()
    achievements = achievement_query.all()
    result = [{
        "id": f"CERT-{item.id}", "record_id": item.id, "type": "Certificate",
        "title": item.title, "student": students[item.user_id].full_name,
        "student_id": f"SB{item.user_id:03d}",
        "submitted_date": item.uploaded_at.isoformat() if item.uploaded_at else None,
        "status": item.verification_status,
    } for item in certificates]
    result.extend({
        "id": f"ACH-{item.id}", "record_id": item.id, "type": "Achievement",
        "title": item.title, "student": students[item.user_id].full_name,
        "student_id": f"SB{item.user_id:03d}",
        "submitted_date": item.created_at.isoformat() if item.created_at else None,
        "status": item.verification_status,
    } for item in achievements)
    return result


@router.get("/certificates/{certificate_id}/file")
def college_certificate_file(certificate_id: int, db: Session = Depends(get_db), user: User = Depends(college_user)):
    certificate = db.query(StudentCertificate).filter(StudentCertificate.id == certificate_id).first()
    if not certificate:
        raise HTTPException(status_code=404, detail="Certificate not found")
    student = db.query(User).filter(User.id == certificate.user_id, User.role == "student").first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    ensure_college_student_access(db, user, student)
    path = Path(certificate.storage_path).resolve()
    upload_root = Path(__import__("os").getenv("UPLOAD_DIR", str(Path(__file__).resolve().parents[1] / "uploads")))
    if not upload_root.is_absolute():
        upload_root = (Path(__file__).resolve().parents[1] / upload_root).resolve()
    if not path.is_file() or upload_root.resolve() not in path.parents:
        raise HTTPException(status_code=404, detail="Certificate file is unavailable")
    return FileResponse(path, media_type=certificate.content_type, filename=certificate.original_filename, content_disposition_type="inline")


@router.post("/certificates/{certificate_id}/verify")
def review_certificate(certificate_id: int, data: CertificateReview, db: Session = Depends(get_db), user: User = Depends(college_user)):
    certificate = db.query(StudentCertificate).filter(StudentCertificate.id == certificate_id).first()
    if not certificate:
        raise HTTPException(status_code=404, detail="Certificate not found")
    student = db.query(User).filter(User.id == certificate.user_id, User.role == "student").first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    ensure_college_student_access(db, user, student)
    certificate.verification_status = data.status
    certificate.verified_by = user.id
    certificate.verified_at = datetime.now(timezone.utc)
    certificate.verification_note = data.note
    db.commit()
    db.refresh(certificate)
    return {"id": certificate.id, "verification_status": certificate.verification_status,
            "verification_note": certificate.verification_note,
            "verified_at": certificate.verified_at.isoformat() if certificate.verified_at else None}


@router.post("/achievements/{achievement_id}/verify")
def review_achievement(achievement_id: int, data: CertificateReview, db: Session = Depends(get_db), user: User = Depends(college_user)):
    achievement = db.query(StudentAchievement).filter(StudentAchievement.id == achievement_id).first()
    if not achievement:
        raise HTTPException(status_code=404, detail="Achievement not found")
    student = db.query(User).filter(User.id == achievement.user_id, User.role == "student").first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    ensure_college_student_access(db, user, student)
    achievement.verification_status = data.status
    achievement.verified_by = user.id
    achievement.verified_at = datetime.now(timezone.utc)
    achievement.verification_note = data.note
    db.commit()
    db.refresh(achievement)
    return {"id": achievement.id, "verification_status": achievement.verification_status,
            "verification_note": achievement.verification_note,
            "verified_at": achievement.verified_at.isoformat() if achievement.verified_at else None}


@router.get("/students/{student_identifier}/rating")
def get_student_rating(student_identifier: str, db: Session = Depends(get_db), user: User = Depends(college_user)):
    student = get_student_user(db, student_identifier)
    ensure_college_student_access(db, user, student)
    row = db.query(CollegeStudentRating).filter(
        CollegeStudentRating.college_user_id == user.id,
        CollegeStudentRating.student_user_id == student.id,
    ).first()
    aggregate = db.query(func.avg(CollegeStudentRating.rating), func.count(CollegeStudentRating.id)).filter(
        CollegeStudentRating.student_user_id == student.id
    ).first()
    return {"rating": row.rating if row else None, "review": row.review if row else None,
            "average_rating": round(float(aggregate[0] or 0), 2), "rating_count": int(aggregate[1] or 0)}


@router.put("/students/{student_identifier}/rating")
def rate_student(student_identifier: str, data: StudentRatingCreate, db: Session = Depends(get_db), user: User = Depends(college_user)):
    student = get_student_user(db, student_identifier)
    ensure_college_student_access(db, user, student)
    row = db.query(CollegeStudentRating).filter(
        CollegeStudentRating.college_user_id == user.id,
        CollegeStudentRating.student_user_id == student.id,
    ).first()
    if row is None:
        row = CollegeStudentRating(college_user_id=user.id, student_user_id=student.id)
        db.add(row)
    row.rating = data.rating
    row.review = data.review
    db.commit()
    db.refresh(row)
    return {"id": row.id, "student_id": f"SB{student.id:03d}", "rating": row.rating, "review": row.review}
