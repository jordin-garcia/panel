import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { App } from './App';

afterEach(() => {
  cleanup();
  location.hash = '';
  vi.unstubAllGlobals();
});

const PROYECTOS = JSON.stringify([
  { nombre: 'Alfa', repo: 'o/alfa' },
  { nombre: 'Beta', repo: 'o/beta' },
]);
const INDICE = JSON.stringify([
  { issue: 1, tipo: 'tarea', rol: 'x', estadoResultante: 'ok', fin: '2026-03-05T07:04:00Z' },
]);

type Rutas = Record<string, () => Response>;
function simular(rutas: Rutas) {
  const f = vi.fn((url: string) => {
    const clave = Object.keys(rutas).find((k) => url.includes(k));
    const hacer = clave ? rutas[clave] : undefined;
    return Promise.resolve(hacer ? hacer() : new Response('', { status: 404 }));
  });
  vi.stubGlobal('fetch', f);
  return f;
}
const r = (estado: number, cuerpo: string) => () => new Response(cuerpo, { status: estado });

test('muestra Leyendo datos… mientras la respuesta no llega', () => {
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
  render(<App />);
  expect(screen.getByText('Leyendo datos…')).toBeTruthy();
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Planta de la factory');
});

test('muestra la línea y la fecha del primer proyecto', async () => {
  simular({ 'software-factory': r(200, PROYECTOS), 'o/alfa': r(200, INDICE) });
  render(<App />);
  expect(await screen.findByRole('heading', { level: 2, name: 'Línea de Alfa' })).toBeTruthy();
  expect(await screen.findByText('Actualizado 05/03 a las 07:04 UTC')).toBeTruthy();
  expect(screen.queryByText('Leyendo datos…')).toBeNull();
});

test('indice 404: sin ejecuciones, sin error ni fecha', async () => {
  simular({ 'software-factory': r(200, PROYECTOS), 'o/alfa': r(404, '') });
  render(<App />);
  expect(await screen.findByText('Este proyecto todavía no tiene ejecuciones.')).toBeTruthy();
  expect(screen.queryByText(/No se pudo/)).toBeNull();
  expect(screen.queryByText(/Actualizado/)).toBeNull();
});

test('proyectos.json falla y Reintentar lo vuelve a pedir', async () => {
  let ok = false;
  simular({
    'software-factory': () => (ok ? new Response(PROYECTOS) : new Response('', { status: 500 })),
    'o/alfa': r(200, INDICE),
  });
  render(<App />);
  expect(await screen.findByText('No se pudo leer la lista de proyectos.')).toBeTruthy();
  ok = true;
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
  expect(await screen.findByRole('heading', { level: 2, name: 'Línea de Alfa' })).toBeTruthy();
});

test('proyectos.json que no es lista da error', async () => {
  simular({ 'software-factory': r(200, '{}') });
  render(<App />);
  expect(await screen.findByText('No se pudo leer la lista de proyectos.')).toBeTruthy();
});

test('indice.json falla y Reintentar lo vuelve a pedir', async () => {
  let ok = false;
  const f = simular({
    'software-factory': r(200, PROYECTOS),
    'o/alfa': () => (ok ? new Response(INDICE) : new Response('', { status: 500 })),
  });
  render(<App />);
  expect(await screen.findByText('No se pudieron leer los datos de Alfa.')).toBeTruthy();
  const antes = f.mock.calls.length;
  ok = true;
  fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
  expect(await screen.findByText('Actualizado 05/03 a las 07:04 UTC')).toBeTruthy();
  expect(f.mock.calls.length).toBeGreaterThan(antes);
});

test('indice.json con error 500: no se dibuja la línea y sí el mensaje', async () => {
  simular({ 'software-factory': r(200, PROYECTOS), 'o/alfa': r(500, '') });
  const { container } = render(<App />);
  expect(await screen.findByText('No se pudieron leer los datos de Alfa.')).toBeTruthy();
  expect(container.querySelector('svg.linea')).toBeNull();
  expect(screen.queryByRole('group', { name: 'Línea de la factory' })).toBeNull();
});

test('indice.json que no es lista da error', async () => {
  simular({ 'software-factory': r(200, PROYECTOS), 'o/alfa': r(200, '{}') });
  render(<App />);
  expect(await screen.findByText('No se pudieron leer los datos de Alfa.')).toBeTruthy();
});

test('el selector cambia de proyecto y escribe el hash', async () => {
  simular({ 'software-factory': r(200, PROYECTOS), 'o/alfa': r(200, INDICE), 'o/beta': r(404, '') });
  render(<App />);
  await screen.findByRole('heading', { level: 2, name: 'Línea de Alfa' });
  fireEvent.click(screen.getByRole('button', { name: 'Beta' }));
  expect(location.hash).toBe('#Beta');
  expect(await screen.findByRole('heading', { level: 2, name: 'Línea de Beta' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Beta' }).getAttribute('aria-pressed')).toBe('true');
});

test('el hash inicial elige proyecto y un hashchange lo cambia', async () => {
  location.hash = '#Beta';
  simular({ 'software-factory': r(200, PROYECTOS), 'o/alfa': r(200, INDICE), 'o/beta': r(404, '') });
  render(<App />);
  expect(await screen.findByRole('heading', { level: 2, name: 'Línea de Beta' })).toBeTruthy();
  location.hash = '#Alfa';
  window.dispatchEvent(new HashChangeEvent('hashchange'));
  expect(await screen.findByRole('heading', { level: 2, name: 'Línea de Alfa' })).toBeTruthy();
});

test('lista vacía de proyectos', async () => {
  simular({ 'software-factory': r(200, '[]') });
  render(<App />);
  expect(await screen.findByText('Todavía no hay proyectos.')).toBeTruthy();
  expect(screen.queryByText(/Línea de/)).toBeNull();
});
