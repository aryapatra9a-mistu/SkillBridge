from sqlalchemy import (
    Column, Integer, String, Text, Date, DateTime, ForeignKey, JSON,
    Boolean, UniqueConstraint, CheckConstraint
)
from sqlalchemy.sql import func
from database.connection import Base


class StudentProject(Base):
    __tablename__ = "student_projects"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(180), nullable=False)
    description = Column(Text, nullable=False)
    technologies = Column(JSON, nullable=False, default=list)
    github_url = Column(String(500), nullable=True)
    demo_url = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class StudentAchievement(Base):
    __tablename__ = "student_achievements"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(180), nullable=False)
    category = Column(String(100), nullable=False)
    achieved_on = Column(Date, nullable=True)
    description = Column(Text, nullable=True)
    verification_status = Column(String(20), nullable=False, default="pending", index=True)
    verified_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    verified_at = Column(DateTime(timezone=True), nullable=True)
    verification_note = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    __table_args__ = (CheckConstraint("verification_status IN ('pending','approved','rejected')", name="ck_achievement_verification_status"),)


class StudentCertificate(Base):
    __tablename__ = "student_certificates"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(180), nullable=False)
    issuer = Column(String(180), nullable=False)
    issue_date = Column(Date, nullable=True)
    original_filename = Column(String(255), nullable=False)
    stored_filename = Column(String(255), nullable=False, unique=True)
    storage_path = Column(String(1000), nullable=False)
    content_type = Column(String(100), nullable=False)
    file_size = Column(Integer, nullable=False)
    verification_status = Column(String(20), nullable=False, default="pending", index=True)
    verified_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    verified_at = Column(DateTime(timezone=True), nullable=True)
    verification_note = Column(Text, nullable=True)
    uploaded_at = Column(DateTime(timezone=True), server_default=func.now())
    __table_args__ = (CheckConstraint("verification_status IN ('pending','approved','rejected')", name="ck_certificate_verification_status"),)


class CollegeStudentRating(Base):
    __tablename__ = "college_student_ratings"
    id = Column(Integer, primary_key=True, index=True)
    college_user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    student_user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    rating = Column(Integer, nullable=False)
    review = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    __table_args__ = (
        UniqueConstraint("college_user_id", "student_user_id", name="uq_college_student_rating"),
        CheckConstraint("rating >= 1 AND rating <= 5", name="ck_student_rating_range"),
    )


class SavedStudent(Base):
    __tablename__ = "recruiter_saved_students"
    id = Column(Integer, primary_key=True, index=True)
    recruiter_user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    student_user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    __table_args__ = (UniqueConstraint("recruiter_user_id", "student_user_id", name="uq_recruiter_saved_student"),)
