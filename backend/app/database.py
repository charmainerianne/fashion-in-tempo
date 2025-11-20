from sqlalchemy import create_engine
from app.core.config import settings

from sqlalchemy.orm import sessionmaker
from .db_base import Base

# Create the database engine using the URL from your .env file
engine = create_engine(settings.DATABASE_URL)

# This creates a 'session' class that will be used to interact with the database for all your API requests.
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# This is the 'Base' class that all your database models (like User, ClothingItem) will inherit from.

# This is a helper function (a 'dependency') that FastAPI will use to get a database session for each request and make sure it's properly closed afterward.
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()