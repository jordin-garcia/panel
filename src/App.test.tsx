import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { App } from './App';
import { useLecturaEnVivo } from './componentes/useLecturaEnVivo';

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
    const api = url.includes('api.github.com');
    const clave = Object.keys(rutas).find((k) => k.includes('api.github.com') === api && url.includes(k));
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
  expect(await screen.findByText('Actualizado 05/03 a las 01:04 (hora de Guatemala)')).toBeTruthy();
  expect(screen.queryByText('Leyendo datos…')).toBeNull();
});

test('los encabezados van en orden: h1, h2 de la línea, h2 de métricas, h3 Costo', async () => {
  const INDICE_COSTO = JSON.stringify([
    { issue: 1, tipo: 'tarea', rol: 'revisor', estadoResultante: 'ok', fin: '2026-03-05T07:04:00Z', costoEstimadoUsd: 1 },
  ]);
  simular({ 'software-factory': r(200, PROYECTOS), 'o/alfa': r(200, INDICE_COSTO) });
  render(<App />);
  await screen.findByRole('heading', { level: 3, name: 'Costo' });
  const nombres = screen.getAllByRole('heading').map((h) => `${h.tagName} ${h.textContent}`);
  const i = nombres.indexOf('H2 Línea de Alfa');
  expect(nombres[0]).toBe('H1 Planta de la factory');
  expect(i).toBeGreaterThan(0);
  expect(nombres.slice(i, i + 3)).toEqual(['H2 Línea de Alfa', 'H2 Métricas de Alfa', 'H3 Costo']);
});

test('la barra de estado muestra el proyecto elegido y no aparece sin proyecto', async () => {
  simular({ 'software-factory': r(200, PROYECTOS), 'o/alfa': r(200, INDICE) });
  render(<App />);
  const barra = await screen.findByRole('list', { name: 'Estado del panel' });
  expect(within(barra).getByText('Proyecto').nextElementSibling?.textContent).toBe('Alfa');
  cleanup();
  simular({ 'software-factory': r(200, '[]') });
  render(<App />);
  await screen.findByText('Todavía no hay proyectos.');
  expect(screen.queryByRole('list', { name: 'Estado del panel' })).toBeNull();
});

test('indice 404: sin ejecuciones, sin error ni fecha', async () => {
  simular({ 'software-factory': r(200, PROYECTOS), 'o/alfa': r(404, '') });
  render(<App />);
  expect(await screen.findByText('Este proyecto todavía no tiene ejecuciones.')).toBeTruthy();
  expect(screen.queryByText(/No se pudieron leer los datos/)).toBeNull();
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
  expect(await screen.findByText('Actualizado 05/03 a las 01:04 (hora de Guatemala)')).toBeTruthy();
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

const API_ALFA = 'api.github.com/repos/o/alfa';
const INDICE_EN_CURSO = JSON.stringify([
  { issue: 5, tipo: 'especificacion', rol: 'x', estadoResultante: 'factory:en-curso', fin: '2026-03-05T07:04:00Z' },
]);
const api = (issues: object[]) => JSON.stringify(issues);
const conCupo = (estado: number, cuerpo: string, h: Record<string, string>) => () =>
  new Response(cuerpo, { status: estado, headers: h });

test('la línea se ve con el índice mientras la API no responde', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) =>
      url.includes('api.github.com')
        ? new Promise(() => {})
        : Promise.resolve(new Response(url.includes('software-factory') ? PROYECTOS : INDICE_EN_CURSO)),
    ),
  );
  render(<App />);
  expect(await screen.findByText('Especificaciones en curso')).toBeTruthy();
  expect(screen.queryByText(/En vivo/)).toBeNull();
});

test('el estado de la API sustituye al del índice y la cabecera dice En vivo', async () => {
  simular({
    'software-factory': r(200, PROYECTOS),
    'o/alfa': r(200, INDICE_EN_CURSO),
    [API_ALFA]: r(200, api([{ number: 5, title: 'secreto', state: 'closed', labels: [{ name: 'factory:hecha' }] }])),
  });
  render(<App />);
  expect(await screen.findByText(/^En vivo · leído a las \d\d:\d\d \(hora de Guatemala\)$/)).toBeTruthy();
  expect(screen.queryByText('Especificaciones en curso')).toBeNull();
  expect(screen.getByRole('group', { name: 'Estación Hecha: 1 issues' })).toBeTruthy();
  expect(screen.queryByText('secreto')).toBeNull();
});

