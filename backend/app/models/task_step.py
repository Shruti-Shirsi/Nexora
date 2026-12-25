from sqlalchemy import Column, String, Text, Integer, Enum, JSON, TIMESTAMP, ForeignKey, func
from sqlalchemy.orm import relationship
import uuid
from app.core.database import Base


class TaskStep(Base):
    __tablename__ = "task_steps"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    task_id = Column(String(36), ForeignKey("tasks.id", ondelete="CASCADE"), nullable=False, index=True)
    agent_name = Column(String(100), nullable=False)
    step_number = Column(Integer, nullable=False)
    description = Column(Text, nullable=False)
    status = Column(
        Enum("pending", "in_progress", "completed", "failed", "skipped"),
        default="pending",
        nullable=False,
        index=True
    )
    output = Column(JSON, nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp(), nullable=False)

    # Relationships
    task = relationship("Task", back_populates="steps")

