
import os
import uuid
from datetime import date, datetime, timezone
from pathlib import Path

import cloudinary
import cloudinary.uploader
import cloudinary.utils

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    Form,
    status,
)
from fastapi.responses import FileResponse, RedirectResponse
from sqlalchemy.orm import Session

from database.connection import get_db
from models.user import User
from models.portfolio import (
    StudentProject,
    StudentAchievement,
    StudentCertificate,
)
from core.dependencies import require_roles
from core.portfolio_utils import portfolio_payload
from schemas.portfolio import (
    ProjectCreate,
    ProjectUpdate,
    AchievementCreate,
)


router = APIRouter(prefix="/student", tags=["Student Portfolio"])
student_user = require_roles("student")

MAX_UPLOAD_BYTES = int(
    os.getenv("MAX_UPLOAD_BYTES", str(10 * 1024 * 1024))
)

BACKEND_DIR = Path(__file__).resolve().parents[1]

UPLOAD_ROOT = Path(
    os.getenv("UPLOAD_DIR", str(BACKEND_DIR / "uploads"))
)

if not UPLOAD_ROOT.is_absolute():
    UPLOAD_ROOT = (BACKEND_DIR / UPLOAD_ROOT).resolve()


# ==================================================
# CLOUDINARY CONFIGURATION
# ==================================================

CLOUDINARY_STORAGE_PREFIX = "cloudinary://"


def configure_cloudinary():
    cloud_name = os.getenv("CLOUDINARY_CLOUD_NAME")
    api_key = os.getenv("CLOUDINARY_API_KEY")
    api_secret = os.getenv("CLOUDINARY_API_SECRET")

    if not all([cloud_name, api_key, api_secret]):
        return False

    cloudinary.config(
        cloud_name=cloud_name,
        api_key=api_key,
        api_secret=api_secret,
        secure=True,
    )

    return True


# ==================================================
# ALLOWED FILE TYPES
# ==================================================

ALLOWED_FILES = {
    ".pdf": ("application/pdf", b"%PDF-"),
    ".jpg": ("image/jpeg", b"\xff\xd8\xff"),
    ".jpeg": ("image/jpeg", b"\xff\xd8\xff"),
    ".png": ("image/png", b"\x89PNG\r\n\x1a\n"),
}


# ==================================================
# CERTIFICATE RESPONSE
# ==================================================

def certificate_payload(item):
    return {
        "id": item.id,
        "title": item.title,
        "issuer": item.issuer,
        "issue_date": (
            item.issue_date.isoformat()
            if item.issue_date
            else None
        ),
        "original_filename": item.original_filename,
        "content_type": item.content_type,
        "file_size": item.file_size,
        "verification_status": item.verification_status,
        "verification_note": item.verification_note,
        "uploaded_at": (
            item.uploaded_at.isoformat()
            if item.uploaded_at
            else None
        ),
        "file_url": f"/student/certificates/{item.id}/file",
    }


# ==================================================
# PROJECT ENDPOINTS
# ==================================================

@router.get("/projects")
def list_projects(
    db: Session = Depends(get_db),
    user: User = Depends(student_user),
):
    rows = (
        db.query(StudentProject)
        .filter(StudentProject.user_id == user.id)
        .order_by(StudentProject.created_at.desc())
        .all()
    )

    return [
        {
            "id": x.id,
            "title": x.title,
            "description": x.description,
            "technologies": x.technologies or [],
            "github_url": x.github_url,
            "demo_url": x.demo_url,
            "created_at": (
                x.created_at.isoformat()
                if x.created_at
                else None
            ),
        }
        for x in rows
    ]


