import { expect, test, vi } from 'vitest';
import { leerIndice, leerProyectos, urlIndice, URL_PROYECTOS } from './lectura';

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
