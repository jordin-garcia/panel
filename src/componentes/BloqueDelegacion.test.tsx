import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import { BloqueDelegacion } from './BloqueDelegacion';
import { Metricas } from './Metricas';
import type { Criterio } from '../logica/metricas';

afterEach(cleanup);

const EJEMPLO: Criterio = {
  tareasRiesgoBajo: 14,
  aprobadasSinCambios: 11,
  porcentaje: 78.5,
  problemasTrasMerge: 0,
  cumple: false,
  minimoTareas: 20,
  minimoPorcentaje: 90,
};
const ok = (c: Criterio) => ({ tipo: 'ok' as const, criterio: c });
const condicion = (nombre: string) => within(screen.getByRole('listitem', { name: nombre }));

test('criterio de ejemplo: no cumple, dos faltan y una cumplida', () => {
  render(<BloqueDelegacion resultado={ok(EJEMPLO)} />);
  expect(screen.getByRole('heading', { level: 3, name: 'Delegación' })).toBeTruthy();
  expect(screen.getByText('Todavía no cumple el criterio para proponer la aprobación delegada.')).toBeTruthy();
  expect(screen.getByText('14 de 20')).toBeTruthy();
  expect(screen.getByText('78,5 % (mínimo 90 %)')).toBeTruthy();
  expect(screen.getByText('11 de 14')).toBeTruthy();
  expect(screen.getByText('0')).toBeTruthy();
  expect(condicion('Tareas de riesgo bajo').getByText('Falta')).toBeTruthy();
  expect(condicion('Aprobadas sin cambios').getByText('Falta')).toBeTruthy();
  expect(condicion('Problemas tras el merge').getByText('Cumplida')).toBeTruthy();
  expect(screen.getByText(/Solo informa: la aprobación delegada la activa una persona/)).toBeTruthy();
});

test('cumple: las tres cumplidas', () => {
  render(
    <BloqueDelegacion
      resultado={ok({ ...EJEMPLO, tareasRiesgoBajo: 20, aprobadasSinCambios: 18, porcentaje: 90, cumple: true })}
    />,
  );
  expect(screen.getByText('Cumple el criterio para proponer la aprobación delegada.')).toBeTruthy();
  expect(screen.getAllByText('Cumplida')).toHaveLength(3);
  expect(screen.queryByText('Falta')).toBeNull();
});

test('un problema tras el merge: esa condición falta', () => {
  render(<BloqueDelegacion resultado={ok({ ...EJEMPLO, problemasTrasMerge: 1 })} />);
  expect(condicion('Problemas tras el merge').getByText('Falta')).toBeTruthy();
});

test('la conclusión sale solo de cumple', () => {
  render(<BloqueDelegacion resultado={ok({ ...EJEMPLO, tareasRiesgoBajo: 20, porcentaje: 90, cumple: false })} />);
  expect(screen.getByText('Todavía no cumple el criterio para proponer la aprobación delegada.')).toBeTruthy();
  expect(screen.getAllByText('Cumplida')).toHaveLength(3);
});

test('un estado por cada caso sin dato', () => {
  const { rerender } = render(<BloqueDelegacion resultado={null} />);
  expect(screen.getByText('Leyendo métricas…')).toBeTruthy();
  rerender(<BloqueDelegacion resultado={{ tipo: 'sin-metricas' }} />);
  expect(screen.getByText('Este proyecto todavía no tiene métricas.')).toBeTruthy();
  rerender(<BloqueDelegacion resultado={{ tipo: 'error' }} />);
  expect(screen.getByText('No se pudieron leer las métricas. Se volverá a intentar en 3 minutos.')).toBeTruthy();
});

test('barras ocultas al árbol de accesibilidad y encabezados en orden', () => {
  const { container } = render(<Metricas nombre="demo" resultado={null} metricas={ok(EJEMPLO)} />);
  const barras = container.querySelectorAll('.bloque-delegacion .barra-delegacion');
  expect(barras).toHaveLength(2);
  barras.forEach((b) => expect(b.getAttribute('aria-hidden')).toBe('true'));
  expect(screen.getByRole('heading', { level: 2, name: 'Métricas de demo' })).toBeTruthy();
  expect(screen.getByRole('heading', { level: 3, name: 'Delegación' })).toBeTruthy();
  const rellenos = container.querySelectorAll<HTMLElement>('.barra-delegacion-relleno');
  expect(rellenos[0]!.style.width).toBe('70%');
  expect(rellenos[1]!.style.width).toBe('78.5%');
  expect(container.querySelector<HTMLElement>('.barra-delegacion-marca')!.style.left).toBe('90%');
});

test('medidor decorativo con arco de fondo, arco del valor, marca y porcentaje', () => {
  const { container } = render(<BloqueDelegacion resultado={ok(EJEMPLO)} />);
  expect(container.querySelector('.anillo-delegacion')).toBeNull();
  const medidor = container.querySelector('.medidor-delegacion')!;
  expect(medidor.tagName.toLowerCase()).toBe('svg');
  expect(medidor.getAttribute('aria-hidden')).toBe('true');
  expect(medidor.querySelector('.medidor-fondo')).not.toBeNull();
  expect(medidor.querySelector('.medidor-marca')).not.toBeNull();
  expect(medidor.querySelector('text.cifras')!.textContent).toBe('78,5 %');
  expect(screen.getByText('78,5 % (mínimo 90 %)')).toBeTruthy();
});

