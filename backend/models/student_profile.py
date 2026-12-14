
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey,
    JSON
)
from sqlalchemy.sql import func

from database.connection import Base


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True
    )

    phone = Column(String(20), nullable=True)
    location = Column(String(150), nullable=True)
    bio = Column(Text, nullable=True)

    college = Column(String(200), nullable=True)
    department = Column(String(150), nullable=True)
    course = Column(String(150), nullable=True)
    year = Column(String(50), nullable=True)

    skills = Column(JSON, nullable=False, default=list)

    linkedin = Column(String(500), nullable=True)
    github = Column(String(500), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )
