import { expect, test } from 'vitest';
import { combinarConIndice, validarIssues } from './issues';
import type { IssueDeApi } from './issues';
import type { Entrada } from './indice';

const entrada = (issue: number, estadoResultante: string, tipo: Entrada['tipo'] = 'tarea'): Entrada => ({
  issue, tipo, rol: 'x', modelo: null, fin: null, estadoResultante, costoEstimadoUsd: null, herramientas: {},
});
const api = (numero: number, abierto: boolean, etiquetas: string[]): IssueDeApi => ({
  numero, titulo: 't', abierto, etiquetas,
});

test('validarIssues: no lista devuelve ok:false', () => {
  expect(validarIssues({})).toEqual({ ok: false });
  expect(validarIssues(null)).toEqual({ ok: false });
});

test('validarIssues: elemento válido y etiquetas sin name descartadas', () => {
  const r = validarIssues([
    { number: 1, title: 'a', state: 'open', labels: [{ name: 'factory:lista' }, { name: 3 }, {}, 'x', null] },
  ]);
  expect(r).toEqual({ ok: true, issues: [{ numero: 1, titulo: 'a', abierto: true, etiquetas: ['factory:lista'] }] });
});

test('validarIssues: state closed -> abierto false', () => {
  expect(validarIssues([{ number: 2, title: 'b', state: 'closed', labels: [] }])).toEqual({
    ok: true, issues: [{ numero: 2, titulo: 'b', abierto: false, etiquetas: [] }],
  });
});

test('validarIssues ignora PR y elementos inválidos', () => {
  const r = validarIssues([
    { number: 1, title: 'pr', state: 'open', labels: [{ name: 'factory:hecha' }], pull_request: {} },
    { number: 1.5, title: 'a', state: 'open', labels: [] },
    { number: '3', title: 'a', state: 'open', labels: [] },
    { number: 4, title: 5, state: 'open', labels: [] },
    { number: 5, title: 'a', state: 'all', labels: [] },
    { number: 6, title: 'a', state: 'open', labels: 'x' },
    { number: 7, title: 'a', state: 'open' },
    'texto', null, [],
    { number: 8, title: 'ok', state: 'open', labels: [] },
  ]);
  expect(r).toEqual({ ok: true, issues: [{ numero: 8, titulo: 'ok', abierto: true, etiquetas: [] }] });
});

test('abierto con una factory:* usa esa etiqueta', () => {
  expect(combinarConIndice([api(1, true, ['bug', 'factory:en-revision'])], [])).toEqual([
    { numero: 1, tipo: 'tarea', estado: 'factory:en-revision' },
  ]);
});

test('abierto con dos o más factory:* es bloqueada', () => {
  expect(combinarConIndice([api(1, true, ['factory:pendiente', 'factory:hecha'])], [])).toEqual([
    { numero: 1, tipo: 'tarea', estado: 'factory:bloqueada' },
  ]);
});

test('cerrado con factory:hecha es hecha', () => {
  expect(combinarConIndice([api(1, false, ['factory:hecha'])], [])).toEqual([
    { numero: 1, tipo: 'tarea', estado: 'factory:hecha' },
  ]);
});

test('cerrado sin factory:hecha no aparece', () => {
  expect(combinarConIndice([api(1, false, ['factory:en-revision'])], [entrada(1, 'factory:en-revision')])).toEqual([]);
});

test('sin factory:* no aparece', () => {
  expect(combinarConIndice([api(1, true, ['bug'])], [entrada(1, 'factory:pendiente')])).toEqual([]);
});

test('ausente de la API usa la última entrada del índice; api null también', () => {
  const entradas = [entrada(5, 'factory:pendiente'), entrada(5, 'factory:implementar'), entrada(2, 'factory:hecha')];
  const esperado = [
    { numero: 2, tipo: 'tarea', estado: 'factory:hecha' },
    { numero: 5, tipo: 'tarea', estado: 'factory:implementar' },
  ];
  expect(combinarConIndice([], entradas)).toEqual(esperado);
  expect(combinarConIndice(null, entradas)).toEqual(esperado);
});

test('tipo del índice prevalece; sin índice se deduce de la etiqueta', () => {
  const r = combinarConIndice(
    [api(1, true, ['factory:pendiente']), api(2, true, ['factory:lista']), api(3, true, ['factory:en-curso']),
      api(4, true, ['factory:plan-propuesto']), api(5, true, ['factory:plan-aprobado'])],
    [entrada(1, 'factory:pendiente', 'especificacion')],
  );
  expect(r.map((x) => [x.numero, x.tipo])).toEqual([
    [1, 'especificacion'], [2, 'especificacion'], [3, 'especificacion'], [4, 'especificacion'], [5, 'especificacion'],
  ]);
  expect(combinarConIndice([api(1, true, ['factory:pendiente'])], [])[0].tipo).toBe('tarea');
});

test('resultado ordenado por número', () => {
  const r = combinarConIndice([api(9, true, ['factory:pendiente'])], [entrada(3, 'factory:hecha')]);
  expect(r.map((x) => x.numero)).toEqual([3, 9]);
});