test('con índice 404 las fichas salen de la API', async () => {
  simular({
    'software-factory': r(200, PROYECTOS),
    'o/alfa': r(404, ''),
    [API_ALFA]: r(200, api([{ number: 7, title: 't', state: 'open', labels: [{ name: 'factory:pendiente' }] }])),
  });
  render(<App />);
  expect(await screen.findByRole('link', { name: 'Tarea #7' })).toBeTruthy();
  expect(screen.queryByText('Este proyecto todavía no tiene ejecuciones.')).toBeNull();
});

test('API 500: aviso y línea con el índice', async () => {
  simular({ 'software-factory': r(200, PROYECTOS), 'o/alfa': r(200, INDICE), [API_ALFA]: r(500, '') });
  render(<App />);
  expect(
    await screen.findByText('No se pudo leer el estado en vivo. Se volverá a intentar en 3 minutos.'),
  ).toBeTruthy();
  expect(screen.getByText('Actualizado 05/03 a las 01:04 (hora de Guatemala)')).toBeTruthy();
  expect(screen.getByRole('group', { name: 'Línea de la factory' })).toBeTruthy();
});

test('API 403 sin cupo: aviso con la hora de reinicio en la hora de Guatemala', async () => {
  simular({
    'software-factory': r(200, PROYECTOS),
    'o/alfa': r(200, INDICE),
    [API_ALFA]: conCupo(403, '{}', { 'X-RateLimit-Remaining': '0', 'X-RateLimit-Reset': '1772694000' }),
  });
  render(<App />);
  expect(
    await screen.findByText('Sin datos en vivo hasta las 01:00 (hora de Guatemala): se agotó el cupo de la API de GitHub.'),
  ).toBeTruthy();
});

test('una respuesta tardía del proyecto anterior se descarta', async () => {
  let soltar: (r: Response) => void = () => {};
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => {
      if (url.includes('api.github.com/repos/o/alfa')) return new Promise<Response>((res) => (soltar = res));
      if (url.includes('api.github.com')) return Promise.resolve(new Response('', { status: 500 }));
      if (url.includes('software-factory')) return Promise.resolve(new Response(PROYECTOS));
      return Promise.resolve(new Response(INDICE));
    }),
  );
  render(<App />);
  await screen.findByRole('heading', { level: 2, name: 'Línea de Alfa' });
  fireEvent.click(screen.getByRole('button', { name: 'Beta' }));
  expect(await screen.findByText(/No se pudo leer el estado en vivo/)).toBeTruthy();
  soltar(new Response(api([]), { status: 200 }));
  await new Promise((res) => setTimeout(res, 20));
  expect(screen.queryByText(/En vivo/)).toBeNull();
  expect(screen.getByText(/No se pudo leer el estado en vivo/)).toBeTruthy();
});

const EJECUCIONES = 'api.github.com/repos/o/alfa/actions/runs';
const EN_REVISION = { number: 9, title: 'Tarea nueva', state: 'open', labels: [{ name: 'factory:en-revision' }] };
const CORRIENDO = JSON.stringify({
  workflow_runs: [{ name: 'factory', event: 'issues', display_title: 'Tarea nueva' }],
});

test('sin issues abiertos en la tabla de agentes no se piden las ejecuciones', async () => {
  const f = simular({
    'software-factory': r(200, PROYECTOS),
    'o/alfa': r(200, INDICE),
    [EJECUCIONES]: r(200, CORRIENDO),
    [API_ALFA]: r(200, api([ENTRADA])),
  });
  render(<App />);
  await screen.findByText(/^En vivo/);
  expect(llamadas(f, 'actions/runs')).toBe(0);
});

test('con un issue en revisión se piden las ejecuciones y el revisor trabaja', async () => {
  const f = simular({
    'software-factory': r(200, PROYECTOS),
    'o/alfa': r(200, INDICE),
    [EJECUCIONES]: r(200, CORRIENDO),
    [API_ALFA]: r(200, api([EN_REVISION])),
  });
  render(<App />);
  expect(await screen.findByRole('group', { name: 'Agente Revisor: sin ejecuciones, trabajando' })).toBeTruthy();
  expect(screen.getByText('trabajando')).toBeTruthy();
  expect(screen.getByRole('group', { name: 'Agente Implementador: sin ejecuciones' })).toBeTruthy();
  const urls = f.mock.calls.map(([u]) => String(u)).filter((u) => u.includes('api.github.com'));
  expect(urls[0]).toContain('/issues?');
  expect(urls[1]).toContain('/actions/runs?status=in_progress&per_page=100');
});

