# FlipNum Game Documentation

## Overview
FlipNum is a fast-paced number observation game where players must identify which number in a 3x3 grid changes randomly. The game progressively gets harder as the change frequency increases over time.

## Game Mechanics
- **Grid**: 3x3 grid displaying numbers 0-9
- **Objective**: Click the number that changed between updates
- **Difficulty**: Starts with changes every 3 seconds, gradually increasing to every 0.5 seconds over 2 minutes
- **Scoring**: Track correct and incorrect guesses

## Technical Architecture

### Backend (FastAPI)
- **main.py**: Main application server
  - FastAPI web framework
  - Threading for background number changes
  - RESTful endpoint `/get_grid` for fetching current grid state
  - Grid state managed with thread locks for consistency

### Frontend (Vanilla JavaScript)
- **index.html**: Main game interface
- **style.css**: Dark theme styling with hover effects
- **app.js**: Core game logic
  - Dynamic interval calculation
  - Grid rendering and interaction
  - Fetches updates from backend
- **stats.js**: Score and timer tracking

### Game Flow
1. Initial grid display with 3-second "Get ready..." countdown
2. Game starts with periodic number changes
3. Players click the changed number to score points
4. Real-time feedback on guesses
5. Statistics tracking (timer, correct/incorrect count)

## Deployment
- Designed for systemd service deployment
- Runs on FastAPI with uvicorn server
- Static files served from `/static` directory
- No external database required

## Dependencies
- Python 3.7+
- FastAPI
- uvicorn
- Modern web browser with JavaScript support
