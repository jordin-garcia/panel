import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { BloqueHerramientas } from './BloqueHerramientas';
import { Metricas } from './Metricas';
import type { Entrada } from '../logica/indice';

afterEach(cleanup);

const e = (rol: string, herramientas: Record<string, number>): Entrada => ({
  issue: 1,
  tipo: 'tarea',
  rol,
  modelo: null,
  fin: null,
  estadoResultante: 'x',
  costoEstimadoUsd: null,
  herramientas,
});

test('orden por usos y barras en proporción, aria-hidden', () => {
  const { container } = render(
    <BloqueHerramientas entradas={[e('revisor', { Read: 10, Edit: 5, Bash: 5 })]} />,
  );
  expect(screen.getByRole('heading', { level: 3, name: 'Herramientas' })).toBeTruthy();
  const nombres = [...container.querySelectorAll('.barra-herramienta .barra-nombre')].map((n) => n.textContent);
  expect(nombres).toEqual(['Read', 'Bash', 'Edit']);
  const barras = container.querySelectorAll<HTMLElement>('.barra-herramienta .barra-apilada');
  expect([...barras].map((b) => b.style.width)).toEqual(['100%', '50%', '50%']);
  barras.forEach((b) => expect(b.getAttribute('aria-hidden')).toBe('true'));
});

test('cada barra va sobre su pista, oculta, y un tramo de 0 no se dibuja', () => {
  const { container } = render(
    <BloqueHerramientas entradas={[e('planificador', { Read: 0 }), e('revisor', { Read: 4 })]} />,
  );
  const pista = container.querySelector('.barra-apilada')!.parentElement!;
  expect(pista.className).toBe('pista-seg');
  expect(pista.getAttribute('aria-hidden')).toBe('true');
  expect(container.querySelectorAll('.barra-tramo')).toHaveLength(1);
});

test('reparto escrito por agente', () => {
  render(
    <BloqueHerramientas
      entradas={[e('planificador', { Read: 36 }), e('implementador', { Read: 42 }), e('revisor', { Read: 137 })]}
    />,
  );
  expect(screen.getByText('Planificador 36 · Implementador 42 · Revisor 137')).toBeTruthy();
});

test('StructuredOutput no cuenta; sin herramientas se avisa', () => {
  render(<BloqueHerramientas entradas={[e('revisor', { StructuredOutput: 3 })]} />);
  expect(screen.queryByText('StructuredOutput')).toBeNull();
  expect(screen.getByText('Todavía no hay herramientas registradas.')).toBeTruthy();
});

test('índice 404 avisa; sin llegar no hay bloque', () => {
  const { rerender } = render(<Metricas nombre="p" resultado={{ tipo: 'sin-ejecuciones' }} />);
  expect(screen.getByText('Todavía no hay herramientas registradas.')).toBeTruthy();
  rerender(<Metricas nombre="p" resultado={null} />);
  expect(screen.queryByRole('heading', { level: 3, name: 'Herramientas' })).toBeNull();
});
