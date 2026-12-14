from fastapi import APIRouter, Depends, HTTPException, Query
from models.user import User
from core.dependencies import require_roles
from core.dataset_service import load_dataset_bundle

router = APIRouter(prefix="/interview", tags=["Interview Preparation"])
student_user = require_roles("student")


@router.get("/roles")
def interview_roles(user: User = Depends(student_user)):
    data = load_dataset_bundle()
    roles = {item["role_id"]: item["role_name"] for item in data["career_roles"]}
    counts = {}
    for item in data["interview_questions"]:
        counts[item["role_id"]] = counts.get(item["role_id"], 0) + 1
    return [{"role_id": role_id, "role_name": name, "question_count": counts.get(role_id, 0)} for role_id, name in sorted(roles.items())]


@router.get("/questions")
def list_interview_questions(
    role_id: str | None = Query(default=None, pattern="^CR(00[1-9]|0[12][0-9]|030)$"),
    skill_id: str | None = Query(default=None, pattern="^SK(00[1-9]|0[1-9][0-9]|1[0-9]{2}|200)$"),
    difficulty: str | None = Query(default=None, pattern="^(Beginner|Intermediate|Advanced)$"),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(student_user),
):
    questions = load_dataset_bundle()["interview_questions"]
    if role_id:
        questions = [item for item in questions if item["role_id"] == role_id]
    if skill_id:
        questions = [item for item in questions if item["skill_id"] == skill_id]
    if difficulty:
        questions = [item for item in questions if item["difficulty"] == difficulty]
    total = len(questions)
    return {"total": total, "limit": limit, "offset": offset, "items": questions[offset:offset + limit]}


@router.get("/questions/{question_id}")
def get_interview_question(question_id: str, user: User = Depends(student_user)):
    for item in load_dataset_bundle()["interview_questions"]:
        if item["question_id"] == question_id:
            return item
    raise HTTPException(status_code=404, detail="Interview question not found")
