# SkillBridge

SkillBridge is a student career-development and recruitment platform with three account roles: student, college and recruiter. The application combines student portfolios, college verification, recruiter search, skill-based career matching, structured learning roadmaps and interview preparation.

## Technology

- Frontend: React, TypeScript, Vite and React Router.
- Backend: FastAPI, SQLAlchemy and Pydantic.
- Database: PostgreSQL in configured deployments; SQLite is supported for local tests.
- Authentication: JWT bearer tokens and Argon2 password hashing.
- File uploads: PDF, JPEG and PNG certificate files, with a 10 MB default limit and file-signature checks.
- Career data: generated SkillBridge CSV and JSON datasets bundled under `backend/data/`.

## Project layout

```text
SkillBridge/
├── backend/
│   ├── core/                 # Authentication, dataset and portfolio helpers
│   ├── data/                 # Bundled master and generated career datasets
│   ├── database/             # SQLAlchemy engine and session
│   ├── migrations/           # Existing-database migration SQL
│   ├── models/                # User, profile and portfolio models
│   ├── routers/               # Role-specific and career APIs
│   ├── schemas/               # Request and response validation
│   ├── tests/                 # API integration tests
│   ├── requirements.txt
│   └── .env.example
├── src/
│   ├── api/                   # Shared API client and endpoint functions
│   └── pages/                 # Student, college and recruiter screens
└── .env.example
```

## Setup

### 1. Backend

Use Python 3.11 or newer.

```bash
cd backend
python -m venv .venv
```

Activate the environment, then install dependencies:

```bash
# Windows PowerShell
.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# macOS/Linux
source .venv/bin/activate
pip install -r requirements.txt
```

Copy `backend/.env.example` to `backend/.env` and configure:

- `DATABASE_URL` (recommended), or the `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER` and `DB_PASSWORD` variables.
- `JWT_SECRET_KEY` with at least 32 random characters.
- `CORS_ORIGINS` for the frontend origins.
- `UPLOAD_DIR` for persistent certificate storage.
- `MAX_UPLOAD_BYTES` if a different upload limit is required.

For an existing PostgreSQL database, apply `backend/migrations/001_add_organization_name.sql` before deploying the updated application. New portfolio tables are created from the SQLAlchemy models at application startup.

Start the API from the `backend` directory:

```bash
uvicorn main:app --reload
```

API documentation is available at `/docs`; health check is `/health`.

### 2. Frontend

From the project root, copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to the backend URL.

```bash
npm ci
npm run dev
```

The Vite development server normally runs at `http://localhost:5173`.

## API surface

All protected routes require `Authorization: Bearer <access_token>`.

| Role | API group | Main endpoints |
|---|---|---|
| All | Authentication | `POST /auth/register`, `POST /auth/login` |
| Student | Profile and portfolio | `/student/profile`, `/student/portfolio` |
| Student | Projects | `/student/projects` |
| Student | Achievements | `/student/achievements` |
| Student | Certificates | `/student/certificates` and `/student/certificates/{id}/file` |
| Student | Career match | `POST /career/match`, `GET /career/roles` |
| Student | Roadmaps | `/career/roadmaps`, `/career/roadmaps/{role_id}` |
| Student | Learning content | `/learning/skills`, `/learning/skills/{skill_id}` and level endpoints |
| Student | Interview preparation | `/interview/roles`, `/interview/questions` |
| College | Dashboard and directory | `/college/dashboard`, `/college/students` |
| College | Portfolio records | `/college/projects`, `/college/certificates`, `/college/achievements` |
| College | Verification | `/college/verifications`, certificate and achievement verification endpoints |
| College | Student ratings | `/college/students/{student_id}/rating` |
| Recruiter | Student discovery | `/recruiter/students` with search and filter parameters |
| Recruiter | Saved students | `/recruiter/saved-students` |
| Recruiter | Portfolio view | `/recruiter/students/{student_id}/portfolio` |

Student identifiers returned by the API use the `SB001`-style format. College access is scoped to the institution name on the college account and the student's saved college profile. Recruiter search is available to authenticated recruiter accounts.

## Dataset integration

The generated data bundle is stored in `backend/data/`:

- `skills.csv`
- `career_roles.csv`
- `role_mapping.csv`
- `skill_learning_content.json`
- `learning_roadmaps.json`
- `interview_questions.json`

These files are copied from the validated DataSets project. If the source datasets change, regenerate and validate them in the DataSets repository, then replace the backend bundle with the corresponding outputs.

Career matching is a deterministic weighted comparison against the 450 role-skill mappings. It is not an external generative-AI or LLM integration. Roadmap skill hours come from the consolidated learning-content dataset and the existing learning-hour estimation engine.

## Testing

### Backend API tests

The API tests use an in-memory SQLite database and a test-only JWT secret. Run from `backend`:

```bash
# PowerShell
$env:DATABASE_URL = 'sqlite:///:memory:'
$env:JWT_SECRET_KEY = 'test-secret-key-that-is-at-least-thirty-two-characters-long'
$env:UPLOAD_DIR = "$env:TEMP\skillbridge-test-uploads"
python -m unittest discover -s tests -v
```

The tests cover registration/login, role permissions, student projects and achievements, certificate upload/download and verification, college student management and ratings, recruiter search and saved students, career matching, roadmaps, learning content and interview preparation.

### Dataset tests

Run the DataSets test suite from its repository:

```bash
python scripts/final_dataset_validation.py
python -m unittest discover -s tests -v
```

The generated final report is `reports/final_dataset_validation_report.json`.

## Security and deployment notes

- Do not commit `.env` files or production credentials.
- Use a unique, high-entropy `JWT_SECRET_KEY` in production.
- Configure a persistent database and persistent upload storage; the default upload directory is local to the backend.
- Restrict `CORS_ORIGINS` to the deployed frontend origin(s).
- Use HTTPS in production and configure database backups and upload retention.
- The included tests use SQLite; run staging integration tests against the intended PostgreSQL deployment before production release.
- The college portal only returns students whose profile college matches the college account's organization name.
- Uploaded certificate files are limited by size, extension, MIME type and file signature. Review the storage and malware-scanning requirements of the deployment environment.

## Current implementation status

The dataset deliverables are complete and validated. Backend APIs for all three roles and frontend connections to the student, college and recruiter workflows have been implemented. Backend API tests pass. A full Vite production build still needs to be run in an environment where the npm dependencies can be installed; this handover environment could not complete `npm ci` because package installation timed out. PostgreSQL deployment and end-to-end browser testing must be performed against the target deployment environment.
