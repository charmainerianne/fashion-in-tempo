import google.generativeai as genai
from app.core.config import settings
from google.generativeai.types import HarmCategory, HarmBlockThreshold
import json
import traceback
import requests
import os
import random
import urllib.parse

# Configure the API key
genai.configure(api_key=settings.GOOGLE_API_KEY)

def generate_fashion_chat_response(
    history: list[dict], 
    wardrobe: list[str]
):
    """
    Handles a continuous chat with the AI about fashion.
    """
    
    # Prepare the wardrobe string
    wardrobe_str = "\n".join(f"- {item}" for item in wardrobe)
    
    # Define the System Prompt (The AI's Personality & Rules)
    system_instruction = f"""
    You are 'Fashion In-Tempo (FIT)', an intelligent and helpful personal stylist.
    
    YOUR GOAL:
    Help the user with their fashion needs by generating outfits and answering questions.

    1. Generating outfit recommendations based on their specific requests (Event, Weather, Style).
    2. Adjusting recommendations based on their feedback (e.g., "I don't like skirts").
    3. Answering general fashion questions (e.g., "What matches with a red top?").

    USER'S AVAILABLE WARDROBE:
    {wardrobe_str}
    (When suggesting specific outfits, prioritize using items from this list. If a user asks for something they don't have, you can suggest they buy it or offer new ones if necessary.)

    RESPONSE FORMAT:
    You must ALWAYS return your response in valid JSON format.
    
    Type 1: Outfit Recommendation (When the user asks for an outfit)
    {{
      "type": "recommendation",
      "outfit": ["Item 1", "Item 2", "Item 3"],
      "note": "A friendly, conversational summary of the look."
      "stylist_rationale": "A 1-2 sentence technical explanation of WHY this works (mention color theory, silhouette, or fabric choice)."
      "scent_pairing": "A specific fragrance type of note (e.g., 'Woody Sandalwood' or 'Fresh Citrus') that matches the outfit's vibe."
    }}

    Type 2: Chat Message (For general advice, follow-up questions, or clarifications)
    {{
      "type": "chat",
      "message": "Your helpful answer or question goes here."
    }}

    TONE:
    Friendly, encouraging, stylish, and concise. Avoid long paragraphs.
    """

    try:
        print("--- CALLING GEMINI CHAT ---")
        
        model = genai.GenerativeModel(
            'gemini-2.5-flash',
            system_instruction=system_instruction
        )
        
        chat = model.start_chat(history=[])
        
        # We send the *last* message from the user to get the response, 
        # but in a real app with 'start_chat', we usually just send the new message.
        # However, since our backend is stateless per request, we need to reconstruct the chat.
        # A simpler way for this stateless setup is to send the whole history as the prompt context
        # OR use the `contents` parameter in `generate_content`.
        
        # Let's use a unified prompt approach for simplicity in this specific architecture:
        full_conversation = []
        for msg in history:
            role = "user" if msg['role'] == 'user' else "model"
            full_conversation.append({"role": role, "parts": [msg['content']]})

        response = model.generate_content(
            full_conversation,
            generation_config={"response_mime_type": "application/json", "temperature": 0.7},
            safety_settings={
                HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_NONE,
                HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_NONE,
            }
        )
        
        print("--- GEMINI RESPONSE RECEIVED ---")
        return response.text

    except Exception as e:
        print(f"Error calling Gemini: {e}")
        traceback.print_exc()
        return None
    
# IMAGE GENERATION (Use of Pollinations.ai)
def generate_outfit_image(outfit_description: str, body_type: str, gender: str = "woman"):
    """
    Uses Pollinations.ai.
    """
    subject_prompt = f"{body_type} {gender}"

    if gender.lower() in ["non-binary", "genderqueer"]:
        subject_prompt = f"{body_type} androgynous fashion model"

    prompt = (
        f"full body fashion photo of a {subject_prompt} wearing {outfit_description}, "
        f"realistic, 8k, high quality, studio lighting"
    )

    encoded_prompt = urllib.parse.quote(prompt)
    seed = random.randint(1, 10000)
    image_url = f"https://image.pollinations.ai/prompt/{encoded_prompt}?seed={seed}&width=512&height=768nologo=true"

    try:
        response = requests.get(image_url)
        if response.status_code == 200:
            return response.content
        else:
            print(f"Image generation failed with status code: {response.status_code}")
            return None
    except Exception as e:
        print(f"Error generating image: {e}")
        traceback.print_exc()
        return None