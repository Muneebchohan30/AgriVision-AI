import os
import time
import logging

from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from google import genai
from google.genai import types

load_dotenv()

router = APIRouter()
API_KEY = os.getenv("GOOGLE_API_KEY")

logging.basicConfig(level=logging.INFO)

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)

@router.post("/chat")
def chat(request: ChatRequest):
    if not API_KEY:
        raise HTTPException(status_code=503, detail="Gemini API key is not configured.")

    prompt = (
        "You are AgriVision AI, an intelligent agriculture assistant. "
        "Help users with plant diseases, crops, farming, fertilizers, "
        "irrigation, weather-related crop care, and prevention advice. "
        "Reply in the same language as the user, including Roman Urdu, "
        "Urdu, or English. Keep answers clear and practical. "
        "Do not invent weather conditions or claim a diagnosis without evidence.\n\n"
        f"User question: {request.message}"
    )

    try:
        client = genai.Client(
            api_key=API_KEY,
            http_options=types.HttpOptions(timeout=60000)
        )

        for attempt in range(3):
            try:
                response = client.models.generate_content(
                    model="gemini-3.5-flash-lite",
                    contents=prompt
                )

                answer = response.text
                if not answer:
                    raise HTTPException(status_code=502, detail="AI returned an empty response.")

                return {"answer": answer}

            except HTTPException:
                raise
            except Exception as error:
                logging.warning("Gemini attempt %s failed: %s", attempt + 1, error)

                if attempt == 2:
                    raise HTTPException(
                        status_code=502,
                        detail="AI service is temporarily unavailable. Please try again."
                    )

                time.sleep(2 * (attempt + 1))

    except HTTPException:
        raise
    except Exception:
        logging.exception("Gemini client initialization failed.")
        raise HTTPException(status_code=502, detail="AI service is temporarily unavailable.")
