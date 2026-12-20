import { expect, test } from 'vitest';
import { validarIndice } from './indice';

const base = { issue: 1, tipo: 'tarea', rol: 'implementador', modelo: 'm', fin: 'f', estadoResultante: 'ok' };

test('rechaza lo que no es una lista', () => {
  expect(validarIndice({})).toEqual({ ok: false });
  expect(validarIndice(null)).toEqual({ ok: false });
  expect(validarIndice('texto')).toEqual({ ok: false });
});

test('ignora entradas inválidas y conserva las válidas en orden', () => {
  const r = validarIndice([
    base,
    { ...base, issue: 3.5 },
    { ...base, issue: '7' },
    { ...base, tipo: undefined },
    { ...base, tipo: 'otro' },
    { ...base, rol: undefined },
    { ...base, estadoResultante: 4 },
    null,
    { ...base, issue: 2, tipo: 'especificacion' },
  ]);
  expect(r).toEqual({
    ok: true,
    entradas: [base, { ...base, issue: 2, tipo: 'especificacion' }],
  });
});

test('convierte en null modelo y fin que no son texto', () => {
  const r = validarIndice([{ ...base, modelo: 5, fin: {} }]);
  expect(r).toEqual({ ok: true, entradas: [{ ...base, modelo: null, fin: null }] });
});