test('si las ejecuciones responden 500 nadie trabaja y no hay aviso', async () => {
  const f = simular({
    'software-factory': r(200, PROYECTOS),
    'o/alfa': r(200, INDICE),
    [EJECUCIONES]: r(500, ''),
    [API_ALFA]: r(200, api([EN_REVISION])),
  });
  render(<App />);
  await screen.findByText(/^En vivo/);
  await waitFor(() => expect(llamadas(f, 'actions/runs')).toBe(1));
  await new Promise((res) => setTimeout(res, 20));
  expect(screen.queryByText('trabajando')).toBeNull();
  expect(screen.queryByText(/No se pudo leer/)).toBeNull();
  expect(screen.queryByTestId('luz-pista')).toBeNull();
});

test('lista vacía de proyectos', async () => {
  simular({ 'software-factory': r(200, '[]') });
  render(<App />);
  expect(await screen.findByText('Todavía no hay proyectos.')).toBeTruthy();
  expect(screen.queryByText(/Línea de/)).toBeNull();
});

// --- Refresco automático ---
const TRES_MIN = 3 * 60 * 1000;
const ENTRADA = { number: 5, title: 't', state: 'closed', labels: [{ name: 'factory:hecha' }] };
const MENSAJE_ERROR = 'No se pudo leer el estado en vivo. Se volverá a intentar en 3 minutos.';

function fijarVisibilidad(valor: 'visible' | 'hidden') {
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => valor });
  document.dispatchEvent(new Event('visibilitychange'));
}
async function avanzar(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}
const llamadas = (f: { mock: { calls: unknown[][] } }, parte: string) =>
  f.mock.calls.filter(([u]) => String(u).includes(parte)).length;
async function abrirConReloj(rutas: Rutas) {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  vi.setSystemTime(new Date('2026-03-05T06:00:00Z'));
  const f = simular({ 'software-factory': r(200, PROYECTOS), 'o/alfa': r(200, INDICE), ...rutas });
  render(<App />);
  await avanzar(0);
  return f;
}
afterEach(() => {
  vi.useRealTimers();
  fijarVisibilidad('visible');
});

test('a los 3 minutos se vuelven a pedir issues e índice sin mostrar Leyendo datos…', async () => {
  const f = await abrirConReloj({ [API_ALFA]: r(200, api([ENTRADA])) });
  expect(llamadas(f, 'api.github.com')).toBe(1);
  await avanzar(TRES_MIN - 1);
  expect(llamadas(f, 'api.github.com')).toBe(1);
  await avanzar(1);
  expect(llamadas(f, 'api.github.com')).toBe(2);
  expect(llamadas(f, 'indice.json')).toBe(2);
  expect(llamadas(f, 'metricas.json')).toBe(2);
});

test('durante el refresco pendiente no aparece Leyendo datos… y la línea sigue visible', async () => {
  let retener = false;
  const f = await abrirConReloj({
    'o/alfa': () => (retener ? (new Promise(() => {}) as never) : new Response(INDICE)),
    [API_ALFA]: () => (retener ? (new Promise(() => {}) as never) : new Response(api([ENTRADA]))),
  });
  retener = true;
  await avanzar(TRES_MIN);
  expect(llamadas(f, 'api.github.com')).toBe(2);
  expect(screen.queryByText('Leyendo datos…')).toBeNull();
  expect(screen.getByText(/^En vivo · leído a las 00:00 \(hora de Guatemala\)$/)).toBeTruthy();
  expect(screen.getByRole('group', { name: 'Línea de la factory' })).toBeTruthy();
});

test.each([500, 200])('el aviso de cupo desaparece al pasar la hora de reinicio (%i)', async (estado) => {
  let pedida = 0;
  const agotada = conCupo(estado, 'no es json', { 'X-RateLimit-Remaining': '0', 'X-RateLimit-Reset': '1772694000' });
  await abrirConReloj({ 'api.github.com': () => (pedida++ ? new Response('[]') : agotada()) });
  expect(screen.getByText(/Sin datos en vivo hasta las 01:00 \(hora de Guatemala\)/)).toBeTruthy();
  await avanzar(60 * 60 * 1000 + 1000);
  expect(screen.queryByText(/Sin datos en vivo hasta/)).toBeNull();
});

