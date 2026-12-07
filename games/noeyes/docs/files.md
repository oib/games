# noeyes - File Documentation

This document describes each file in the codebase, their purpose, and recommendations for cleanup.

## Project Root Files

### LICENSE
- **Purpose**: MIT License file
- **Status**: ✅ Keep - Required for open source projects

### README.md
- **Purpose**: Main project documentation with setup instructions
- **Status**: ✅ Keep - Essential for GitHub

### requirements.txt
- **Purpose**: Python dependencies (fastapi, uvicorn)
- **Status**: ✅ Keep - Required for installation

### noeyes.service
- **Purpose**: systemd service configuration for deployment
- **Status**: ✅ Keep - Production deployment config

### create_favicon.py
- **Purpose**: Utility script to generate favicon.ico
- **Status**: ⚠️ Optional - Can be deleted after favicon created, or kept for regeneration

### app.py (ROOT)
- **Purpose**: Legacy backend entry point (duplicate of src/backend/app.py)
- **Status**: 🗑️ DELETE - Legacy file, superseded by src/backend/main.py

## Source Code (`src/`)

### Backend (`src/backend/`)

#### main.py
- **Purpose**: Current FastAPI application with game logic and TTS
- **Contents**: GameState class, TTS functions, API endpoints, color definitions
- **Status**: ✅ Keep - This is the active backend

#### app.py (BACKEND)
- **Purpose**: Legacy backend file (older version)
- **Status**: 🗑️ DELETE - Superseded by main.py

#### __pycache__/main.cpython-311.pyc
- **Purpose**: Python bytecode cache
- **Status**: 🗑️ DELETE - Should be gitignored, auto-generated

### Frontend (`src/frontend/`)

#### index.html
- **Purpose**: Main game interface HTML
- **Contents**: Menu screen, color selection tiles, game screen layout
- **Status**: ✅ Keep - Core UI

#### game.js
- **Purpose**: Frontend JavaScript game logic
- **Contents**: 
  - Color selection handling
  - TTS integration (Web Speech API + Festival fallback)
  - Keyboard controls (SPACE, ESC)
  - i18n translations (DE/EN)
  - Game state management
- **Status**: ✅ Keep - Core game logic

#### styles.css
- **Purpose**: CSS styling for responsive design
- **Contents**: Menu styles, color tiles, game screen, animations
- **Status**: ✅ Keep - Styling

#### favicon.ico
- **Purpose**: Site icon (16x16 eye icon)
- **Status**: ✅ Keep - Browser tab icon

## Documentation (`docs/`)

### structure.md
- **Purpose**: Detailed project structure documentation
- **Status**: ✅ Keep - Technical documentation

### bootstrap/snippet.txt
- **Purpose**: Bootstrap documentation snippet
- **Status**: ⚠️ Optional - Appears to be a template/example

## Virtual Environment (`venv/`)
- **Purpose**: Python virtual environment
- **Status**: 🗑️ DELETE ENTIRE FOLDER - Should be gitignored, auto-generated on install

## Snapshots (`.snapshots/`)
- **Purpose**: IDE snapshot folder with config and docs
- **Contents**: 
  - `config.json` - IDE configuration
  - `readme.md` - Snapshot documentation
  - `sponsors.md` - Sponsors info
- **Status**: ✅ Keep - Part of IDE/workspace files

## Summary

### Files to Delete (Legacy/Cleanup) - COMPLETED ✅

1. **~~app.py~~** (in project root) - ✅ DELETED
2. **~~src/backend/app.py~~** - ✅ DELETED  
3. **~~src/backend/__pycache__/~~** - ✅ DELETED

### Remaining Cleanup

4. **venv/** - 🗑️ DELETE ENTIRE FOLDER - Should be gitignored

### Optional Cleanup

- **create_favicon.py** - Can delete if favicon won't need regeneration
- **docs/bootstrap/snippet.txt** - Template file, may not be needed

### Files to Keep

All other files are essential:
- `LICENSE`, `README.md`, `requirements.txt`
- `noeyes.service`
- `src/backend/main.py`
- `src/frontend/*` (all 4 files)
- `docs/structure.md`

## Recommended .gitignore

```
venv/
__pycache__/
*.pyc
*.pyo
*.pyd
.Python
*.so
*.egg
*.egg-info/
dist/
build/
.snapshots/
```
