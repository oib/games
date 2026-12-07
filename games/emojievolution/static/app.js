import { ALL_EMOJIS } from './emoji.js';
import { checkWithOllama } from './ollama.js';
import { updateLanguage, loadSavedLanguage, currentLanguage, translations } from './translations.js';

document.addEventListener('DOMContentLoaded', () => {
    // Prevent FOUC - Make page visible once DOM is loaded
    document.documentElement.classList.add('loaded');
    
    // Also make visible after a short delay as fallback
    setTimeout(() => {
        document.documentElement.classList.add('loaded');
    }, 100);
    
    const slots = document.querySelectorAll('.emoji-slot');
    const emojiBank = document.getElementById('emoji-bank');
    const feedback = document.getElementById('feedback');
    const resetBtn = document.getElementById('reset-btn');
    const submitBtn = document.getElementById('submit-btn');

    // Create magic wand cursor follower
    const cursor = document.createElement('div');
    cursor.id = 'magic-cursor';
    cursor.textContent = '🪄';
    cursor.style.position = 'fixed';
    cursor.style.pointerEvents = 'none';
    cursor.style.zIndex = '10000';
    cursor.style.fontSize = '24px';
    cursor.style.transition = 'transform 0.1s ease';
    document.body.appendChild(cursor);

    // Move cursor with mouse
    document.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
        cursor.style.transform = 'translate(-50%, -50%)';
    });

    // Hide cursor when mouse leaves window
    document.addEventListener('mouseleave', () => {
        cursor.style.display = 'none';
    });

    // Show cursor when mouse enters window
    document.addEventListener('mouseenter', () => {
        cursor.style.display = 'block';
    });

    // Load saved language
    const savedLang = loadSavedLanguage();
    
    // Setup language toggle buttons
    const langButtons = document.querySelectorAll('.lang-btn');
    langButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.getAttribute('data-lang');
            
            // Update active button
            langButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Update language
            updateLanguage(lang);
        });
    });
    
    // Set active button for current language
    langButtons.forEach(btn => {
        if (btn.getAttribute('data-lang') === savedLang) {
            btn.classList.add('active');
        }
    });

    const allEmojis = ALL_EMOJIS;
    
    // Fisher-Yates shuffle algorithm to get unique random emojis
    function shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
    
    const selectedEmojis = shuffleArray(allEmojis).slice(0, 9);

    // Fill emoji bank with shuffled emojis
    selectedEmojis.forEach(emoji => {
        const span = document.createElement("span");
        span.className = "emoji";
        span.textContent = emoji;
        span.draggable = true;
        span.addEventListener("dragstart", (e) => {
            e.dataTransfer.setData("text", e.target.textContent);
        });
        emojiBank.appendChild(span);
    });

    // Drag and Drop Setup (emoji drag already handled inline)

    slots.forEach(slot => {
        slot.addEventListener("dragover", (e) => {
            e.preventDefault();
            slot.classList.add("drag-over");
        });
        
        slot.addEventListener("dragleave", (e) => {
            slot.classList.remove("drag-over");
        });
        
        slot.addEventListener("drop", (e) => {
            e.preventDefault();
            slot.classList.remove("drag-over");
            const emoji = e.dataTransfer.getData("text");
            slot.textContent = emoji;
            
            // Add a little celebration animation
            slot.style.animation = "bounce 0.5s ease";
            setTimeout(() => {
                slot.style.animation = "";
            }, 500);
            
            saveSequence();
            checkPuzzle();
        });
    });

    // Auto-check puzzle when a drop occurs
    async function checkPuzzle() {
        const sequence = Array.from(slots).map(slot => slot.textContent || "");
        const t = translations[currentLanguage];

        feedback.innerHTML = '<div class="loading"></div> ' + t.generating;

        try {
            const result = await checkWithOllama(sequence, currentLanguage);
            const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
            feedback.innerHTML = esc(result)
                .split("\n")
                .join("<br>");
            
            // Add celebration confetti
            createConfetti();
        } catch (error) {
            feedback.textContent = "Failed to get response from AI";
        }
    }

    // Fun confetti effect
    function createConfetti() {
        const colors = ['#FFD700', '#FF69B4', '#00CED1', '#FF6347', '#98FB98'];
        const confettiCount = 50;
        
        for (let i = 0; i < confettiCount; i++) {
            const confetti = document.createElement('div');
            confetti.style.position = 'fixed';
            confetti.style.width = '10px';
            confetti.style.height = '10px';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.top = '-10px';
            confetti.style.borderRadius = '50%';
            confetti.style.pointerEvents = 'none';
            confetti.style.zIndex = '9999';
            document.body.appendChild(confetti);
            
            const animation = confetti.animate([
                { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
                { transform: `translateY(${window.innerHeight}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }
            ], {
                duration: Math.random() * 2000 + 1000,
                easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
            });
            
            animation.onfinish = () => confetti.remove();
        }
    }

    // Reset Puzzle
    resetBtn.addEventListener("click", () => {
        slots.forEach(slot => slot.textContent = "");
        localStorage.removeItem("emojiSequence");
        feedback.textContent = "";
    });

    // Save sequence to localStorage
    function saveSequence() {
        const sequence = Array.from(slots).map(slot => slot.textContent || "");
        localStorage.setItem("emojiSequence", JSON.stringify(sequence));
    }
});