test('con la pestaña oculta no se pide nada y al volver se pide una sola vez', async () => {
  const f = await abrirConReloj({ [API_ALFA]: r(200, api([ENTRADA])) });
  fijarVisibilidad('hidden');
  await avanzar(10 * 60 * 1000);
  expect(f.mock.calls.length).toBe(4);
  fijarVisibilidad('visible');
  await avanzar(0);
  expect(f.mock.calls.length).toBe(7);
  await avanzar(1000);
  expect(f.mock.calls.length).toBe(7);
});

test('si la pestaña se ve justo antes de suscribirse, se piden los datos igualmente', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  const f = simular({ 'software-factory': r(200, PROYECTOS), 'o/alfa': r(200, INDICE), [API_ALFA]: r(200, api([ENTRADA])) });
  let lecturas = 0;
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => (lecturas++ === 0 ? 'hidden' : 'visible'),
  });
  render(<App />);
  await avanzar(0);
  expect(llamadas(f, 'software-factory')).toBe(1);
});

test('al volver antes de 3 minutos no se pide hasta que se cumplen', async () => {
  const f = await abrirConReloj({ [API_ALFA]: r(200, api([ENTRADA])) });
  fijarVisibilidad('hidden');
  await avanzar(60000);
  fijarVisibilidad('visible');
  await avanzar(0);
  expect(llamadas(f, 'api.github.com')).toBe(1);
  await avanzar(TRES_MIN - 60000);
  expect(llamadas(f, 'api.github.com')).toBe(2);
});

test.each([403, 200])(
  'cupo agotado (%i): aviso, sin pedir a la API hasta el reinicio ni al cambiar de proyecto',
  async (estado) => {
    const f = await abrirConReloj({
      'api.github.com': conCupo(estado, estado === 200 ? '[]' : '{}', {
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': '1772694000',
      }),
    });
    expect(
      screen.getByText('Sin datos en vivo hasta las 01:00 (hora de Guatemala): se agotó el cupo de la API de GitHub.'),
    ).toBeTruthy();
    await avanzar(TRES_MIN);
    fireEvent.click(screen.getByRole('button', { name: 'Beta' }));
    await avanzar(0);
    expect(llamadas(f, 'o/beta/factory-datos/ejecuciones/indice.json')).toBe(1);
    expect(llamadas(f, 'o/beta/factory-datos/ejecuciones/metricas.json')).toBe(1);
    await avanzar(TRES_MIN * 10);
    expect(Date.now()).toBeLessThan(Date.parse('2026-03-05T07:00:00Z'));
    expect(llamadas(f, 'api.github.com')).toBe(1);
    await avanzar(TRES_MIN * 10);
    expect(llamadas(f, 'api.github.com')).toBeGreaterThan(1);
    expect(Date.now()).toBeGreaterThan(Date.parse('2026-03-05T07:00:00Z'));
  },
);

test('API 500 tras una lectura buena: aviso y estado anterior; la siguiente buena quita el aviso', async () => {
  let fallar = false;
  await abrirConReloj({
    [API_ALFA]: () => (fallar ? new Response('', { status: 500 }) : new Response(api([ENTRADA]))),
  });
  expect(screen.getByText(/^En vivo · leído a las 00:00 \(hora de Guatemala\)$/)).toBeTruthy();
  fallar = true;
  await avanzar(TRES_MIN);
  expect(screen.getByText(MENSAJE_ERROR)).toBeTruthy();
  expect(screen.getByText(/^En vivo · leído a las 00:00 \(hora de Guatemala\)$/)).toBeTruthy();
  fallar = false;
  await avanzar(TRES_MIN);
  expect(screen.queryByText(MENSAJE_ERROR)).toBeNull();
  expect(screen.getByText(/^En vivo · leído a las 00:06 \(hora de Guatemala\)$/)).toBeTruthy();
});

