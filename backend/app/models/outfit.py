from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db_base import Base

# Model for outfits the user wants to save
class SavedOutfit(Base):
    __tablename__ = "saved_outfits"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # This will store the outfit, e.g., "White T-Shirt, Blue Jeans"
    outfit_description = Column(Text, nullable=False) 
    note = Column(String) # The AI's note
    
    # Link to the user who saved it
    user_id = Column(Integer, ForeignKey("users.id"))
    user = relationship("User", back_populates="saved_outfits")
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())

# Model to log all generation history
class RecommendationHistory(Base):
    __tablename__ = "recommendation_history"
    
    id = Column(Integer, primary_key=True, index=True)
    
    # Store the inputs that were used
    inputs_weather = Column(String)
    inputs_event = Column(String)
    inputs_style = Column(String)
    
    # Store the full AI-generated result
    generated_recommendations = Column(Text)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Link to the user
    user_id = Column(Integer, ForeignKey("users.id"))
    user = relationship("User", back_populates="history_entries")