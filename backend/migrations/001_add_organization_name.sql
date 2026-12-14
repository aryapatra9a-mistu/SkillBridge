-- Apply once to existing PostgreSQL installations before deploying backend v2.
ALTER TABLE users ADD COLUMN IF NOT EXISTS organization_name VARCHAR(200);

-- Student roll/registration ID is scoped to the institution.
ALTER TABLE users ADD COLUMN IF NOT EXISTS institution_student_id VARCHAR(100);
CREATE UNIQUE INDEX IF NOT EXISTS uq_users_org_student_id
    ON users (lower(organization_name), lower(institution_student_id))
    WHERE institution_student_id IS NOT NULL;
