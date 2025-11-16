import os
from pathlib import Path  # Import the pathlib library
from pydantic_settings import BaseSettings

# Get the directory of the current file (config.py)
# e.g., C:\...\backend\app\core
THIS_DIR = Path(__file__).resolve().parent

# Get the base directory (the 'backend' folder, which is 2 levels up)
# e.g., C:\...\backend
BASE_DIR = THIS_DIR.parent.parent 

# Define the full path to the .env file
ENV_FILE_PATH = BASE_DIR / ".env"

class Settings(BaseSettings):
    DATABASE_URL: str
    OPENAI_API_KEY: str | None = None
    WEATHER_API_KEY: str | None = None

    class Config:
        # Explicitly tell pydantic to use this full path
        env_file = ENV_FILE_PATH
        env_file_encoding = 'utf-8' 

settings = Settings()