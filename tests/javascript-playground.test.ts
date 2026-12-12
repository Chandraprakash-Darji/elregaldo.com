// @vitest-environment jsdom
import { afterEach, expect, test } from 'vitest';
import {
  initialState,
  mountPlayground,
  renderPlayground,
} from '../src/components/learn/playground';

afterEach(() => document.body.replaceChildren());

function render(kind = 'async') {
  const root = document.createElement('div');
  root.dataset.playground = kind;
  root.innerHTML = renderPlayground(kind, initialState);
  document.body.append(root);
  mountPlayground(root);
  return root;
}
const button = (root: HTMLElement, name: string) =>
  [...root.querySelectorAll('button')].find(
    (b) => b.textContent!.trim() === name,
  )!;
const text = (root: HTMLElement, value: string) =>
  [...root.querySelectorAll('span, output')].some(
    (el) => el.textContent === value,
  );

test('steps through synchronous code, promise reactions, then the timer and resets', () => {
  const root = render();
  const next = button(root, 'Next step');
  for (let index = 0; index < 6; index++) next.click();
  expect(
    [...root.querySelectorAll('li')].map((item) => item.textContent),
  ).toEqual(['A', 'B', 'promise', 'timer']);
  expect(next.hasAttribute('disabled')).toBe(true);
  button(root, 'Reset').click();
  expect(root.querySelectorAll('li')).toHaveLength(0);
  expect(next.hasAttribute('disabled')).toBe(false);
});

test('keeps closure counters independent', () => {
  const root = render('closures');
  button(root, 'Call A').click();
  button(root, 'Call A').click();
  button(root, 'Call B').click();
  expect(text(root, 'Counter A: 2')).toBe(true);
  expect(text(root, 'Counter B: 1')).toBe(true);
});

test('shows shared mutation for aliases and independent scores for a spread copy', () => {
  const root = render('references');
  button(root, 'Increment score').click();
  expect(text(root, 'original.score = 11')).toBe(true);
  button(root, 'Use a spread copy').click();
  button(root, 'Increment score').click();
  expect(text(root, 'original.score = 10')).toBe(true);
  expect(text(root, 'copy.score = 11')).toBe(true);
});

test('bubbles a button click to the panel', () => {
  const root = render('events');
  button(root, 'Inner button').click();
  expect(root.querySelector('output')!.textContent).toBe(
    'Button listener: 1 · Panel listener: 1',
  );
});

test('shadows and restores a prototype property', () => {
  const root = render('prototypes');
  expect(text(root, 'Result: "shared"')).toBe(true);
  button(root, 'Add own property').click();
  expect(text(root, 'Result: "own"')).toBe(true);
  button(root, 'Delete own property').click();
  expect(text(root, 'Result: "shared"')).toBe(true);
});

test('reassigns a primitive without changing its previous value', () => {
  const root = render('values');
  const slider = root.querySelector<HTMLInputElement>('input[type="range"]')!;
  slider.value = '72';
  slider.dispatchEvent(new Event('input', { bubbles: true }));
  expect(text(root, 'score = 72')).toBe(true);
  expect(text(root, 'previous = 10')).toBe(true);
  expect(root.querySelector('input')).toBe(slider);
});
