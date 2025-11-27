import google.generativeai as genai
from app.core.config import settings
import json
import traceback

# Configure the API key
genai.configure(api_key=settings.GOOGLE_API_KEY)

def generate_outfit_recommendation(
    wardrobe: list[str], 
    weather: str, 
    event: str, 
    style: str
):
    """
    Calls Google Gemini to generate outfit recommendations.
    """
    
    # Prepare the wardrobe string
    wardrobe_str = "\n".join(f"- {item}" for item in wardrobe)
    
    # Define the Prompt
    prompt = f"""
    You are 'Fashion In-Tempo (FIT)', an AI styling assistant.
    
    CONTEXT:
    - Weather: {weather}
    - Event: {event}
    - Preferred Style: {style}
    
    USER'S WARDROBE (Use ONLY items from here):
    {wardrobe_str}

    INSTRUCTIONS:
    1. Select 2 distinct outfit combinations from the wardrobe.
    2. Write a short, punchy styling note for each outfit explaining why it works.
    3. Return the result as valid JSON. Do not include any markdown formatting.
    
    REQUIRED JSON FORMAT:
    {{
      "recommendations": [
        {{
          "outfit": ["Item 1 Name", "Item 2 Name"],
          "note": "Why this works."
        }},
        {{
          "outfit": ["Item 3 Name", "Item 4 Name"],
          "note": "Why this works."
        }}
      ]
    }}
    """

    try:
        print(f"--- CALLING GEMINI FOR: {event} ---")
        
        # Initialize the Model
        model = genai.GenerativeModel('gemini-2.5-flash')
        
        # Generate Content
        response = model.generate_content(
            prompt,
            generation_config={
                "response_mime_type": "application/json",
                "temperature": 1.0
            }
        )
        
        # Return the text result
        print("--- GEMINI RESPONSE RECEIVED ---")
        return response.text

    except Exception as e:
        print(f"Error calling Gemini: {e}")
        traceback.print_exc()
        return None