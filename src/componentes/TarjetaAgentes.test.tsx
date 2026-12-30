import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { AGENTES, modelosDeAgentes } from '../logica/agentes';
import type { Entrada } from '../logica/indice';
import { TarjetaAgentes } from './TarjetaAgentes';

afterEach(cleanup);

const entrada: Entrada = {
  issue: 1, tipo: 'tarea', rol: 'revisor', modelo: 'opus-4', fin: null, estadoResultante: 'factory:en-revision',
  costoEstimadoUsd: null, herramientas: {},
};

test('lista los 5 agentes en orden con su modelo y su estado', () => {
  const { container } = render(
    <TarjetaAgentes modelos={modelosDeAgentes([entrada])} trabajando={new Set(['revisor'])} />,
  );
  expect(screen.getByRole('heading', { level: 2, name: 'Agentes' })).toBeTruthy();
  const filas = [...container.querySelectorAll('li')];
  expect(filas).toHaveLength(5);
  filas.forEach((fila, i) => {
    const a = AGENTES[i]!;
    expect(fila.textContent).toContain(a.nombre);
    expect(fila.textContent).toContain(a.rol === 'revisor' ? 'opus-4' : 'sin ejecuciones');
    expect(fila.textContent).toContain(a.rol === 'revisor' ? 'Activo' : 'En espera');
  });
  expect(screen.getAllByText('Activo')).toHaveLength(1);
  expect(screen.getAllByText('En espera')).toHaveLength(4);
  filas.forEach((fila, i) => {
    expect(fila.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
    expect(fila.querySelector('.hexagono-halo-activo') !== null).toBe(AGENTES[i]!.rol === 'revisor');
  });
});
