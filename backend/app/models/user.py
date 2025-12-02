from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db_base import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # --- Relationships ---
    wardrobe_items = relationship("ClothingItem", back_populates="owner")
    saved_outfits = relationship("SavedOutfit", back_populates="user")
    history_entries = relationship("RecommendationHistory", back_populates="user")
    chat_sessions = relationship("ChatSession", back_populates="user")