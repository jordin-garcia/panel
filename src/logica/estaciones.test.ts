import { expect, test } from 'vitest';
import { ESTACIONES, RAMAS, estacionDeEstado, repartirEstados, repartirIssues } from './estaciones';
import { combinarConIndice } from './issues';
import type { Entrada } from './indice';

const e = (issue: number, estadoResultante: string, tipo: Entrada['tipo'] = 'tarea'): Entrada => ({
  issue, tipo, rol: 'x', modelo: null, fin: null, estadoResultante, costoEstimadoUsd: null, herramientas: {},
});

const tabla: [string, string][] = [
  ['factory:lista', 'plan'],
  ['factory:plan-propuesto', 'plan'],
  ['factory:plan-aprobado', 'plan'],
  ['factory:pendiente', 'cola'],
  ['factory:implementar', 'implementar'],
  ['factory:cambios-pedidos', 'implementar'],
  ['factory:en-revision', 'revisar'],
  ['factory:esperando-aprobacion', 'aprobar'],
  ['factory:fusionada', 'verificar'],
  ['factory:hecha', 'hecha'],
  ['factory:bloqueada', 'bloqueada'],
  ['factory:en-pausa', 'pausa'],
];

test.each(tabla)('%s -> %s', (estado, id) => {
  expect(estacionDeEstado(estado)).toBe(id);
});

test('estado desconocido devuelve null', () => {
  expect(estacionDeEstado('factory:desconocido')).toBeNull();
  expect(estacionDeEstado('factory:en-curso')).toBeNull();
});

test('constantes con nombres y orden', () => {
  expect(ESTACIONES.map((s) => s.id)).toEqual(['plan', 'cola', 'implementar', 'revisar', 'aprobar', 'verificar', 'hecha']);
  expect(ESTACIONES.map((s) => s.nombre)).toEqual(['Plan', 'En cola', 'Implementar', 'Revisar', 'Aprobar', 'Verificar', 'Hecha']);
  expect(RAMAS.map((s) => [s.id, s.nombre])).toEqual([['bloqueada', 'Bloqueada'], ['pausa', 'En pausa']]);
});

test('lista vacía devuelve todas las estaciones y ramas vacías', () => {
  const r = repartirIssues([]);
  expect(Object.keys(r.porEstacion).sort()).toEqual(
    ['plan', 'cola', 'implementar', 'revisar', 'aprobar', 'verificar', 'hecha', 'bloqueada', 'pausa'].sort(),
  );
  expect(Object.values(r.porEstacion).every((l) => l.length === 0)).toBe(true);
  expect(r.especificacionesEnCurso).toEqual([]);
});

test('un issue aparece una sola vez, en la estación de su último estado', () => {
  const r = repartirIssues([e(7, 'factory:implementar'), e(7, 'factory:en-revision'), e(7, 'factory:esperando-aprobacion')]);
  expect(r.porEstacion.aprobar).toEqual([{ numero: 7, tipo: 'tarea' }]);
  const total = Object.values(r.porEstacion).reduce((n, l) => n + l.length, 0);
  expect(total).toBe(1);
});

test('desconocido y tarea en-curso no aparecen en ningún sitio', () => {
  const r = repartirIssues([e(1, 'factory:desconocido'), e(2, 'factory:en-curso')]);
  expect(Object.values(r.porEstacion).flat()).toEqual([]);
  expect(r.especificacionesEnCurso).toEqual([]);
});

test('especificación en-curso va a especificacionesEnCurso', () => {
  const r = repartirIssues([e(1, 'factory:lista', 'especificacion'), e(1, 'factory:en-curso', 'especificacion')]);
  expect(r.especificacionesEnCurso).toEqual([{ numero: 1, tipo: 'especificacion' }]);
  expect(Object.values(r.porEstacion).flat()).toEqual([]);
});

test('ordena por número ascendente', () => {
  const r = repartirIssues([e(9, 'factory:hecha'), e(3, 'factory:hecha'), e(5, 'factory:hecha')]);
  expect(r.porEstacion.hecha.map((i) => i.numero)).toEqual([3, 5, 9]);
});

test('repartirEstados: especificación en-curso cerrada con hecha va a hecha', () => {
  const estados = combinarConIndice(
    [{ numero: 1, titulo: 't', abierto: false, etiquetas: ['factory:hecha'] }],
    [e(1, 'factory:en-curso', 'especificacion')],
  );
  const r = repartirEstados(estados);
  expect(r.porEstacion.hecha).toEqual([{ numero: 1, tipo: 'especificacion' }]);
  expect(r.especificacionesEnCurso).toEqual([]);
});

test('repartirEstados: pendiente sin índice es tarea en cola; lista es especificación en plan', () => {
  const r = repartirEstados(combinarConIndice([
    { numero: 1, titulo: 't', abierto: true, etiquetas: ['factory:pendiente'] },
    { numero: 2, titulo: 't', abierto: true, etiquetas: ['factory:lista'] },
    { numero: 3, titulo: 't', abierto: true, etiquetas: ['factory:en-curso'] },
  ], []));
  expect(r.porEstacion.cola).toEqual([{ numero: 1, tipo: 'tarea' }]);
  expect(r.porEstacion.plan).toEqual([{ numero: 2, tipo: 'especificacion' }]);
  expect(r.especificacionesEnCurso).toEqual([{ numero: 3, tipo: 'especificacion' }]);
});