@router.post(
    "/projects",
    status_code=status.HTTP_201_CREATED,
)
def create_project(
    data: ProjectCreate,
    db: Session = Depends(get_db),
    user: User = Depends(student_user),
):
    row = StudentProject(
        user_id=user.id,
        title=data.title.strip(),
        description=data.description.strip(),
        technologies=[
            x.strip()
            for x in data.technologies
            if x.strip()
        ],
        github_url=(
            str(data.github_url)
            if data.github_url
            else None
        ),
        demo_url=(
            str(data.demo_url)
            if data.demo_url
            else None
        ),
    )

    db.add(row)
    db.commit()
    db.refresh(row)

    return {
        "id": row.id,
        "title": row.title,
        "description": row.description,
        "technologies": row.technologies,
        "github_url": row.github_url,
        "demo_url": row.demo_url,
    }


@router.put("/projects/{project_id}")
def update_project(
    project_id: int,
    data: ProjectUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(student_user),
):
    row = (
        db.query(StudentProject)
        .filter(
            StudentProject.id == project_id,
            StudentProject.user_id == user.id,
        )
        .first()
    )

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Project not found",
        )

    for key, value in data.model_dump(exclude_unset=True).items():

        if key in {"github_url", "demo_url"}:
            value = str(value) if value else None

        if key == "technologies" and value is not None:
            value = [
                x.strip()
                for x in value
                if x.strip()
            ]

        setattr(row, key, value)

    db.commit()
    db.refresh(row)

    return {
        "id": row.id,
        "title": row.title,
        "description": row.description,
        "technologies": row.technologies,
        "github_url": row.github_url,
        "demo_url": row.demo_url,
    }


@router.delete(
    "/projects/{project_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_project(
    project_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(student_user),
):
    row = (
        db.query(StudentProject)
        .filter(
            StudentProject.id == project_id,
            StudentProject.user_id == user.id,
        )
        .first()
    )

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Project not found",
        )

    db.delete(row)
    db.commit()

    return None


# ==================================================
# ACHIEVEMENT ENDPOINTS
# ==================================================

@router.get("/achievements")
def list_achievements(
    db: Session = Depends(get_db),
    user: User = Depends(student_user),
):
    rows = (
        db.query(StudentAchievement)
        .filter(StudentAchievement.user_id == user.id)
        .order_by(StudentAchievement.created_at.desc())
        .all()
    )

    return [
        {
            "id": x.id,
            "title": x.title,
            "category": x.category,
            "date": (
                x.achieved_on.isoformat()
                if x.achieved_on
                else ""
            ),
            "description": x.description or "",
            "verification_status": x.verification_status,
            "verification_note": x.verification_note,
        }
        for x in rows
    ]


@router.post(
    "/achievements",
    status_code=status.HTTP_201_CREATED,
)
def create_achievement(
    data: AchievementCreate,
    db: Session = Depends(get_db),
    user: User = Depends(student_user),
):
    row = StudentAchievement(
        user_id=user.id,
        title=data.title.strip(),
        category=data.category.strip(),
        achieved_on=data.achieved_on,
        description=data.description,
    )

    db.add(row)
    db.commit()
    db.refresh(row)

    return {
        "id": row.id,
        "title": row.title,
        "category": row.category,
        "date": (
            row.achieved_on.isoformat()
            if row.achieved_on
            else ""
        ),
        "description": row.description or "",
        "verification_status": row.verification_status,
    }


@router.delete(
    "/achievements/{achievement_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_achievement(
    achievement_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(student_user),
):
    row = (
        db.query(StudentAchievement)
        .filter(
            StudentAchievement.id == achievement_id,
            StudentAchievement.user_id == user.id,
        )
        .first()
    )

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Achievement not found",
        )

    db.delete(row)
    db.commit()

    return None


# ==================================================
# CERTIFICATE LIST
# ==================================================

@router.get("/certificates")
def list_certificates(
    db: Session = Depends(get_db),
    user: User = Depends(student_user),
):
    rows = (
        db.query(StudentCertificate)
        .filter(StudentCertificate.user_id == user.id)
        .order_by(StudentCertificate.uploaded_at.desc())
        .all()
    )

    return [
        certificate_payload(x)
        for x in rows
    ]


