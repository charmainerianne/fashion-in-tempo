from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from app.db_base import Base

class ClothingItem(Base):
    __tablename__ = "clothing_items"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    category = Column(String, nullable=False) # e.g., 'top', 'bottom', 'outerwear'
    style = Column(String) # e.g., 'Minimalist', 'Streetwear'
    color = Column(String)
    
    # --- Relationship ---
    # This links each clothing item to a user in the 'users' table
    owner_id = Column(Integer, ForeignKey("users.id"))
    
    # This 'back_populates' name must match the
    # 'wardrobe_items' field in the User model.
    owner = relationship("User", back_populates="wardrobe_items")