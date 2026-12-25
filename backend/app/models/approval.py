from sqlalchemy import Column, String, Text, Enum, TIMESTAMP, ForeignKey, func
from sqlalchemy.orm import relationship
import uuid
from app.core.database import Base


class Approval(Base):
    __tablename__ = "approvals"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    task_id = Column(String(36), ForeignKey("tasks.id", ondelete="CASCADE"), nullable=False, index=True)
    action_description = Column(Text, nullable=False)
    status = Column(Enum("pending", "approved", "rejected"), default="pending", nullable=False, index=True)
    approved_at = Column(TIMESTAMP, nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.current_timestamp(), nullable=False)

    # Relationships
    task = relationship("Task", back_populates="approvals")

