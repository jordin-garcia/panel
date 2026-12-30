import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { BloqueCosto } from './BloqueCosto';
import { Metricas } from './Metricas';
import type { Entrada } from '../logica/indice';

afterEach(cleanup);

const e = (issue: number, rol: string, costo: number | null, tipo: Entrada['tipo'] = 'tarea'): Entrada => ({
  issue,
  tipo,
  rol,
  modelo: null,
  fin: null,
  estadoResultante: 'x',
  costoEstimadoUsd: costo,
  herramientas: {},
});
const lista = () => within(document.querySelector<HTMLElement>('.barras-costo')!);

test('la tabla lleva todos los issues, del más reciente al más antiguo, con «—» en las especificaciones', () => {
  const entradas = Array.from({ length: 16 }, (_, i) => e(i + 1, 'revisor', 1, i ? 'tarea' : 'especificacion'));
  const { container } = render(<BloqueCosto entradas={entradas} />);
  expect(screen.getByText('Ver los 16 issues en una tabla').tagName).toBe('SUMMARY');
  const filas = [...container.querySelectorAll('.tabla-costo tbody tr')].map((f) =>
    [...f.children].map((c) => c.textContent),
  );
  expect(filas).toHaveLength(16);
  expect(filas[0]).toEqual(['Tarea #16', '1,00', '1,00']);
  expect(filas[15]).toEqual(['Especificación #1', '1,00', '—']);
  expect(container.querySelectorAll('.barra-issue')).toHaveLength(15);
  expect(screen.getByRole('region', { name: 'Tabla de costo por issue' }).tabIndex).toBe(0);
});

test('muestra nombre, total y reparto del issue', () => {
  render(
    <BloqueCosto
      entradas={[e(23, 'implementador', 0.4), e(23, 'implementador', 0.32), e(23, 'revisor', 1.2)]}
    />,
  );
  expect(screen.getByRole('heading', { level: 3, name: 'Costo' })).toBeTruthy();
  expect(lista().getByText('Tarea #23')).toBeTruthy();
  expect(screen.getAllByText('1,92 USD').length).toBeGreaterThan(0);
  expect(screen.getByText('Implementador 0,72 · Revisor 1,20')).toBeTruthy();
  expect(screen.getByText('1,92 USD en 3 ejecuciones')).toBeTruthy();
});

test('con 16 issues se ven 15 barras', () => {
  const entradas = Array.from({ length: 16 }, (_, i) => e(i + 1, 'revisor', 1));
  const { container } = render(<BloqueCosto entradas={entradas} />);
  expect(container.querySelectorAll('.barra-issue')).toHaveLength(15);
  expect(lista().queryByText('Tarea #1')).toBeNull();
  expect(lista().getByText('Tarea #2')).toBeTruthy();
  expect(screen.getByText('Se muestran los 15 más recientes de 16.')).toBeTruthy();
  expect(screen.getByText('16,00 USD en 16 ejecuciones')).toBeTruthy();
});

test('sin costos se avisa', () => {
  render(<BloqueCosto entradas={[e(1, 'revisor', null)]} />);
  expect(screen.getByText('Todavía no hay costos registrados.')).toBeTruthy();
});

test('barras: 100 % el más caro, 50 % la mitad, aria-hidden', () => {
  const { container } = render(<BloqueCosto entradas={[e(1, 'revisor', 2), e(2, 'revisor', 1)]} />);
  const barras = container.querySelectorAll<HTMLElement>('.barra-issue .barra-apilada');
  expect(barras).toHaveLength(2);
  expect(barras[0]!.style.width).toBe('50%');
  expect(barras[1]!.style.width).toBe('100%');
  barras.forEach((b) => expect(b.getAttribute('aria-hidden')).toBe('true'));
  expect(container.querySelectorAll('.barra-apilada:not([aria-hidden="true"])')).toHaveLength(0);
  expect(container.querySelectorAll('.barra-tramo').length).toBeGreaterThan(0);
  expect(screen.queryAllByRole('img')).toHaveLength(0);
});

test('los tramos llenan la barra aunque el importe sea menor de 1 USD', () => {
  const { container } = render(<BloqueCosto entradas={[e(1, 'implementador', 0.1), e(1, 'revisor', 0.3)]} />);
  const g = [...container.querySelectorAll<HTMLElement>('.barra-issue .barra-tramo')].map((t) =>
    Number(t.style.flexGrow),
  );
  expect(g).toHaveLength(2);
  expect(g[0]! + g[1]!).toBeGreaterThanOrEqual(1);
  expect(g[1]! / g[0]!).toBeCloseTo(3);
});

