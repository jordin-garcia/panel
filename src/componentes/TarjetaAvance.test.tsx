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
  expect(container.querySelectorAll('svg circle[data-arco]')).toHaveLength(3);
});
