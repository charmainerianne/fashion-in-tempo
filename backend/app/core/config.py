import os
from pathlib import Path
from pydantic_settings import BaseSettings

# Get the directory of the current file (config.py)
THIS_DIR = Path(__file__).resolve().parent

# Get the base directory (the 'backend' folder, which is 2 levels up)
BASE_DIR = THIS_DIR.parent.parent 

# Define the full path to the .env file
ENV_FILE_PATH = BASE_DIR / ".env"

class Settings(BaseSettings):
    DATABASE_URL: str
    GOOGLE_API_KEY: str | None = None
    WEATHER_API_KEY: str | None = None
    SECRET_KEY: str
    HUGGINGFACE_API_KEY: str

    class Config:
        # Explicitly tell pydantic to use this full path
        env_file = ENV_FILE_PATH
        env_file_encoding = 'utf-8' 

settings = Settings()