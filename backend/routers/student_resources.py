import os
import uuid
from datetime import date
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from database.connection import get_db
from models.user import User
from models.portfolio import StudentProject, StudentAchievement, StudentCertificate
from core.dependencies import require_roles
from core.portfolio_utils import portfolio_payload
from schemas.portfolio import ProjectCreate, ProjectUpdate, AchievementCreate

router = APIRouter(prefix="/student", tags=["Student Portfolio"])
student_user = require_roles("student")
MAX_UPLOAD_BYTES = int(os.getenv("MAX_UPLOAD_BYTES", str(10 * 1024 * 1024)))
BACKEND_DIR = Path(__file__).resolve().parents[1]
UPLOAD_ROOT = Path(os.getenv("UPLOAD_DIR", str(BACKEND_DIR / "uploads")))
if not UPLOAD_ROOT.is_absolute():
    UPLOAD_ROOT = (BACKEND_DIR / UPLOAD_ROOT).resolve()
ALLOWED_FILES = {
    ".pdf": ("application/pdf", b"%PDF-"),
    ".jpg": ("image/jpeg", b"\xff\xd8\xff"),
    ".jpeg": ("image/jpeg", b"\xff\xd8\xff"),
    ".png": ("image/png", b"\x89PNG\r\n\x1a\n"),
}


def certificate_payload(item):
    return {
        "id": item.id, "title": item.title, "issuer": item.issuer,
        "issue_date": item.issue_date.isoformat() if item.issue_date else None,
        "original_filename": item.original_filename,
        "content_type": item.content_type, "file_size": item.file_size,
        "verification_status": item.verification_status,
        "verification_note": item.verification_note,
        "uploaded_at": item.uploaded_at.isoformat() if item.uploaded_at else None,
        "file_url": f"/student/certificates/{item.id}/file",
    }


@router.get("/projects")
def list_projects(db: Session = Depends(get_db), user: User = Depends(student_user)):
    rows = db.query(StudentProject).filter(StudentProject.user_id == user.id).order_by(StudentProject.created_at.desc()).all()
    return [{"id": x.id, "title": x.title, "description": x.description,
             "technologies": x.technologies or [], "github_url": x.github_url,
             "demo_url": x.demo_url, "created_at": x.created_at.isoformat() if x.created_at else None} for x in rows]


@router.post("/projects", status_code=status.HTTP_201_CREATED)
def create_project(data: ProjectCreate, db: Session = Depends(get_db), user: User = Depends(student_user)):
    row = StudentProject(user_id=user.id, title=data.title.strip(), description=data.description.strip(),
                         technologies=[x.strip() for x in data.technologies if x.strip()],
                         github_url=str(data.github_url) if data.github_url else None,
                         demo_url=str(data.demo_url) if data.demo_url else None)
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"id": row.id, "title": row.title, "description": row.description,
            "technologies": row.technologies, "github_url": row.github_url, "demo_url": row.demo_url}


