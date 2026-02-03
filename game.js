import { createGameState, changeDirection, step, togglePause, restart, DIR } from "./snake-logic.js";

const gridEl = document.getElementById("grid");
const scoreEl = document.getElementById("score");
const statusEl = document.getElementById("status");
const overlayEl = document.getElementById("overlay");
const restartBtn = document.getElementById("restartBtn");
const pauseBtn = document.getElementById("pauseBtn");
const controlButtons = document.querySelectorAll("[data-dir]");

const SIZE = 20;
const SPEED_MS = 110;
const piecePool = [];
let foodEl = null;

let cellSize = 0;
let state = createGameState(SIZE, SIZE);
let loopId = null;

function computeCellSize() {
  const { width, height } = gridEl.getBoundingClientRect();
  cellSize = Math.floor(Math.min(width, height) / SIZE);
}

function ensurePiece(index) {
  if (piecePool[index]) return piecePool[index];
  const el = document.createElement("div");
  el.className = "piece";
  gridEl.appendChild(el);
  piecePool[index] = el;
  return el;
}

function ensureFood() {
  if (foodEl) return foodEl;
  foodEl = document.createElement("div");
  foodEl.className = "food-dot";
  gridEl.appendChild(foodEl);
  return foodEl;
}

function positionEl(el, x, y) {
  el.style.width = `${cellSize - 2}px`;
  el.style.height = `${cellSize - 2}px`;
  el.style.transform = `translate(${x * cellSize + 1}px, ${y * cellSize + 1}px)`;
}

function render() {
  computeCellSize();

  state.snake.forEach((segment, idx) => {
    const el = ensurePiece(idx);
    el.style.transition = state.status === "running" ? "transform 0.11s linear" : "none";
    positionEl(el, segment.x, segment.y);
    el.style.display = "block";
  });

  for (let i = state.snake.length; i < piecePool.length; i++) {
    piecePool[i].style.display = "none";
  }

  const food = ensureFood();
  positionEl(food, state.food.x, state.food.y);

  scoreEl.textContent = state.score;
  statusEl.textContent = state.status === "running" ? "Running" : state.status === "paused" ? "Paused" : "Game Over";
  overlayEl.classList.toggle("show", state.status === "over");
  overlayEl.textContent = state.status === "over" ? "Game Over — press R or Restart" : "";
  pauseBtn.textContent = state.status === "paused" ? "Resume" : "Pause";
}

function gameLoop() {
  state = step(state);
  render();
}

function startLoop() {
  if (loopId) clearInterval(loopId);
  loopId = setInterval(() => {
    if (state.status === "running") gameLoop();
  }, SPEED_MS);
}

function handleDirection(dirKey) {
  const dir = DIR[dirKey];
  if (dir) changeDirection(state, dir);
}

function bindControls() {
  window.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    if (key === "arrowup" || key === "w") handleDirection("up");
    if (key === "arrowdown" || key === "s") handleDirection("down");
    if (key === "arrowleft" || key === "a") handleDirection("left");
    if (key === "arrowright" || key === "d") handleDirection("right");
    if (key === " " || key === "spacebar") {
      togglePause(state);
      render();
    }
    if (key === "r") {
      restart(state);
      render();
    }
  });

  restartBtn.addEventListener("click", () => {
    restart(state);
    render();
  });
  pauseBtn.addEventListener("click", () => {
    togglePause(state);
    render();
  });

  controlButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const dirKey = btn.dataset.dir;
      handleDirection(dirKey);
    });
  });

  window.addEventListener("resize", render);
}

function init() {
  bindControls();
  render();
  startLoop();
}

init();
