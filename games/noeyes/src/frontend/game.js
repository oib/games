// Game state
let gameState = {
    mode: 'menu',
    currentColor: null,
    ready: false,
    selectedColors: ['rot', 'gelb', 'blau', 'grün'], // All colors selected by default
    currentLang: 'de',
    useFestival: false, // Toggle for Festival vs Web Speech
    festivalAvailable: false
};

// Translation system
const translations = {
    de: {
        'select-colors': 'Wähle Farben (mindestens 2):',
        'color-red': 'Rot',
        'color-yellow': 'Gelb',
        'color-blue': 'Blau',
        'color-green': 'Grün',
        'color-orange': 'Orange',
        'color-pink': 'Pink',
        'start-game': 'Start Game',
        'test-speech': 'Test Speech',
        'press-esc': 'Drücke ESC zum Zurückkehren zum Menü',
        'color': 'Farbe:',
        'space-hint': 'SPACE - Nächste Farbe / Farbe ansagen',
        'esc-hint': 'ESC - Zurück zum Menü'
    },
    en: {
        'select-colors': 'Select colors (minimum 2):',
        'color-red': 'Red',
        'color-yellow': 'Yellow',
        'color-blue': 'Blue',
        'color-green': 'Green',
        'color-orange': 'Orange',
        'color-pink': 'Pink',
        'start-game': 'Start Game',
        'test-speech': 'Test Speech',
        'press-esc': 'Press ESC to return to menu',
        'color': 'Color:',
        'space-hint': 'SPACE - Next color / Announce color',
        'esc-hint': 'ESC - Back to menu'
    }
};

// Voice testing function
function testSpeechQuality() {
    if ('speechSynthesis' in window) {
        const voices = window.speechSynthesis.getVoices();
        
        // Test German and English
        const testTexts = {
            'de-DE': 'Test deutsche Aussprache',
            'en-US': 'Test English pronunciation'
        };
        
        Object.entries(testTexts).forEach(([lang, text]) => {
            setTimeout(() => {
                speak(text);
            }, 1000);
        });
    }
}

// Enhanced pronunciation with phonetic hints
const enhancedColorNames = {
    de: {
        'rot': 'Rot',
        'gelb': 'Gelb',
        'blau': 'Blau',
        'grün': 'Grün',
        'orange': 'Orange',
        'pink': 'Rosa'
    },
    en: {
        'rot': 'Red',
        'gelb': 'Yellow',
        'blau': 'Blue',
        'grün': 'Green',
        'orange': 'orange',
        'pink': 'pink'
    }
};

function setLanguage(lang) {
    gameState.currentLang = lang;
    
    // Update all translatable elements
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (translations[lang][key]) {
            element.textContent = translations[lang][key];
        }
    });
    
    // Update language button states
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.lang === lang) {
            btn.classList.add('active');
        }
    });
    
    // Update speech synthesis language
    updateSpeechLanguage();
}

function updateSpeechLanguage() {
    // This will be used when speaking colors
    const lang = gameState.currentLang;
    return lang === 'de' ? 'de-DE' : 'en-US';
}

// Color selection functionality
function initColorSelection() {
    const tiles = document.querySelectorAll('.color-tile');
    const startBtn = document.getElementById('startBtn');
    
    // Set initial state
    tiles.forEach(tile => {
        const color = tile.dataset.color;
        if (gameState.selectedColors.includes(color)) {
            tile.classList.add('selected');
        }
    });
    updateStartButton();
    
    // Add click handlers
    tiles.forEach(tile => {
        tile.addEventListener('click', () => toggleColor(tile));
    });
}

function toggleColor(tile) {
    const color = tile.dataset.color;
    const isSelected = tile.classList.contains('selected');
    
    if (isSelected) {
        // Don't allow deselecting if it would result in less than 2 colors
        if (gameState.selectedColors.length <= 2) {
            return;
        }
        tile.classList.remove('selected');
        gameState.selectedColors = gameState.selectedColors.filter(c => c !== color);
    } else {
        tile.classList.add('selected');
        gameState.selectedColors.push(color);
    }
    
    updateStartButton();
}

