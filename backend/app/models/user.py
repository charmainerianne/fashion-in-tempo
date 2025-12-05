from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db_base import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    
    avatar_url = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    bio = Column(String, nullable=True)
    
    # --- Relationships ---
    wardrobe_items = relationship("ClothingItem", back_populates="owner")
    saved_outfits = relationship("SavedOutfit", back_populates="user")
    history_entries = relationship("RecommendationHistory", back_populates="user")
    chat_sessions = relationship("ChatSession", back_populates="user")