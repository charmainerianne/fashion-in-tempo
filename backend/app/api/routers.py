from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.ai_services import generate_outfit_recommendation
from app.models import wardrobe, user, outfit

# Import the Pydantic schemas we'll use for this endpoint
from app.schemas.outfit import RecommendationHistoryCreate
from pydantic import BaseModel

# We need a new schema just for the *input* of this request
class OutfitGenerationRequest(BaseModel):
    event_type: str
    aesthetic_preference: str | None = None
    manual_weather_input: str # For now, we'll keep it simple
    # In the future, to add: user_id: int

router = APIRouter()

@router.post("/generate-outfit")
def get_recommendation(
    request: OutfitGenerationRequest,
    db: Session = Depends(get_db)
):
    """
    The main endpoint to generate outfit recommendations.
    """

    # --- 1. Get User's Wardrobe ---
    # For now, we'll just get ALL items in the DB.
    # Later, you'll filter this by user_id
    wardrobe_items = db.query(wardrobe.ClothingItem).all()
    if not wardrobe_items:
        # You can't make an outfit with no clothes!
        raise HTTPException(status_code=404, detail="No items in wardrobe.")

    # Format the wardrobe list for the AI
    wardrobe_list = [f"{item.name} ({item.category}, {item.style})" for item in wardrobe_items]

    # --- 2. Call the AI Service ---
    ai_response_json = generate_outfit_recommendation(
        wardrobe=wardrobe_list,
        weather=request.manual_weather_input,
        event=request.event_type,
        style=request.aesthetic_preference
    )

    if not ai_response_json:
        raise HTTPException(status_code=500, detail="Failed to get AI recommendation.")

    # --- 3. Save to History (Optional but good) ---
    # You'll need to create this model & logic
    # history_entry = RecommendationHistoryCreate(
    #     inputs_weather=request.manual_weather_input,
    #     inputs_event=request.event_type,
    #     inputs_style=request.aesthetic_preference,
    #     generated_recommendations=ai_response_json,
    #     user_id=1 # Hardcoded for now
    # )
    # ... (add to db and commit) ...


    # --- 4. Return the AI's response to the frontend ---
    # The response is already a JSON string, which is perfect.
    return ai_response_json

# You will also add your other endpoints here
# (e.g., for adding/viewing wardrobe items)