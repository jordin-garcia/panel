import { expect, test } from 'vitest';
import { formatearActualizado, formatearCupoAgotado, formatearEnVivo } from './fechas';

test('formatearEnVivo y formatearCupoAgotado en UTC', () => {
  const f = new Date('2026-03-05T07:04:00Z');
  expect(formatearEnVivo(f)).toBe('En vivo · leído a las 07:04 UTC');
  expect(formatearCupoAgotado(f)).toBe(
    'Sin datos en vivo hasta las 07:04 UTC: se agotó el cupo de la API de GitHub.',
  );
});

test('formatea en UTC con ceros a la izquierda', () => {
  expect(formatearActualizado(new Date('2026-03-05T07:04:00Z'))).toBe('Actualizado 05/03 a las 07:04 UTC');
});

test('formatea fechas con dos cifras', () => {
  expect(formatearActualizado(new Date('2026-12-25T23:59:00Z'))).toBe('Actualizado 25/12 a las 23:59 UTC');
});
