# main.py
# FastAPI backend for Emoji Evolution – AI Storytelling Game

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from fastapi.responses import JSONResponse, HTMLResponse
from pydantic import BaseModel
import httpx
import os
import socket
from dotenv import load_dotenv
from config import settings

# Load environment variables from .env file
load_dotenv()

app = FastAPI(title="Emoji Evolution - AI Storytelling")

# Mount the 'static' directory to serve frontend files
app.mount("/static", StaticFiles(directory="static"), name="static")

# Pydantic model for puzzle submission
class PuzzleSubmission(BaseModel):
    sequence: list[str]
    language: str = "en"  # Default to English

@app.get("/", response_class=HTMLResponse)
async def root_html():
    return Path("static/index.html").read_text(encoding="utf-8")

@app.get("/api/status")
async def api_status():
    """Check API configuration status"""
    # Debug: Check current working directory
    import os
    cwd = os.getcwd()
    env_file_exists = os.path.exists(".env")
    env_file_path = os.path.abspath(".env") if env_file_exists else "Not found"
    
    return JSONResponse({
        "cwd": cwd,
        "env_file_exists": env_file_exists,
        "env_file_path": env_file_path,
        "api_configured": settings.is_configured,
        "api_url": settings.openwebui_api_url,
        "api_key_set": bool(settings.openwebui_api_key),
        "api_model": settings.openwebui_model,
        "env_loaded": bool(os.getenv("OPENWEBUI_API_KEY")),
        "raw_env_key": os.getenv("OPENWEBUI_API_KEY", "NOT_FOUND")
    })

@app.get("/api/test-connection")
async def test_connection():
    """Test network connectivity to external API"""
    try:
        # Test DNS resolution
        host = "REDACTED-INTERNAL-IP"
        port = 8080
        
        # Test TCP connection to OpenWebUI
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.settimeout(5)
        result = sock.connect_ex((host, port))
        sock.close()
        
        if result == 0:
            # Test HTTP connection
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.get(f"http://{host}:{port}/api/config")
                return JSONResponse({
                    "tcp_connection": f"Successfully connected to {host}:{port}",
                    "http_response": f"Status: {response.status_code}" if response.status_code else "Failed",
                    "status": "ok"
                })
        else:
            return JSONResponse({
                "error": f"TCP connection failed to {host}:{port}",
                "status": "tcp_error"
            })
            
    except Exception as e:
        return JSONResponse({
            "error": f"Connection test failed: {str(e)}",
            "status": "error"
        })

@app.post("/api/check-puzzle")
async def check_puzzle(submission: PuzzleSubmission):
    # Server-side logic is now obsolete (replaced by LLM check in frontend)
    # Keeping this route for local fallback/testing if needed
    if submission.sequence == ["😂", "😊", "🥳"]:
        return JSONResponse({"result": "✅ Success!"})
    return JSONResponse({"result": "❌ Try Again (LLM not used)"})

