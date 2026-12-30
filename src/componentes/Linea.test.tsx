import { cleanup, render, screen, within } from '@testing-library/react';
import { act } from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import type { Entrada } from '../logica/indice';
import { Linea } from './Linea';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function falsoMatchMedia(inicial: boolean) {
  const oyentes = new Set<() => void>();
  const consulta = {
    matches: inicial,
    addEventListener: vi.fn((_: string, f: () => void) => oyentes.add(f)),
    removeEventListener: vi.fn((_: string, f: () => void) => oyentes.delete(f)),
  };
  const matchMedia = vi.fn(() => consulta);
  vi.stubGlobal('matchMedia', matchMedia);
  return {
    consulta,
    matchMedia,
    cambiar(valor: boolean) {
      consulta.matches = valor;
      act(() => oyentes.forEach((f) => f()));
    },
  };
}

// La placa es un polígono biselado cuyo primer vértice es su esquina superior izquierda.
const atributoDeRect = (nombre: RegExp, atributo: string) => {
  const [x, y] = screen.getByRole('group', { name: nombre }).querySelector('polygon')!.getAttribute('points')!.split(' ')[0]!.split(',');
  return Number(atributo === 'x' ? x : y);
};

const e = (issue: number, rol: string, estadoResultante: string, modelo: string | null = 'm'): Entrada => ({
  issue, tipo: 'tarea', rol, modelo, fin: null, estadoResultante, costoEstimadoUsd: null, herramientas: {},
});
const REPO = 'dueno/proyecto';
const ENTRADAS = [
  e(1, 'implementador', 'factory:en-revision'),
  e(2, 'revisor', 'factory:en-revision', 'opus'),
  e(3, 'revisor', 'factory:bloqueada', 'sonnet'),
  e(4, 'puerta', 'factory:pendiente', null),
];

function contador(nombre: RegExp) {
  return within(screen.getByRole('group', { name: nombre })).getByText(/^\d+$/).textContent;
}

test('muestra las siete estaciones en orden y las dos ramas', () => {
  render(<Linea entradas={ENTRADAS} repo={REPO} />);
  const nombres = screen.getAllByRole('group', { name: /^Estación / }).map((g) => g.getAttribute('aria-label'));
  expect(nombres.map((n) => n!.split(':')[0])).toEqual([
    'Estación Plan', 'Estación En cola', 'Estación Implementar', 'Estación Revisar',
    'Estación Aprobar', 'Estación Verificar', 'Estación Hecha',
  ]);
  expect(screen.getByRole('group', { name: /^Rama Bloqueada/ })).toBeTruthy();
  expect(screen.getByRole('group', { name: /^Rama En pausa/ })).toBeTruthy();
});

test('la pista lleva la luz solo cuando algún agente trabaja', () => {
  const { rerender } = render(<Linea entradas={ENTRADAS} repo={REPO} trabajando={new Set()} />);
  expect(screen.queryByTestId('luz-pista')).toBeNull();
  rerender(<Linea entradas={ENTRADAS} repo={REPO} trabajando={new Set(['revisor'])} />);
  expect(screen.getByTestId('luz-pista')).toBeTruthy();
  expect(screen.getByRole('group', { name: 'Agente Revisor: sonnet, trabajando' })).toBeTruthy();
  expect(screen.getByRole('group', { name: 'Agente Puerta: sin modelo' })).toBeTruthy();
  expect(screen.getAllByText('trabajando')).toHaveLength(1);
});

test('los contadores salen del reparto', () => {
  render(<Linea entradas={ENTRADAS} repo={REPO} />);
  expect(contador(/^Estación Revisar/)).toBe('2');
  expect(contador(/^Rama Bloqueada/)).toBe('1');
  expect(contador(/^Estación Hecha/)).toBe('0');
});

test('los núcleos muestran el modelo de la última ejecución', () => {
  render(<Linea entradas={ENTRADAS} repo={REPO} />);
  expect(screen.getByRole('group', { name: 'Agente Revisor: sonnet' })).toBeTruthy();
  expect(screen.getByRole('group', { name: 'Agente Puerta: sin modelo' })).toBeTruthy();
  expect(screen.getByRole('group', { name: 'Agente Verificador: sin ejecuciones' })).toBeTruthy();
});

test('sin entradas todo está a 0 y sin ejecuciones', () => {
  render(<Linea entradas={[]} repo={REPO} />);
  const contadores = screen.getAllByRole('group', { name: /^(Estación|Rama) / });
  expect(contadores).toHaveLength(9);
  for (const g of contadores) expect(within(g).getByText(/^\d+$/).textContent).toBe('0');
  expect(screen.getAllByText('sin ejecuciones')).toHaveLength(5);
});

