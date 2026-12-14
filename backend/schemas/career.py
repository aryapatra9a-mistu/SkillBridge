from typing import List, Optional
from pydantic import BaseModel, Field


class CareerMatchRequest(BaseModel):
    skill_ids: List[str] = Field(default_factory=list, max_length=200)
    skill_names: List[str] = Field(default_factory=list, max_length=200)


class CareerMatchResult(BaseModel):
    role_id: str
    role_name: str
    match_score: float
    matched_skill_ids: List[str]
    missing_essential_skill_ids: List[str]
    required_skill_count: int


class CareerMatchResponse(BaseModel):
    matches: List[CareerMatchResult]


class InterviewQuestionFilter(BaseModel):
    role_id: Optional[str] = None
    skill_id: Optional[str] = None
    difficulty: Optional[str] = None
