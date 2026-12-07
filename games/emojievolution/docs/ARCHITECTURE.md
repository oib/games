# Emoji Evolution Architecture

## System Overview

Emoji Evolution is a web-based puzzle game that combines a FastAPI backend with a vanilla JavaScript frontend, integrated with Ollama for AI-powered puzzle validation.

## Architecture Diagram

```
┌─────────────────┐    HTTP Requests    ┌─────────────────┐
│   Frontend      │ ◄─────────────────► │   FastAPI       │
│   (Browser)     │                     │   Backend       │
└─────────┬───────┘                     └─────────┬───────┘
          │                                       │
          │ JavaScript                            │ Python
          │                                       │
    ┌─────▼─────┐                           ┌─────▼─────┐
    │ app.js    │                           │ main.py   │
    │ emoji.js  │                           │           │
    │ ollama.js │                           │           │
    └─────┬─────┘                           └─────┬─────┘
          │                                       │
          │ API Calls                              │
          └─────────────────┐   ┌─────────────────┘
                            │   │
                    ┌───────▼───▼───────┐
                    │     Ollama        │
                    │   Local LLM       │
                    │   (Port 11434)    │
                    └───────────────────┘
```

## Components

### Frontend (static/)

#### index.html
- Main game interface
- Semantic HTML structure
- Responsive layout foundation

#### app.js
- Core game logic and state management
- Drag-and-drop functionality
- Event handling and user interactions
- Sequence validation coordination

#### emoji.js
- Centralized emoji definitions
- Emoji categorization and metadata
- Easy customization of available emojis

#### ollama.js
- Ollama API integration
- LLM communication layer
- Prompt engineering and response handling
- Error handling for AI requests

#### style.css
- Game visual design
- Responsive layout
- Animation and transitions
- User experience enhancements

### Backend (main.py)

#### FastAPI Application
- RESTful API endpoints
- Static file serving
- Request validation with Pydantic
- CORS handling for frontend communication

#### Routes
- `GET /`: Serves the main game page
- `POST /api/check-puzzle`: Fallback puzzle validation

## Data Flow

1. **Game Initialization**
   - Frontend loads and fetches emoji definitions
   - Random emoji selection for puzzle bank
   - UI setup and event listener registration

2. **User Interaction**
   - Drag-and-drop events capture user actions
   - Sequence state updates in real-time
   - Auto-validation triggers on each placement

3. **AI Validation**
   - Sequence sent to Ollama for analysis
   - LLM provides contextual feedback
   - Results displayed to user

4. **Fallback Mechanism**
   - If Ollama unavailable, backend API validates
   - Simple sequence matching for basic validation

## Technology Stack

### Frontend
- **Vanilla JavaScript**: No framework dependencies
- **HTML5**: Modern semantic markup
- **CSS3**: Flexbox/Grid layouts, animations
- **Fetch API**: HTTP requests for backend communication

### Backend
- **FastAPI**: Modern Python web framework
- **Uvicorn**: ASGI server
- **Pydantic**: Data validation
- **Pathlib**: File system operations

### AI Integration
- **Ollama**: Local LLM runtime
- **REST API**: HTTP communication with Ollama
- **Prompt Engineering**: Structured queries for consistent responses

## Security Considerations

### Client-Side
- Input sanitization for user sequences
- XSS prevention through proper DOM manipulation
- Secure handling of API responses

### Server-Side
- Request validation with Pydantic models
- Static file serving with proper headers
- No sensitive data exposure

### AI Integration
- Local Ollama instance (no external API calls)
- No API keys or credentials required
- Controlled prompt structure

## Performance Optimizations

### Frontend
- Lazy loading of emoji assets
- Efficient DOM updates
- Event delegation for dynamic content
- Debounced validation requests

### Backend
- Static file caching headers
- Lightweight FastAPI routes
- Minimal server-side processing

### AI Integration
- Local LLM reduces latency
- Structured prompts for faster processing
- Error handling prevents hanging requests

## Scalability Considerations

### Current Design
- Single-player local deployment
- Resource-efficient for personal use
- Minimal infrastructure requirements

### Potential Enhancements
- Multiplayer support with WebSocket integration
- Database integration for user progress
- Cloud deployment with containerization
- Load balancing for concurrent users

## Development Workflow

### Local Development
1. Start Ollama service
2. Run FastAPI development server
3. Frontend auto-reloads on changes
4. Hot module replacement for rapid iteration

### Testing Strategy
- Unit tests for core game logic
- Integration tests for API endpoints
- Manual testing for drag-and-drop UI
- AI response validation testing

## Deployment Architecture

### Development Environment
- Local development server
- Ollama on localhost
- File-based static serving

### Production Considerations
- Containerized deployment (Docker)
- Reverse proxy configuration (Nginx)
- Process management (systemd/supervisor)
- Monitoring and logging setup