test('si el refresco del índice falla se conserva el anterior sin aviso', async () => {
  let fallar = false;
  await abrirConReloj({ 'o/alfa': () => (fallar ? new Response('', { status: 500 }) : new Response(INDICE)) });
  fallar = true;
  await avanzar(TRES_MIN);
  expect(screen.getByText('Actualizado 05/03 a las 01:04 (hora de Guatemala)')).toBeTruthy();
  expect(screen.queryByText(/No se pudieron leer los datos/)).toBeNull();
});

test('al cambiar de proyecto la cuenta empieza de nuevo y la respuesta tardía se descarta', async () => {
  let soltar: (x: Response) => void = () => {};
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  const f = vi.fn((url: string) => {
    if (url.includes('api.github.com/repos/o/alfa')) return new Promise<Response>((res) => (soltar = res));
    if (url.includes('api.github.com')) return Promise.resolve(new Response('', { status: 500 }));
    return Promise.resolve(new Response(url.includes('software-factory') ? PROYECTOS : INDICE));
  });
  vi.stubGlobal('fetch', f);
  render(<App />);
  await avanzar(0);
  await avanzar(TRES_MIN - 1000);
  fireEvent.click(screen.getByRole('button', { name: 'Beta' }));
  await avanzar(0);
  const antes = llamadas(f, 'api.github.com/repos/o/beta');
  await avanzar(TRES_MIN - 1);
  expect(llamadas(f, 'api.github.com/repos/o/beta')).toBe(antes);
  await avanzar(1);
  expect(llamadas(f, 'api.github.com/repos/o/beta')).toBe(antes + 1);
  soltar(new Response(api([ENTRADA])));
  await avanzar(0);
  expect(screen.queryByText(/En vivo/)).toBeNull();
});

// --- Movimiento de las fichas ---
const issueApi = (number: number, etiqueta: string) => ({ number, title: 't', state: 'open', labels: [{ name: etiqueta }] });
const animadas = () => document.querySelectorAll('.ficha-desplaza, .ficha-fundido').length;

test('un refresco que cambia un issue de estación lo desplaza a Revisar', async () => {
  let etiqueta = 'factory:implementar';
  await abrirConReloj({ [API_ALFA]: () => new Response(api([issueApi(7, etiqueta)])) });
  expect(animadas()).toBe(0);
  etiqueta = 'factory:en-revision';
  await avanzar(TRES_MIN);
  const ficha = within(screen.getByRole('group', { name: /Estación Revisar/ })).getByRole('link', { name: 'Tarea #7' });
  expect(ficha.classList.contains('ficha-desplaza')).toBe(true);
  expect(ficha.style.getPropertyValue('--dx')).not.toBe('');
});

test('una ficha nueva en un refresco aparece con fundido', async () => {
  let datos = [issueApi(7, 'factory:pendiente')];
  await abrirConReloj({ [API_ALFA]: () => new Response(api(datos)) });
  datos = [issueApi(7, 'factory:pendiente'), issueApi(8, 'factory:pendiente')];
  await avanzar(TRES_MIN);
  expect(screen.getByRole('link', { name: 'Tarea #8' }).classList.contains('ficha-fundido')).toBe(true);
  expect(screen.getByRole('link', { name: 'Tarea #7' }).classList.contains('ficha-fundido')).toBe(false);
});

async function refrescoConIndiceTardio(inicial: object[], despues: object[]) {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  vi.setSystemTime(new Date('2026-03-05T06:00:00Z'));
  const entrada = (estado: string) => ({ issue: 9, tipo: 'tarea', rol: 'x', estadoResultante: estado, fin: '2026-03-05T07:04:00Z' });
  let issues = inicial;
  let estadoIndice = 'factory:implementar';
  let retener = false;
  let soltar: () => void = () => {};
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => {
      if (url.includes('api.github.com')) return Promise.resolve(new Response(api(issues)));
      if (url.includes('software-factory')) return Promise.resolve(new Response(PROYECTOS));
      const cuerpo = JSON.stringify([entrada(estadoIndice)]);
      if (!retener) return Promise.resolve(new Response(cuerpo));
      return new Promise<Response>((res) => (soltar = () => res(new Response(cuerpo))));
    }),
  );
  render(<App />);
  await avanzar(0);
  issues = despues;
  retener = true;
  estadoIndice = 'factory:en-revision';
  await avanzar(TRES_MIN);
  return async () => {
    soltar();
    await avanzar(0);
  };
}
const claseDe = (n: number) => screen.getByRole('link', { name: `Tarea #${n}` }).getAttribute('class') ?? '';

