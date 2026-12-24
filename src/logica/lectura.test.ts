import { expect, test, vi } from 'vitest';
import {
  leerEjecuciones,
  leerIndice,
  leerIssues,
  leerMetricas,
  leerProyectos,
  urlIndice,
  urlIssues,
  urlMetricas,
  URL_PROYECTOS,
} from './lectura';

const METRICAS = JSON.stringify({
  criterio: {
    tareasRiesgoBajo: 14,
    aprobadasSinCambios: 11,
    porcentaje: 78.5,
    problemasTrasMerge: 0,
    cumple: false,
    minimoTareas: 20,
    minimoPorcentaje: 90,
  },
});

test('urlMetricas construye la URL', () => {
  expect(urlMetricas('o/a')).toBe('https://raw.githubusercontent.com/o/a/factory-datos/ejecuciones/metricas.json');
});

test('leerMetricas: 200 válido da ok', async () => {
  const pedir = vi.fn(() => Promise.resolve(new Response(METRICAS)));
  const r = await leerMetricas('o/a', pedir);
  expect(pedir).toHaveBeenCalledWith(urlMetricas('o/a'));
  expect(r.tipo).toBe('ok');
});

test('leerMetricas: 404 da sin-metricas', async () => {
  expect(await leerMetricas('o/a', () => Promise.resolve(new Response('', { status: 404 })))).toEqual({
    tipo: 'sin-metricas',
  });
});

test.each([
  ['500', () => Promise.resolve(new Response(METRICAS, { status: 500 }))],
  ['JSON no válido', () => Promise.resolve(new Response('no json'))],
  ['dato no válido', () => Promise.resolve(new Response('{}'))],
  ['fallo de red', () => Promise.reject(new Error('x'))],
])('leerMetricas: %s da error', async (_n, pedir) => {
  expect(await leerMetricas('o/a', pedir)).toEqual({ tipo: 'error' });
});

const ISSUES = JSON.stringify([
  { number: 1, title: 't', state: 'open', labels: [{ name: 'factory:pendiente' }] },
]);
const cab = (estado: number, cuerpo: string, h: Record<string, string>) => () =>
  Promise.resolve(new Response(cuerpo, { status: estado, headers: h }));
const AHORA = new Date('2026-03-05T07:04:00Z');

test('urlIssues construye la URL', () => {
  expect(urlIssues('o/a')).toBe(
    'https://api.github.com/repos/o/a/issues?state=all&sort=updated&direction=desc&per_page=100',
  );
});

test('leerIssues ok con el cupo de las cabeceras', async () => {
  const pedir = vi.fn(cab(200, ISSUES, { 'X-RateLimit-Remaining': '59', 'X-RateLimit-Reset': '1772694000' }));
  const r = await leerIssues('o/a', pedir, () => AHORA);
  expect(pedir).toHaveBeenCalledWith(urlIssues('o/a'));
  expect(r).toEqual({
    tipo: 'ok',
    issues: [{ numero: 1, titulo: 't', abierto: true, etiquetas: ['factory:pendiente'] }],
    leidoEn: AHORA,
    cupo: { restantes: 59, reinicio: new Date(1772694000 * 1000) },
  });
});

test('leerIssues ok sin cabeceras de cupo', async () => {
  const r = await leerIssues('o/a', cab(200, '[]', {}), () => AHORA);
  expect(r).toMatchObject({ tipo: 'ok', cupo: { restantes: null, reinicio: null } });
});

test.each([403, 429])('leerIssues con %i y cupo 0 da cupo-agotado', async (estado) => {
  const pedir = cab(estado, '{}', { 'X-RateLimit-Remaining': '0', 'X-RateLimit-Reset': '1772694000' });
  expect(await leerIssues('o/a', pedir, () => AHORA)).toEqual({
    tipo: 'cupo-agotado',
    reinicio: new Date(1772694000 * 1000),
  });
});

