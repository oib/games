// Prevent FOUC - Wait for stylesheet to be loaded
function waitForStylesheet() {
    // Check if stylesheet is loaded
    const sheets = document.styleSheets;
    for (let i = 0; i < sheets.length; i++) {
        if (sheets[i].href && sheets[i].href.includes('style.css')) {
            // Stylesheet found, check if it's loaded
            try {
                // Try to access a rule - this will throw an error if not loaded
                const rules = sheets[i].cssRules || sheets[i].rules;
                document.body.classList.add('loaded');
                return;
            } catch (e) {
                // Not loaded yet
                break;
            }
        }
    }
    
    // If not loaded, check again
    setTimeout(waitForStylesheet, 10);
}

// Fallback timeout - show page after 2 seconds even if stylesheet not loaded
setTimeout(() => {
    if (!document.body.classList.contains('loaded')) {
        document.body.classList.add('loaded');
    }
}, 2000);

// Start checking when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', waitForStylesheet);
} else {
    waitForStylesheet();
}

// Simpler approach to show 3s 'Get ready...' and then start dynamic loop

let lastGrid = [];
let currentGrid = [];
let gameStartTime = null;

// Linear formula: from 3s down to 1s over 60s
function getInterval(secondsElapsed) {
    return Math.max(1, -secondsElapsed / 30 + 3);
}

function renderGrid(grid) {
    const gridDiv = document.getElementById('grid');
    gridDiv.innerHTML = '';
    grid.forEach((num, idx) => {
        const cell = document.createElement('button');
        cell.textContent = num;
        cell.onclick = () => guess(idx);
        gridDiv.appendChild(cell);
    });
}

function initGame() {
    // 1) Fetch grid once
    fetch('/get_grid')
        .then(r => r.json())
        .then(grid => {
            currentGrid = [...grid];
            renderGrid(currentGrid);

            // 2) Show 'Get ready...' for 3s
            const feedback = document.getElementById('feedback');
            feedback.textContent = "⏳ Get ready...";

            setTimeout(() => {
                feedback.textContent = "";

                // 3) Now start the game
                lastGrid = [...currentGrid];
                gameStartTime = Date.now();
                startStats();
                startDynamicLoop();
            }, 3000);
        })
        .catch(err => {
            // Silently handle errors
        });
}

function startDynamicLoop() {
    // Repeatedly fetch grid at decreasing intervals
    function loop() {
        const secondsElapsed = (Date.now() - gameStartTime) / 1000;
        const nextInterval = getInterval(secondsElapsed);
        fetchGrid();
        setTimeout(loop, nextInterval * 1000);
    }
    loop();
}

function fetchGrid() {
    fetch('/get_grid')
        .then(r => r.json())
        .then(grid => {
            lastGrid = [...currentGrid];
            currentGrid = [...grid];
            renderGrid(currentGrid);
        })
        .catch(err => {
            // Silently handle errors
        });
}

function guess(idx) {
    const feedback = document.getElementById('feedback');
    if (lastGrid.length === 9 && currentGrid[idx] !== lastGrid[idx]) {
        feedback.textContent = "✅ Correct!";
        incrementCorrect();
    } else {
        feedback.textContent = "❌ Try again!";
        incrementWrong();
    }
    setTimeout(() => feedback.textContent = "", 1500);
}

// Kick off
initGame();

