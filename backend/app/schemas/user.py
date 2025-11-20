from pydantic import BaseModel
from .wardrobe import ClothingItem # Import the schema we just made
from .outfit import SavedOutfit, RecommendationHistory # We'll make these next

# --- Base Schema ---
class UserBase(BaseModel):
    username: str

# --- Create Schema ---
# Used when a user is SIGNING UP.
class UserCreate(UserBase):
    password: str # We accept a plain password, then we'll hash it

# --- Read/Display Schema ---
# Used when displaying user info (e.g., for a profile page)
class User(UserBase):
    id: int
    
    # --- Relationships ---
    # When we get a user, we can also get their full wardrobe
    # and saved outfits, which will be lists of those schema types.
    wardrobe_items: list[ClothingItem] = []
    saved_outfits: list[SavedOutfit] = []
    history_entries: list[RecommendationHistory] = []

    class Config:
        orm_mode = True # Now `from_attributes = True` in Pydantic v2