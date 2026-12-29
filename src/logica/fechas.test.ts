import { expect, test } from 'vitest';
import { formatearActualizado, formatearCupoAgotado, formatearEnVivo } from './fechas';

test('formatearEnVivo y formatearCupoAgotado en la hora de Guatemala', () => {
  const f = new Date('2026-03-05T07:04:00Z');
  expect(formatearEnVivo(f)).toBe('En vivo · leído a las 01:04 (hora de Guatemala)');
  expect(formatearCupoAgotado(f)).toBe(
    'Sin datos en vivo hasta las 01:04 (hora de Guatemala): se agotó el cupo de la API de GitHub.',
  );
});

test('formatea en la hora de Guatemala con ceros a la izquierda', () => {
  expect(formatearActualizado(new Date('2026-03-05T07:04:00Z'))).toBe(
    'Actualizado 05/03 a las 01:04 (hora de Guatemala)',
  );
});

test('formatea fechas con dos cifras', () => {
  expect(formatearActualizado(new Date('2026-12-25T23:59:00Z'))).toBe(
    'Actualizado 25/12 a las 17:59 (hora de Guatemala)',
  );
});

test('un instante de madrugada en UTC cae el día anterior en Guatemala', () => {
  expect(formatearActualizado(new Date('2026-03-05T03:30:00Z'))).toBe(
    'Actualizado 04/03 a las 21:30 (hora de Guatemala)',
  );
});

test('cambia de año al convertir', () => {
  expect(formatearActualizado(new Date('2026-01-01T03:00:00Z'))).toBe(
    'Actualizado 31/12 a las 21:00 (hora de Guatemala)',
  );
});
