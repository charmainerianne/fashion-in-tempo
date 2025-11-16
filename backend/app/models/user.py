from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db_base import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False) # We'll store hashed passwords
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # --- Relationships ---
    # These 'relationship' fields link this User model to
    # the ClothingItem and SavedOutfit models we'll create next.
    
    # A user can have many clothing items
    wardrobe_items = relationship("ClothingItem", back_populates="owner")
    
    # A user can have many saved outfits
    saved_outfits = relationship("SavedOutfit", back_populates="user")
    
    # A user can have many history entries
    history_entries = relationship("RecommendationHistory", back_populates="user")