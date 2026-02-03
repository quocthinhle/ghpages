import assert from "node:assert/strict";
import { createGameState, changeDirection, step, DIR, __internals } from "../snake-logic.js";

function withSeededRandom(sequence) {
  let i = 0;
  return () => {
    const value = sequence[i % sequence.length];
    i += 1;
    return value;
  };
}

// Movement forward
{
  const state = createGameState(6, 6);
  const { x, y } = state.snake[0];
  step(state);
  assert.deepEqual(state.snake[0], { x: x + 1, y });
}

// Prevent reversing direction
{
  const state = createGameState(6, 6);
  changeDirection(state, DIR.left);
  assert.equal(state.pendingDirection.key, "right");
}

// Growth when eating food
{
  const state = createGameState(6, 6);
  // place food right in front
  state.food = { x: state.snake[0].x + 1, y: state.snake[0].y };
  const lenBefore = state.snake.length;
  step(state, withSeededRandom([0.1]));
  assert.equal(state.snake.length, lenBefore + 1);
  assert.equal(state.score, 1);
}

// Collision with wall
{
  const state = createGameState(3, 3);
  state.direction = DIR.left;
  state.pendingDirection = DIR.left;
  state.snake = [{ x: 0, y: 1 }];
  step(state);
  assert.equal(state.status, "over");
}

// Collision with self
{
  const state = createGameState(5, 5);
  state.snake = [
    { x: 2, y: 2 },
    { x: 2, y: 3 },
    { x: 1, y: 3 },
    { x: 1, y: 2 },
  ];
  state.direction = DIR.left;
  state.pendingDirection = DIR.left;
  step(state);
  assert.equal(state.status, "over");
}

// Food never spawns on snake
{
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 2, y: 0 },
  ];
  const food = __internals.placeFood(snake, 3, 3, withSeededRandom([0.2, 0.8, 0.5]));
  const onSnake = snake.some((s) => s.x === food.x && s.y === food.y);
  assert.equal(onSnake, false);
}

console.log("All snake logic tests passed.");
