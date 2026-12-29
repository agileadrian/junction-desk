import { test, expect } from 'vitest';
import { newGame, step, setRoute, cancelRoute, aspect } from './engine';

const run = (s: ReturnType<typeof newGame>, seconds: number) => {
  for (let i = 0; i < seconds * 10; i++) step(s, 0.1);
};

test('unit: conflicting routes are refused', () => {
  const s = newGame();
  setRoute(s, 'U');
  expect(setRoute(s, 'L')).toContain('Refused');
});

test('unit: an approaching train locks the route', () => {
  const s = newGame();
  setRoute(s, 'U');
  run(s, 1);
  expect(cancelRoute(s)).toContain('Refused');
});

test('integration: train waits at red, then completes its journey', () => {
  const s = newGame();
  run(s, 15);
  expect(s.trains[0].pos).toBe(100);
  expect(aspect(s)).toBe('red');
  setRoute(s, 'U');
  run(s, 15);
  expect(s.score).toBe(1);
});

test('performance: one simulated hour runs quickly', () => {
  const start = performance.now();
  run(newGame(), 3600);
  expect(performance.now() - start).toBeLessThan(1000);
});

test('unit: a line that is not in the layout is refused', () => {
  const s = newGame(['U', 'L', 'M']);
  expect(setRoute(s, 'X')).toBe('Refused: no such line');
});