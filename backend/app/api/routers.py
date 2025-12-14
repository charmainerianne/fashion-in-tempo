from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from fastapi.security import OAuth2PasswordBearer
from fastapi.responses import Response
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.ai_services import generate_fashion_chat_response, generate_outfit_image
from app.models import wardrobe, user, outfit, chat
from app.models.outfit import SavedOutfit
from app.schemas import user as user_schema
from app.schemas.outfit import RecommendationHistory
from pydantic import BaseModel
from app.api.auth import oauth2_scheme
from jose import jwt, JWTError
from app.core.security import get_password_hash, verify_password, SECRET_KEY, ALGORITHM
from typing import List, Any, Optional
from sqlalchemy.sql import func
import json

# Schemas
class ChatMessageSchema(BaseModel):
    role: str
    content: Any 

class ChatRequest(BaseModel):
    session_id: Optional[int] = None 
    message: str 
    event_type: str | None = None
    aesthetic_preference: str | None = None
    manual_weather_input: str | None = None

router = APIRouter()

# Get Current User (For History/Sessions)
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
    
    user_record = db.query(user.User).filter(user.User.username == username).first()
    if user_record is None:
        raise credentials_exception
    return user_record

# Get Optional User (For Guest Chat)
oauth2_scheme_optional = OAuth2PasswordBearer(tokenUrl="token", auto_error=False)

def get_optional_current_user(token: str = Depends(oauth2_scheme_optional), db: Session = Depends(get_db)):
    if not token:
        return None
    
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            return None
    except JWTError:
        return None
    
    return db.query(user.User).filter(user.User.username == username).first()


