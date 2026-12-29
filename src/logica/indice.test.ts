import { expect, test } from 'vitest';
import { finMasReciente, validarIndice, type Entrada } from './indice';

const base = { issue: 1, tipo: 'tarea', rol: 'implementador', modelo: 'm', fin: 'f', estadoResultante: 'ok', costoEstimadoUsd: null, herramientas: {} };

test('costo y herramientas inválidos no descartan la entrada', () => {
  const r = validarIndice([
    { ...base, costoEstimadoUsd: 1.5, herramientas: { Read: 3, Edit: -1, Bash: '2', X: 1.5 } },
    { ...base, costoEstimadoUsd: -1, herramientas: null },
    { ...base, costoEstimadoUsd: '2', herramientas: ['Read'] },
    { ...base, costoEstimadoUsd: NaN },
    { ...base, costoEstimadoUsd: 0 },
  ]);
  if (!r.ok) throw new Error('ok');
  expect(r.entradas.map((x) => x.costoEstimadoUsd)).toEqual([1.5, null, null, null, 0]);
  expect(r.entradas.map((x) => x.herramientas)).toEqual([{ Read: 3 }, {}, {}, {}, {}]);
});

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

const conFin = (fin: string | null): Entrada => ({ ...base, tipo: 'tarea', fin });

test('finMasReciente devuelve el instante mayor aunque no sea el último', () => {
  const r = finMasReciente([
    conFin('2026-03-02T10:00:00Z'),
    conFin('2026-03-05T10:00:00Z'),
    conFin('2026-03-01T10:00:00Z'),
  ]);
  expect(r?.toISOString()).toBe('2026-03-05T10:00:00.000Z');
});

test('finMasReciente ignora fines no válidos y devuelve null sin ninguno', () => {
  const r = finMasReciente([conFin('basura'), conFin('2026-03-01T00:00:00Z'), conFin(null)]);
  expect(r?.toISOString()).toBe('2026-03-01T00:00:00.000Z');
  expect(finMasReciente([conFin('basura')])).toBeNull();
  expect(finMasReciente([])).toBeNull();
});

test('convierte en null modelo y fin que no son texto', () => {
  const r = validarIndice([{ ...base, modelo: 5, fin: {} }]);
  expect(r).toEqual({ ok: true, entradas: [{ ...base, modelo: null, fin: null }] });
});

test('lee de datos los modelos que respondieron, y sin ninguno válido no los lleva', () => {
  const r = validarIndice([
    { ...base, datos: { modelos: ['claude-opus-5-6', 3, 'texto raro', 'claude-opus-4-8'], cupo: null } },
    { ...base, datos: { modelos: ['<synthetic>'] } },
    { ...base, datos: { modelos: 'claude-opus-5-6' } },
    { ...base, datos: null },
  ]);
  expect(r).toEqual({ ok: true, entradas: [{ ...base, modelos: ['claude-opus-5-6', 'claude-opus-4-8'] }, base, base, base] });
});
