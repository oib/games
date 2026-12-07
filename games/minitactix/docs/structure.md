# MiniTactix 4x4 - Game Structure Documentation

## Overview
MiniTactix is a 4x4 tactical tic-tac-toe game built as a web application using FastAPI (backend) and vanilla JavaScript (frontend). The game features emoji-based symbols and an NPC opponent.

## Project Structure
```
minitactix/
├── main.py              # FastAPI application entry point
├── requirements.txt     # Python dependencies
├── static/              # Frontend assets
│   ├── index.html       # Main HTML page
│   ├── app.js           # Game logic with emoji symbols
│   ├── game.js          # Alternative game logic with X/O symbols
│   ├── style.css        # Stylesheet
│   └── service-worker.js # PWA service worker
├── docs/                # Documentation
│   └── structure.md     # This file
├── venv/               # Python virtual environment
└── .gitignore          # Git ignore rules
```

## Game Rules
1. The game is played on a 4x4 grid (16 cells total)
2. Player chooses between X or O symbols
3. Player and NPC take turns placing symbols
4. NPC starts with 3-5 random moves
5. Win by getting 3 symbols in a row (horizontal, vertical, or diagonal)
6. Multiple winning lines are possible:
   - Horizontal: 4 rows × 2 possible lines each = 8 lines
   - Vertical: 4 columns × 2 possible lines each = 8 lines
   - Diagonal: 6 diagonal lines
   - Total: 22 possible winning combinations

## Technical Details

### Backend (FastAPI)
- **main.py**: Serves static files from the `/static` directory
- Routes: All routes are handled by StaticFiles middleware
- Dependencies: fastapi, uvicorn

### Frontend
- **index.html**: Main game interface with symbol chooser
- **app.js**: Primary game implementation using emojis
  - Random emoji assignment for visual variety
  - Same game logic as game.js but with emoji display
- **game.js**: Alternative implementation using X/O symbols
- **style.css**: Responsive styling for the game board
- **service-worker.js**: Progressive Web App functionality

### Game Logic
- Board state stored in 16-element array
- Win checking algorithm scans 22 possible winning lines
- NPC uses random move selection
- Game state management for player turns and win conditions

## Features
- Progressive Web App (PWA) support
- Mobile-responsive design
- Emoji-based symbols for kid-friendly experience
- NPC opponent with randomized starting moves
- Instant replay functionality

## Running the Game
1. Install dependencies: `pip install -r requirements.txt`
2. Run the server: `uvicorn main:app --host 0.0.0.0 --port 8000`
3. Open browser to: `http://localhost:8000`

## Deployment Notes
- Can be deployed as a systemd service
- Static files served directly by FastAPI
- No database required
- Suitable for containerization