const vertices = (c: Element, linea: string) =>
  [...c.querySelector(linea)!.getAttribute('d')!.matchAll(/[ML]([\d.]+) ([\d.]+)/g)].map(
    (m) => [Number(m[1]), Number(m[2])] as const,
  );

test('gráfica: todos los issues en orden ascendente, con leyenda y aria-hidden', () => {
  const entradas = Array.from({ length: 16 }, (_, i) => e(16 - i, 'revisor', 16 - i));
  const { container } = render(<BloqueCosto entradas={entradas} />);
  expect(container.querySelector('svg.grafico-linea')!.getAttribute('aria-hidden')).toBe('true');
  const total = vertices(container, '.linea-total');
  expect(total).toHaveLength(16);
  total.slice(1).forEach(([x, y], k) => {
    expect(x).toBeGreaterThan(total[k]![0]);
    expect(y).toBeLessThan(total[k]![1]);
  });
  expect(screen.getByText('Total por issue, en USD')).toBeTruthy();
  expect(screen.getByText('Parte del Revisor')).toBeTruthy();
  expect(container.querySelector('.maximo-costo')!.textContent).toBe('#16 · 16,00');
});

test('Revisor: 0 en una tarea sin él y sin punto en una especificación', () => {
  const entradas = [e(1, 'revisor', 2), e(2, 'planificador', 1, 'especificacion'), e(3, 'implementador', 1)];
  const { container } = render(<BloqueCosto entradas={entradas} />);
  const [primero, ultimo, ...resto] = vertices(container, '.linea-revisor');
  expect([primero![0], ultimo, resto]).toEqual([0, [100, 100], []]); // la tarea sin Revisor vale 0
});

test.each([[[0, 0]], [[0]], [[2]]])('con costos %j no hay NaN y una línea de un valor es un punto', (costos) => {
  const { container } = render(<BloqueCosto entradas={costos.map((c, i) => e(i + 1, 'revisor', c))} />);
  expect(container.innerHTML).not.toContain('NaN');
  if (costos.length === 1) expect(container.querySelector('circle[fill="#fbbf24"]')).toBeTruthy();
});

test('dona: un segmento por grupo con su color y el total en el centro', () => {
  const { container } = render(<BloqueCosto entradas={[e(1, 'implementador', 1), e(1, 'revisor', 3)]} />);
  const svg = container.querySelector('svg.dona-costo')!;
  expect(svg.getAttribute('aria-hidden')).toBe('true');
  const segs = [...svg.querySelectorAll<SVGElement>('.dona-segmento')];
  expect(segs).toHaveLength(2);
  const colores = [...container.querySelectorAll<HTMLElement>('.leyenda-costo .muestra')].map(
    (m) => m.style.background,
  );
  expect(colores).toHaveLength(2);
  expect(new Set(colores).size).toBe(2);
  const normalizar = (c: string) => {
    const el = document.createElement('span');
    el.style.background = c;
    return el.style.background;
  };
  expect(segs.map((s) => normalizar(s.querySelector('path')!.getAttribute('fill')!))).toEqual(colores);
  expect(svg.querySelector('text')!.textContent).toBe('4,00 USD');
  expect(container.querySelector('.reparto-costo .leyenda-costo')).toBeTruthy();
});

test('Metricas: h2 y h3, y sin índice no hay bloque', () => {
  const { rerender } = render(<Metricas nombre="demo" resultado={{ tipo: 'ok', entradas: [e(1, 'revisor', 1)] }} />);
  expect(screen.getByRole('heading', { level: 2, name: 'Métricas de demo' })).toBeTruthy();
  expect(screen.getByRole('heading', { level: 3, name: 'Costo' })).toBeTruthy();
  rerender(<Metricas nombre="demo" resultado={null} />);
  expect(screen.queryByRole('heading', { name: 'Costo' })).toBeNull();
  rerender(<Metricas nombre="demo" resultado={{ tipo: 'sin-ejecuciones' }} />);
  expect(screen.getByText('Todavía no hay costos registrados.')).toBeTruthy();
});
