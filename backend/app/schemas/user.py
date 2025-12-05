from pydantic import BaseModel, EmailStr
from typing import Optional
from .wardrobe import ClothingItem
from .outfit import SavedOutfit, RecommendationHistory
from datetime import datetime

# Base Schema
class UserBase(BaseModel):
    email: Optional[EmailStr] = None
    username: str

# Create Schema
# Used when a user is SIGNING UP passwords will be inputted normally then system will hash it.
class UserCreate(UserBase):
    password: str
    email: EmailStr
    avatar_url: Optional[str] = None

class UserUpdate(BaseModel):
    username: Optional[str] = None
    avatar_url: Optional[str] = None
    email: Optional[EmailStr] = None
    bio: Optional[str] = None

class UserPasswordUpdate(BaseModel):
    current_password: str
    new_password: str

# Read/Display Schema
class User(UserBase):
    id: int
    # is_active: bool
    avatar_url: Optional[str]= None
    bio: Optional[str] = None
    created_at: Optional[datetime] = None
    
    # --- Relationships ---
    wardrobe_items: list[ClothingItem] = []
    saved_outfits: list[SavedOutfit] = []
    history_entries: list[RecommendationHistory] = []

    class Config:
        from_attributes = True