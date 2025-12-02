from pydantic import BaseModel
from .wardrobe import ClothingItem
from .outfit import SavedOutfit, RecommendationHistory

# --- Base Schema ---
class UserBase(BaseModel):
    username: str

# --- Create Schema ---
# Used when a user is SIGNING UP passwords will be inputted normally then system will hash it.
class UserCreate(UserBase):
    password: str

# --- Read/Display Schema ---
class User(UserBase):
    id: int
    
    # --- Relationships ---
    wardrobe_items: list[ClothingItem] = []
    saved_outfits: list[SavedOutfit] = []
    history_entries: list[RecommendationHistory] = []

    class Config:
        from_attributes = True