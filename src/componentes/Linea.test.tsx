import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import type { Entrada } from '../logica/indice';
import { Linea } from './Linea';

afterEach(cleanup);

const e = (issue: number, rol: string, estadoResultante: string, modelo: string | null = 'm'): Entrada => ({
  issue, tipo: 'tarea', rol, modelo, fin: null, estadoResultante,
});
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
  render(<Linea entradas={ENTRADAS} />);
  const nombres = screen.getAllByRole('group', { name: /^Estación / }).map((g) => g.getAttribute('aria-label'));
  expect(nombres.map((n) => n!.split(':')[0])).toEqual([
    'Estación Plan', 'Estación En cola', 'Estación Implementar', 'Estación Revisar',
    'Estación Aprobar', 'Estación Verificar', 'Estación Hecha',
  ]);
  expect(screen.getByRole('group', { name: /^Rama Bloqueada/ })).toBeTruthy();
  expect(screen.getByRole('group', { name: /^Rama En pausa/ })).toBeTruthy();
});

test('los contadores salen del reparto', () => {
  render(<Linea entradas={ENTRADAS} />);
  expect(contador(/^Estación Revisar/)).toBe('2');
  expect(contador(/^Rama Bloqueada/)).toBe('1');
  expect(contador(/^Estación Hecha/)).toBe('0');
});

test('los núcleos muestran el modelo de la última ejecución', () => {
  render(<Linea entradas={ENTRADAS} />);
  expect(screen.getByRole('group', { name: 'Agente Revisor: sonnet' })).toBeTruthy();
  expect(screen.getByRole('group', { name: 'Agente Puerta: sin modelo' })).toBeTruthy();
  expect(screen.getByRole('group', { name: 'Agente Verificador: sin ejecuciones' })).toBeTruthy();
});

test('sin entradas todo está a 0 y sin ejecuciones', () => {
  render(<Linea entradas={[]} />);
  const contadores = screen.getAllByRole('group', { name: /^(Estación|Rama) / });
  expect(contadores).toHaveLength(9);
  for (const g of contadores) expect(within(g).getByText(/^\d+$/).textContent).toBe('0');
  expect(screen.getAllByText('sin ejecuciones')).toHaveLength(5);
});

test('la pista usa un degradado con los colores en orden y cada estación tiene borde y punto', () => {
  const { container } = render(<Linea entradas={[]} />);
  const stops = [...container.querySelectorAll('linearGradient stop')].map((s) => s.getAttribute('stop-color'));
  expect(stops).toEqual(['#8b7cff', '#93a3c4', '#38bdf8', '#fbbf24', '#e879f9', '#2dd4bf', '#4ade80']);
  expect(screen.getByTestId('pista').getAttribute('stroke')).toMatch(/^url\(#/);
  const grupo = screen.getByRole('group', { name: /^Estación Revisar/ });
  expect(grupo.querySelector('rect')!.getAttribute('stroke')).toBe('#fbbf24');
  expect(grupo.querySelector('circle')!.getAttribute('fill')).toBe('#fbbf24');
});
