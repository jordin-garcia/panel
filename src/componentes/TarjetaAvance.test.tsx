import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, test } from 'vitest';
import type { EstadoDeIssue } from '../logica/issues';
import { TarjetaAvance } from './TarjetaAvance';

afterEach(cleanup);

const t = (numero: number, estado: string): EstadoDeIssue => ({ numero, tipo: 'tarea', estado });

test('muestra la leyenda con números, el porcentaje en texto y la dona decorativa', () => {
  const { container } = render(
    <TarjetaAvance
      estados={[t(1, 'factory:hecha'), t(2, 'factory:hecha'), t(3, 'factory:implementar'), t(4, 'factory:implementar'), t(5, 'factory:pendiente'), t(6, 'factory:bloqueada')]}
    />,
  );
  expect(screen.getByRole('heading', { level: 2, name: 'Avance' })).toBeTruthy();
  const leyenda = [...container.querySelectorAll('.avance-leyenda li')].map((l) => l.textContent);
  expect(leyenda).toEqual(['Hechas2', 'En proceso3', 'Detenidas1']);
  expect(container.querySelector('.avance-porcentaje')?.textContent).toBe('33 %');
  expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  expect(container.querySelectorAll('svg [data-arco]')).toHaveLength(3);
});

const arcos = (c: HTMLElement) => [...c.querySelectorAll('[data-arco]')];

test('cada segmento lleva el color de su leyenda y los de valor 0 no se dibujan', () => {
  const { container } = render(<TarjetaAvance estados={[t(1, 'factory:hecha'), t(2, 'factory:bloqueada')]} />);
  expect(arcos(container).map((a) => a.getAttribute('data-arco'))).toEqual(['hechas', 'detenidas']);
  const puntos = [...container.querySelectorAll<HTMLElement>('.avance-punto')];
  const muestra = document.createElement('span');
  const colores = arcos(container).map((a) => {
    muestra.style.background = a.querySelector('path')!.getAttribute('fill')!;
    return muestra.style.background;
  });
  expect(colores).toEqual([puntos[0]!.style.background, puntos[2]!.style.background]);
});

test('con todo a 0 no hay segmentos ni NaN', () => {
  const { container } = render(<TarjetaAvance estados={[]} />);
  expect(arcos(container)).toHaveLength(0);
  expect(container.innerHTML).not.toContain('NaN');
  expect(container.querySelector('.avance-porcentaje')?.textContent).toBe('0 %');
});

test('dos donas en la página no repiten ningún id', () => {
  const estados = [t(1, 'factory:hecha')];
  const { container } = render(
    <>
      <TarjetaAvance estados={estados} />
      <TarjetaAvance estados={estados} />
    </>,
  );
  const ids = [...container.querySelectorAll('[id]')].map((e) => e.id);
  expect(ids.length).toBeGreaterThan(0);
  expect(new Set(ids).size).toBe(ids.length);
});
