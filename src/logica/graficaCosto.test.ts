import { expect, test } from 'vitest';
import { calcularGrafica } from './graficaCosto';

const issues = (n: number, total: number) =>
  Array.from({ length: n }, (_, k) => ({ numero: n - k, total, revisor: 0, nombre: '', grupos: [] }));

test.each([0, 0.02, 1.9, 350])('con máximo %s hay de 3 a 6 marcas distintas que lo cubren', (max) => {
  const { marcas } = calcularGrafica(issues(2, max));
  expect(marcas.length).toBeGreaterThanOrEqual(3);
  expect(marcas.length).toBeLessThanOrEqual(6);
  expect(new Set(marcas.map((m) => m.texto)).size).toBe(marcas.length);
  expect(marcas.at(-1)!.valor).toBeGreaterThanOrEqual(max);
});

test('con 100 issues hay 10 números horizontales como mucho, en orden ascendente', () => {
  const { numeros } = calcularGrafica(issues(100, 1));
  expect(numeros.length).toBeLessThanOrEqual(10);
  expect(numeros[0]!.numero).toBe(1);
  expect(numeros[1]!.numero).toBeGreaterThan(1);
});
