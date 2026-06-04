"""Alerts router."""
import logging
import uuid
from typing import Optional
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, desc

from app.database import get_db
from app.models.alert import Alert
from app.schemas.chat import AlertOut

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/alerts", tags=["alerts"])


@router.get("", response_model=dict)
async def get_alerts(
    user_id: Optional[str] = Query(None),
    unread_only: bool = Query(False),
    limit: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    """Get alerts for a user or system-wide breaking news alerts."""
    filters = []
    if user_id:
        try:
            filters.append(Alert.user_id == uuid.UUID(user_id))
        except ValueError:
            pass
    if unread_only:
        filters.append(Alert.is_read == False)

    q = (
        select(Alert)
        .where(and_(*filters) if filters else True)
        .order_by(desc(Alert.created_at))
        .limit(limit)
    )
    result = await db.execute(q)
    alerts = result.scalars().all()

    return {
        "alerts": [
            {
                "id": str(a.id),
                "user_id": str(a.user_id) if a.user_id else None,
                "article_id": str(a.article_id) if a.article_id else None,
                "alert_type": a.alert_type,
                "title": a.title,
                "message": a.message,
                "is_read": a.is_read,
                "created_at": str(a.created_at),
            }
            for a in alerts
        ]
    }


@router.put("/{alert_id}/read")
async def mark_alert_read(
    alert_id: str,
    db: AsyncSession = Depends(get_db),
):
    """Mark an alert as read."""
    try:
        uid = uuid.UUID(alert_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid alert ID")

    result = await db.execute(select(Alert).where(Alert.id == uid))
    alert = result.scalar_one_or_none()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.is_read = True
    await db.flush()
    return {"status": "marked as read"}
