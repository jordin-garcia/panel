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

test('anillo decorativo con marca del mínimo y el texto sigue presente', () => {
  const { container } = render(<BloqueDelegacion resultado={ok(EJEMPLO)} />);
  const anillo = container.querySelector('.anillo-delegacion');
  expect(anillo).not.toBeNull();
  expect(anillo!.getAttribute('aria-hidden')).toBe('true');
  expect(anillo!.querySelector('.anillo-marca')).not.toBeNull();
  expect(screen.getByText('78,5 % (mínimo 90 %)')).toBeTruthy();
});

test('veredicto y estados con clases distintas según cumplan', () => {
  const { container, rerender } = render(<BloqueDelegacion resultado={ok(EJEMPLO)} />);
  const veredicto = () => container.querySelector('.veredicto')!.className;
  const noCumple = veredicto();
  const falta = condicion('Aprobadas sin cambios').getByText('Falta').className;
  const cumplida = condicion('Problemas tras el merge').getByText('Cumplida').className;
  expect(falta).not.toBe(cumplida);
  rerender(<BloqueDelegacion resultado={ok({ ...EJEMPLO, cumple: true })} />);
  expect(veredicto()).not.toBe(noCumple);
});
