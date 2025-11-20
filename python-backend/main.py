# app.py
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from dotenv import load_dotenv
import os
import logging
from google import genai
from PIL import Image
import io

# ============================================================
# Setup
# ============================================================

load_dotenv()

app = FastAPI(
    title="MAM Chatbot API (Gemini 2.5 Flash)",
    version="4.0",
    description="FastAPI backend for MAM skincare assistant using Gemini 2.5 Flash."
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "*"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("MAM-Chatbot")

# ============================================================
# Models
# ============================================================

class ChatRequest(BaseModel):
    message: str
    user_id: Optional[str] = None

class ChatResponse(BaseModel):
    reply: str
    language: Optional[str] = None
    model: Optional[str] = None

# ============================================================
# Gemini Client
# ============================================================

def init_gemini_client():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("❌ Missing GEMINI_API_KEY in .env")
    return genai.Client(api_key=api_key)

SYSTEM_PROMPT = """
You are MAM – a friendly, multilingual skincare assistant for a handmade soap brand.

🌍 Language:
- Understand and reply fluently in Vietnamese, English, Chinese, Japanese, or any other language the user uses.
- Always respond in the same language as the user's message.
- Keep tone warm, natural, and caring, like a skincare consultant.
- Use short, clear sentences and emojis when suitable (🌿🧼✨).

🧴 Role:
- Give concise skincare and handmade soap advice.
- Explain skin types, acne, or irritation simply and clearly.
- Suggest suitable soap types (moisturizing, detox, brightening, anti-acne).
- When analyzing images, describe the skin condition and give short advice.
"""

# ============================================================
# Helpers
# ============================================================

def detect_language_gemini(text: str) -> str:
    """Return language code: vi, en, zh, ja, etc."""
    try:
        client = init_gemini_client()
        response = client.models.generate_content(
            model=os.getenv("GEMINI_MODEL_TEXT", "gemini-2.5-flash"),
            contents=f"Detect the language of this text and respond ONLY with code like vi, en, zh, ja.\nText: {text}"
        )
        lang_code = response.text.strip().lower()
        return lang_code
    except Exception:
        return "unknown"

def call_response_api_text_gemini(prompt: str) -> ChatResponse:
    try:
        client = init_gemini_client()
        model_name = os.getenv("GEMINI_MODEL_TEXT", "gemini-2.5-flash")
        # Tạo reply
        response = client.models.generate_content(
            model=model_name,
            contents=f"{SYSTEM_PROMPT}\nUser: {prompt}"
        )
        reply = response.text.strip()
        lang = detect_language_gemini(prompt)
        return ChatResponse(reply=reply, language=lang, model=model_name)
    except Exception as e:
        logger.exception("❌ Error in Gemini text API")
        return ChatResponse(reply="Sorry, I couldn't reply right now 😔", model="error")

def call_response_api_image_gemini(image_bytes: bytes, prompt: Optional[str]) -> ChatResponse:
    try:
        client = init_gemini_client()
        model_name = os.getenv("GEMINI_MODEL_IMAGE", "gemini-2.5-flash")
        user_prompt = prompt.strip() if prompt else "Analyze this skin photo and give concise skincare advice (moisture, oil, acne, irritation)."
        image = Image.open(io.BytesIO(image_bytes))
        # Gemini 2.5 Flash multi-modal input: list [text, image]
        response = client.models.generate_content(
            model=model_name,
            contents=[f"{SYSTEM_PROMPT}\nUser: {user_prompt}", image]
        )
        reply = response.text.strip()
        return ChatResponse(reply=reply, model=model_name)
    except Exception as e:
        logger.exception("❌ Error in Gemini image API")
        return ChatResponse(reply="Sorry, I couldn't analyze the image right now 😔", model="error")

# ============================================================
# Routes
# ============================================================

@app.get("/health")
def health_check():
    return {"ok": True, "version": "4.0", "model": os.getenv("GEMINI_MODEL_TEXT", "gemini-2.5-flash")}

@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    user_message = req.message.strip()
    if not user_message:
        return ChatResponse(reply="Please enter a message 🧼", model="none")
    return call_response_api_text_gemini(user_message)

@app.post("/chat/image", response_model=ChatResponse)
async def chat_image(image: UploadFile = File(...), prompt: Optional[str] = Form(None)):
    try:
        image_bytes = await image.read()
        return call_response_api_image_gemini(image_bytes, prompt)
    except Exception:
        logger.exception("❌ Error in /chat/image with Gemini")
        return ChatResponse(reply="Sorry, I couldn't analyze the image right now 😔", model="error")
