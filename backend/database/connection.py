import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.engine import URL
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy.pool import StaticPool

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
if DATABASE_URL:
    if DATABASE_URL.startswith("postgres://"):
        DATABASE_URL = "postgresql+psycopg://" + DATABASE_URL[len("postgres://"):]
    elif DATABASE_URL.startswith("postgresql://"):
        DATABASE_URL = "postgresql+psycopg://" + DATABASE_URL[len("postgresql://"):]
else:
    host = os.getenv("DB_HOST")
    if host:
        DATABASE_URL = URL.create(
            "postgresql+psycopg",
            username=os.getenv("DB_USER", ""),
            password=os.getenv("DB_PASSWORD", ""),
            host=host,
            port=int(os.getenv("DB_PORT", "5432")),
            database=os.getenv("DB_NAME", "skillbridge"),
        )
    else:
        DATABASE_URL = "sqlite:///./skillbridge.db"

engine_options = {"pool_pre_ping": True}
if str(DATABASE_URL).startswith("sqlite"):
    engine_options.pop("pool_pre_ping", None)
    engine_options["connect_args"] = {"check_same_thread": False}
    if str(DATABASE_URL) in {"sqlite://", "sqlite:///:memory:"}:
        engine_options["poolclass"] = StaticPool

engine = create_engine(DATABASE_URL, **engine_options)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