test('la pista usa un degradado con los colores en orden y cada estación tiene borde y punto', () => {
  const { container } = render(<Linea entradas={[]} repo={REPO} />);
  const stops = [...container.querySelectorAll('#gradiente-pista stop')].map((s) => s.getAttribute('stop-color'));
  expect(stops).toEqual(['#8b7cff', '#93a3c4', '#38bdf8', '#fbbf24', '#e879f9', '#2dd4bf', '#4ade80']);
  expect(screen.getByTestId('pista').getAttribute('stroke')).toMatch(/^url\(#/);
  const grupo = screen.getByRole('group', { name: /^Estación Revisar/ });
  expect(grupo.querySelector('polygon')!.getAttribute('stroke')).toBe('#fbbf24');
  expect(grupo.querySelector('circle')!.getAttribute('fill')).toBe('#fbbf24');
});

test('las placas son polígonos biselados y la pista lleva un conducto de energía debajo', () => {
  render(<Linea entradas={ENTRADAS} repo={REPO} />);
  expect(screen.getAllByRole('group', { name: /^(Estación|Rama) / }).every((g) => g.querySelector(':scope > rect') === null && g.querySelector(':scope > polygon') !== null)).toBe(true);
  const puntos = screen.getByRole('group', { name: /^Estación Revisar/ }).querySelector('polygon')!.getAttribute('points')!.split(' ');
  expect(puntos).toHaveLength(5);
  const conducto = screen.getByTestId('conducto-pista');
  expect(Number(conducto.getAttribute('stroke-width'))).toBeGreaterThan(Number(screen.getByTestId('pista').getAttribute('stroke-width')));
  expect(conducto.compareDocumentPosition(screen.getByTestId('pista')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

test('cada núcleo es un hexágono con el glifo de su rol y su halo al trabajar', () => {
  render(<Linea entradas={ENTRADAS} repo={REPO} trabajando={new Set(['revisor'])} />);
  const trabaja = screen.getByRole('group', { name: /^Agente Revisor/ });
  const quieto = screen.getByRole('group', { name: /^Agente Puerta/ });
  for (const g of [trabaja, quieto]) {
    expect(g.querySelector('circle')).toBeNull();
    expect(g.querySelector('polygon')!.getAttribute('points')!.split(' ')).toHaveLength(6);
    expect(g.querySelector('path')).toBeTruthy();
  }
  expect(within(trabaja).getByTestId('halo').tagName.toLowerCase()).toBe('polygon');
  expect(within(quieto).queryByTestId('halo')).toBeNull();
});

test('las estaciones con issues llevan placa activa y las vacías placa vacía', () => {
  render(<Linea entradas={ENTRADAS} repo={REPO} />);
  const placa = (n: RegExp) => screen.getByRole('group', { name: n }).querySelector('polygon')!;
  expect(placa(/^Estación Revisar/).classList.contains('placa-activa')).toBe(true);
  expect(placa(/^Rama Bloqueada/).classList.contains('placa-activa')).toBe(true);
  expect(placa(/^Estación Hecha/).classList.contains('placa-vacia')).toBe(true);
  expect(placa(/^Estación Hecha/).classList.contains('placa-activa')).toBe(false);
});

test.each([false, true])('cada placa es de vidrio de su color y solo con issues lleva esquinas (vertical: %s)', (vertical) => {
  falsoMatchMedia(vertical);
  const { container } = render(<Linea entradas={ENTRADAS} repo={REPO} />);
  for (const g of screen.getAllByRole('group', { name: /^(Estación|Rama) / })) {
    const [placa, vidrio] = g.querySelectorAll('polygon');
    const degradado = container.querySelector(vidrio!.getAttribute('fill')!.slice(4, -1))!;
    const colores = [...degradado.querySelectorAll('stop')].map((s) => s.getAttribute('stop-color'));
    expect(colores).toEqual(Array(3).fill(placa!.getAttribute('stroke')));
    expect(g.querySelector('.esquinas-placa') !== null).toBe(!g.getAttribute('aria-label')!.endsWith(': 0 issues'));
  }
});

test('cada núcleo usa el hexágono de vidrio, activo solo al trabajar', () => {
  render(<Linea entradas={ENTRADAS} repo={REPO} trabajando={new Set(['revisor'])} />);
  const halo = (n: RegExp) => screen.getByRole('group', { name: n }).querySelector('.hexagono-halo')!;
  expect(halo(/^Agente Revisor/).classList.contains('hexagono-halo-activo')).toBe(true);
  expect(halo(/^Agente Puerta/).classList.contains('hexagono-halo-activo')).toBe(false);
});

test.each([false, true])('los enlaces a Bloqueada y En pausa van a trazo discontinuo (vertical: %s)', (vertical) => {
  falsoMatchMedia(vertical);
  const { container } = render(<Linea entradas={ENTRADAS} repo={REPO} />);
  const enlaces = container.querySelectorAll('line.enlace-rama');
  expect(enlaces.length).toBe(vertical ? 3 : 2);
  for (const l of enlaces) expect(l.getAttribute('stroke-dasharray')).toBeTruthy();
});

test('el núcleo que trabaja lleva un anillo propio y sigue diciendo trabajando', () => {
  const { container } = render(<Linea entradas={ENTRADAS} repo={REPO} trabajando={new Set(['revisor'])} />);
  const trabaja = screen.getByRole('group', { name: /^Agente Revisor/ });
  const quieto = screen.getByRole('group', { name: /^Agente Puerta/ });
  expect(trabaja.querySelector('.nucleo-anillo-activo')).toBeTruthy();
  expect(quieto.querySelector('.nucleo-anillo-activo')).toBeNull();
  expect(within(trabaja).getByText('trabajando')).toBeTruthy();
  const ids = [...container.querySelectorAll('[id]')].map((n) => n.id);
  expect(new Set(ids).size).toBe(ids.length);
});

test('cada estación muestra una ficha enlazada por issue, igual que su contador', () => {
  render(<Linea entradas={ENTRADAS} repo={REPO} />);
  const revisar = screen.getByRole('group', { name: /^Estación Revisar/ });
  expect(within(revisar).getAllByRole('link')).toHaveLength(2);
  const ficha = within(revisar).getByRole('link', { name: 'Tarea #1' });
  expect(ficha.getAttribute('href')).toBe('https://github.com/dueno/proyecto/issues/1');
});

test('las especificaciones tienen borde punteado y las tareas no', () => {
  const entradas: Entrada[] = [
    { ...e(1, 'x', 'factory:pendiente'), tipo: 'especificacion' },
    e(2, 'x', 'factory:pendiente'),
  ];
  render(<Linea entradas={entradas} repo={REPO} />);
  const rect = (n: string) => screen.getByRole('link', { name: n }).querySelector('rect')!;
  expect(rect('Especificación #1').getAttribute('stroke-dasharray')).toBeTruthy();
  expect(rect('Tarea #2').getAttribute('stroke-dasharray')).toBeNull();
});

test('con 18 issues se ven 15 fichas, +3 y el contador 18', () => {
  const entradas = Array.from({ length: 18 }, (_, i) => e(i + 1, 'x', 'factory:implementar'));
  render(<Linea entradas={entradas} repo={REPO} />);
  const g = screen.getByRole('group', { name: /^Estación Implementar/ });
  expect(within(g).getAllByRole('link')).toHaveLength(15);
  expect(within(g).getByText('+3')).toBeTruthy();
  expect(contador(/^Estación Implementar/)).toBe('18');
});

test('una especificación en curso va en su fila y no en una estación', () => {
  const entradas: Entrada[] = [{ ...e(9, 'x', 'factory:en-curso'), tipo: 'especificacion' }];
  render(<Linea entradas={entradas} repo={REPO} />);
  expect(screen.getByText('Especificaciones en curso')).toBeTruthy();
  expect(screen.getAllByRole('link', { name: 'Especificación #9' })).toHaveLength(1);
  for (const g of screen.getAllByRole('group', { name: /^(Estación|Rama) / })) {
    expect(within(g).queryAllByRole('link')).toHaveLength(0);
  }
});

test('sin especificaciones en curso no hay fila', () => {
  render(<Linea entradas={ENTRADAS} repo={REPO} />);
  expect(screen.queryByText('Especificaciones en curso')).toBeNull();
});

test('por debajo de 720 px se dibuja en vertical y cambia al variar la consulta', () => {
  const m = falsoMatchMedia(true);
  const { unmount } = render(<Linea entradas={ENTRADAS} repo={REPO} />);
  expect(m.matchMedia).toHaveBeenCalledWith('(max-width: 719.98px)');
  expect(atributoDeRect(/^Estación Plan:/, 'y')).toBeLessThan(atributoDeRect(/^Estación Hecha/, 'y'));
  expect(atributoDeRect(/^Estación Plan:/, 'x')).toBe(atributoDeRect(/^Estación Hecha/, 'x'));
  m.cambiar(false);
  expect(atributoDeRect(/^Estación Hecha/, 'x')).toBeGreaterThan(atributoDeRect(/^Estación Plan:/, 'x'));
  unmount();
  expect(m.consulta.removeEventListener).toHaveBeenCalled();
});

test('en vertical el contador queda por encima de las fichas', () => {
  falsoMatchMedia(true);
  render(<Linea entradas={ENTRADAS} repo={REPO} />);
  const g = screen.getByRole('group', { name: /^Estación Revisar/ });
  const yContador = Number(within(g).getByText('2').getAttribute('y'));
  const yFichas = within(g).getAllByRole('link').map((l) => Number(l.querySelector('rect')!.getAttribute('y')));
  expect(yFichas.length).toBe(2);
  for (const y of yFichas) expect(yContador).toBeLessThanOrEqual(y);
});

test('un modelo largo se recorta en el núcleo pero se conserva en la etiqueta', () => {
  const entradas = [e(1, 'implementador', 'factory:implementar', 'claude-opus-5-5-muy-largo')];
  render(<Linea entradas={entradas} repo={REPO} />);
  expect(screen.getByRole('group', { name: 'Agente Implementador: claude-opus-5-5-muy-largo' })).toBeTruthy();
  expect(screen.getByText('claude-opus-5-5…')).toBeTruthy();
});
