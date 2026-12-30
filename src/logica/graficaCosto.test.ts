import { expect, test } from 'vitest';
import { calcularCurva, calcularGrafica, indiceCercano } from './graficaCosto';

test.each([[-1, 3, 0], [0.3, 3, 1], [2, 3, 2], [0.9, 1, 0]])('el más cercano a %s entre %s es %s', (f, n, k) => {
  expect(indiceCercano(f, n)).toBe(k);
});

const issues = (n: number, total: number) =>
  Array.from({ length: n }, (_, k) => ({ numero: n - k, total, revisor: 0, nombre: '', grupos: [] }));
const conCostos = (...totales: number[]) =>
  totales.map((total, k) => ({ numero: k + 1, total, revisor: 0, nombre: '', grupos: [] })).reverse();

test.each([0, 1])('la curva no existe con %s issues', (n) => {
  expect(calcularCurva(issues(n, 1))).toBeNull();
});

test('la curva acumula del número más bajo al más alto, con alturas proporcionales', () => {
  const curva = calcularCurva(conCostos(1, 2, 3))!;
  expect(curva.map((v) => v.numero)).toEqual([1, 2, 3]);
  expect(curva.map((v) => v.x)).toEqual([0, 52, 104]);
  const alturas = curva.map((v) => 50 - v.y);
  expect(alturas[1]! / alturas[0]!).toBeCloseTo(3);
  expect(alturas[2]! / alturas[0]!).toBeCloseTo(6);
});

test('con todos los costos a 0 la curva va por la base, sin NaN', () => {
  expect(calcularCurva(conCostos(0, 0))!.map((v) => v.y)).toEqual([50, 50]);
});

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
