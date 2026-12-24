import { expect, test } from 'vitest';
import { formatearPorcentaje, validarMetricas } from './metricas';

const CRITERIO = {
  tareasRiesgoBajo: 14,
  aprobadasSinCambios: 11,
  porcentaje: 78.5,
  problemasTrasMerge: 0,
  cumple: false,
  minimoTareas: 20,
  minimoPorcentaje: 90,
};

test('el ejemplo es válido y se queda solo con el criterio', () => {
  expect(validarMetricas({ criterio: CRITERIO, otro: 1 })).toEqual({ ok: true, criterio: CRITERIO });
});

test.each([
  ['sin criterio', {}],
  ['no es objeto', null],
  ['criterio no es objeto', { criterio: 3 }],
  ['cumple no booleano', { criterio: { ...CRITERIO, cumple: 'no' } }],
  ['cumple ausente', { criterio: { ...CRITERIO, cumple: undefined } }],
])('no es válido: %s', (_n, datos) => {
  expect(validarMetricas(datos).ok).toBe(false);
});

const NUMEROS = ['tareasRiesgoBajo', 'aprobadasSinCambios', 'porcentaje', 'problemasTrasMerge', 'minimoTareas', 'minimoPorcentaje'];
test.each(NUMEROS.flatMap((k) => [undefined, -1, Infinity, NaN, '5'].map((v) => [k, v] as const)))(
  'número %s con valor %s no es válido',
  (k, v) => {
    expect(validarMetricas({ criterio: { ...CRITERIO, [k]: v } }).ok).toBe(false);
  },
);

test('el cero es válido', () => {
  expect(validarMetricas({ criterio: { ...CRITERIO, tareasRiesgoBajo: 0 } }).ok).toBe(true);
});

test.each([
  [78.5, '78,5 %'],
  [90, '90 %'],
  [0, '0 %'],
  [66.666, '66,7 %'],
  [100, '100 %'],
])('formatearPorcentaje(%s)', (n, texto) => {
  expect(formatearPorcentaje(n)).toBe(texto);
});
