import { expect, test } from 'vitest';
import { formatearActualizado } from './fechas';

test('formatea en UTC con ceros a la izquierda', () => {
  expect(formatearActualizado(new Date('2026-03-05T07:04:00Z'))).toBe('Actualizado 05/03 a las 07:04 UTC');
});

test('formatea fechas con dos cifras', () => {
  expect(formatearActualizado(new Date('2026-12-25T23:59:00Z'))).toBe('Actualizado 25/12 a las 23:59 UTC');
});
