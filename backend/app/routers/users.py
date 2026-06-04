"""Users router — profile management."""
import logging
import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.database import get_db
from app.models.user import User
from app.schemas.user import UserOut, UserProfileUpdate
from app.routers.auth import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/users", tags=["users"])


@router.get("/profile", response_model=UserOut)
async def get_profile(
    current_user: User = Depends(get_current_user),
):
    """Get the current user's profile."""
    if not current_user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return UserOut.model_validate(current_user)


@router.put("/profile", response_model=UserOut)
async def update_profile(
    update: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Update user preferences."""
    if not current_user:
        raise HTTPException(status_code=401, detail="Not authenticated")

    if update.name is not None:
        current_user.name = update.name
    if update.preferred_language is not None:
        current_user.preferred_language = update.preferred_language
    if update.preferred_regions is not None:
        current_user.preferred_regions = update.preferred_regions
    if update.preferred_categories is not None:
        current_user.preferred_categories = update.preferred_categories

    await db.flush()
    return UserOut.model_validate(current_user)
