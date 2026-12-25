import time
from typing import Generator, Dict, Any
from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from app.core.config import settings

# Create SQLAlchemy Engine
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=3600,
    pool_size=10,
    max_overflow=20,
    echo=False
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    """Dependency that provides a database session and safely closes it."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_database_connection() -> Dict[str, Any]:
    """Tests the MySQL database connection and returns latency and version."""
    start_time = time.time()
    try:
        with engine.connect() as connection:
            result = connection.execute(text("SELECT VERSION() AS version, DATABASE() AS db_name;"))
            row = result.fetchone()
            latency_ms = round((time.time() - start_time) * 1000, 2)
            return {
                "status": "connected",
                "database": row[1] if row else settings.DB_NAME,
                "version": row[0] if row else "unknown",
                "latency_ms": latency_ms,
                "error": None
            }
    except Exception as e:
        latency_ms = round((time.time() - start_time) * 1000, 2)
        return {
            "status": "disconnected",
            "database": settings.DB_NAME,
            "version": None,
            "latency_ms": latency_ms,
            "error": str(e)
        }

