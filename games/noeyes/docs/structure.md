# noeyes Project Structure

## Overview

**noeyes** is a browser-based game designed for accessibility, particularly for users with visual impairments. The game provides color-based gameplay with both visual and audio feedback, supporting offline speech synthesis via TTS (Text-to-Speech).

## Architecture

### Backend (Python/FastAPI)

```
src/backend/
├── main.py          # FastAPI application with game logic and TTS
```

**Key Components:**

- **FastAPI Application**: REST API serving game state and speech synthesis
- **Game State Management**: `GameState` class handles game modes, color selection, and history
- **TTS Integration**: 
  - Uses `espeak-ng` for offline German/English speech synthesis
  - Festival TTS detection and fallback support
  - `/api/speech/festival` endpoint for audio generation
- **Color Definitions**: 6 colors (rot, gelb, blau, grün, orange, pink) with hex values

**API Endpoints:**

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Serve main HTML page |
| `/favicon.ico` | GET | Serve favicon |
| `/api/speech/status` | GET | Check TTS availability |
| `/api/speech/festival` | POST | Generate speech audio |
| `/api/game/mode/{mode}` | POST | Set game mode (menu/game) |
| `/api/game/next` | POST | Get next random color |
| `/api/game/status` | GET | Get current game state |

### Frontend (HTML/CSS/JS)

```
src/frontend/
├── index.html       # Main UI with color selection and game screen
├── game.js          # Game logic, TTS handling, keyboard controls
├── styles.css       # Responsive styling
└── favicon.ico      # Site icon
```

**Key Components:**

- **Menu Screen**: Color selection (min 2), language toggle (DE/EN), start/test buttons
- **Game Screen**: Full-screen color display with current color name
- **TTS Handling**:
  - Browser Web Speech API as primary
  - Festival TTS (espeak-ng) as fallback via backend API
  - `speakWithFestival()` for offline speech
- **Keyboard Controls**: SPACE (announce/next), ESC (menu), Enter (announce)
- **i18n**: German and English translations

### Configuration Files

```
├── noeyes.service      # systemd service configuration
├── requirements.txt    # Python dependencies (fastapi, uvicorn)
├── docs/
│   ├── structure.md    # This file
│   └── bootstrap/      # Bootstrap documentation
├── create_favicon.py   # Utility to generate favicon
└── app.py             # Alternative/legacy backend entry
```

## Technology Stack

- **Backend**: Python 3.11, FastAPI, Uvicorn
- **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6+)
- **TTS**: espeak-ng (offline), Web Speech API (browser)
- **Deployment**: systemd service, nginx (reverse proxy)

## Game Logic

### Color Selection
- Minimum 2 colors required to start
- Available colors: rot(red), gelb(yellow), blau(blue), grün(green), orange, pink
- Selected colors stored in `gameState.selectedColors`

### Game Flow
1. User selects colors in menu
2. Clicks "Start Game"
3. Backend generates random color sequence (no immediate repeats)
4. User presses SPACE to hear color name
5. 3-second delay, then auto-advances to next color
6. Press ESC to return to menu

### Speech Synthesis Priority
1. **Web Speech API** (browser-native, online)
2. **Festival/espeak-ng** (backend API, offline)

## Setup & Deployment

### Installation
```bash
# Install system dependencies
sudo apt install espeak-ng python3-venv

# Create virtual environment
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Systemd Service
```bash
sudo cp noeyes.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now noeyes
```

### Nginx Configuration (if using)
```nginx
server {
    listen 80;
    server_name noeyes.example.com;
    
    location / {
        proxy_pass http://localhost:8012;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## Development Notes

- Backend runs on port 8012 by default
- Frontend served as static files from `src/frontend/`
- Debug logging to `/tmp/festival_debug.log` (TTS diagnostics)
- All speech synthesis supports both German and English
