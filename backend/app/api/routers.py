from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.ai_services import generate_outfit_recommendation
from app.models import wardrobe, user, outfit
from app.schemas.outfit import RecommendationHistoryCreate, RecommendationHistory
from pydantic import BaseModel
from app.api.auth import oauth2_scheme
from jose import jwt, JWTError
from app.core.security import SECRET_KEY, ALGORITHM

# Schema for the input request
class OutfitGenerationRequest(BaseModel):
    event_type: str
    aesthetic_preference: str | None = None
    manual_weather_input: str 

router = APIRouter()

# --- Helper to get current user from token ---
def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    # This uses 'user.User' which requires the import from app.models
    user_record = db.query(user.User).filter(user.User.username == username).first()
    if user_record is None:
        raise credentials_exception
    return user_record

# --- GET HISTORY ENDPOINT ---
@router.get("/history", response_model=list[RecommendationHistory])
def get_history(current_user: user.User = Depends(get_current_user), db: Session = Depends(get_db)):
    """
    Fetch the recommendation history for the logged-in user.
    """
    history_items = db.query(outfit.RecommendationHistory).filter(
        outfit.RecommendationHistory.user_id == current_user.id
    ).order_by(outfit.RecommendationHistory.created_at.desc()).all()
    
    return history_items

# --- GENERATE OUTFIT ENDPOINT ---
@router.post("/generate-outfit")
def get_recommendation(
    request: OutfitGenerationRequest,
    db: Session = Depends(get_db),
    current_user: user.User = Depends(get_current_user)
):
    """
    Generate outfit and SAVE it to history.
    """
    
    # Get User's Wardrobe
    wardrobe_items = db.query(wardrobe.ClothingItem).all()

    # Fallback if wardrobe is empty
    wardrobe_list = []
    if not wardrobe_items:
         print("User has no clothes! Sending empty list to AI.")
         wardrobe_list = ["Blue Jeans", "White T-Shirt", "Black Jacket"]
    else:
         wardrobe_list = [f"{item.name} ({item.category}, {item.style})" for item in wardrobe_items]
    
    # Call AI Service
    ai_response_json = generate_outfit_recommendation(
        wardrobe=wardrobe_list,
        weather=request.manual_weather_input,
        event=request.event_type,
        style=request.aesthetic_preference
    )
    
    if not ai_response_json:
        raise HTTPException(status_code=500, detail="Failed to get AI recommendation.")
        
    # SAVE TO DATABASE
    new_history = outfit.RecommendationHistory(
        inputs_weather=request.manual_weather_input,
        inputs_event=request.event_type,
        inputs_style=request.aesthetic_preference,
        generated_recommendations=ai_response_json, 
        user_id=current_user.id
    )
    db.add(new_history)
    db.commit()
    db.refresh(new_history)
    
    return ai_response_json