test('el índice que llega tras los issues no corta el desplazamiento de la ficha que no mueve', async () => {
  const llegaIndice = await refrescoConIndiceTardio([issueApi(7, 'factory:implementar')], [issueApi(7, 'factory:en-revision')]);
  expect(claseDe(7)).toMatch(/ficha-desplaza/);
  await llegaIndice();
  expect(claseDe(7)).toMatch(/ficha-desplaza/);
  expect(claseDe(9)).not.toMatch(/ficha-(desplaza|fundido)/);
});

test('el índice que llega tras los issues no corta el fundido de la ficha que aparece', async () => {
  const llegaIndice = await refrescoConIndiceTardio(
    [issueApi(7, 'factory:pendiente')],
    [issueApi(7, 'factory:pendiente'), issueApi(8, 'factory:pendiente')],
  );
  expect(claseDe(8)).toMatch(/ficha-fundido/);
  await llegaIndice();
  expect(claseDe(8)).toMatch(/ficha-fundido/);
  expect(claseDe(9)).not.toMatch(/ficha-(desplaza|fundido)/);
});

test('sin animación en el primer dibujo, con los primeros datos reales ni al cambiar de proyecto', async () => {
  let soltar: (x: Response) => void = () => {};
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  const indice = JSON.stringify([
    { issue: 7, tipo: 'tarea', rol: 'x', estadoResultante: 'factory:implementar', fin: null },
  ]);
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => {
      if (url.includes('api.github.com/repos/o/alfa')) return new Promise<Response>((res) => (soltar = res));
      if (url.includes('api.github.com')) return Promise.resolve(new Response(api([issueApi(9, 'factory:cola')])));
      return Promise.resolve(new Response(url.includes('software-factory') ? PROYECTOS : indice));
    }),
  );
  render(<App />);
  await avanzar(0);
  expect(screen.getByRole('link', { name: 'Tarea #7' })).toBeTruthy();
  expect(animadas()).toBe(0);
  soltar(new Response(api([issueApi(7, 'factory:en-revision'), issueApi(8, 'factory:pendiente')])));
  await avanzar(0);
  expect(screen.getByText(/^En vivo/)).toBeTruthy();
  expect(within(screen.getByRole('group', { name: /Estación Revisar/ })).getByRole('link', { name: 'Tarea #7' })).toBeTruthy();
  expect(animadas()).toBe(0);
  fireEvent.click(screen.getByRole('button', { name: 'Beta' }));
  await avanzar(0);
  expect(screen.getByText(/^En vivo/)).toBeTruthy();
  expect(animadas()).toBe(0);
});