function updateStartButton() {
    const startBtn = document.getElementById('startBtn');
    if (gameState.selectedColors.length >= 2) {
        startBtn.disabled = false;
    } else {
        startBtn.disabled = true;
    }
}

// Festival TTS function
async function speakWithFestival(text, lang = 'de') {
    try {
        // Validate input text length and content
        if (!text || typeof text !== 'string') {
            console.error('Invalid text input for Festival TTS');
            return false;
        }
        
        // Trim whitespace
        text = text.trim();
        
        // Check minimum length
        if (text.length === 0) {
            console.error('Empty text input for Festival TTS');
            return false;
        }
        
        // Check maximum length (espeak-ng can handle longer texts, but we should be reasonable)
        const MAX_TEXT_LENGTH = 500;
        if (text.length > MAX_TEXT_LENGTH) {
            console.warn(`Text too long for Festival TTS (${text.length} > ${MAX_TEXT_LENGTH}), truncating`);
            text = text.substring(0, MAX_TEXT_LENGTH);
        }
        
        const response = await fetch('/api/speech/festival', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                text: text,
                lang: lang
            })
        });
        
        if (response.ok) {
            const audioBlob = await response.blob();
            const audioUrl = URL.createObjectURL(audioBlob);
            const audio = new Audio(audioUrl);
            
            audio.play();
            
            // Clean up after playback
            audio.onended = () => URL.revokeObjectURL(audioUrl);
            
            return true;
        } else {
            console.error('Festival TTS failed:', response.statusText);
            return false;
        }
    } catch (error) {
        console.error('Error with Festival TTS:', error);
        return false;
    }
}

// Text-to-Speech Funktion
async function speak(text) {
    // Show visual feedback immediately
    showSpeechFeedback(text);
    
    // Try Festival first if available and enabled
    if (gameState.useFestival && gameState.festivalAvailable) {
        const success = await speakWithFestival(text, gameState.currentLang);
        if (success) return;
    }
    
    // Fallback to Web Speech API
    if ('speechSynthesis' in window) {
        // Cancel any ongoing speech
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Set language based on current selection
        const speechLang = updateSpeechLanguage();
        utterance.lang = speechLang;
        
        // Enhanced voice selection - prefer high-quality voices
        const voices = window.speechSynthesis.getVoices();
        let selectedVoice = null;
        
        // Priority order for voice selection
        const voicePreferences = speechLang === 'de-DE' ? [
            'de-DE', 'de', 'German'
        ] : [
            'en-US', 'en-GB', 'en', 'English'
        ];
        
        // Try to find the best voice
        for (const pref of voicePreferences) {
            selectedVoice = voices.find(v => 
                v.lang.includes(pref) && 
                (v.localService || v.name.includes('Google') || v.name.includes('Microsoft'))
            );
            if (selectedVoice) break;
        }
        
        // Fallback to any voice with the right language
        if (!selectedVoice) {
            selectedVoice = voices.find(v => v.lang.includes(speechLang.split('-')[0]));
        }
        
        if (selectedVoice) {
            utterance.voice = selectedVoice;
        }
        
        // Enhanced speech settings for better quality
        utterance.rate = 0.7; // Even slower for clarity
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        
        // Add pauses for better comprehension
        if (text.length > 1) {
            utterance.text = text + '...'; // Add slight pause
        }
        
        utterance.onstart = () => {};
        utterance.onend = () => {};
        utterance.onerror = (event) => {
            console.error('Web Speech error:', event.error);
            // Fallback: try with default settings
            if (event.error === 'network') {
                const fallback = new SpeechSynthesisUtterance(text);
                fallback.lang = speechLang;
                fallback.rate = 0.8;
                window.speechSynthesis.speak(fallback);
            }
        };
        
        window.speechSynthesis.speak(utterance);
    } else {
        console.error('Speech synthesis not supported');
    }
}

