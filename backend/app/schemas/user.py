"""Pydantic schemas for users and auth."""
from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional, List
import uuid


class UserRegister(BaseModel):
    email: str
    password: str
    name: Optional[str] = None


class UserLogin(BaseModel):
    email: str
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    email: Optional[str] = None
    name: Optional[str] = None
    preferred_language: str = "en"
    preferred_regions: List[str] = []
    preferred_categories: List[str] = []


class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    preferred_language: Optional[str] = None
    preferred_regions: Optional[List[str]] = None
    preferred_categories: Optional[List[str]] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut
