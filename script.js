let boardState = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X"; 
let isGameActive = true;
let gameMode = "pvp"; 

// Score Records
let scores = { pvp: { p1: 0, p2: 0, ties: 0 }, cpu: { p1: 0, cpu: 0, ties: 0 } };

const winPatterns = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], 
    [0, 3, 6], [1, 4, 7], [2, 5, 8], 
    [0, 4, 8], [2, 4, 6]             
];

const modeScreen = document.getElementById('mode-screen');
const gameScreen = document.getElementById('game-screen');
const statusText = document.getElementById('status');
const cells = document.querySelectorAll('.cell');
const overlay = document.getElementById('overlay');
const overlayText = document.getElementById('overlay-text');

// Score DOM Targets
const p1Label = document.getElementById('score-p1-label');
const p2Label = document.getElementById('score-p2-label');
const p1Score = document.getElementById('score-p1');
const p2Score = document.getElementById('score-p2');
const tiesScore = document.getElementById('score-ties');

cells.forEach(cell => cell.addEventListener('click', handleCellClick));

function selectMode(mode) {
    gameMode = mode;
    
    // Customize Labels on Scoreboard
    if (gameMode === "cpu") {
        p1Label.innerText = "You (X)";
        p2Label.innerText = "CPU (O)";
    } else {
        p1Label.innerText = "Player X";
        p2Label.innerText = "Player O";
    }
    
    updateScoreboardDisplay();
    modeScreen.classList.remove('active');
    gameScreen.classList.add('active');
    resetGame();
}

function backToMenu() {
    gameScreen.classList.remove('active');
    modeScreen.classList.add('active');
}

function updateScoreboardDisplay() {
    const currentScore = scores[gameMode];
    p1Score.innerText = currentScore.p1;
    p2Score.innerText = gameMode === "cpu" ? currentScore.cpu : currentScore.p2;
    tiesScore.innerText = currentScore.ties;
}

function handleCellClick(e) {
    const clickedCell = e.target;
    const clickedIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (boardState[clickedIndex] !== "" || !isGameActive) return;

    makeMove(clickedCell, clickedIndex);

    if (isGameActive && gameMode === "cpu" && currentPlayer === "O") {
        isGameActive = false; 
        setTimeout(cpuMove, 500); 
    }
}

function makeMove(cell, index) {
    boardState[index] = currentPlayer;
    cell.classList.add(currentPlayer.toLowerCase());
    
    if (checkWin()) {
        endGame(false);
    } else if (boardState.every(cell => cell !== "")) {
        endGame(true);
    } else {
        currentPlayer = currentPlayer === "X" ? "O" : "X";
        statusText.innerText = gameMode === "cpu" && currentPlayer === "O" ? "CPU is thinking..." : `Player ${currentPlayer}'s Turn`;
        if (gameMode === "cpu" && currentPlayer === "X") isGameActive = true; 
    }
}

function cpuMove() {
    let emptyCells = [];
    boardState.forEach((val, idx) => { if (val === "") emptyCells.push(idx); });
    if (emptyCells.length === 0) return;

    let targetIndex = null;

    // 65% chance the CPU acts smart, 35% chance it picks randomly
    const isSmartMove = Math.random() < 0.65;

    if (isSmartMove) {
        // Step A: Can CPU win right now?
        targetIndex = findWinningMove("O");

        // Step B: If not, does it need to block the player from winning?
        if (targetIndex === null) {
            targetIndex = findWinningMove("X");
        }
    }

    // Step C: Fallback to random if no smart options were found or it decided to play casually
    if (targetIndex === null) {
        targetIndex = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    }

    const targetCell = document.querySelector(`[data-index='${targetIndex}']`);
    isGameActive = true; 
    makeMove(targetCell, targetIndex);
}

// Helper calculation checking if a specific marker ('X' or 'O') is one position away from completing a pattern
function findWinningMove(playerMarker) {
    for (let pattern of winPatterns) {
        const values = pattern.map(idx => boardState[idx]);
        const matchCount = values.filter(val => val === playerMarker).length;
        const emptyCount = values.filter(val => val === "").length;

        // If two spots match the target player and the remaining spot is empty, claim it
        if (matchCount === 2 && emptyCount === 1) {
            const blankSubIndex = values.indexOf("");
            return pattern[blankSubIndex];
        }
    }
    return null;
}

function checkWin() {
    for (let pattern of winPatterns) {
        const [a, b, c] = pattern;
        if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
            document.querySelector(`[data-index='${a}']`).classList.add('win');
            document.querySelector(`[data-index='${b}']`).classList.add('win');
            document.querySelector(`[data-index='${c}']`).classList.add('win');
            return true;
        }
    }
    return false;
}

function endGame(isDraw) {
    isGameActive = false;
    const currentScore = scores[gameMode];

    if (isDraw) {
        overlayText.innerText = "It's a Draw! 👔";
        currentScore.ties++;
    } else {
        if (gameMode === "cpu") {
            if (currentPlayer === "X") {
                overlayText.innerText = "You Win! 🎉";
                currentScore.p1++;
            } else {
                overlayText.innerText = "CPU Wins! 🤖";
                currentScore.cpu++;
            }
        } else {
            overlayText.innerText = `Player ${currentPlayer} Wins! 🎉`;
            if (currentPlayer === "X") currentScore.p1++; else currentScore.p2++;
        }
    }
    
    updateScoreboardDisplay();
    setTimeout(() => overlay.classList.add('active'), 600);
}

function closeOverlay() {
    overlay.classList.remove('active');
    resetGame();
}

function resetGame() {
    boardState = ["", "", "", "", "", "", "", "", ""];
    currentPlayer = "X";
    isGameActive = true;
    statusText.innerText = "Player X's Turn";
    cells.forEach(cell => {
        cell.className = "cell";
    });
}