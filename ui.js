import { initEngine } from './wasm-bridge.js';
const EMPTY = ' ';
const COMPUTER_DELAY_MS = 350;

export const engine = {
    get_computer_move(boardStr, player, computer) {
    throw new Error('get_computer_move is not wired up yet');
    },
    get_game_status(boardStr, player, computer) {
    throw new Error('get_game_status is not wired up yet');
    },
    get_winning_line: null,
};

export function registerEngine(impl) {
    Object.assign(engine, impl);
}

export const hooks = {
    onGameStart(state) {},
    onMove(who, index, state) {},
    onGameEnd(status, state) {},
};
export function serializeBoard(board) {
    return board.map((c) => (c === 'X' || c === 'O' ? c : EMPTY)).join('');
}

const other = (sign) => (sign === 'X' ? 'O' : 'X');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const state = {
    started: false,
    over: false,
    locked: false,
    playerSign: 'X',
    computerSign: 'O',
    board: Array(9).fill(EMPTY),
    turn: null,
    scores: { player: 0, computer: 0, draw: 0 },
    gameId: 0,
};
const $ = (sel) => document.querySelector(sel);
const boardEl = $('#board');
const cells = [...boardEl.querySelectorAll('.cell')];
const signBtns = [...document.querySelectorAll('.sign-btn')];
const statusEl = $('#status');
const statusText = $('#status-text');
const signHint = $('#sign-hint');
const restartBtn = $('#restart-btn');
const resetScoreBtn = $('#reset-score-btn');
const scoreEls = {
    player: $('#score-player'),
    computer: $('#score-computer'),
    draw: $('#score-draw'),
};

function setStatus(text, stateName) {
    statusText.textContent = text;
    statusEl.dataset.state = stateName;
}

function renderBoard(justPlaced = -1, winLine = null) {
    const canPlay =
    !state.over && !state.locked &&
    ((state.started && state.turn === 'player') || (!state.started && state.playerSign === 'X'));

    cells.forEach((cell, i) => {
        const mark = state.board[i];
        const filled = mark !== EMPTY;
        cell.textContent = filled ? mark : '';
        cell.classList.toggle('is-filled', filled);
        cell.classList.toggle('is-x', mark === 'X');
        cell.classList.toggle('is-o', mark === 'O');
        cell.classList.toggle('is-winning', !!winLine && winLine.includes(i));
        cell.disabled = filled || !canPlay;
        cell.setAttribute('aria-label', `Cell ${i + 1}, ${filled ? mark : 'empty'}`);

    if (i === justPlaced) {
        cell.classList.remove('just-placed');
        void cell.offsetWidth;
        cell.classList.add('just-placed');
    }
    });
    boardEl.classList.toggle('is-locked', !canPlay && !state.over);
}

function renderSignControls() {
    signBtns.forEach((btn) => {
        const selected = btn.dataset.sign === state.playerSign;
        btn.classList.toggle('is-selected', selected);
        btn.setAttribute('aria-checked', String(selected));
        btn.disabled = state.started;
    });
    signHint.textContent = state.started
    ? 'Sign is locked until you start a new game.'
    : 'X goes first. Pick a sign, then tap a cell to start.';
}

function renderScores() {
    for (const key of Object.keys(scoreEls)) scoreEls[key].textContent = state.scores[key];
}

function renderIdleStatus() {
    if (state.playerSign === 'X') {
        setStatus('Your move. Tap any cell to start', 'idle');
    }
    else {
    setStatus('Computer opens as X. Press Start game', 'idle');
    }
    restartBtn.textContent = 'Start game';
}

function startGame() {
    if (state.started) return;
    state.started = true;
    state.turn = state.playerSign === 'X' ? 'player' : 'computer';
    restartBtn.textContent = 'New game';
    renderSignControls();
    hooks.onGameStart(state);

    if (state.turn === 'player') {
        setStatus(`Your turn (${state.playerSign})`, 'player-turn');
        renderBoard();
    }
    else {
    renderBoard();
    computerTurn();
    }
}

function resetGame() {
    state.gameId++;
    state.started = false;
    state.over = false;
    state.locked = false;
    state.turn = null;
    state.board = Array(9).fill(EMPTY);
    renderSignControls();
    renderBoard();
    renderIdleStatus();
}

