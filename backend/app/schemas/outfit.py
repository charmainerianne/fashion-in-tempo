from pydantic import BaseModel
import datetime

# --- Base Schemas ---
class SavedOutfitBase(BaseModel):
    outfit_description: str
    note: str | None = None

class RecommendationHistoryBase(BaseModel):
    inputs_weather: str
    inputs_event: str
    inputs_style: str | None = None
    generated_recommendations: str # Store the raw JSON output from the AI

# --- Create Schemas ---
class SavedOutfitCreate(SavedOutfitBase):
    pass

class RecommendationHistoryCreate(RecommendationHistoryBase):
    pass

# --- Read/Display Schemas ---
class SavedOutfit(SavedOutfitBase):
    id: int
    user_id: int
    created_at: datetime.datetime

    class Config:
        orm_mode = True # Now `from_attributes = True` in Pydantic v2

class RecommendationHistory(RecommendationHistoryBase):
    id: int
    user_id: int
    created_at: datetime.datetime

    class Config:
        orm_mode = True # Now `from_attributes = True` in Pydantic v2