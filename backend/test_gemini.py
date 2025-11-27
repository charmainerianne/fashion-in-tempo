import google.generativeai as genai
import os
from pathlib import Path
from dotenv import load_dotenv

# --- Force load the .env file using an absolute path ---
current_dir = Path(__file__).resolve().parent
env_path = current_dir / ".env"

print(f"Looking for .env file at: {env_path}")

if env_path.exists():
    print("✅ Found .env file!")
    load_dotenv(dotenv_path=env_path)
else:
    print("❌ ERROR: .env file NOT found. Please check the file name.")
# ------------------------------------------------------------

# Configure the API key
api_key = os.getenv("GOOGLE_API_KEY")

if not api_key:
    print("❌ Error: GOOGLE_API_KEY variable is missing inside .env")
    print("Please check that your .env file looks like this:")
    print('GOOGLE_API_KEY="AIzaSy..."')
else:
    print(f"✅ API Key loaded: {api_key[:8]}...")
    
    try:
        # Initialize the model
        print("Connecting to Gemini...")
        genai.configure(api_key=api_key)
        model = genai.GenerativeModel('gemini-1.5-flash')
        
        # Send a test prompt
        response = model.generate_content("Say 'Hello from Gemini!' if you can hear me.")
        
        # Print the response
        print(f"\n🤖 SUCCESS! Gemini says: {response.text}")
        
    except Exception as e:
        print(f"\n❌ An error occurred: {e}")