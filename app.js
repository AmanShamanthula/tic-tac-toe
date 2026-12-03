"use strict";

const WIN_PATTERNS = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
];

const cells = document.querySelectorAll(".cell");
const statusEl = document.getElementById("status");
const newGameBtn = document.getElementById("new-game");
const resetScoresBtn = document.getElementById("reset-scores");
const scoreEls = {
    O: document.getElementById("score-o"),
    X: document.getElementById("score-x"),
    draw: document.getElementById("score-draw"),
};

const state = {
    board: Array(9).fill(""),
    current: "O",
    starter: "O",
    gameOver: false,
    scores: { O: 0, X: 0, draw: 0 },
};

const other = (player) => (player === "O" ? "X" : "O");

function setStatus(text, isWin = false) {
    statusEl.textContent = text;
    statusEl.classList.toggle("status--win", isWin);
}

function updateScores() {
    scoreEls.O.textContent = state.scores.O;
    scoreEls.X.textContent = state.scores.X;
    scoreEls.draw.textContent = state.scores.draw;
}

function cellLabel(index, value) {
    const row = Math.floor(index / 3) + 1;
    const col = (index % 3) + 1;
    return `Row ${row}, column ${col}, ${value || "empty"}`;
}

function findWinningPattern() {
    return (
        WIN_PATTERNS.find(([a, b, c]) => {
            const v = state.board[a];
            return v && v === state.board[b] && v === state.board[c];
        }) || null
    );
}

function handleMove(index) {
    if (state.gameOver || state.board[index]) return;

    const player = state.current;
    state.board[index] = player;

    const cell = cells[index];
    cell.textContent = player;
    cell.classList.add(player === "O" ? "cell--o" : "cell--x");
    cell.disabled = true;
    cell.setAttribute("aria-label", cellLabel(index, player));

    const winningPattern = findWinningPattern();

    if (winningPattern) {
        endGame(winningPattern, player);
    } else if (state.board.every(Boolean)) {
        endGame(null, null);
    } else {
        state.current = other(player);
        setStatus(`Player ${state.current}'s turn`);
    }
}

function endGame(pattern, winner) {
    state.gameOver = true;
    cells.forEach((cell) => (cell.disabled = true));

    if (pattern) {
        pattern.forEach((i) => cells[i].classList.add("cell--win"));
        state.scores[winner] += 1;
        setStatus(`Player ${winner} wins!`, true);
    } else {
        state.scores.draw += 1;
        setStatus("It's a draw!");
    }
    updateScores();
}

function newGame() {
    state.board.fill("");
    state.gameOver = false;
    state.starter = other(state.starter); // alternate who starts each round
    state.current = state.starter;

    cells.forEach((cell, i) => {
        cell.textContent = "";
        cell.disabled = false;
        cell.className = "cell";
        cell.setAttribute("aria-label", cellLabel(i, ""));
    });

    setStatus(`Player ${state.current}'s turn`);
}

function resetScores() {
    state.scores = { O: 0, X: 0, draw: 0 };
    state.starter = "X"; // newGame() flips this back to O
    updateScores();
    newGame();
}

cells.forEach((cell, index) => {
    cell.addEventListener("click", () => handleMove(index));
});
newGameBtn.addEventListener("click", newGame);
resetScoresBtn.addEventListener("click", resetScores);

updateScores();