// Beep sound function
function playBeep() {
    // Create audio context for beep
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800; // 800 Hz beep
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
}

// Visual feedback for speech
function showSpeechFeedback(text) {
    // Create or update visual feedback element
    let feedback = document.getElementById('speech-feedback');
    if (!feedback) {
        feedback = document.createElement('div');
        feedback.id = 'speech-feedback';
        feedback.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0,0,0,0.8);
            color: white;
            padding: 20px 40px;
            border-radius: 10px;
            font-size: 2rem;
            z-index: 1000;
            pointer-events: none;
        `;
        document.body.appendChild(feedback);
    }
    
    feedback.textContent = text.toUpperCase();
    feedback.style.display = 'block';
    
    // Hide after 3 seconds
    setTimeout(() => {
        feedback.style.display = 'none';
    }, 3000);
}

// Menu Funktionen
function showMenu() {
    document.getElementById('menu').style.display = 'flex';
    document.getElementById('game').style.display = 'none';
    gameState.mode = 'menu';
}

function showGame() {
    document.getElementById('menu').style.display = 'none';
    document.getElementById('game').style.display = 'block';
}

async function startGame() {
    try {
        const response = await fetch(`/api/game/mode/game`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                selected_colors: gameState.selectedColors
            })
        });
        const data = await response.json();
        
        if (data.success) {
            gameState.mode = 'game';
            showGame();
            await nextColor();
        }
    } catch (error) {
        console.error('Error starting game:', error);
    }
}

async function nextColor() {
    try {
        const response = await fetch('/api/game/next-color', {
            method: 'POST'
        });
        const data = await response.json();
        
        if (data.success) {
            gameState.currentColor = data.color_name;
            gameState.ready = data.ready;
            
            // Farbe anzeigen
            document.getElementById('colorCanvas').style.backgroundColor = data.color_hex;
            document.getElementById('currentColor').textContent = data.color_name;
            
            // Beep to indicate color is ready
            if (data.ready) {
                setTimeout(() => playBeep(), 500);
            }
        }
    } catch (error) {
        console.error('Error getting next color:', error);
    }
}

async function announceColor() {
    if (gameState.currentColor && gameState.ready) {
        // Speak enhanced color name in current language
        const colorName = enhancedColorNames[gameState.currentLang][gameState.currentColor];
        speak(colorName);
        // 3 Sekunden warten, dann neue Farbe
        setTimeout(() => {
            nextColor();
        }, 3000);
    }
}

// Keyboard Event Handler
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        if (gameState.mode !== 'menu') {
            showMenu();
        }
    } else if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        if (gameState.mode !== 'menu' && gameState.ready) {
            announceColor();
        }
    }
});

// Initialisierung
document.addEventListener('DOMContentLoaded', async () => {
    showMenu();
    initColorSelection();
    initLanguageSelection();
    
    // Check Festival availability
    await checkFestivalStatus();
    
    // Load voices for speech synthesis
    if ('speechSynthesis' in window) {
        window.speechSynthesis.getVoices();
        // Some browsers need this to be called after voices are loaded
        window.speechSynthesis.onvoiceschanged = () => {
            window.speechSynthesis.getVoices();
        };
    }
});

async function checkFestivalStatus() {
    try {
        const response = await fetch('/api/speech/status');
        const data = await response.json();
        gameState.festivalAvailable = data.festival_available;
        
        // Auto-enable Festival if available
        if (gameState.festivalAvailable) {
            gameState.useFestival = true;
        }
    } catch (error) {
        gameState.festivalAvailable = false;
    }
}

function initLanguageSelection() {
    // Add click handlers to language buttons
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            setLanguage(btn.dataset.lang);
        });
    });
    
    // Set initial language
    setLanguage('de');
}
