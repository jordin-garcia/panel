import { expect, test } from 'vitest';
import { calcularMovimientos } from './movimientos';

test('de implementar a revisar se desplaza desde implementar', () => {
  expect(calcularMovimientos({ 1: 'implementar' }, { 1: 'revisar' })).toEqual({
    1: { tipo: 'desplazar', desde: 'implementar' },
  });
});

test('un issue nuevo aparece y uno que no cambia no se anima', () => {
  expect(calcularMovimientos({ 1: 'plan' }, { 1: 'plan', 2: 'cola' })).toEqual({
    1: { tipo: 'ninguno' },
    2: { tipo: 'aparecer' },
  });
});

test('con estado anterior null ninguno se anima', () => {
  expect(calcularMovimientos(null, { 1: 'plan', 2: 'cola' })).toEqual({
    1: { tipo: 'ninguno' },
    2: { tipo: 'ninguno' },
  });
});

test('entrar o salir de especificaciones en curso aparece sin desplazamiento', () => {
  expect(
    calcularMovimientos({ 1: 'plan', 2: 'en-curso' }, { 1: 'en-curso', 2: 'implementar' }),
  ).toEqual({ 1: { tipo: 'aparecer' }, 2: { tipo: 'aparecer' } });
});
