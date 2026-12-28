import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { Resumen } from './Resumen';
import type { Entrada } from '../logica/indice';
import type { EstadoDeIssue } from '../logica/issues';

afterEach(cleanup);

const t = (numero: number, estado: string): EstadoDeIssue => ({ numero, tipo: 'tarea', estado });
const e = (issue: number, costo: number): Entrada => ({
  issue,
  tipo: 'tarea',
  rol: 'implementador',
  modelo: 'opus',
  fin: null,
  estadoResultante: 'x',
  costoEstimadoUsd: costo,
  herramientas: {},
});

test('resume la planta en cuatro cifras con su etiqueta', () => {
  render(
    <Resumen
      nombre="Alfa"
      estados={[t(1, 'factory:implementar'), t(2, 'factory:bloqueada'), t(3, 'factory:hecha'), t(4, 'factory:hecha')]}
      entradas={[e(1, 1.5), e(3, 0.25)]}
      trabajando={new Set(['implementador'])}
    />,
  );
  const region = screen.getByRole('region', { name: 'Resumen de Alfa' });
  expect(region).toBeTruthy();
  expect(screen.getByText('En la línea').nextElementSibling?.textContent).toBe('1');
  expect(screen.getByText('1 detenida')).toBeTruthy();
  expect(screen.getByText('Tareas hechas').nextElementSibling?.textContent).toBe('2');
  expect(screen.getByText('50 % de la planta')).toBeTruthy();
  expect(screen.getByText('Agentes trabajando').nextElementSibling?.textContent).toBe('1 de 5');
  expect(screen.getByText('Implementador')).toBeTruthy();
  expect(screen.getByText('Costo estimado').nextElementSibling?.textContent).toBe('1,75 USD');
  expect(screen.getByText('en 2 ejecuciones')).toBeTruthy();
});

test('sin datos dice que no hay nada detenido, ni avance, ni agentes trabajando', () => {
  render(<Resumen nombre="Alfa" estados={[]} entradas={[]} trabajando={new Set()} />);
  expect(screen.getByText('Nada detenido')).toBeTruthy();
  expect(screen.getByText('Sin tareas todavía')).toBeTruthy();
  expect(screen.getByText('Todos en espera')).toBeTruthy();
  expect(screen.getByText('Sin ejecuciones registradas')).toBeTruthy();
});

test('cuenta las especificaciones en curso y usa el plural', () => {
  render(
    <Resumen
      nombre="Alfa"
      estados={[t(1, 'factory:bloqueada'), t(2, 'factory:en-pausa'), { numero: 3, tipo: 'especificacion', estado: 'factory:en-curso' }]}
      entradas={[]}
      trabajando={new Set()}
    />,
  );
  expect(screen.getByText('2 detenidas · 1 especificación en curso')).toBeTruthy();
});
