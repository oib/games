// /var/www/minitactix/static/app.js
let board = []
let playerSymbol = ''
let npcSymbol = ''
let playerEmoji = ''
let npcEmoji = ''
let gameOver = false

const MARK_COLORS = ['#FF5252', '#4CAF50', '#42A5F5', '#FFA726', '#F5F5F5', '#2B2B3D', '#FFEB3B', '#BA68C8', '#26C6DA']
let playerColor = ''
let npcColor = ''

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
  // Ensure CSS is loaded before showing content
  const styleSheets = Array.from(document.styleSheets);
  let loadedSheets = 0;
  
  function checkAllStylesLoaded() {
    loadedSheets++;
    if (loadedSheets >= styleSheets.length) {
      document.documentElement.classList.add('loaded');
    }
  }
  
  if (styleSheets.length === 0) {
    document.documentElement.classList.add('loaded');
  } else {
    styleSheets.forEach(sheet => {
      if (sheet.rules || sheet.cssRules) {
        checkAllStylesLoaded();
      } else {
        sheet.onload = checkAllStylesLoaded;
        setTimeout(checkAllStylesLoaded, 1000); // Fallback timeout
      }
    });
  }
  
  // Make startGame globally accessible
  window.startGame = function(symbol) {
    playerSymbol = symbol
    npcSymbol = symbol === 'X' ? 'O' : 'X'

    const shuffled = [...MARK_COLORS].sort(() => 0.5 - Math.random())
    playerColor = shuffled[0]
    npcColor = shuffled[1]

    document.getElementById('start-screen').classList.add('hidden')
    document.getElementById('info').classList.remove('hidden')
    document.getElementById('board').classList.remove('hidden')
    document.getElementById('restart').classList.remove('hidden')
    document.getElementById('info').innerHTML = `You are <b style="color:${playerColor}">${playerSymbol}</b> — NPC is <b style="color:${npcColor}">${npcSymbol}</b>`
    initBoard()
    randomNPCMoves(1)
    renderBoard()
  }

  function initBoard() {
    board = Array(16).fill('')
  }

  function renderBoard() {
    const boardDiv = document.getElementById('board')
    boardDiv.innerHTML = ''
    board.forEach((val, idx) => {
      const tile = document.createElement('div')
      tile.className = 'tile'
      tile.textContent = val
      tile.style.color = val === playerSymbol ? playerColor : (val === npcSymbol ? npcColor : '')
      tile.onclick = () => playerMove(idx)
      if (val !== '' || gameOver) tile.onclick = null
      boardDiv.appendChild(tile)
    })
  }

  function playerMove(index) {
    if (board[index] !== '' || gameOver) return
    board[index] = playerSymbol
    if (checkWin(playerSymbol)) {
      endGame(`${playerSymbol} wins!`)
      return
    }
    if (board.includes('')) {
      randomNPCMoves(1)
      if (checkWin(npcSymbol)) {
        endGame(`${npcSymbol} wins!`)
        return
      }
    }
    if (!board.includes('')) endGame("It's a draw!")
    renderBoard()
  }

  function randomNPCMoves(count) {
    for (let i = 0; i < count; i++) {
      const free = board.map((v, i) => v === '' ? i : null).filter(v => v !== null)
      if (free.length === 0) return
      const pick = free[Math.floor(Math.random() * free.length)]
      board[pick] = npcSymbol
    }
  }

  function checkWin(sym) {
    const lines = [
      [0,1,2], [1,2,3],
      [4,5,6], [5,6,7],
      [8,9,10], [9,10,11],
      [12,13,14], [13,14,15],
      [0,4,8], [4,8,12],
      [1,5,9], [5,9,13],
      [2,6,10], [6,10,14],
      [3,7,11], [7,11,15],
      [0,5,10], [1,6,11],
      [4,9,14], [5,10,15],
      [2,5,8], [3,6,9],
      [6,9,12], [7,10,13]
    ]
    return lines.some(line => line.every(i => board[i] === sym))
  }

  function endGame(msg) {
    document.getElementById('status').textContent = msg
    gameOver = true
    renderBoard()
  }

  // Make restartGame globally accessible
  window.restartGame = function() {
    // Reset game state
    board = []
    playerSymbol = ''
    npcSymbol = ''
    playerEmoji = ''
    npcEmoji = ''
    gameOver = false
    
    // Clear status
    document.getElementById('status').textContent = ''
    
    // Start new game with random symbol
    startGame(Math.random() > 0.5 ? 'X' : 'O')
  }
})

// PWA service worker registration
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('service-worker.js')
  })
}