@router.put("/projects/{project_id}")
def update_project(project_id: int, data: ProjectUpdate, db: Session = Depends(get_db), user: User = Depends(student_user)):
    row = db.query(StudentProject).filter(StudentProject.id == project_id, StudentProject.user_id == user.id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Project not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        if key in {"github_url", "demo_url"}:
            value = str(value) if value else None
        if key == "technologies" and value is not None:
            value = [x.strip() for x in value if x.strip()]
        setattr(row, key, value)
    db.commit()
    db.refresh(row)
    return {"id": row.id, "title": row.title, "description": row.description,
            "technologies": row.technologies, "github_url": row.github_url, "demo_url": row.demo_url}


@router.delete("/projects/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(project_id: int, db: Session = Depends(get_db), user: User = Depends(student_user)):
    row = db.query(StudentProject).filter(StudentProject.id == project_id, StudentProject.user_id == user.id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Project not found")
    db.delete(row)
    db.commit()
    return None


@router.get("/achievements")
def list_achievements(db: Session = Depends(get_db), user: User = Depends(student_user)):
    rows = db.query(StudentAchievement).filter(StudentAchievement.user_id == user.id).order_by(StudentAchievement.created_at.desc()).all()
    return [{"id": x.id, "title": x.title, "category": x.category,
             "date": x.achieved_on.isoformat() if x.achieved_on else "",
             "description": x.description or "", "verification_status": x.verification_status,
             "verification_note": x.verification_note} for x in rows]


@router.post("/achievements", status_code=status.HTTP_201_CREATED)
def create_achievement(data: AchievementCreate, db: Session = Depends(get_db), user: User = Depends(student_user)):
    row = StudentAchievement(user_id=user.id, title=data.title.strip(), category=data.category.strip(),
                             achieved_on=data.achieved_on, description=data.description)
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"id": row.id, "title": row.title, "category": row.category,
            "date": row.achieved_on.isoformat() if row.achieved_on else "", "description": row.description or "",
            "verification_status": row.verification_status}


@router.delete("/achievements/{achievement_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_achievement(achievement_id: int, db: Session = Depends(get_db), user: User = Depends(student_user)):
    row = db.query(StudentAchievement).filter(StudentAchievement.id == achievement_id, StudentAchievement.user_id == user.id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Achievement not found")
    db.delete(row)
    db.commit()
    return None


@router.get("/certificates")
def list_certificates(db: Session = Depends(get_db), user: User = Depends(student_user)):
    rows = db.query(StudentCertificate).filter(StudentCertificate.user_id == user.id).order_by(StudentCertificate.uploaded_at.desc()).all()
    return [certificate_payload(x) for x in rows]


@router.post("/certificates", status_code=status.HTTP_201_CREATED)
async def upload_certificate(
    title: str = Form(min_length=2, max_length=180),
    issuer: str = Form(min_length=2, max_length=180),
    issue_date: date | None = Form(default=None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: User = Depends(student_user),
):
    original_name = Path(file.filename or "certificate").name
    extension = Path(original_name).suffix.lower()
    allowed = ALLOWED_FILES.get(extension)
    if not allowed or file.content_type != allowed[0]:
        raise HTTPException(status_code=415, detail="Only PDF, JPG and PNG certificate files are accepted")
    content = await file.read(MAX_UPLOAD_BYTES + 1)
    if not content or len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Certificate file must be non-empty and no larger than 10 MB")
    if not content.startswith(allowed[1]):
        raise HTTPException(status_code=415, detail="File content does not match its declared type")

    stored_name = f"{uuid.uuid4().hex}{extension}"
    user_dir = UPLOAD_ROOT / f"student_{user.id}" / "certificates"
    user_dir.mkdir(parents=True, exist_ok=True)
    destination = user_dir / stored_name
    destination.write_bytes(content)
    row = StudentCertificate(
        user_id=user.id, title=title.strip(), issuer=issuer.strip(), issue_date=issue_date,
        original_filename=original_name, stored_filename=stored_name,
        storage_path=str(destination), content_type=allowed[0], file_size=len(content),
        verification_status="pending",
    )
    try:
        db.add(row)
        db.commit()
        db.refresh(row)
    except Exception:
        db.rollback()
        destination.unlink(missing_ok=True)
        raise HTTPException(status_code=500, detail="Could not save certificate metadata")
    return certificate_payload(row)


@router.get("/certificates/{certificate_id}/file")
def get_certificate_file(certificate_id: int, db: Session = Depends(get_db), user: User = Depends(student_user)):
    row = db.query(StudentCertificate).filter(StudentCertificate.id == certificate_id, StudentCertificate.user_id == user.id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Certificate not found")
    path = Path(row.storage_path).resolve()
    if not path.is_file() or UPLOAD_ROOT.resolve() not in path.parents:
        raise HTTPException(status_code=404, detail="Certificate file is unavailable")
    return FileResponse(path, media_type=row.content_type, filename=row.original_filename, content_disposition_type="inline")


@router.delete("/certificates/{certificate_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_certificate(certificate_id: int, db: Session = Depends(get_db), user: User = Depends(student_user)):
    row = db.query(StudentCertificate).filter(StudentCertificate.id == certificate_id, StudentCertificate.user_id == user.id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Certificate not found")
    path = Path(row.storage_path)
    db.delete(row)
    db.commit()
    if path.exists() and UPLOAD_ROOT.resolve() in path.resolve().parents:
        path.unlink(missing_ok=True)
    return None


@router.get("/portfolio")
def get_own_portfolio(db: Session = Depends(get_db), user: User = Depends(student_user)):
    return portfolio_payload(db, user)