test.each([
  ['500', cab(500, '[]', {})],
  ['403 con cupo', cab(403, '{}', { 'X-RateLimit-Remaining': '5', 'X-RateLimit-Reset': '1' })],
  ['no es lista', cab(200, '{}', {})],
  ['red', () => Promise.reject(new Error('red'))],
])('leerIssues devuelve error: %s', async (_n, pedir) => {
  expect(await leerIssues('o/a', pedir, () => AHORA)).toEqual({ tipo: 'error' });
});

const resp = (estado: number, cuerpo: string) => () => Promise.resolve(new Response(cuerpo, { status: estado }));
const PROYECTOS = JSON.stringify([{ nombre: 'A', repo: 'o/a' }]);
const INDICE = JSON.stringify([{ issue: 1, tipo: 'tarea', rol: 'x', estadoResultante: 'ok' }]);

test('urlIndice construye la URL', () => {
  expect(urlIndice('o/a')).toBe('https://raw.githubusercontent.com/o/a/factory-datos/ejecuciones/indice.json');
});

test('leerProyectos ok y usa URL_PROYECTOS', async () => {
  const pedir = vi.fn(resp(200, PROYECTOS));
  const r = await leerProyectos(pedir);
  expect(pedir).toHaveBeenCalledWith(URL_PROYECTOS);
  expect(r.tipo).toBe('ok');
  expect(r.tipo === 'ok' && r.proyectos[0]?.nombre).toBe('A');
});

test.each([
  ['500', resp(500, '[]')],
  ['404', resp(404, '[]')],
  ['JSON no válido', resp(200, '{no')],
  ['no es lista', resp(200, '{}')],
  ['red', () => Promise.reject(new Error('red'))],
])('leerProyectos devuelve error: %s', async (_n, pedir) => {
  expect(await leerProyectos(pedir)).toEqual({ tipo: 'error' });
});

test('leerIndice ok y usa urlIndice', async () => {
  const pedir = vi.fn(resp(200, INDICE));
  const r = await leerIndice('o/a', pedir);
  expect(pedir).toHaveBeenCalledWith(urlIndice('o/a'));
  expect(r.tipo === 'ok' && r.entradas).toHaveLength(1);
});

test('leerIndice distingue 404 de otros fallos', async () => {
  expect(await leerIndice('o/a', resp(404, ''))).toEqual({ tipo: 'sin-ejecuciones' });
  expect(await leerIndice('o/a', resp(500, ''))).toEqual({ tipo: 'error' });
  expect(await leerIndice('o/a', resp(200, '{no'))).toEqual({ tipo: 'error' });
  expect(await leerIndice('o/a', resp(200, '{}'))).toEqual({ tipo: 'error' });
  expect(await leerIndice('o/a', () => Promise.reject(new Error('red')))).toEqual({ tipo: 'error' });
});

test('leerEjecuciones pide las ejecuciones en marcha y devuelve el cupo', async () => {
  const cuerpo = JSON.stringify({ workflow_runs: [{ name: 'factory', event: 'issues', display_title: 't' }] });
  const pedir = vi.fn(cab(200, cuerpo, { 'X-RateLimit-Remaining': '5', 'X-RateLimit-Reset': '1772694000' }));
  const r = await leerEjecuciones('o/a', pedir);
  expect(pedir).toHaveBeenCalledWith(
    'https://api.github.com/repos/o/a/actions/runs?status=in_progress&per_page=100',
  );
  expect(r).toEqual({
    tipo: 'ok',
    ejecuciones: [{ nombre: 'factory', evento: 'issues', titulo: 't', rama: null }],
    cupo: { restantes: 5, reinicio: new Date(1772694000 * 1000) },
  });
});

test('leerEjecuciones: 500 es error y 403 sin cupo es cupo-agotado', async () => {
  expect(await leerEjecuciones('o/a', cab(500, '', {}))).toEqual({ tipo: 'error' });
  const h = { 'X-RateLimit-Remaining': '0', 'X-RateLimit-Reset': '1772694000' };
  expect(await leerEjecuciones('o/a', cab(403, '{}', h))).toEqual({
    tipo: 'cupo-agotado',
    reinicio: new Date(1772694000 * 1000),
  });
});
