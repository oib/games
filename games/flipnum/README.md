# 🔢 FlipNum Game

A fast-paced number observation game where players must identify which number in a 3x3 grid changes randomly.

## 🎮 How to Play

1. Watch the 3x3 grid of numbers carefully
2. One number will change periodically
3. Click the number that changed to score a point
4. The game gets faster as time goes on!

## 🚀 Quick Start

### Manual Installation
```bash
# Clone the repository
git clone https://github.com/yourusername/flipnum.git
cd flipnum

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install fastapi uvicorn

# Run the game
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Systemd Service Installation
```bash
# Copy the service file
sudo cp flipnum.service /etc/systemd/system/

# Reload systemd
sudo systemctl daemon-reload

# Start the service
sudo systemctl start flipnum

# Enable on boot
sudo systemctl enable flipnum
```

## 📁 Project Structure

```
flipnum/
├── main.py              # FastAPI backend server
├── static/
│   ├── index.html       # Main game page
│   ├── style.css        # Dark theme styling
│   ├── app.js           # Core game logic
│   └── stats.js         # Score tracking
├── docs/
│   └── structure.md     # Technical documentation
├── flipnum.service      # Systemd service file
├── LICENSE              # MIT License
└── README.md            # This file
```

## 🎯 Game Features

- Progressive difficulty (starts at 3s intervals, goes down to 0.5s)
- Real-time score tracking
- Kid-friendly dark theme
- No login required
- Responsive design

## 🛠️ Tech Stack

- **Backend**: FastAPI (Python)
- **Frontend**: Vanilla HTML/CSS/JavaScript
- **Deployment**: systemd service

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