test.each([
  ['los issues llegan antes que el índice', 'indice'],
  ['los issues llegan después del índice', 'issues'],
] as const)('al volver a un proyecto ya visitado con datos distintos no se anima: %s', async (_nombre, retenido) => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  let datos = [issueApi(7, 'factory:implementar')];
  let compuerta: Promise<void> = Promise.resolve();
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      const api = url.includes('api.github.com');
      if (url.includes('software-factory')) return new Response(PROYECTOS);
      if (!url.includes('/o/alfa') && !url.includes('repos/o/alfa')) {
        return new Response(api ? '[]' : INDICE);
      }
      if (retenido === (api ? 'issues' : 'indice')) await compuerta;
      return new Response(api ? JSON.stringify(datos) : INDICE);
    }),
  );
  render(<App />);
  await avanzar(0);
  expect(screen.getByRole('link', { name: 'Tarea #7' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Beta' }));
  await avanzar(0);
  datos = [issueApi(7, 'factory:en-revision'), issueApi(8, 'factory:pendiente')];
  let soltar: () => void = () => {};
  compuerta = new Promise<void>((res) => (soltar = res));
  fireEvent.click(screen.getByRole('button', { name: 'Alfa' }));
  await avanzar(0);
  expect(animadas()).toBe(0);
  soltar();
  await avanzar(0);
  expect(within(screen.getByRole('group', { name: /Estación Revisar/ })).getByRole('link', { name: 'Tarea #7' })).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Tarea #8' })).toBeTruthy();
  expect(animadas()).toBe(0);
});

test('tras un refresco el foco sigue en la ficha que no cambia de estación', async () => {
  let datos = [issueApi(7, 'factory:pendiente'), issueApi(8, 'factory:implementar')];
  await abrirConReloj({ [API_ALFA]: () => new Response(api(datos)) });
  const ficha = screen.getByRole('link', { name: 'Tarea #7' });
  ficha.focus();
  datos = [issueApi(7, 'factory:pendiente'), issueApi(8, 'factory:en-revision')];
  await avanzar(TRES_MIN);
  expect(screen.getByRole('link', { name: 'Tarea #8' }).classList.contains('ficha-desplaza')).toBe(true);
  expect(document.activeElement).toBe(ficha);
  expect(screen.getByRole('link', { name: 'Tarea #7' })).toBe(ficha);
});

// --- «trabajando» y pestaña oculta ---
const TRABAJANDO = 'Agente Revisor: sin ejecuciones, trabajando';
const sinTrabajar = () => expect(screen.queryByText('trabajando')).toBeNull();

test.each(['500', 'cupo'])(
  'sin poder leer los issues (%s) ya no se lee «trabajando» y al volver a ir bien reaparece',
  async (caso) => {
    let ronda = 0;
    const issues = () => {
      if (ronda === 1 && caso === '500') return new Response('', { status: 500 });
      return new Response(api([EN_REVISION]));
    };
    const agotado = { headers: { 'X-RateLimit-Remaining': '0', 'X-RateLimit-Reset': '1772694000' } };
    const ejecuciones = () => new Response(CORRIENDO, caso === 'cupo' && ronda === 0 ? agotado : {});
    const f = await abrirConReloj({ [EJECUCIONES]: ejecuciones, [API_ALFA]: issues });
    expect(screen.getByRole('group', { name: TRABAJANDO })).toBeTruthy();
    ronda = 1;
    const antes = llamadas(f, 'api.github.com');
    await avanzar(TRES_MIN);
    if (caso === 'cupo') expect(llamadas(f, 'api.github.com')).toBe(antes);
    sinTrabajar();
    expect(screen.getByRole('link', { name: 'Tarea #9' })).toBeTruthy();
    vi.setSystemTime(new Date('2026-03-05T07:30:00Z'));
    ronda = 2;
    await avanzar(TRES_MIN * 2);
    expect(screen.getByRole('group', { name: TRABAJANDO })).toBeTruthy();
  },
);

test('al abrir con la pestaña oculta no se pide nada; al verse se pide una vez y el refresco llega a los 3 minutos', async () => {
  fijarVisibilidad('hidden');
  const f = await abrirConReloj({ [API_ALFA]: r(200, api([ENTRADA])) });
  await avanzar(10 * 60 * 1000);
  expect(f).not.toHaveBeenCalled();
  fijarVisibilidad('visible');
  await avanzar(0);
  expect(llamadas(f, 'software-factory')).toBe(1);
  expect(llamadas(f, 'o/alfa/factory-datos/ejecuciones/indice.json')).toBe(1);
  expect(llamadas(f, 'o/alfa/factory-datos/ejecuciones/metricas.json')).toBe(1);
  expect(llamadas(f, 'api.github.com')).toBe(1);
  await avanzar(TRES_MIN - 1);
  expect(llamadas(f, 'api.github.com')).toBe(1);
  await avanzar(1);
  expect(llamadas(f, 'api.github.com')).toBe(2);
  expect(llamadas(f, 'software-factory')).toBe(1);
});

test('al cambiar de proyecto con la pestaña oculta no se pide nada hasta volver a verse', async () => {
  const f = await abrirConReloj({ [API_ALFA]: r(200, api([ENTRADA])), 'o/beta': r(404, '') });
  fijarVisibilidad('hidden');
  const antes = f.mock.calls.length;
  fireEvent.click(screen.getByRole('button', { name: 'Beta' }));
  await avanzar(10 * 60 * 1000);
  expect(f.mock.calls.length).toBe(antes);
  fijarVisibilidad('visible');
  await avanzar(0);
  expect(llamadas(f, 'o/beta/factory-datos/ejecuciones/indice.json')).toBe(1);
  expect(llamadas(f, 'o/beta/factory-datos/ejecuciones/metricas.json')).toBe(1);
  expect(llamadas(f, 'api.github.com/repos/o/beta')).toBe(1);
});

// --- metricas.json en el hook ---
const METRICAS_OK = {
  criterio: {
    tareasRiesgoBajo: 14,
    aprobadasSinCambios: 11,
    porcentaje: 78.5,
    problemasTrasMerge: 0,
    cumple: false,
    minimoTareas: 20,
    minimoPorcentaje: 90,
  },
};
const metricasDe = (n: number) => JSON.stringify({ criterio: { ...METRICAS_OK.criterio, tareasRiesgoBajo: n } });
function hook(repo: string, f: (url: string) => Promise<Response>) {
  return renderHook(({ repo }) => useLecturaEnVivo(repo, 0, f), { initialProps: { repo } });
}

test('hook: a los 3 minutos se vuelve a pedir metricas.json y, si falla, conserva lo anterior sin error', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  let ronda = 0;
  const f = vi.fn((url: string) => {
    if (url.includes('metricas.json')) {
      return Promise.resolve(ronda++ === 0 ? new Response(metricasDe(14)) : new Response('', { status: 500 }));
    }
    return Promise.resolve(new Response(url.includes('api.github.com') ? '[]' : INDICE));
  });
  const { result } = hook('o/alfa', f);
  expect(result.current.metricas).toBeNull();
  await avanzar(0);
  expect(result.current.metricas).toEqual({ tipo: 'ok', criterio: METRICAS_OK.criterio });
  await avanzar(TRES_MIN);
  expect(llamadas(f as never, 'metricas.json')).toBe(2);
  expect(result.current.metricas).toEqual({ tipo: 'ok', criterio: METRICAS_OK.criterio });
});

