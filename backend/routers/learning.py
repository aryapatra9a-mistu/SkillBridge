from fastapi import APIRouter, Depends, HTTPException, Query
from models.user import User
from core.dependencies import require_roles
from core.dataset_service import load_dataset_bundle

router = APIRouter(prefix="/learning", tags=["Learning Content"])
student_user = require_roles("student")
LEVELS = {"Beginner", "Intermediate", "Advanced"}


@router.get("/skills")
def list_learning_skills(
    q: str | None = Query(default=None, max_length=150),
    category: str | None = Query(default=None, max_length=100),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(student_user),
):
    data = load_dataset_bundle()
    records = data["skill_learning_content"]
    if q:
        needle = q.strip().casefold()
        records = [item for item in records if needle in item["skill_name"].casefold() or needle in item["skill_id"].casefold()]
    if category:
        records = [item for item in records if item["category"].casefold() == category.strip().casefold()]
    total = len(records)
    return {"total": total, "limit": limit, "offset": offset, "items": records[offset:offset + limit]}


@router.get("/skills/{skill_id}")
def get_learning_skill(skill_id: str, user: User = Depends(student_user)):
    for item in load_dataset_bundle()["skill_learning_content"]:
        if item["skill_id"] == skill_id:
            return item
    raise HTTPException(status_code=404, detail="Skill curriculum not found")


@router.get("/skills/{skill_id}/levels/{level}")
def get_learning_level(skill_id: str, level: str, user: User = Depends(student_user)):
    if level not in LEVELS:
        raise HTTPException(status_code=422, detail="Level must be Beginner, Intermediate or Advanced")
    for item in load_dataset_bundle()["skill_learning_content"]:
        if item["skill_id"] == skill_id:
            return {"skill_id": skill_id, "skill_name": item["skill_name"], "category": item["category"],
                    "level": level, **item["learning_levels"][level]}
    raise HTTPException(status_code=404, detail="Skill curriculum not found")
