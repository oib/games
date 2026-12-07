# MiniTactix 4x4

A fun, kid-friendly tactical tic-tac-toe game played on a 4x4 grid with emoji symbols!

![Game Preview](https://img.shields.io/badge/Game-4x4%20Tic--Tac--Toe-blue)
![License](https://img.shields.io/badge/License-MIT-green)
![Theme](https://img.shields.io/badge/Theme-Dark%20Mode-purple)

## Features

- 🎮 4x4 grid tactical gameplay
- 🎨 Kid-friendly dark theme with animations
- 😊 Emoji-based symbols (randomly selected each game)
- 🤖 NPC opponent with smart random moves
- 📱 Mobile-responsive PWA (Progressive Web App)
- 🌙 Beautiful dark mode interface
- ✨ Smooth animations and hover effects

## How to Play

1. Choose your symbol (X or O)
2. Take turns placing symbols on the 4x4 grid
3. Get 3 symbols in a row to win!
4. Winning lines can be horizontal, vertical, or diagonal
5. The NPC starts with 3-5 random moves for added challenge

## Installation

### Local Development

```bash
# Clone the repository
git clone https://github.com/yourusername/minitactix.git
cd minitactix

# Create virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the server
uvicorn main:app --host 0.0.0.0 --port 8000
```

Open your browser and navigate to `http://localhost:8000`

### Systemd Service (Production)

1. Copy the service file:
```bash
sudo cp minitactix.service /etc/systemd/system/
```

2. Reload systemd and start the service:
```bash
sudo systemctl daemon-reload
sudo systemctl enable minitactix
sudo systemctl start minitactix
```

3. Check status:
```bash
sudo systemctl status minitactix
```

## Game Rules

- The game is played on a 4x4 grid (16 cells)
- Players take turns placing symbols
- Win by getting 3 symbols in a row
- Multiple winning combinations are possible:
  - 8 horizontal lines (2 per row)
  - 8 vertical lines (2 per column)
  - 6 diagonal lines
- If the board fills up with no winner, it's a draw!

## Technologies Used

- **Backend**: FastAPI (Python)
- **Frontend**: Vanilla HTML5, CSS3, JavaScript
- **Styling**: CSS Grid, Flexbox, CSS Variables
- **PWA**: Service Worker for offline support

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built with ❤️ for kids and kids at heart!
- Inspired by classic tic-tac-toe with a tactical twist
