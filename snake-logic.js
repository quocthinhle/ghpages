// Core snake game logic (deterministic and testable, no DOM).

export const DIR = {
  up: { x: 0, y: -1, key: "up" },
  down: { x: 0, y: 1, key: "down" },
  left: { x: -1, y: 0, key: "left" },
  right: { x: 1, y: 0, key: "right" },
};

export function createGameState(width = 20, height = 20) {
  const start = { x: Math.floor(width / 2), y: Math.floor(height / 2) };
  return {
    width,
    height,
    snake: [start],
    direction: DIR.right,
    pendingDirection: DIR.right,
    food: placeFood([start], width, height),
    score: 0,
    status: "running", // running | paused | over
  };
}

export function changeDirection(state, dir) {
  if (!dir) return state;
  const { pendingDirection, direction } = state;
  if (isOpposite(direction, dir) || isOpposite(pendingDirection, dir)) return state;
  state.pendingDirection = dir;
  return state;
}

export function step(state, rng = Math.random) {
  if (state.status !== "running") return state;

  const dir = state.pendingDirection;
  state.direction = dir;
  const head = state.snake[0];
  const nextHead = { x: head.x + dir.x, y: head.y + dir.y };

  if (hitsWall(nextHead, state.width, state.height) || hitsSelf(nextHead, state.snake)) {
    state.status = "over";
    return state;
  }

  const ate = nextHead.x === state.food.x && nextHead.y === state.food.y;
  const newSnake = [nextHead, ...state.snake];
  if (!ate) newSnake.pop();

  state.snake = newSnake;
  if (ate) {
    state.score += 1;
    state.food = placeFood(state.snake, state.width, state.height, rng);
  }
  return state;
}

export function togglePause(state) {
  if (state.status === "over") return state;
  state.status = state.status === "paused" ? "running" : "paused";
  return state;
}

export function restart(state) {
  const next = createGameState(state.width, state.height);
  state.width = next.width;
  state.height = next.height;
  state.snake = next.snake;
  state.direction = next.direction;
  state.pendingDirection = next.pendingDirection;
  state.food = next.food;
  state.score = next.score;
  state.status = next.status;
  return state;
}

// Helpers
function placeFood(snake, width, height, rng = Math.random) {
  const empty = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!snake.some((s) => s.x === x && s.y === y)) empty.push({ x, y });
    }
  }
  if (!empty.length) return { x: 0, y: 0 };
  const choice = Math.floor(rng() * empty.length);
  return empty[choice];
}

function hitsWall(pos, width, height) {
  return pos.x < 0 || pos.y < 0 || pos.x >= width || pos.y >= height;
}

function hitsSelf(pos, snake) {
  return snake.some((segment) => segment.x === pos.x && segment.y === pos.y);
}

function isOpposite(a, b) {
  return a.x + b.x === 0 && a.y + b.y === 0;
}

export const __internals = { placeFood, hitsWall, hitsSelf, isOpposite };
