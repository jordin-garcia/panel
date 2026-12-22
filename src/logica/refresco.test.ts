import { expect, test } from 'vitest';
import type { ResultadoIssues } from './lectura';
import { apiBloqueada, esperaHastaLectura, INTERVALO_MS, reinicioDeCupo } from './refresco';

const reinicio = new Date('2026-03-05T07:00:00Z');
const ok = (restantes: number | null, r: Date | null): ResultadoIssues => ({
  tipo: 'ok',
  issues: [],
  leidoEn: new Date(0),
  cupo: { restantes, reinicio: r },
});

test('espera lo que falta hasta cumplir 3 minutos, sin pasar de 0', () => {
  expect(esperaHastaLectura(1000, 1000)).toBe(INTERVALO_MS);
  expect(esperaHastaLectura(1000, 1000 + 60000)).toBe(INTERVALO_MS - 60000);
  expect(esperaHastaLectura(1000, 1000 + INTERVALO_MS + 5)).toBe(0);
});

test('el cupo agotado, también en un 200, da la hora de reinicio', () => {
  expect(reinicioDeCupo({ tipo: 'cupo-agotado', reinicio })).toBe(reinicio);
  expect(reinicioDeCupo(ok(0, reinicio))).toBe(reinicio);
  expect(reinicioDeCupo(ok(0, null))).toBeNull();
  expect(reinicioDeCupo(ok(5, reinicio))).toBeNull();
  expect(reinicioDeCupo({ tipo: 'error' })).toBeNull();
});

test('la API está bloqueada hasta la hora de reinicio', () => {
  expect(apiBloqueada(null, 0)).toBe(false);
  expect(apiBloqueada(reinicio, reinicio.getTime() - 1)).toBe(true);
  expect(apiBloqueada(reinicio, reinicio.getTime())).toBe(false);
});
