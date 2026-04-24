import { sum } from './sum';

test('suma números positivos', () => {
  expect(sum(2, 3)).toBe(5);
});

test('suma con negativos', () => {
  expect(sum(-1, 1)).toBe(0);
});

test('suma con cero', () => {
  expect(sum(0, 5)).toBe(5);
});