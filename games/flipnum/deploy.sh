#!/bin/bash

# FlipNum Game Deployment Script
echo "🚀 Deploying FlipNum Game..."

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install dependencies
echo "Installing dependencies..."
pip install -r requirements.txt

# Install systemd service
echo "Installing systemd service..."
sudo cp flipnum.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable flipnum
sudo systemctl start flipnum

echo "✅ Deployment complete!"
echo "🎮 Game is running at: http://localhost:8000"
echo "📊 Check status with: sudo systemctl status flipnum"