@app.post("/api/llm-check")
async def llm_check(submission: PuzzleSubmission):
    """Proxy for LLM API to hide credentials"""
    # Check if API is configured
    if not settings.is_configured:
        return JSONResponse({"result": "(API nicht konfiguriert - Bitte .env Datei prüfen)"})
    
    # Filter out empty slots
    filled_emojis = [emoji for emoji in submission.sequence if emoji.strip()]
    emoji_count = len(filled_emojis)
    lang = submission.language
    
    # Language-specific prompts
    prompts = {
        "de": {
            "empty": "Du bist ein freundlicher Emoji-Assistent für Kinder. Ermutige das Kind, einige Emojis in die Boxen zu ziehen! Beginne direkt mit deiner Antwort, ohne jegliche Einleitung. NIEMALS Worte wie 'Okay', 'Also', 'Lass uns', 'Hier ist' oder ähnliche Einleitungen verwenden.",
            "single": "Du bist ein Emoji-Detektiv für Kinder. Analysiere das einzelne Emoji auf eine kindgerechte Weise. Beschreibe direkt was es bedeutet oder welche Gefühle es ausdrückt. Beginne sofort mit der Analyse, ohne Einleitungen. NIEMALS Worte wie 'Okay', 'Also', 'Dieses Emoji bedeutet' verwenden.",
            "double": "Du bist ein Emoji-Erzähler für Kinder. Erschaffe eine kleine, freundliche Geschichte mit den beiden Emojis. Beginne IMMER direkt mit der Geschichte - das erste Wort muss Teil der Geschichte sein. VERBIETENE Wörter: 'Okay', 'Also', 'Hier', 'Lass uns', 'Es war einmal'.",
            "multi": "Du bist ein Emoji-Geschichtenerzähler für Kinder. Erschaffe eine wunderschöne Geschichte mit allen Emojis. Beginne IMMER direkt mit der Geschichte - kein einleitender Satz. VERBIETENE Wörter: 'Okay', 'Also', 'Hier', 'Lass uns', 'Es war einmal', 'Hier ist'."
        },
        "en": {
            "empty": "You are a friendly emoji assistant for kids. Encourage the child to drag some emojis into the boxes! Start directly with your response, without any introduction. NEVER use words like 'Okay', 'So', 'Let's', 'Here is' or similar introductions.",
            "single": "You are an emoji detective for kids. Analyze the single emoji in a kid-friendly way. Describe directly what it means or what feelings it expresses. Start immediately with the analysis, without introductions. NEVER use words like 'Okay', 'So', 'This emoji means'.",
            "double": "You are an emoji storyteller for kids. Create a small, friendly story with the two emojis. ALWAYS start directly with the story - the first word must be part of the story. FORBIDDEN words: 'Okay', 'So', 'Here', 'Let's', 'Once upon a time'.",
            "multi": "You are an emoji story narrator for kids. Create a beautiful story with all the emojis. ALWAYS start directly with the story - no introductory sentence. FORBIDDEN words: 'Okay', 'So', 'Here', 'Let's', 'Once upon a time', 'Here is'."
        },
        "es": {
            "empty": "Eres un asistente de emojis amigable para niños. ¡Anima al niño a arrastrar algunos emojis a las casillas! Comienza directamente con tu respuesta, sin ninguna introducción. NUNCA uses palabras como 'Okay', 'Entonces', 'Vamos', 'Aquí está' o introducciones similares.",
            "single": "Eres un detective de emojis para niños. Analiza el emoji único de una manera amigable para los niños. Describe directamente lo que significa o qué sentimientos expresa. Comienza inmediatamente con el análisis, sin introducciones. NUNCA uses palabras como 'Okay', 'Entonces', 'Este emoji significa'.",
            "double": "Eres un narrador de emojis para niños. Crea una pequeña historia amigable con los dos emojis. SIEMPRE comienza directamente con la historia - la primera palabra debe ser parte de la historia. PALABRAS PROHIBIDAS: 'Okay', 'Entonces', 'Aquí', 'Vamos', 'Érase una vez'.",
            "multi": "Eres un narrador de historias de emojis para niños. Crea una hermosa historia con todos los emojis. SIEMPRE comienza directamente con la historia - sin oración introductoria. PALABRAS PROHIBIDAS: 'Okay', 'Entonces', 'Aquí', 'Vamos', 'Érase una vez', 'Aquí está'."
        },
        "fr": {
            "empty": "Tu es un assistant emoji amical pour les enfants. Encourage l'enfant à glisser des emojis dans les cases ! Commence directement avec ta réponse, sans aucune introduction. N'UTILISE JAMAIS de mots comme 'Okay', 'Alors', 'Allons', 'Voici' ou des introductions similaires.",
            "single": "Tu es un détective emoji pour les enfants. Analyse l'emoji unique de manière adaptée aux enfants. Décrit directement ce que cela signifie ou quels sentiments il exprime. Commence immédiatement avec l'analyse, sans introductions. N'UTILISE JAMAIS de mots comme 'Okay', 'Alors', 'Cet emoji signifie'.",
            "double": "Tu es un narrateur emoji pour les enfants. Crée une petite histoire amicale avec les deux emojis. COMMENCE TOUJOURS directement avec l'histoire - le premier mot doit faire partie de l'histoire. MOTS INTERDITS : 'Okay', 'Alors', 'Ici', 'Allons', 'Il était une fois'.",
            "multi": "Tu es un conteur d'histoires emoji pour les enfants. Crée une belle histoire avec tous les emojis. COMMENCE TOUJOURS directement avec l'histoire - pas de phrase d'introduction. MOTS INTERDITS : 'Okay', 'Alors', 'Ici', 'Allons', 'Il était une fois', 'Voici'."
        }
    }
    
    # Get the appropriate prompt set
    lang_prompts = prompts.get(lang, prompts["en"])
    
    # Create different prompts based on number of emojis
    if emoji_count == 0:
        system_prompt = lang_prompts["empty"]
    elif emoji_count == 1:
        system_prompt = lang_prompts["single"]
    elif emoji_count == 2:
        system_prompt = lang_prompts["double"]
    else:  # 3 or more emojis
        system_prompt = lang_prompts["multi"]
    
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                f"{settings.openwebui_api_url}/api/chat/completions",
                headers={
                    "Content-Type": "application/json",
                    "Authorization": f"Bearer {settings.openwebui_api_key}"
                },
                json={
                    "model": settings.openwebui_model,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": " ".join(filled_emojis)}
                    ],
                    "stream": False
                }
            )
            
            if response.status_code == 200:
                data = response.json()
                
                # Try different response formats
                if "choices" in data and data["choices"]:
                    result = data["choices"][0].get("message", {}).get("content", "")
                elif "response" in data:
                    result = data["response"]
                elif "content" in data:
                    result = data["content"]
                else:
                    result = str(data)
                
                return JSONResponse({"result": result.strip() if result else "(Leere Antwort)"})
            else:
                error_text = response.text
                return JSONResponse({"result": f"(API Error: {response.status_code})"})
                
    except httpx.TimeoutException:
        return JSONResponse({"result": "(Timeout - Bitte versuchen Sie es erneut)"})
    except httpx.ConnectError as e:
        return JSONResponse({"result": f"(Verbindungsfehler: {str(e)})"})
    except Exception as e:
        return JSONResponse({"result": f"(Fehler: {type(e).__name__})"})