# GET SESSION HISTORY (Needs Login)
@router.get("/sessions")
def get_sessions(current_user: user.User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get a list of all chat sessions for the sidebar."""
    return db.query(chat.ChatSession).filter(
        chat.ChatSession.user_id == current_user.id
    ).order_by(chat.ChatSession.updated_at.desc()).all()


# GET MESSAGES FOR A SESSION (Needs Login)
@router.get("/sessions/{session_id}/messages")
def get_session_messages(session_id: int, current_user: user.User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get full conversation history for a specific session."""
    session = db.query(chat.ChatSession).filter(
        chat.ChatSession.id == session_id,
        chat.ChatSession.user_id == current_user.id
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return session.messages


# CHAT ENDPOINT (Works for Guests & Users)
@router.post("/chat")
def chat_with_stylist(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: user.User | None = Depends(get_optional_current_user)
):
    session = None
    history_dicts = []
    wardrobe_list = []

    # REGISTERED USER LOGIC (With DB History)
    if current_user:
        if request.session_id:
            session = db.query(chat.ChatSession).filter(chat.ChatSession.id == request.session_id).first()
        
        if not session:
            title = f"{request.event_type} - {request.aesthetic_preference}" if request.event_type else "New Chat"
            session = chat.ChatSession(user_id=current_user.id, title=title)
            db.add(session)
            db.commit()
            db.refresh(session)

        user_msg = chat.ChatMessage(session_id=session.id, role="user", content=request.message)
        db.add(user_msg)
        db.commit()

        # Build Context for AI
        history_objs = db.query(chat.ChatMessage).filter(chat.ChatMessage.session_id == session.id).order_by(chat.ChatMessage.id.asc()).all()
        
        for msg in history_objs:
            content_str = str(msg.content)
            history_dicts.append({"role": msg.role, "content": content_str})

        wardrobe_items = db.query(wardrobe.ClothingItem).all()
        wardrobe_list = [f"{item.name} ({item.category})" for item in wardrobe_items] if wardrobe_items else ["Blue Jeans", "White T-Shirt"]

    #  GUEST LOGIC (No DB History)
    else:
        history_dicts = [{"role": "user", "content": request.message}]
        wardrobe_list = ["Generic Basic Wardrobe", "T-Shirts", "Jeans", "Formal Dress", "Sneakers", "Heels"]

    # SHARED AI LOGIC
    if len(history_dicts) == 1 and request.event_type:
         history_dicts[0]['content'] = f"Context: Event={request.event_type}, Style={request.aesthetic_preference}, Weather={request.manual_weather_input}. User Request: {request.message}"

    # Call AI
    ai_response_str = generate_fashion_chat_response(history=history_dicts, wardrobe=wardrobe_list)
    
    if not ai_response_str:
        raise HTTPException(status_code=500, detail="AI Error")

    # Parse JSON
    try:
        ai_content_json = json.loads(ai_response_str)
    except:
        ai_content_json = {"type": "chat", "message": ai_response_str} # Fallback

    # SAVE RESPONSE (Only for Users)
    if current_user and session:
        ai_msg = chat.ChatMessage(session_id=session.id, role="model", content=ai_content_json)
        db.add(ai_msg)
        session.updated_at = func.now()
        db.commit()
        
        return {
            "session_id": session.id,
            "response": ai_content_json
        }

    # For Guests
    return {
        "session_id": None,
        "response": ai_content_json
    }

# USER PROFILE ENDPOINTS
@router.get("/users/me", response_model=user_schema.User)
def read_users_me(current_user: user.User = Depends(get_current_user)):
    """Get current user details"""
    return current_user

@router.put("/users/me", response_model=user_schema.User)
def update_user_profile(
    user_update: user_schema.UserUpdate,
    db: Session = Depends(get_db),
    current_user: user.User = Depends(get_current_user)
):
    """Update username or avatar"""
    # Check if username is taken (only if they are trying to change it)
    if user_update.username and user_update.username != current_user.username:
        existing_user = db.query(user.User).filter(user.User.username == user_update.username).first()
        if existing_user:
            raise HTTPException(status_code=400, detail="Username already taken")
        current_user.username = user_update.username

    # Update avatar
    if user_update.avatar_url is not None:
        current_user.avatar_url = user_update.avatar_url

    if user_update.bio is not None:
        current_user.bio = user_update.bio
    
    db.commit()
    db.refresh(current_user)
    return current_user

@router.put("/users/me/password")
def change_password(
    password_update: user_schema.UserPasswordUpdate,
    db: Session = Depends(get_db),
    current_user: user.User = Depends(get_current_user)
):
    """Change password"""
    # Verify old password
    if not verify_password(password_update.current_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect current password")
    
    # Hash new password and save
    current_user.hashed_password = get_password_hash(password_update.new_password)
    db.commit()
    return {"message": "Password updated successfully"}

@router.post("/signup", response_model=user_schema.User)
def signup(
    user_data: user_schema.UserCreate, 
    db: Session = Depends(get_db)
    # If want the email feature, add: background_tasks: BackgroundTasks
):
    # Check if username exists
    existing_user = db.query(user.User).filter(
        (user.User.username == user_data.username) | 
        (user.User.email == user_data.email)
    ).first()
    
    if existing_user:
        raise HTTPException(status_code=400, detail="Username or Email already registered")

    # Create User
    new_user = user.User(
        username=user_data.username,
        email=user_data.email, 
        hashed_password=get_password_hash(user_data.password),
        avatar_url=user_data.avatar_url
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # 3. (Optional) Send Welcome Email here if you added that function
    # if user_data.email:
    #    background_tasks.add_task(send_welcome_email, new_user.email, new_user.username)

    return new_user

# For outfits saving
class OutfitSchema(BaseModel):
    outfit_description: str
    note: str | None = None

@router.post("/outfits/save")
def save_outfit(
    outfit_data: OutfitSchema,
    db: Session = Depends(get_db),
    current_user: user.User = Depends(get_current_user)
):
    new_outfit = SavedOutfit(
        user_id=current_user.id,
        outfit_description=outfit_data.outfit_description,
        note=outfit_data.note
    )
    db.add(new_outfit)
    db.commit()
    return {"message": "Outfit saved successfully"}

@router.get("/outfits/my-saved")
def get_my_outfits(
    db: Session = Depends(get_db),
    current_user: user.User = Depends(get_current_user)
):
    return db.query(SavedOutfit).filter(SavedOutfit.user_id == current_user.id).order_by(SavedOutfit.created_at.desc()).all()

@router.post("/generate-image")
async def generate_image_endpoint(request: dict):
    description = request.get("description")
    body_type = request.get("body_type", "Average")
    gender = request.get("gender", "Woman")

    image_bytes = generate_outfit_image(description, body_type, gender)

    if isinstance(image_bytes, dict) and "error" in image_bytes:
        raise HTTPException(status_code=503, detail=image_bytes["error"])
    if not image_bytes:
        raise HTTPException(status_code=500, detail="Image generation failed")
    
    return Response(content=image_bytes, media_type="image/png")