test('el arco del valor usa un degradado que existe en el mismo SVG', () => {
  const { container } = render(<BloqueDelegacion resultado={ok(EJEMPLO)} />);
  const medidor = container.querySelector('.medidor-delegacion')!;
  const id = /^url\(#(.+)\)$/.exec(medidor.querySelector('.medidor-valor')!.getAttribute('stroke')!)![1]!;
  expect(medidor.querySelector(`linearGradient[id="${id}"]`)).not.toBeNull();
});

test('el porcentaje queda centrado bajo la cúpula, sin pisar el arco', () => {
  const { container } = render(<BloqueDelegacion resultado={ok(EJEMPLO)} />);
  const medidor = container.querySelector('.medidor-delegacion')!;
  const texto = medidor.querySelector('text.cifras')!;
  expect(texto.getAttribute('x')).toBe('60');
  expect(Number(texto.getAttribute('y'))).toBeGreaterThan(60 + 5);
  expect(Number(medidor.getAttribute('width'))).toBeGreaterThanOrEqual(240);
  expect(Number(medidor.getAttribute('width'))).toBeLessThanOrEqual(280);
});

test.each([
  [0, '0 100'],
  [50, '50 100'],
  [100, '100 100'],
  [150, '100 100'],
])('el arco del valor es proporcional a %s', (porcentaje, dash) => {
  const { container } = render(<BloqueDelegacion resultado={ok({ ...EJEMPLO, porcentaje })} />);
  expect(container.querySelector('.medidor-valor')!.getAttribute('stroke-dasharray')).toBe(dash);
});

test.each([
  [0, 12, 60],
  [50, 60, 12],
  [100, 108, 60],
])('la marca del mínimo %s está en su ángulo y sobresale del arco', (minimoPorcentaje, x, y) => {
  const { container } = render(<BloqueDelegacion resultado={ok({ ...EJEMPLO, minimoPorcentaje })} />);
  const marca = container.querySelector('.medidor-marca')!;
  const largo = Math.hypot(
    Number(marca.getAttribute('x2')) - Number(marca.getAttribute('x1')),
    Number(marca.getAttribute('y2')) - Number(marca.getAttribute('y1')),
  );
  expect(largo).toBeGreaterThan(Number(container.querySelector('.medidor-valor')!.getAttribute('stroke-width')));
  const medio = (a: string, b: string) => (Number(marca.getAttribute(a)) + Number(marca.getAttribute(b))) / 2;
  expect(medio('x1', 'x2')).toBeCloseTo(x, 0);
  expect(medio('y1', 'y2')).toBeCloseTo(y, 0);
});

test.each([
  [0, 20, 60],
  [63.8, 76.78, 23.69],
  [100, 100, 60],
  [150, 100, 60],
])('la aguja con %s apunta a su ángulo', (porcentaje, x, y) => {
  const { container } = render(<BloqueDelegacion resultado={ok({ ...EJEMPLO, porcentaje })} />);
  const d = container.querySelector('.medidor-aguja')!.getAttribute('d')!;
  const punta = d.split('L')[1]!.trim().split(' ').map(Number);
  expect(punta[0]).toBeCloseTo(x, 1);
  expect(punta[1]).toBeCloseTo(y, 1);
});

test.each([
  [0, 'mín. 0 %', 'end'],
  [50, 'mín. 50 %', 'middle'],
  [90, 'mín. 90 %', 'start'],
])('la marca del mínimo %s lleva su texto hacia fuera del arco', (minimoPorcentaje, texto, ancla) => {
  const { container } = render(<BloqueDelegacion resultado={ok({ ...EJEMPLO, minimoPorcentaje })} />);
  const rotulo = container.querySelector('.medidor-minimo')!;
  expect(rotulo.textContent).toBe(texto);
  expect(rotulo.getAttribute('text-anchor')).toBe(ancla);
});

test('el medidor lleva escala y la barra sin valor no dibuja relleno', () => {
  const { container } = render(<BloqueDelegacion resultado={ok({ ...EJEMPLO, tareasRiesgoBajo: 0 })} />);
  expect(container.querySelectorAll('.medidor-escala')).toHaveLength(21);
  expect(container.querySelectorAll('.barra-delegacion.pista-seg')).toHaveLength(2);
  expect(container.querySelectorAll('.barra-delegacion-relleno')).toHaveLength(1);
});

test('cada caso lleva su clase: veredicto, estados y arco', () => {
  const { container, rerender } = render(<BloqueDelegacion resultado={ok(EJEMPLO)} />);
  const veredicto = container.querySelector('.veredicto')!;
  expect(veredicto.classList.contains('veredicto-pendiente')).toBe(true);
  expect(veredicto.classList.contains('veredicto-cumple')).toBe(false);
  expect(condicion('Aprobadas sin cambios').getByText('Falta').classList.contains('delegacion-falta')).toBe(true);
  expect(condicion('Problemas tras el merge').getByText('Cumplida').classList.contains('delegacion-cumplida')).toBe(true);
  expect(container.querySelector('.medidor-valor')!.classList.contains('cumplida')).toBe(false);
  rerender(
    <BloqueDelegacion resultado={ok({ ...EJEMPLO, tareasRiesgoBajo: 20, porcentaje: 90, cumple: true })} />,
  );
  expect(container.querySelector('.veredicto')!.classList.contains('veredicto-cumple')).toBe(true);
  expect(container.querySelector('.medidor-valor')!.classList.contains('cumplida')).toBe(true);
});
