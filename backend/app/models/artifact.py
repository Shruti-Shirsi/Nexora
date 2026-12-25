from sqlalchemy import Column, String, TIMESTAMP, ForeignKey, func
from sqlalchemy.orm import relationship
import uuid
from app.core.database import Base


class Artifact(Base):
    __tablename__ = "artifacts"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    task_id = Column(String(36), ForeignKey("tasks.id", ondelete="CASCADE"), nullable=False, index=True)
    file_name = Column(String(255), nullable=False)
    file_type = Column(String(50), nullable=False)  # pdf, xlsx, docx, csv, png, etc.
    file_path = Column(String(500), nullable=False)
    writing_style = Column(String(50), default="Simple")
    file_size = Column(String(50), default="0")
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp(), nullable=False)

    # Relationships
    task = relationship("Task", back_populates="artifacts")

