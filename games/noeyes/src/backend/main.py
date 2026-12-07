from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse, FileResponse, StreamingResponse
from pydantic import BaseModel
import random
import asyncio
from typing import Dict, Tuple, List
import json
import os
import subprocess
import tempfile
import io

app = FastAPI(title="noeyes - Browser Game")

class GameModeRequest(BaseModel):
    selected_colors: List[str] = None

class SpeechRequest(BaseModel):
    text: str
    lang: str = "de"

# Farben definieren
farben = {
    "rot": "#FF0000",
    "gelb": "#FFFF00", 
    "blau": "#0000FF",
    "grün": "#00FF00",
    "orange": "#FFA500",
    "pink": "#FFC0CB"
}

# Game state
class GameState:
    def __init__(self):
        self.letzte_farbe = None
        self.aktuelle_farbe_name = None
        self.aktuelle_farbe_hex = None
        self.game_mode = "menu"  # menu, game
        self.color_history = []
        self.available_colors = ["rot", "gelb", "blau", "grün"]  # Default all colors
        
    def set_available_colors(self, colors: list):
        """Setzt die verfügbaren Farben für das Spiel."""
        if len(colors) >= 2:  # Minimum 2 colors required
            self.available_colors = colors
            return True
        return False
        
    def neue_farbe(self) -> Tuple[str, str]:
        """Wählt eine neue Farbe aus, die NICHT der letzten entspricht."""
        farbnamen = list(self.available_colors)
        if self.letzte_farbe in farbnamen:
            farbnamen.remove(self.letzte_farbe)
        
        name = random.choice(farbnamen)
        self.letzte_farbe = name
        return name, farben[name]
    
    def start_new_round(self):
        """Startet eine neue Runde mit neuer Farbe."""
        self.aktuelle_farbe_name, self.aktuelle_farbe_hex = self.neue_farbe()
        self.color_history.append(self.aktuelle_farbe_name)
        return {
            "color_name": self.aktuelle_farbe_name,
            "color_hex": self.aktuelle_farbe_hex,
            "ready": True
        }
    
    def set_game_mode(self, mode: str, selected_colors: list = None):
        """Setzt den Spielmodus."""
        if mode in ["menu", "game"]:
            self.game_mode = mode
            if mode != "menu":
                self.letzte_farbe = None
                self.color_history = []
                if selected_colors:
                    self.set_available_colors(selected_colors)
            return {"success": True, "mode": mode}
        return {"success": False, "error": "Invalid mode"}

# Global game state
game_state = GameState()

# espeak-ng TTS functions (better German support)
def generate_festival_speech(text: str, lang: str = "de") -> bytes:
    """Generate speech using espeak-ng TTS and return audio data as bytes."""
    try:
        # Map color names to proper German pronunciation
        pronunciation_map = {
            'de': {
                'rot': 'Rot',
                'gelb': 'Gelb', 
                'blau': 'Blau',
                'grün': 'Grün',
                'orange': 'Orange',
                'pink': 'Rosa',
                'Test deutsche Aussprache': 'Test deutsche Aussprache',
                'Test English pronunciation': 'Test English pronunciation'
            },
            'en': {
                'rot': 'red',
                'gelb': 'yellow',
                'blau': 'blue', 
                'grün': 'green',
                'orange': 'orange',
                'pink': 'pink',
                'Test deutsche Aussprache': 'Test German pronunciation',
                'Test English pronunciation': 'Test English pronunciation'
            }
        }
        
        # Get proper pronunciation for the language
        if lang in pronunciation_map and text in pronunciation_map[lang]:
            text_to_speak = pronunciation_map[lang][text]
        else:
            text_to_speak = text
        
        # Create temporary file for audio output
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as temp_audio:
            temp_audio_path = temp_audio.name
        
        try:
            # Use espeak-ng with language-specific settings
            if lang == "de":
                cmd = f'espeak-ng -v de "{text_to_speak}" -w {temp_audio_path}'
            else:
                cmd = f'espeak-ng -v en "{text_to_speak}" -w {temp_audio_path}'
            
            result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
            
            if result.returncode == 0 and os.path.exists(temp_audio_path):
                # Read the generated WAV file
                with open(temp_audio_path, 'rb') as f:
                    audio_data = f.read()
                return audio_data
            else:
                return None
                
        finally:
            # Clean up temporary files
            try:
                if os.path.exists(temp_audio_path):
                    os.unlink(temp_audio_path)
            except:
                pass
                
    except Exception as e:
        return None