# ==================================================
# UPLOAD CERTIFICATE TO CLOUDINARY
# ==================================================

@router.post(
    "/certificates",
    status_code=status.HTTP_201_CREATED,
)
async def upload_certificate(
    title: str = Form(min_length=2, max_length=180),
    issuer: str = Form(min_length=2, max_length=180),
    issue_date: date | None = Form(default=None),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: User = Depends(student_user),
):

    if not configure_cloudinary():
        raise HTTPException(
            status_code=503,
            detail="Cloudinary storage is not configured",
        )

    original_name = Path(
        file.filename or "certificate"
    ).name

    extension = Path(original_name).suffix.lower()

    allowed = ALLOWED_FILES.get(extension)

    if not allowed or file.content_type != allowed[0]:
        raise HTTPException(
            status_code=415,
            detail="Only PDF, JPG and PNG files are accepted",
        )

    content = await file.read(MAX_UPLOAD_BYTES + 1)

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Certificate file cannot be empty",
        )

    if len(content) > MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=413,
            detail="Certificate file must be no larger than 10 MB",
        )

    if not content.startswith(allowed[1]):
        raise HTTPException(
            status_code=415,
            detail="File content does not match its declared type",
        )

    public_id = (
        f"student_{user.id}/certificates/"
        f"{uuid.uuid4().hex}{extension}"
    )

    try:
        upload_result = cloudinary.uploader.upload(
            content,
            resource_type="raw",
            type="authenticated",
            public_id=public_id,
            overwrite=False,
        )

        stored_public_id = upload_result.get(
            "public_id",
            public_id,
        )

    except Exception as exc:
        import traceback

        print(
            "========== CLOUDINARY UPLOAD ERROR ==========",
            flush=True,
        )
        print(
            "Error type:",
            type(exc).__name__,
            flush=True,
        )
        print(
            "Error message:",
            str(exc),
            flush=True,
        )
        traceback.print_exc()
        print(
            "==============================================",
            flush=True,
        )

        raise HTTPException(
            status_code=502,
            detail="Certificate upload to cloud storage failed",
        )

    row = StudentCertificate(
        user_id=user.id,
        title=title.strip(),
        issuer=issuer.strip(),
        issue_date=issue_date,
        original_filename=original_name,
        stored_filename=stored_public_id,
        storage_path=(
            CLOUDINARY_STORAGE_PREFIX + stored_public_id
        ),
        content_type=allowed[0],
        file_size=len(content),
        verification_status="pending",
    )

    try:
        db.add(row)
        db.commit()
        db.refresh(row)

    except Exception:
        db.rollback()

        try:
            cloudinary.uploader.destroy(
                stored_public_id,
                resource_type="raw",
                type="authenticated",
            )
        except Exception as cleanup_exc:
            print(
                "Cloudinary cleanup error:",
                type(cleanup_exc).__name__,
                str(cleanup_exc),
                flush=True,
            )

        raise HTTPException(
            status_code=500,
            detail="Could not save certificate metadata",
        )

    return certificate_payload(row)


# ==================================================
# PREVIEW / DOWNLOAD CERTIFICATE
# ==================================================

