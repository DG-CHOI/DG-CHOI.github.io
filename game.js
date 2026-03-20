const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const startButton = document.getElementById('startButton');

const GRID_SIZE = 10;
const CELL_SIZE = 40;
const TIME_LIMIT = 60;
const GRID_HEIGHT = GRID_SIZE * CELL_SIZE; // 400

let grid = [];
let score = 0;
let timeLeft = TIME_LIMIT;
let gameOver = true; // 초기: 게임 시작 전

let isDragging = false;
let dragPath = [];
let dragSet = new Set();

function initializeGame() {
  grid = Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => Math.floor(Math.random() * 9) + 1)
  );
  score = 0;
  timeLeft = TIME_LIMIT;
  gameOver = false;
  isDragging = false;
  dragPath = [];
  dragSet.clear();
}

function isInsideGrid(row, col) {
  return row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE;
}
function idx(row, col) { return `${row},${col}`; }
function isAdjacent(a, b) {
  const dr = Math.abs(a[0] - b[0]);
  const dc = Math.abs(a[1] - b[1]);
  return (dr === 1 && dc === 0) || (dr === 0 && dc === 1);
}

function drawGame() {
  ctx.fillStyle = '#222';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (grid.length === 0) {
    // 게임 시작 전 메시지
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('게임 시작 버튼을 누르세요', canvas.width / 2, canvas.height / 2);
    return;
  }

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const x = c * CELL_SIZE;
      const y = r * CELL_SIZE;
      ctx.fillStyle = '#444';
      ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
      ctx.strokeStyle = '#666';
      ctx.strokeRect(x, y, CELL_SIZE, CELL_SIZE);

      if (dragSet.has(idx(r, c))) {
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
      }

      if (grid[r][c] > 0) {
        ctx.fillStyle = '#ff6b6b';
        ctx.beginPath();
        ctx.arc(x + CELL_SIZE / 2, y + CELL_SIZE / 2, CELL_SIZE / 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(grid[r][c], x + CELL_SIZE / 2, y + CELL_SIZE / 2);
      }
    }
  }

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px Arial';
  ctx.textAlign = 'left';
  ctx.fillText(`Score: ${score}`, 10, GRID_HEIGHT + 28);
  ctx.textAlign = 'right';
  ctx.fillText(`Time: ${timeLeft}s`, canvas.width - 10, GRID_HEIGHT + 28);

  if (gameOver) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 36px Arial';
    ctx.fillText('Game Over', canvas.width / 2, GRID_HEIGHT / 2);
  }
}

function processDragEnd() {
  if (dragPath.length < 2) {
    dragPath = [];
    dragSet.clear();
    return;
  }

  const sum = dragPath.reduce((acc, [r,c]) => acc + grid[r][c], 0);
  if (sum === 10) {
    dragPath.forEach(([r,c]) => { grid[r][c] = 0; });
    score += 10;
  }
  dragPath = [];
  dragSet.clear();
}

function update() {
  if (!gameOver && timeLeft <= 0) gameOver = true;
}

startButton.addEventListener('click', () => {
  initializeGame();
});

canvas.addEventListener('mousedown', (e) => {
  if (gameOver || grid.length === 0) return;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const col = Math.floor(x / CELL_SIZE);
  const row = Math.floor(y / CELL_SIZE);
  if (!isInsideGrid(row, col)) return;

  isDragging = true;
  dragPath = [[row, col]];
  dragSet = new Set([idx(row, col)]);
});

canvas.addEventListener('mousemove', (e) => {
  if (!isDragging) return;
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const col = Math.floor(x / CELL_SIZE);
  const row = Math.floor(y / CELL_SIZE);
  if (!isInsideGrid(row, col)) return;
  const key = idx(row, col);
  if (dragSet.has(key)) return;
  const last = dragPath[dragPath.length - 1];
  if (!isAdjacent(last, [row, col])) return;

  dragPath.push([row, col]);
  dragSet.add(key);
});

canvas.addEventListener('mouseup', () => {
  if (!isDragging) return;
  processDragEnd();
  isDragging = false;
});

canvas.addEventListener('mouseleave', () => {
  if (!isDragging) return;
  processDragEnd();
  isDragging = false;
});

setInterval(() => {
  if (!gameOver && grid.length > 0 && timeLeft > 0) {
    timeLeft--;
    if (timeLeft <= 0) gameOver = true;
  }
}, 1000);

(function loop() {
  update();
  drawGame();
  requestAnimationFrame(loop);
})();