def check_festival_available() -> bool:
    """Check if espeak-ng is installed and working."""
    try:
        # Log to file for debugging
        with open('/tmp/festival_debug.log', 'w') as f:
            f.write(f"Current PATH: {os.environ.get('PATH', 'PATH not set')}\n")
            
            # Check if espeak-ng binary exists
            result = subprocess.run(['which', 'espeak-ng'], capture_output=True, text=True)
            f.write(f"which espeak-ng result: {result.returncode}, stdout: {result.stdout.strip()}, stderr: {result.stderr.strip()}\n")
            if result.returncode != 0:
                f.write("espeak-ng binary not found\n")
                return False
                
            # Test if espeak-ng can actually run
            test_result = subprocess.run(['espeak-ng', '--version'], 
                                      capture_output=True, text=True, timeout=10)
            
            f.write(f"espeak-ng version test result: {test_result.returncode}, stdout: {test_result.stdout.strip()}, stderr: {test_result.stderr.strip()}\n")
            
            if test_result.returncode == 0:
                f.write("espeak-ng is available and working\n")
                return True
            else:
                f.write(f"espeak-ng test failed: {test_result.stderr}")
                return False
        
    except subprocess.TimeoutExpired:
        with open('/tmp/festival_debug.log', 'w') as f:
            f.write("espeak-ng test timed out\n")
        return False
    except Exception as e:
        with open('/tmp/festival_debug.log', 'w') as f:
            f.write(f"Error checking espeak-ng: {e}\n")
        return False

# Get the absolute path to the frontend directory
frontend_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")

@app.get("/", response_class=HTMLResponse)
async def read_root():
    """Liefert die Haupt-HTML-Seite."""
    html_file = os.path.join(frontend_path, "index.html")
    if os.path.exists(html_file):
        return FileResponse(html_file)
    else:
        return HTMLResponse("""
        <html>
        <head><title>Error</title></head>
        <body><h1>Frontend not found. Please ensure frontend files are in src/frontend/</h1></body>
        </html>
        """)

@app.get("/favicon.ico")
async def get_favicon():
    """Serve the favicon.ico file."""
    favicon_file = os.path.join(frontend_path, "favicon.ico")
    if os.path.exists(favicon_file):
        return FileResponse(favicon_file, media_type="image/x-icon")
    else:
        raise HTTPException(status_code=404, detail="Favicon not found")

@app.post("/api/game/mode/{mode}")
async def set_game_mode(mode: str, request: GameModeRequest = None):
    """Setzt den Spielmodus."""
    if request is None:
        request = GameModeRequest()
    
    result = game_state.set_game_mode(mode, request.selected_colors)
    if not result["success"]:
        raise HTTPException(status_code=400, detail=result["error"])
    return result

@app.post("/api/game/next-color")
async def get_next_color():
    """Gibt eine neue Farbe für das Spiel zurück."""
    if game_state.game_mode == "menu":
        raise HTTPException(status_code=400, detail="Game not started")
    
    color_data = game_state.start_new_round()
    return {"success": True, **color_data}

@app.get("/api/game/status")
async def get_game_status():
    """Gibt den aktuellen Spielstatus zurück."""
    return {
        "mode": game_state.game_mode,
        "current_color": game_state.aktuelle_farbe_name,
        "ready": game_state.game_mode != "menu"
    }

@app.post("/api/speech/festival")
async def get_festival_speech(request: SpeechRequest):
    """Generate speech using Festival TTS."""
    if not check_festival_available():
        raise HTTPException(status_code=503, detail="Festival TTS not available")
    
    # Validate input text
    if not request.text or not isinstance(request.text, str):
        raise HTTPException(status_code=400, detail="Invalid text input")
    
    # Trim whitespace
    text = request.text.strip()
    
    # Check minimum length
    if len(text) == 0:
        raise HTTPException(status_code=400, detail="Empty text input")
    
    # Check maximum length
    MAX_TEXT_LENGTH = 500
    if len(text) > MAX_TEXT_LENGTH:
        raise HTTPException(status_code=400, detail=f"Text too long (max {MAX_TEXT_LENGTH} characters)")
    
    # Validate language
    if request.lang not in ['de', 'en']:
        raise HTTPException(status_code=400, detail="Invalid language (must be 'de' or 'en')")
    
    audio_data = generate_festival_speech(text, request.lang)
    if audio_data is None:
        raise HTTPException(status_code=500, detail="Failed to generate speech")
    
    return StreamingResponse(
        io.BytesIO(audio_data),
        media_type="audio/wav",
        headers={"Content-Disposition": f"inline; filename=speech.wav"}
    )

@app.get("/api/speech/status")
async def get_speech_status():
    """Check if Festival TTS is available."""
    return {
        "festival_available": check_festival_available(),
        "web_speech_supported": True  # Always supported in modern browsers
    }

# Serve static files from frontend
app.mount("/static", StaticFiles(directory=frontend_path), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8012)
