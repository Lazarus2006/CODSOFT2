// ui.js — Tic-Tac-Toe UI layer (ES module).
// UI + DOM only. No AI, minimax, or win/loss evaluation lives here:
// all of that comes from your engine through the hooks in the ENGINE HOOKS section.

/* ======================================================================
 * CONFIG
 * ==================================================================== */
const EMPTY = ' ';
const COMPUTER_DELAY_MS = 350; // small pause so the computer's move feels natural; set 0 to disable

/* ======================================================================
 * ENGINE HOOKS  —  plug your Rust/Wasm functions in here
 * ==================================================================== */

/**
 * Replace these stubs with your Wasm exports, either by editing them directly
 * or by calling registerEngine({...}) from your own bootstrap code.
 * Both hooks may be sync or async (a Promise is fine).
 *
 * Board string format: exactly 9 chars, ' ' = empty, 'X', 'O'. Index 0 is top-left,
 * 8 is bottom-right (row-major). `player` and `computer` are 'X' or 'O'.
 */
export const engine = {
  /**
   * @param {string} boardStr  9-char board, e.g. "X O  O  X"
   * @param {'X'|'O'} player
   * @param {'X'|'O'} computer
   * @returns {number|Promise<number>} index 0–8 of an empty cell
   */
  get_computer_move(boardStr, player, computer) {
    // TODO: return wasm.get_computer_move(boardStr, player, computer);
    throw new Error('get_computer_move is not wired up yet');
  },

  /**
   * @returns {'computer_win'|'player_win'|'draw'|'ongoing'
   *   | Promise<...>}
   *   You may also return { status, line } where line is [a, b, c] of the winning
   *   cell indices, which gets them highlighted.
   */
  get_game_status(boardStr, player, computer) {
    // TODO: return wasm.get_game_status(boardStr, player, computer);
    throw new Error('get_game_status is not wired up yet');
  },

  /**
   * OPTIONAL. Only needed if get_game_status returns a plain string and you
   * want winning cells highlighted. Return [a, b, c] or null.
   * @param {string} boardStr
   * @returns {number[]|null|Promise<number[]|null>}
   */
  get_winning_line: null,
};

/**
 * Register engine functions after the Wasm module has loaded:
 *
 *   import init, { get_computer_move, get_game_status } from './pkg/ttt_engine.js';
 *   await init();
 *   registerEngine({ get_computer_move, get_game_status });
 */
export function registerEngine(impl) {
  Object.assign(engine, impl);
}

/** Optional lifecycle callbacks (all default to no-ops). */
export const hooks = {
  onGameStart(state) {},
  onMove(who, index, state) {},        // who: 'player' | 'computer'
  onGameEnd(status, state) {},         // status: 'player_win' | 'computer_win' | 'draw'
};

/* ======================================================================
 * HELPERS
 * ==================================================================== */

/** Serialize a 9-cell array into the engine's 9-char string format. */
export function serializeBoard(board) {
  return board.map((c) => (c === 'X' || c === 'O' ? c : EMPTY)).join('');
}

const other = (sign) => (sign === 'X' ? 'O' : 'X');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ======================================================================
 * UI STATE
 * ==================================================================== */
const state = {
  started: false,            // true from game start until reset
  over: false,               // game finished (win/loss/draw)
  locked: false,             // engine error or otherwise unplayable
  playerSign: 'X',
  computerSign: 'O',
  board: Array(9).fill(EMPTY),
  turn: null,                // 'player' | 'computer' | null
  scores: { player: 0, computer: 0, draw: 0 },
  gameId: 0,                 // bumped on every reset so stale async results are ignored
};

/* ======================================================================
 * DOM
 * ==================================================================== */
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

/* ======================================================================
 * RENDERING
 * ==================================================================== */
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
      void cell.offsetWidth; // restart the animation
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
    btn.disabled = state.started; // locked once the game starts, re-enabled on reset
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
  } else {
    setStatus('Computer opens as X. Press Start game', 'idle');
  }
  restartBtn.textContent = 'Start game';
}

/* ======================================================================
 * GAME FLOW
 * ==================================================================== */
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
  } else {
    renderBoard();
    computerTurn();
  }
}

/** Back to the pre-game state. Keeps scores and the selected sign. */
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
  state.turn = null; // lock input while the engine is consulted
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
    if (gameId !== state.gameId) return; // game was reset while we waited

    if (!Number.isInteger(move) || move < 0 || move > 8 || state.board[move] !== EMPTY) {
    throw new Error(`Engine returned an invalid move: ${move}`);
    }
    state.board[move] = state.computerSign;
    renderBoard(move);
    hooks.onMove('computer', move, state);
} catch (err) {
    return engineError(err, gameId);
}

if (await checkStatus(gameId)) return;
if (gameId !== state.gameId) return;

  state.turn = 'player';
  setStatus(`Your turn (${state.playerSign})`, 'player-turn');
  renderBoard();
}

/** Ask the engine for the status. Returns true if the game ended or errored. */
async function checkStatus(gameId) {
  let result;
  try {
    result = await engine.get_game_status(
      serializeBoard(state.board), state.playerSign, state.computerSign
    );
  } catch (err) {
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
    try { line = await engine.get_winning_line(serializeBoard(state.board)); } catch { /* optional */ }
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

/* ======================================================================
 * EVENTS
 * ==================================================================== */
boardEl.addEventListener('click', (e) => {
  const cell = e.target.closest('.cell');
  if (cell && !cell.disabled) onCellClick(Number(cell.dataset.index));
});

signBtns.forEach((btn) =>
  btn.addEventListener('click', () => selectSign(btn.dataset.sign))
);

restartBtn.addEventListener('click', () => {
  // Idle -> "Start game". Otherwise -> back to idle (re-enables the sign controls).
  if (!state.started) startGame();
  else resetGame();
});

resetScoreBtn.addEventListener('click', resetScore);

/* ======================================================================
 * INIT
 * ==================================================================== */
renderSignControls();
renderScores();
renderBoard();
renderIdleStatus();

// Handy for debugging in the console: window.ttt.state, window.ttt.serializeBoard(...)
window.ttt = { state, engine, registerEngine, serializeBoard, resetGame, resetScore };