test('hook: si nunca hubo nada anterior, el error de metricas.json se expone', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  const f = vi.fn((url: string) =>
    Promise.resolve(
      url.includes('metricas.json') ? new Response('', { status: 500 }) : new Response(url.includes('api.github.com') ? '[]' : INDICE),
    ),
  );
  const { result } = hook('o/alfa', f);
  await avanzar(0);
  expect(result.current.metricas).toEqual({ tipo: 'error' });
});

test('con la API sin cupo, en el refresco siguiente se pide metricas.json igualmente', async () => {
  const f = await abrirConReloj({
    'api.github.com': conCupo(403, '{}', { 'X-RateLimit-Remaining': '0', 'X-RateLimit-Reset': '1772694000' }),
  });
  expect(llamadas(f, 'metricas.json')).toBe(1);
  await avanzar(TRES_MIN);
  expect(llamadas(f, 'api.github.com')).toBe(1);
  expect(llamadas(f, 'metricas.json')).toBe(2);
});

test('con metricas.json sin responder, la línea ya se ve', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  vi.setSystemTime(new Date('2026-03-05T06:00:00Z'));
  const f = vi.fn((url: string) => {
    if (url.includes('metricas.json')) return new Promise<Response>(() => {});
    if (url.includes('api.github.com')) return Promise.resolve(new Response('[]'));
    return Promise.resolve(new Response(url.includes('software-factory') ? PROYECTOS : INDICE));
  });
  vi.stubGlobal('fetch', f);
  render(<App />);
  await avanzar(0);
  expect(llamadas(f as never, 'metricas.json')).toBe(1);
  expect(screen.queryByText('Leyendo datos…')).toBeNull();
  expect(screen.getByRole('group', { name: 'Línea de la factory' })).toBeTruthy();
});

test('hook: una respuesta tardía de metricas.json del proyecto anterior no cambia el valor del actual', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  let soltarAlfa: (x: Response) => void = () => {};
  const f = vi.fn((url: string) => {
    if (url.includes('o/alfa') && url.includes('metricas.json')) return new Promise<Response>((res) => (soltarAlfa = res));
    if (url.includes('o/beta') && url.includes('metricas.json')) return Promise.resolve(new Response(metricasDe(3)));
    return Promise.resolve(new Response(url.includes('api.github.com') ? '[]' : INDICE));
  });
  const { result, rerender } = hook('o/alfa', f);
  await avanzar(0);
  expect(result.current.metricas).toBeNull();
  rerender({ repo: 'o/beta' });
  await avanzar(0);
  const beta = result.current.metricas;
  expect(beta).toMatchObject({ tipo: 'ok', criterio: { tareasRiesgoBajo: 3 } });
  soltarAlfa(new Response(metricasDe(99)));
  await avanzar(0);
  expect(result.current.metricas).toEqual(beta);
});
