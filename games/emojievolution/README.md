# Emoji Evolution: Create Magical Stories

[![GitHub stars](https://img.shields.io/github/stars/oib/emojievolution?style=social)](https://github.com/oib/emojievolution/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/oib/emojievolution?style=social)](https://github.com/oib/emojievolution/network)
[![GitHub license](https://img.shields.io/github/license/oib/emojievolution)](https://github.com/oib/emojievolution/blob/main/LICENSE)

An interactive emoji storytelling game where children can drag and drop emojis to create unique, AI-generated stories tailored to their age.

## 🎮 Game Overview

Emoji Evolution is a creative storytelling game where players arrange emojis to generate magical stories. The game features:

- **Interactive Drag-and-Drop**: Simple emoji placement for young children
- **AI-Powered Storytelling**: Creates age-appropriate stories based on emoji combinations
- **Dynamic Content Generation**: Different story types based on number of emojis
- **Real-time Story Creation**: Instant story generation as emojis are placed

## 🚀 Quick Start

### Prerequisites

- Python 3.11 or higher
- Access to OpenWebUI API or local Ollama instance
- Modern web browser with JavaScript support

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/emojievolution.git
cd emojievolution
```

2. Create and activate virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Configure your API credentials in `.env`:
```bash
cp .env.example .env
# Edit .env with your OpenWebUI API details
```

5. Run the application:
```bash
uvicorn main:app --reload
```

6. Open your browser and navigate to `http://localhost:8000`

## 🎯 How to Play

1. **Select Emojis**: Drag emojis from the emoji bank to the story boxes
2. **Create Your Story**: Place 1, 2, or 3 emojis
3. **Watch the Magic**: AI creates a unique story based on your emojis
4. **Different Story Types**:
   - **1 Emoji**: Get an analysis of what the emoji means
   - **2 Emojis**: Create a short story connecting both emojis
   - **3 Emojis**: Generate a magical tale with all emojis
5. **Clear and Try Again**: Use the Clear All button to start fresh

## 🏗️ Project Structure

```
emojievolution/
├── main.py              # FastAPI backend with API proxy
├── static/              # Frontend assets
│   ├── index.html       # Main game interface
│   ├── app.js          # Core game logic
│   ├── emoji.js        # Emoji definitions
│   ├── ollama.js       # Secure API integration
│   └── style.css       # Game styling
├── docs/               # Documentation
├── venv/               # Virtual environment
├── .env                # API credentials (not in git)
└── README.md           # This file
```

## 🔧 Configuration

### Ollama Setup

1. Install Ollama from [https://ollama.ai](https://ollama.ai)
2. Pull a compatible model:
```bash
ollama pull llama2
# or
ollama pull mistral
```

3. Ensure Ollama is running on `http://localhost:11434`

### Customization

- **Emoji Selection**: Modify `static/emoji.js` to change available emojis
- **Puzzle Difficulty**: Adjust the number of slots and emoji bank size in `static/app.js`
- **LLM Model**: Update the model in `static/ollama.js`

## 🤖 AI Integration

The game uses Ollama for intelligent puzzle validation:

- **Natural Language Processing**: Understands emoji sequences contextually
- **Dynamic Hints**: Provides helpful feedback based on player input
- **Adaptive Difficulty**: Can adjust complexity based on player performance

## 🛠️ Development

### Adding New Features

1. **New Puzzle Types**: Extend the `PuzzleSubmission` model in `main.py`
2. **Enhanced UI**: Modify `static/index.html` and `static/style.css`
3. **Additional LLM Features**: Update `static/ollama.js` for new AI interactions

### Testing

```bash
# Run the development server
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Test the API endpoint
curl -X POST "http://localhost:8000/api/check-puzzle" \
     -H "Content-Type: application/json" \
     -d '{"sequence": ["😂", "😊", "🥳"]}'
```

## 🔒 Security & Credentials

This project is designed with security in mind:

- **No Hardcoded Credentials**: All sensitive data should use environment variables
- **Local Development**: Ollama runs locally, no external API keys needed
- **Git Protection**: `.gitignore` prevents accidental credential commits

See `docs/security.md` for detailed security guidelines.

## 📝 API Reference

### POST /api/check-puzzle

Validates emoji sequences (fallback for when Ollama is unavailable).

**Request Body:**
```json
{
    "sequence": ["😂", "😊", "🥳"]
}
```

**Response:**
```json
{
    "result": "✅ Success!"
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Ollama for providing local LLM capabilities
- FastAPI for the robust backend framework
- The emoji community for inspiration

## 📞 Support

For issues, questions, or contributions:

- Create an issue on GitHub
- Check the documentation in the `docs/` folder
- Review the code comments for additional context

---

**Enjoy playing Emoji Evolution! 🎮✨**
