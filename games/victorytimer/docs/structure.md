# VictoryTimer - Game Structure Documentation

## Overview
VictoryTimer is a web-based quit-smoking timer application designed to help users track the time since their last cigarette and visualize their progress over time.

## Project Structure

```
victorytimer/
├── main.py              # FastAPI backend server
├── static/              # Frontend assets
│   ├── index.html       # Main HTML page
│   ├── style.css        # Stylesheets
│   ├── app.js           # Main application entry point
│   ├── timer.js         # Timer functionality
│   ├── button.js        # Button interactions
│   ├── chart.js         # Chart visualization
│   ├── message.js       # User messages and motivation
│   ├── service-worker.js # PWA service worker
│   └── manifest.webmanifest # PWA manifest
├── docs/                # Documentation
│   └── structure.md     # This file
├── venv/                # Python virtual environment
├── .gitignore           # Git ignore rules
├── README.md            # Project README
└── LICENSE              # Project license
```

## Components

### Backend (main.py)
- **FastAPI**: Lightweight Python web framework
- **Static File Serving**: Serves the frontend from the `/static` directory
- **Deployment**: Designed to run as a systemd service

### Frontend

#### HTML (index.html)
- Semantic HTML5 structure
- German language support
- Progressive Web App (PWA) ready

#### JavaScript Modules
- **app.js**: Application initialization and module coordination
- **timer.js**: Core timer functionality
  - Tracks time since last cigarette
  - Persistent storage using localStorage
  - Real-time updates every second
- **button.js**: Reset button functionality
- **chart.js**: Progress visualization using Chart.js
  - Displays quit attempts history
  - Visual feedback for motivation
- **message.js**: Motivational messages system
  - Time-based achievements
  - Encouraging feedback

#### Styling (style.css)
- Responsive design
- Dark theme support
- Kid-friendly colors and animations

## Features

1. **Timer Display**: Shows elapsed time since last cigarette
2. **Progress Tracking**: Visual chart of quit attempts
3. **Motivational Messages**: Time-based achievements and encouragement
4. **Persistent Storage**: Saves progress locally
5. **PWA Support**: Installable as a mobile app
6. **Responsive Design**: Works on all devices

## Data Storage

- Uses browser's localStorage for persistence
- Stores:
  - Last smoke timestamp
  - Quit attempt history
  - User preferences

## Deployment

The application is designed to be deployed as a systemd service:
- Service file: `victorytimer.service`
- Command: `sudo victorytimer`
- Runs on port 8000 by default

## Technologies Used

- **Backend**: Python 3.x, FastAPI
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Charting**: Chart.js
- **PWA**: Service Worker, Web App Manifest
- **Icons**: Emoji icons for universal compatibility
