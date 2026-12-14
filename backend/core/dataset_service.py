import csv
import json
from functools import lru_cache
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parents[1] / "data"


@lru_cache(maxsize=1)
def load_dataset_bundle():
    def read_json(name):
        path = DATA_DIR / name
        if not path.is_file():
            raise RuntimeError(f"Required SkillBridge dataset is missing: {name}")
        return json.loads(path.read_text(encoding="utf-8"))

    def read_csv(name):
        path = DATA_DIR / name
        if not path.is_file():
            raise RuntimeError(f"Required SkillBridge dataset is missing: {name}")
        with path.open("r", encoding="utf-8-sig", newline="") as handle:
            return list(csv.DictReader(handle))

    return {
        "skills": read_csv("skills.csv"),
        "career_roles": read_csv("career_roles.csv"),
        "role_mapping": read_csv("role_mapping.csv"),
        "skill_learning_content": read_json("skill_learning_content.json"),
        "learning_roadmaps": read_json("learning_roadmaps.json"),
        "interview_questions": read_json("interview_questions.json"),
    }
