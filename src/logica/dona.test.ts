import { expect, test } from 'vitest';
import { calcularArcos } from './dona';

const VUELTA = 2 * Math.PI;

test('con 1, 1 y 1 hay tres arcos separados entre sí', () => {
  const arcos = calcularArcos([1, 1, 1]);
  expect(arcos.map((a) => a.indice)).toEqual([0, 1, 2]);
  arcos.forEach((a, k) => {
    expect(a.inicio).toBeGreaterThan((k * VUELTA) / 3);
    expect(a.fin).toBeLessThan(((k + 1) * VUELTA) / 3);
    expect(a.d.match(/M/g)).toHaveLength(1);
  });
});

test('los valores a 0 no tienen arco y el mayor de media vuelta usa el arco largo', () => {
  const arcos = calcularArcos([2, 0, 1]);
  expect(arcos.map((a) => a.indice)).toEqual([0, 2]);
  expect(arcos[0]!.d).toContain('A82 82 0 1 1');
  expect(arcos[1]!.d).toContain('A82 82 0 0 1');
});

test('un solo valor cubre los 360° con dos mitades', () => {
  const [arco, ...resto] = calcularArcos([0, 5, 0]);
  expect(resto).toHaveLength(0);
  expect(arco).toMatchObject({ indice: 1, inicio: 0, fin: VUELTA });
  for (const d of [arco!.d, arco!.borde]) {
    expect(d.match(/M/g)).toHaveLength(2);
    expect(d.match(/A/g)).toHaveLength(4);
  }
  expect(arco!.d).toContain('M100 18A82 82 0 0 1 100 182');
  expect(arco!.d).toContain('M100 182A82 82 0 0 1 100 18');
});

test('con todo a 0 o sin valores no hay arcos', () => {
  expect(calcularArcos([0, 0, 0])).toEqual([]);
  expect(calcularArcos([])).toEqual([]);
});