@router.get("/certificates/{certificate_id}/file")
def get_certificate_file(
    certificate_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(student_user),
):

    row = (
        db.query(StudentCertificate)
        .filter(
            StudentCertificate.id == certificate_id,
            StudentCertificate.user_id == user.id,
        )
        .first()
    )

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Certificate not found",
        )

    # CLOUDINARY FILE
    if row.storage_path.startswith(CLOUDINARY_STORAGE_PREFIX):

        if not configure_cloudinary():
            raise HTTPException(
                status_code=503,
                detail="Cloudinary storage is not configured",
            )

        public_id = row.storage_path[
            len(CLOUDINARY_STORAGE_PREFIX):
        ]

        # Raw Cloudinary public IDs contain the extension.
        # Separate the extension for private_download_url.
        file_format = Path(
            row.original_filename
        ).suffix.lstrip(".").lower()

        download_public_id = public_id

        if file_format and public_id.lower().endswith(
            "." + file_format
        ):
            download_public_id = public_id[
                :-(len(file_format) + 1)
            ]

        # Signed URL expires after five minutes.
        expires_at = int(
            datetime.now(timezone.utc).timestamp()
        ) + 300

        try:
            signed_url = cloudinary.utils.private_download_url(
                download_public_id,
                file_format,
                resource_type="raw",
                type="authenticated",
                expires_at=expires_at,
            )

        except Exception as exc:
            print(
                "========== CLOUDINARY DOWNLOAD ERROR ==========",
                flush=True,
            )
            print(
                "Error type:",
                type(exc).__name__,
                flush=True,
            )
            print(
                "Error message:",
                str(exc),
                flush=True,
            )
            print(
                "===============================================",
                flush=True,
            )

            raise HTTPException(
                status_code=502,
                detail="Could not generate secure certificate URL",
            )

        return RedirectResponse(
            url=signed_url,
            status_code=302,
        )

    # BACKWARD COMPATIBILITY FOR OLD LOCAL FILES
    try:
        path = Path(row.storage_path).resolve()
        upload_root = UPLOAD_ROOT.resolve()

        if (
            not path.is_file()
            or upload_root not in path.parents
        ):
            raise HTTPException(
                status_code=404,
                detail="Certificate file is unavailable",
            )

        return FileResponse(
            path,
            media_type=row.content_type,
            filename=row.original_filename,
            content_disposition_type="inline",
        )

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=404,
            detail="Certificate file is unavailable",
        )


# ==================================================
# DELETE CERTIFICATE
# ==================================================

@router.delete(
    "/certificates/{certificate_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_certificate(
    certificate_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(student_user),
):

    row = (
        db.query(StudentCertificate)
        .filter(
            StudentCertificate.id == certificate_id,
            StudentCertificate.user_id == user.id,
        )
        .first()
    )

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Certificate not found",
        )

    if row.storage_path.startswith(CLOUDINARY_STORAGE_PREFIX):

        if not configure_cloudinary():
            raise HTTPException(
                status_code=503,
                detail="Cloudinary storage is not configured",
            )

        public_id = row.storage_path[
            len(CLOUDINARY_STORAGE_PREFIX):
        ]

        try:
            result = cloudinary.uploader.destroy(
                public_id,
                resource_type="raw",
                type="authenticated",
            )

            if result.get("result") not in {
                "ok",
                "not found",
            }:
                raise HTTPException(
                    status_code=502,
                    detail="Could not delete certificate from cloud storage",
                )

        except HTTPException:
            raise

        except Exception as exc:
            print(
                "Cloudinary deletion error:",
                type(exc).__name__,
                str(exc),
                flush=True,
            )

            raise HTTPException(
                status_code=502,
                detail="Cloudinary certificate deletion failed",
            )

    else:
        # Delete old locally stored certificate.
        try:
            path = Path(row.storage_path).resolve()
            upload_root = UPLOAD_ROOT.resolve()

            if (
                path.exists()
                and upload_root in path.parents
                and path.is_file()
            ):
                path.unlink(missing_ok=True)

        except Exception as exc:
            print(
                "Local certificate deletion error:",
                type(exc).__name__,
                str(exc),
                flush=True,
            )

            raise HTTPException(
                status_code=500,
                detail="Could not delete local certificate file",
            )

    db.delete(row)
    db.commit()

    return None


# ==================================================
# PORTFOLIO ENDPOINT
# ==================================================

@router.get("/portfolio")
def get_own_portfolio(
    db: Session = Depends(get_db),
    user: User = Depends(student_user),
):
    return portfolio_payload(db, user)