function resetScore() {
    state.scores = { player: 0, computer: 0, draw: 0 };
    renderScores();
}

function selectSign(sign) {
    if (state.started) return;
    state.playerSign = sign;
    state.computerSign = other(sign);
    renderSignControls();
    renderBoard();
    renderIdleStatus();
}

async function onCellClick(index) {
    if (state.over || state.locked || state.board[index] !== EMPTY) return;
    if (!state.started) startGame();
    if (state.turn !== 'player') return;

    const gameId = state.gameId;
    state.board[index] = state.playerSign;
    state.turn = null;
    renderBoard(index);
    hooks.onMove('player', index, state);

    if (await checkStatus(gameId)) return;
    if (gameId !== state.gameId) return;
    await computerTurn();
}

async function computerTurn() {
    const gameId = state.gameId;
    state.turn = 'computer';
    setStatus('Computer is thinking…', 'computer-turn');
    renderBoard();

    try {
        if (COMPUTER_DELAY_MS) await sleep(COMPUTER_DELAY_MS);
        const move = await engine.get_computer_move(
        serializeBoard(state.board), state.playerSign, state.computerSign
    );
    if (gameId !== state.gameId) return;
    if (!Number.isInteger(move) || move < 0 || move > 8 || state.board[move] !== EMPTY) {
        throw new Error(`Engine returned an invalid move: ${move}`);
    }
    state.board[move] = state.computerSign;
    renderBoard(move);
    hooks.onMove('computer', move, state);
} 
catch (err) {
    return engineError(err, gameId);
}

if (await checkStatus(gameId)) return;
if (gameId !== state.gameId) return;

state.turn = 'player';
setStatus(`Your turn (${state.playerSign})`, 'player-turn');
renderBoard();
}

async function checkStatus(gameId) {
    let result;
    try {
        result = await engine.get_game_status(
        serializeBoard(state.board), state.playerSign, state.computerSign
        );
    }
    catch (err) {
    engineError(err, gameId);
    return true;
    }
    if (gameId !== state.gameId) return true;
    const status = typeof result === 'object' && result ? result.status : result;
    let line = typeof result === 'object' && result ? result.line ?? null : null;
    if (status === 'ongoing') return false;
    if (!['player_win', 'computer_win', 'draw'].includes(status)) {
    engineError(new Error(`Unknown status from engine: ${status}`), gameId);
    return true;
}

    if (!line && status !== 'draw' && typeof engine.get_winning_line === 'function') {
    try {
        line = await engine.get_winning_line(serializeBoard(state.board));
    }
    catch {}
    if (gameId !== state.gameId) return true;
    }
    endGame(status, line);
    return true;
}

function endGame(status, line) {
    state.over = true;
    state.turn = null;
    if (status === 'player_win') state.scores.player++;
    else if (status === 'computer_win') state.scores.computer++;
    else state.scores.draw++;

    const messages = {
        player_win: 'You win!',
        computer_win: 'Computer wins',
        draw: "It's a draw",
    };
setStatus(messages[status], status);
renderScores();
renderBoard(-1, line);
restartBtn.textContent = 'New game';
hooks.onGameEnd(status, state);
}

function engineError(err, gameId) {
    if (gameId !== state.gameId) return;
    console.error(err);
    state.locked = true;
    state.turn = null;
    setStatus('Engine error. Check the console, then start a new game', 'error');
    renderBoard();
}

boardEl.addEventListener('click', (e) => {
    const cell = e.target.closest('.cell');
    if (cell && !cell.disabled) onCellClick(Number(cell.dataset.index));
});

signBtns.forEach((btn) =>
    btn.addEventListener('click', () => selectSign(btn.dataset.sign))
);

restartBtn.addEventListener('click', () => {
    if (!state.started) startGame();
    else resetGame();
});

resetScoreBtn.addEventListener('click', resetScore);
renderSignControls();
renderScores();
renderBoard();
renderIdleStatus();
window.ttt = { state, engine, registerEngine, serializeBoard, resetGame, resetScore };
initEngine();