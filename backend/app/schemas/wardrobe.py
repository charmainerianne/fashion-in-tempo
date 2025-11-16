from pydantic import BaseModel

# --- Base Schema ---
# This has the common fields for both creating and reading.
class ClothingItemBase(BaseModel):
    name: str
    category: str
    style: str | None = None
    color: str | None = None

# --- Create Schema ---
# Used when the user is ADDING a new item to their wardrobe.
# It inherits all fields from ClothingItemBase.
class ClothingItemCreate(ClothingItemBase):
    pass  # No new fields needed

# --- Read/Display Schema ---
# Used when READING an item from the database.
# It includes the 'id' and has orm_mode = True.
class ClothingItem(ClothingItemBase):
    id: int
    owner_id: int # We also want to know who owns it

    class Config:
        orm_mode = True # Now `from_attributes = True` in Pydantic v2