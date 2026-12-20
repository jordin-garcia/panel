import { expect, test } from 'vitest';
import { cortarFichas, enlaceDeIssue, nombreDeFicha, LIMITE_FICHAS } from './fichas';

const issues = (n: number) => Array.from({ length: n }, (_, i) => ({ numero: i + 1, tipo: 'tarea' as const }));

test('con 15 o menos no hay resto', () => {
  const r = cortarFichas(issues(15));
  expect(LIMITE_FICHAS).toBe(15);
  expect(r.visibles).toHaveLength(15);
  expect(r.resto).toBe(0);
});

test('con 18 se quedan las 15 primeras y el resto es 3', () => {
  const r = cortarFichas(issues(18));
  expect(r.visibles.map((i) => i.numero)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
  expect(r.resto).toBe(3);
});

test('sin issues no hay nada', () => {
  expect(cortarFichas([])).toEqual({ visibles: [], resto: 0 });
});

test('enlace y nombre accesible', () => {
  expect(enlaceDeIssue('dueno/proyecto', 12)).toBe('https://github.com/dueno/proyecto/issues/12');
  expect(nombreDeFicha({ numero: 12, tipo: 'tarea' })).toBe('Tarea #12');
  expect(nombreDeFicha({ numero: 12, tipo: 'especificacion' })).toBe('Especificación #12');
});
