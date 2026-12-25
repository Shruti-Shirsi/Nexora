from sqlalchemy import Column, BigInteger, String, Text, Enum, JSON, TIMESTAMP, ForeignKey, func
from sqlalchemy.orm import relationship
from app.core.database import Base


class ActionLog(Base):
    __tablename__ = "action_logs"

    id = Column(BigInteger, primary_key=True, autoincrement=True, index=True)
    task_id = Column(String(36), ForeignKey("tasks.id", ondelete="CASCADE"), nullable=False, index=True)
    agent_name = Column(String(100), nullable=False, index=True)
    action_type = Column(String(100), nullable=False)
    action_description = Column(Text, nullable=False)
    action_status = Column(
        Enum("started", "running", "success", "warning", "failed"),
        default="started",
        nullable=False
    )
    evidence = Column(JSON, nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp(), nullable=False, index=True)

    # Relationships
    task = relationship("Task", back_populates="logs")

