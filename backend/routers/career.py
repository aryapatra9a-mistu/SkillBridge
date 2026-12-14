from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from database.connection import get_db
from models.user import User
from models.student_profile import StudentProfile
from core.dependencies import require_roles
from core.dataset_service import load_dataset_bundle
from schemas.career import CareerMatchRequest

router = APIRouter(prefix="/career", tags=["Career Guidance"])
student_user = require_roles("student")


@router.get("/roles")
def list_career_roles(user: User = Depends(student_user)):
    data = load_dataset_bundle()
    return data["career_roles"]


@router.post("/match")
def career_match(
    request: CareerMatchRequest,
    db: Session = Depends(get_db),
    user: User = Depends(student_user),
):
    data = load_dataset_bundle()
    skills = data["skills"]
    skill_by_id = {item["skill_id"]: item for item in skills}
    skill_name_to_id = {item["skill_name"].strip().casefold(): item["skill_id"] for item in skills}
    supplied = set(request.skill_ids)
    supplied.update(skill_name_to_id[name.strip().casefold()] for name in request.skill_names if name.strip().casefold() in skill_name_to_id)

    if not supplied:
        profile = db.query(StudentProfile).filter(StudentProfile.user_id == user.id).first()
        if profile and profile.skills:
            for value in profile.skills:
                value = str(value).strip()
                if value in skill_by_id:
                    supplied.add(value)
                elif value.casefold() in skill_name_to_id:
                    supplied.add(skill_name_to_id[value.casefold()])
    unknown = supplied - set(skill_by_id)
    if unknown:
        raise HTTPException(status_code=422, detail=f"Unknown skill IDs: {sorted(unknown)}")
    if not supplied:
        return {"provided_skill_ids": [], "matches": []}

    results = []
    for role in data["career_roles"]:
        mappings = [item for item in data["role_mapping"] if item["role_id"] == role["role_id"]]
        total_weight = sum(int(item["weight"]) for item in mappings)
        matched = [item for item in mappings if item["skill_id"] in supplied]
        matched_weight = sum(int(item["weight"]) for item in matched)
        missing_essential = [item["skill_id"] for item in mappings if item["importance"] == "Essential" and item["skill_id"] not in supplied]
        results.append({
            "role_id": role["role_id"],
            "role_name": role["role_name"],
            "category": role["category"],
            "match_score": round(matched_weight / total_weight * 100, 2) if total_weight else 0,
            "matched_skill_ids": sorted(item["skill_id"] for item in matched),
            "missing_essential_skill_ids": sorted(missing_essential),
            # Keep the stable IDs for compatibility, and include catalogue-backed
            # labels so clients never need to duplicate the skill catalogue.
            "matched_skills": [
                {"skill_id": skill_id, "skill_name": skill_by_id.get(skill_id, {}).get("skill_name") or skill_id}
                for skill_id in sorted(item["skill_id"] for item in matched)
            ],
            "missing_essential_skills": [
                {"skill_id": skill_id, "skill_name": skill_by_id.get(skill_id, {}).get("skill_name") or skill_id}
                for skill_id in sorted(missing_essential)
            ],
            "required_skill_count": len(mappings),
            "entry_level_eligible": str(role["entry_level_eligible"]).lower() == "true",
        })
    results.sort(key=lambda item: (item["match_score"], -len(item["missing_essential_skill_ids"])), reverse=True)
    return {"provided_skill_ids": sorted(supplied), "matches": results[:10]}


@router.get("/roadmaps")
def list_roadmaps(role_id: str | None = Query(default=None, pattern="^CR(00[1-9]|0[12][0-9]|030)$"), user: User = Depends(student_user)):
    roadmaps = load_dataset_bundle()["learning_roadmaps"]
    if role_id:
        roadmaps = [item for item in roadmaps if item["role_id"] == role_id]
    return roadmaps


@router.get("/roadmaps/{role_id}")
def get_roadmap(role_id: str, user: User = Depends(student_user)):
    roadmaps = load_dataset_bundle()["learning_roadmaps"]
    for roadmap in roadmaps:
        if roadmap["role_id"] == role_id:
            return roadmap
    raise HTTPException(status_code=404, detail="Career roadmap not found")
