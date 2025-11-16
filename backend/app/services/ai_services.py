from openai import OpenAI
from app.core.config import settings

# Initialize the OpenAI client with your API key
# It reads the key automatically from the settings
# which we loaded from the .env file.
client = OpenAI(api_key=settings.OPENAI_API_KEY)

def generate_outfit_recommendation(
    wardrobe: list[str], 
    weather: str, 
    event: str, 
    style: str
):
    """
    Calls the OpenAI API to generate outfit recommendations.
    """

    # --- This is the "Prompt Engineering" ---
    # This is the most important part of your AI.
    # We're giving the AI a role, context, and strict instructions.

    # 1. Convert the wardrobe list into a clean, readable string
    wardrobe_str = "\n".join(f"- {item}" for item in wardrobe)

    # 2. Define the main prompt
    prompt = f"""
    You are 'Fashion In-Tempo (FIT)', an AI styling assistant.
    Your task is to generate 2-3 outfit recommendations based on the user's
    available wardrobe, the weather, their planned event, and their style preference.

    USER'S AVAILABLE WARDROBE:
    {wardrobe_str}

    CONTEXT:
    - Weather: {weather}
    - Event: {event}
    - Preferred Style: {style}

    INSTRUCTIONS:
    1. Generate 2 to 3 distinct outfit combinations.
    2. Each outfit MUST use items *only* from the user's provided wardrobe.
    3. Include a short contextual note for each outfit.
    4. Format your response *only* as a JSON object (a string).
       The object must have a single key "recommendations", which is an array.
    5. Each object in the "recommendations" array must have two keys:
       "outfit" (a list of clothing item names) and "note" (a string).

    EXAMPLE JSON OUTPUT:
    {{
      "recommendations": [
        {{
          "outfit": ["White T-Shirt", "Blue Jeans", "White Sneakers"],
          "note": "A classic casual look, perfect for a day out."
        }},
        {{
          "outfit": ["Black Blouse", "Gray Trousers", "Black Loafers"],
          "note": "A smart, minimalist outfit suitable for work."
        }}
      ]
    }}
    """

# --- MOCKED API Call sa ko kay need bayad sa openai bwahahaha ---
    # We are skipping the real API call for testing during development.
    print("--- RETURNING MOCKED AI RESPONSE ---")
        
    # We need to import 'time' to simulate a delay
    import time
    time.sleep(1) # Simulate a 1-second wait

    # This is a fake JSON string that looks just like the real one.
    mock_response = """
        {
          "recommendations": [
            {
              "outfit": ["White T-Shirt", "Blue Jeans"],
              "note": "A classic casual look from your wardrobe. (This is a mock response)"
            },
            {
              "outf_it": ["Black Blazer", "White T-Shirt", "Blue Jeans"],
              "note": "A smart-casual option, perfect for your event. (This is a mock response)"
            }
          ]
        }
        """
    return mock_response

    # # --- REYAL API Call ---
    # try:
    #     response = client.chat.completions.create(
    #         model="gpt-3.5-turbo",  # Or "gpt-3.5-turbo" if you prefer
    #         response_format={"type": "json_object"}, # This forces the output to be JSON
    #         messages=[
    #             {"role": "system", "content": "You are a helpful styling assistant that only outputs JSON."},
    #             {"role": "user", "content": prompt}
    #         ]
    #     )
    #     return response.choices[0].message.content

    # except Exception as e:
    #     print(f"Error calling OpenAI: {e}")
    #     # In a real app, you'd return a proper HTTP error
    #     return None