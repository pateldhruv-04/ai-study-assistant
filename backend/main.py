
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv
from google import genai

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise RuntimeError("GEMINI_API_KEY is missing from .env")

client = genai.Client(api_key=api_key)

app = FastAPI(title="AI Study Assistant API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=10000)

@app.get("/")
def home():
    return {"message": "AI Study Assistant API is running"}

@app.post("/api/chat")
def chat(request: ChatRequest):
    try:
        prompt = f"""
        You are an intelligent AI Study Assistant.

        Help students understand educational topics.
        Explain concepts in simple English.
        Use examples wherever helpful.
        Organize longer answers with headings and bullet points.

        Student question:
        {request.message}
        """

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        if not response.text:
            raise HTTPException(
                status_code=502,
                detail="The AI returned an empty response."
            )

        return {"reply": response.text}

    except HTTPException:
        raise

    except Exception as e:
        print("GEMINI API ERROR:", repr(e))

        raise HTTPException(
            status_code=502,
            detail=str(e)
        ) from e