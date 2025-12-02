from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer # <--- Added this import
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.ai_services import generate_fashion_chat_response
from app.models import wardrobe, user, outfit, chat
from app.schemas.outfit import RecommendationHistory
from pydantic import BaseModel
from app.api.auth import oauth2_scheme
from jose import jwt, JWTError
from app.core.security import SECRET_KEY, ALGORITHM
from typing import List, Any, Optional
from sqlalchemy.sql import func
import json

# --- Schemas ---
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

# --- HELPER: Get Current User (STRICT - For History/Sessions) ---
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

# --- HELPER: Get Optional User (RELAXED - For Guest Chat) ---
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


# --- GET SESSION HISTORY (Strict: Needs Login) ---
@router.get("/sessions")
def get_sessions(current_user: user.User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Get a list of all chat sessions for the sidebar."""
    return db.query(chat.ChatSession).filter(
        chat.ChatSession.user_id == current_user.id
    ).order_by(chat.ChatSession.updated_at.desc()).all()


# --- GET MESSAGES FOR A SESSION (Strict: Needs Login) ---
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


# --- CHAT ENDPOINT (Works for Guests & Users) ---
@router.post("/chat")
def chat_with_stylist(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: user.User | None = Depends(get_optional_current_user) # Changed to Optional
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

        # Build Context for AI (Fetch last 10 messages for memory)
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

    # Special prompt injection for context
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