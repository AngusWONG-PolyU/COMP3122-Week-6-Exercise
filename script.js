const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const restartBtn = document.getElementById('restart');
const modeSel = document.getElementById('mode');
const difficultySel = document.getElementById('difficulty');

let board = Array(9).fill(null);
let currentPlayer = 'X';
let gameActive = true;

const winningLines = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

function init() {
  boardEl.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.dataset.index = i;
    cell.addEventListener('click', onCellClick);
    boardEl.appendChild(cell);
  }
  updateStatus();
}

function onCellClick(e) {
  const idx = Number(e.currentTarget.dataset.index);
  if (!gameActive || board[idx]) return;

  if (modeSel.value === 'single') {
    makeMove(idx, 'X');
    if (!gameActive) return;
    setTimeout(() => computerMove(), 250);
  } else {
    makeMove(idx, currentPlayer);
  }
}

function makeMove(idx, player) {
  if (board[idx] || !gameActive) return;
  board[idx] = player;
  render();
  const winner = checkWinner();
  if (winner) { endGame(winner); return; }
  if (isDraw()) { endGame('draw'); return; }
  currentPlayer = (player === 'X') ? 'O' : 'X';
  updateStatus();
}

function computerMove() {
  if (!gameActive) return;
  const difficulty = difficultySel.value;
  let choice = null;
  if (difficulty === 'easy') choice = computerMoveEasy();
  else if (difficulty === 'medium') choice = computerMoveMedium();
  else choice = computerMoveHard();
  if (choice !== null && choice !== undefined) makeMove(choice, 'O');
}

function computerMoveEasy() {
  const available = board.map((v,i) => v ? null : i).filter(v => v !== null);
  if (available.length === 0) return null;
  return available[Math.floor(Math.random()*available.length)];
}

function computerMoveMedium() {
  const win = findWinningMove('O');
  if (win !== null) return win;
  const block = findWinningMove('X');
  if (block !== null) return block;
  return computerMoveEasy();
}

function computerMoveHard() {
  let bestScore = -Infinity;
  let move = null;
  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      board[i] = 'O';
      const score = minimax(board, 0, false);
      board[i] = null;
      if (score > bestScore) { bestScore = score; move = i; }
    }
  }
  return move !== null ? move : computerMoveEasy();
}

function minimax(bd, depth, isMaximizing) {
  const winner = checkWinnerBoard(bd);
  if (winner === 'O') return 10 - depth;
  if (winner === 'X') return depth - 10;
  if (bd.every(Boolean)) return 0;

  if (isMaximizing) {
    let best = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (!bd[i]) {
        bd[i] = 'O';
        const val = minimax(bd, depth+1, false);
        bd[i] = null;
        best = Math.max(best, val);
      }
    }
    return best;
  } else {
    let best = Infinity;
    for (let i = 0; i < 9; i++) {
      if (!bd[i]) {
        bd[i] = 'X';
        const val = minimax(bd, depth+1, true);
        bd[i] = null;
        best = Math.min(best, val);
      }
    }
    return best;
  }
}

function findWinningMove(player) {
  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      board[i] = player;
      const winner = checkWinner();
      board[i] = null;
      if (winner === player) return i;
    }
  }
  return null;
}

function checkWinner() {
  for (const [a,b,c] of winningLines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return null;
}

function checkWinnerBoard(bd) {
  for (const [a,b,c] of winningLines) {
    if (bd[a] && bd[a] === bd[b] && bd[a] === bd[c]) return bd[a];
  }
  return null;
}

function isDraw() { return board.every(Boolean); }

function endGame(result) {
  gameActive = false;
  if (result === 'draw') statusEl.textContent = 'Draw!';
  else { statusEl.textContent = `${result} wins!`; highlightWinningCells(result); }
}

function highlightWinningCells(player) {
  for (const [a,b,c] of winningLines) {
    if (board[a] === player && board[b] === player && board[c] === player) {
      [a,b,c].forEach(i => {
        const cell = boardEl.querySelector(`.cell[data-index="${i}"]`);
        if (cell) cell.style.background = '#e6ffea';
      });
    }
  }
}

function render() {
  for (let i = 0; i < 9; i++) {
    const cell = boardEl.querySelector(`.cell[data-index="${i}"]`);
    cell.textContent = board[i] || '';
    if (board[i]) cell.classList.add('disabled'); else cell.classList.remove('disabled');
  }
}

function updateStatus() {
  if (!gameActive) return;
  if (modeSel.value === 'single') statusEl.textContent = `Your turn (X) — ${capitalize(difficultySel.value)} AI`;
  else statusEl.textContent = `Current player: ${currentPlayer}`;
}

function restartGame() {
  board = Array(9).fill(null);
  currentPlayer = 'X';
  gameActive = true;
  boardEl.querySelectorAll('.cell').forEach(c => { c.style.background = ''; });
  render();
  updateStatus();
}

function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

restartBtn.addEventListener('click', restartGame);
modeSel.addEventListener('change', () => { restartGame(); });
difficultySel.addEventListener('change', () => { updateStatus(); });

document.addEventListener('DOMContentLoaded', () => { init(); });
