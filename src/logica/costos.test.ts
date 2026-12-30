import { expect, test } from 'vitest';
import { calcularCostos, calcularHerramientas, formatearImporte } from './costos';
import type { Entrada } from './indice';

const e = (
  issue: number,
  rol: string,
  costo: number | null,
  herramientas: Record<string, number> = {},
  tipo: Entrada['tipo'] = 'tarea',
): Entrada => ({
  issue, tipo, rol, modelo: null, fin: null, estadoResultante: 'x',
  costoEstimadoUsd: costo, herramientas,
});

test('reparte el costo de una tarea por grupo', () => {
  const c = calcularCostos([
    e(23, 'implementador', 0.4), e(23, 'implementador', 0.32), e(23, 'revisor', 1.2),
  ]);
  expect(c.issues).toHaveLength(1);
  const i = c.issues[0]!;
  expect(i.nombre).toBe('Tarea #23');
  expect(formatearImporte(i.total)).toBe('1,92');
  expect(i.grupos.map((g) => [g.nombre, formatearImporte(g.total)])).toEqual([
    ['Implementador', '0,72'], ['Revisor', '1,20'],
  ]);
  expect(c.ejecuciones).toBe(3);
  expect(c.grupos[0]!.color).toBe('#38bdf8');
});

test('especificación, sin costo ignorado y rol desconocido en Otros', () => {
  const c = calcularCostos([
    e(5, 'planificador', 1, {}, 'especificacion'), e(7, 'x', 2), e(6, 'revisor', null),
  ]);
  expect(c.issues.map((i) => i.nombre)).toEqual(['Tarea #7', 'Especificación #5']);
  expect(c.ejecuciones).toBe(2);
  expect(c.total).toBe(3);
  expect(c.grupos.map((g) => [g.nombre, g.color])).toEqual([
    ['Planificador', '#8b7cff'], ['Otros', '#93a3c4'],
  ]);
});

test('cada issue lleva su número y la parte del Revisor', () => {
  const c = calcularCostos([
    e(5, 'planificador', 1, {}, 'especificacion'), e(7, 'implementador', 2), e(8, 'revisor', 3),
  ]);
  expect(c.issues.map((i) => [i.numero, i.revisor])).toEqual([[8, 3], [7, 0], [5, null]]);
});

test('16 issues: 15 visibles, el más bajo falta, total incluye todos', () => {
  const c = calcularCostos(Array.from({ length: 16 }, (_, k) => e(k + 1, 'revisor', 1)));
  expect(c.visibles).toHaveLength(15);
  expect(c.visibles[0]!.nombre).toBe('Tarea #16');
  expect(c.visibles.some((i) => i.nombre === 'Tarea #1')).toBe(false);
  expect(c.totalIssues).toBe(16);
  expect(c.total).toBe(16);
  expect(c.grupos[0]!.total).toBe(16);
});

test('formatearImporte', () => {
  expect(formatearImporte(0.004)).toBe('< 0,01');
  expect(formatearImporte(0)).toBe('0,00');
  expect(formatearImporte(1.5)).toBe('1,50');
});

test('herramientas: orden, empates y StructuredOutput', () => {
  const h = calcularHerramientas([
    e(1, 'revisor', null, { Read: 10, Edit: 5, Bash: 5, StructuredOutput: 9 }),
    e(2, 'x', null, { Read: 0 }),
  ]);
  expect(h.map((t) => [t.nombre, t.usos])).toEqual([['Read', 10], ['Bash', 5], ['Edit', 5]]);
  expect(h[0]!.grupos).toEqual([{ nombre: 'Revisor', color: '#fbbf24', usos: 10 }]);
  expect(calcularHerramientas([e(1, 'x', null, { StructuredOutput: 2 })])).toEqual([]);
});
