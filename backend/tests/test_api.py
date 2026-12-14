import os
import shutil
import sys
import unittest
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND))
os.environ.setdefault("DATABASE_URL", "sqlite:///:memory:")
os.environ.setdefault("JWT_SECRET_KEY", "test-secret-key-that-is-at-least-thirty-two-characters-long")
os.environ.setdefault("UPLOAD_DIR", "/tmp/skillbridge-test-uploads")

from fastapi.testclient import TestClient
from database.connection import Base, engine
from main import app


class TestSkillBridgeAPI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)
        cls.client.__enter__()

    @classmethod
    def tearDownClass(cls):
        cls.client.__exit__(None, None, None)
        shutil.rmtree(os.environ["UPLOAD_DIR"], ignore_errors=True)

    def setUp(self):
        Base.metadata.drop_all(bind=engine)
        Base.metadata.create_all(bind=engine)
        self.student = self._register("student", "student@example.com", None)
        self.college = self._register("college", "college@example.com", "Demo University")
        self.recruiter = self._register("recruiter", "recruiter@example.com", "Demo Hiring Ltd")
        self.student_headers = {"Authorization": f"Bearer {self.student['access_token']}"}
        self.college_headers = {"Authorization": f"Bearer {self.college['access_token']}"}
        self.recruiter_headers = {"Authorization": f"Bearer {self.recruiter['access_token']}"}
        response = self.client.put("/student/profile", headers=self.student_headers, json={
            "college": "Demo University", "department": "Computer Science",
            "course": "B.Tech CSE", "year": "2nd Year",
            "skills": ["SK001", "SK005", "SK016", "Python", "JavaScript"],
            "bio": "Student profile for API testing.",
        })
        self.assertEqual(response.status_code, 200, response.text)

    def _register(self, role, email, organization):
        response = self.client.post("/auth/register", json={
            "full_name": f"Test {role.title()}",
            "email": email,
            "password": "StrongPass123!",
            "role": role,
            "organization_name": organization,
        })
        self.assertEqual(response.status_code, 201, response.text)
        login = self.client.post("/auth/login", json={"email": email, "password": "StrongPass123!"})
        self.assertEqual(login.status_code, 200, login.text)
        return login.json()

    def test_student_institution_id_is_persisted_and_unique_per_college(self):
        first = self.client.post("/auth/register", json={
            "full_name": "Student Roll One", "email": "roll-one@example.com",
            "password": "StrongPass123!", "role": "student",
            "organization_name": "Example College", "institution_student_id": "CSE-46",
        })
        self.assertEqual(first.status_code, 201, first.text)
        self.assertEqual(first.json()["user"]["institution_student_id"], "CSE-46")
        login = self.client.post("/auth/login", json={"email": "roll-one@example.com", "password": "StrongPass123!"})
        self.assertEqual(login.status_code, 200)
        profile = self.client.get("/student/profile", headers={"Authorization": f"Bearer {login.json()['access_token']}"})
        self.assertEqual(profile.status_code, 200)
        self.assertEqual(profile.json()["profile"]["college"], "Example College")
        duplicate = self.client.post("/auth/register", json={
            "full_name": "Student Roll Duplicate", "email": "roll-two@example.com",
            "password": "StrongPass123!", "role": "student",
            "organization_name": "example college", "institution_student_id": "cse-46",
        })
        self.assertEqual(duplicate.status_code, 409)

    def test_authentication_and_role_permissions(self):
        no_auth = self.client.get("/student/projects")
        self.assertEqual(no_auth.status_code, 401)
        forbidden = self.client.get("/student/projects", headers=self.college_headers)
        self.assertEqual(forbidden.status_code, 403)
        self.assertEqual(self.client.get("/health").status_code, 200)

    def test_student_projects_achievements_and_portfolio(self):
        project = self.client.post("/student/projects", headers=self.student_headers, json={
            "title": "Portfolio API", "description": "A portfolio API integration project.",
            "technologies": ["React", "FastAPI"], "github_url": "https://github.com/example/project",
        })
        self.assertEqual(project.status_code, 201, project.text)
        project_id = project.json()["id"]
        self.assertEqual(len(self.client.get("/student/projects", headers=self.student_headers).json()), 1)
        achievement = self.client.post("/student/achievements", headers=self.student_headers, json={
            "title": "Hackathon Finalist", "category": "Competition", "description": "Reached the final round.",
        })
        self.assertEqual(achievement.status_code, 201, achievement.text)
        achievement_id = achievement.json()["id"]
        portfolio = self.client.get("/student/portfolio", headers=self.student_headers)
        self.assertEqual(portfolio.status_code, 200)
        self.assertEqual(len(portfolio.json()["projects"]), 1)
        self.assertEqual(len(portfolio.json()["achievements"]), 1)
        pending = self.client.get("/college/verifications", headers=self.college_headers)
        self.assertTrue(any(item["type"] == "Achievement" for item in pending.json()))
        review = self.client.post(f"/college/achievements/{achievement_id}/verify", headers=self.college_headers,
                                  json={"status": "approved", "note": "Achievement evidence reviewed."})
        self.assertEqual(review.status_code, 200, review.text)
        deleted = self.client.delete(f"/student/projects/{project_id}", headers=self.student_headers)
        self.assertEqual(deleted.status_code, 204)

    def test_certificate_upload_college_verification_and_download(self):
        files = {"file": ("certificate.pdf", b"%PDF-1.7\nMock certificate", "application/pdf")}
        data = {"title": "Python Certificate", "issuer": "Example Institute", "issue_date": "2026-12-01"}
        upload = self.client.post("/student/certificates", headers=self.student_headers, data=data, files=files)
        self.assertEqual(upload.status_code, 201, upload.text)
        certificate_id = upload.json()["id"]
        self.assertEqual(upload.json()["verification_status"], "pending")
        invalid_file = self.client.post("/student/certificates", headers=self.student_headers,
                                        data={"title": "Bad File", "issuer": "Test"},
                                        files={"file": ("bad.pdf", b"not a pdf", "application/pdf")})
        self.assertEqual(invalid_file.status_code, 415)
        listing = self.client.get("/college/verifications", headers=self.college_headers)
        self.assertEqual(listing.status_code, 200)
        self.assertEqual(len(listing.json()), 1)
        verify = self.client.post(f"/college/certificates/{certificate_id}/verify", headers=self.college_headers,
                                  json={"status": "approved", "note": "Verified for API test."})
        self.assertEqual(verify.status_code, 200, verify.text)
        self.assertEqual(verify.json()["verification_status"], "approved")
        download = self.client.get(f"/student/certificates/{certificate_id}/file", headers=self.student_headers)
        self.assertEqual(download.status_code, 200)
        self.assertTrue(download.content.startswith(b"%PDF-"))
        wrong_college = self._register("college", "other-college@example.com", "Other University")
        denied = self.client.post(f"/college/certificates/{certificate_id}/verify",
                                  headers={"Authorization": f"Bearer {wrong_college['access_token']}"},
                                  json={"status": "rejected"})
        self.assertEqual(denied.status_code, 404)

    def test_college_student_management_and_rating(self):
        students = self.client.get("/college/students?q=Test", headers=self.college_headers)
        self.assertEqual(students.status_code, 200)
        self.assertEqual(len(students.json()), 1)
        student_code = students.json()[0]["student_id"]
        portfolio = self.client.get(f"/college/students/{student_code}/portfolio", headers=self.college_headers)
        self.assertEqual(portfolio.status_code, 200)
        rating = self.client.put(f"/college/students/{student_code}/rating", headers=self.college_headers,
                                 json={"rating": 5, "review": "Strong student portfolio."})
        self.assertEqual(rating.status_code, 200)
        dashboard = self.client.get("/college/dashboard", headers=self.college_headers)
        self.assertEqual(dashboard.status_code, 200)
        self.assertEqual(dashboard.json()["student_count"], 1)

    def test_recruiter_search_saved_students_and_portfolio(self):
        search = self.client.get("/recruiter/students?skill=Python", headers=self.recruiter_headers)
        self.assertEqual(search.status_code, 200)
        self.assertEqual(len(search.json()), 1)
        student_code = search.json()[0]["student_id"]
        save = self.client.post(f"/recruiter/saved-students/{student_code}", headers=self.recruiter_headers)
        self.assertEqual(save.status_code, 201)
        saved = self.client.get("/recruiter/saved-students", headers=self.recruiter_headers)
        self.assertEqual(len(saved.json()), 1)
        portfolio = self.client.get(f"/recruiter/students/{student_code}/portfolio", headers=self.recruiter_headers)
        self.assertEqual(portfolio.status_code, 200)
        remove = self.client.delete(f"/recruiter/saved-students/{student_code}", headers=self.recruiter_headers)
        self.assertEqual(remove.status_code, 204)

    def test_career_match_roadmap_and_interview_preparation(self):
        match = self.client.post("/career/match", headers=self.student_headers, json={"skill_ids": ["SK001", "SK005", "SK016"]})
        self.assertEqual(match.status_code, 200, match.text)
        self.assertGreater(len(match.json()["matches"]), 0)
        # Every returned role must expose readable catalogue names for both
        # matched and missing skills while retaining the original ID arrays.
        from core.dataset_service import load_dataset_bundle
        catalogue = {item["skill_id"]: item["skill_name"] for item in load_dataset_bundle()["skills"]}
        for role_match in match.json()["matches"]:
            self.assertEqual(
                {item["skill_id"]: item["skill_name"] for item in role_match["matched_skills"]},
                {skill_id: catalogue[skill_id] for skill_id in role_match["matched_skill_ids"]},
            )
            self.assertEqual(
                {item["skill_id"]: item["skill_name"] for item in role_match["missing_essential_skills"]},
                {skill_id: catalogue[skill_id] for skill_id in role_match["missing_essential_skill_ids"]},
            )
        # Validate catalogue coverage for every role mapping, not only the
        # first role selected in the UI.
        bundle = load_dataset_bundle()
        self.assertTrue(all(item["skill_id"] in catalogue for item in bundle["role_mapping"]))
        roadmap = self.client.get("/career/roadmaps/CR001", headers=self.student_headers)
        self.assertEqual(roadmap.status_code, 200)
        self.assertEqual(roadmap.json()["role_id"], "CR001")
        all_roadmaps = self.client.get("/career/roadmaps", headers=self.student_headers)
        self.assertEqual(len(all_roadmaps.json()), 30)
        questions = self.client.get("/interview/questions?role_id=CR001&difficulty=Beginner", headers=self.student_headers)
        self.assertEqual(questions.status_code, 200)
        self.assertEqual(questions.json()["total"], 3)
        question_page = self.client.get("/interview/questions?limit=100&offset=0", headers=self.student_headers)
        self.assertEqual(question_page.json()["total"], 300)
        self.assertEqual(len(question_page.json()["items"]), 100)
        roles = self.client.get("/interview/roles", headers=self.student_headers)
        self.assertEqual(len(roles.json()), 30)
        learning = self.client.get("/learning/skills?limit=200", headers=self.student_headers)
        self.assertEqual(learning.status_code, 200)
        self.assertEqual(learning.json()["total"], 200)
        curriculum = self.client.get("/learning/skills/SK001", headers=self.student_headers)
        self.assertEqual(curriculum.status_code, 200)
        self.assertEqual(set(curriculum.json()["learning_levels"]), {"Beginner", "Intermediate", "Advanced"})


if __name__ == "__main__":
    unittest.main()
