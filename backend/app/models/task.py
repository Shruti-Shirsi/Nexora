from sqlalchemy import Column, String, Text, BigInteger, Enum, JSON, TIMESTAMP, ForeignKey, func
from sqlalchemy.orm import relationship
import uuid
from app.core.database import Base


class Task(Base):
    __tablename__ = "tasks"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(BigInteger, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    title = Column(String(255), nullable=False)
    instruction = Column(Text, nullable=False)
    task_mode = Column(Enum("Research", "Web Execution", "Hybrid"), default="Research", nullable=False)
    browser_mode = Column(Enum("Visible", "Background"), default="Background", nullable=False)
    category = Column(String(100), nullable=True)
    status = Column(
        Enum("pending", "planning", "running", "waiting_approval", "completed", "failed", "cancelled"),
        default="pending",
        nullable=False,
        index=True
    )
    research_status = Column(String(50), default="Complete", nullable=True)
    verification_status = Column(String(50), default="Verified", nullable=True)
    execution_plan = Column(JSON, nullable=True)
    result_summary = Column(Text, nullable=True)
    quality_metrics = Column(JSON, nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp(), nullable=False)
    updated_at = Column(
        TIMESTAMP,
        server_default=func.current_timestamp(),
        onupdate=func.current_timestamp(),
        nullable=False
    )
    completed_at = Column(TIMESTAMP, nullable=True)

    # Relationships
    user = relationship("User", back_populates="tasks")
    steps = relationship("TaskStep", back_populates="task", cascade="all, delete-orphan", order_by="TaskStep.step_number")
    logs = relationship("ActionLog", back_populates="task", cascade="all, delete-orphan", order_by="ActionLog.id")
    artifacts = relationship("Artifact", back_populates="task", cascade="all, delete-orphan")
    approvals = relationship("Approval", back_populates="task", cascade="all, delete-orphan")

