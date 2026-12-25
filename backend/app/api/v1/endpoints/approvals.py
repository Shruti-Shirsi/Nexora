from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.core.database import get_db
from app.models.approval import Approval

router = APIRouter()


@router.get("", summary="List human approvals")
def list_approvals(
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Approval)
    if status:
        query = query.filter(Approval.status == status)
    return query.order_by(desc(Approval.created_at)).all()


@router.post("/{approval_id}/approve", summary="Approve sensitive external action")
def approve_action(approval_id: str, db: Session = Depends(get_db)):
    appr = db.query(Approval).filter(Approval.id == approval_id).first()
    if not appr:
        raise HTTPException(status_code=404, detail="Approval request not found")

    appr.status = "approved"
    appr.approved_at = datetime.now()
    db.commit()
    return {"status": "approved", "id": approval_id}


@router.post("/{approval_id}/reject", summary="Reject sensitive external action")
def reject_action(approval_id: str, db: Session = Depends(get_db)):
    appr = db.query(Approval).filter(Approval.id == approval_id).first()
    if not appr:
        raise HTTPException(status_code=404, detail="Approval request not found")

    appr.status = "rejected"
    db.commit()
    return {"status": "rejected", "id": approval_id}

