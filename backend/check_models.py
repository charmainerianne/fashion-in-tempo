import google.generativeai as genai
from dotenv import load_dotenv
import os
from pathlib import Path

# Load your .env file
env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

api_key = os.getenv("GOOGLE_API_KEY")
genai.configure(api_key=api_key)

print(f"Checking models for API Key: {api_key[:5]}... \n")

try:
    print("--- AVAILABLE MODELS ---")
    for m in genai.list_models():
        # Only show models that generate content (chat models)
        if 'generateContent' in m.supported_generation_methods:
            print(f"- {m.name}")
    print("------------------------")
except Exception as e:
    print(f"Error listing models: {e}")