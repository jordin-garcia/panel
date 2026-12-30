import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CifrasClave } from './CifrasClave';

describe('CifrasClave', () => {
  it('muestra las cuatro cifras con valor y detalle, y los gráficos ocultos', () => {
    const { container } = render(
      <CifrasClave
        nombre="Alfa"
        estados={[
          { numero: 1, tipo: 'tarea', estado: 'factory:hecha' },
          { numero: 2, tipo: 'tarea', estado: 'factory:bloqueada' },
        ]}
        entradas={[]}
        trabajando={new Set(['revisor'])}
      />,
    );
    const region = screen.getByRole('region', { name: 'Cifras clave de Alfa' });
    expect(region).toBeTruthy();
    for (const e of ['En la línea', 'Tareas hechas', 'Agentes trabajando', 'Costo estimado']) {
      expect(screen.getByText(e)).toBeTruthy();
    }
    expect(screen.getByText('1 detenida')).toBeTruthy();
    expect(screen.getByText('50 % de la planta')).toBeTruthy();
    expect(screen.getByText('1 de 5')).toBeTruthy();
    expect(screen.getByText('Revisor')).toBeTruthy();
    expect(screen.getByText('Sin ejecuciones registradas')).toBeTruthy();
    expect(region.querySelectorAll('h1,h2,h3,h4').length).toBe(0);
    for (const svg of container.querySelectorAll('svg')) expect(svg.getAttribute('aria-hidden')).toBe('true');
  });

  it.each([
    [['revisor'], [false, false, true]],
    [[], [false, false, false]],
  ])('lleva un hexágono en las tres primeras y con %j activa solo el procesador', (roles, activos) => {
    const { container } = render(<CifrasClave nombre="Alfa" estados={[]} entradas={[]} trabajando={new Set(roles)} />);
    const placas = [...container.querySelectorAll('.cifra-clave')];
    expect(placas.map((p) => p.querySelector('svg[aria-hidden="true"]') !== null)).toEqual([true, true, true, false]);
    expect(placas.slice(0, 3).map((p) => p.querySelector('.hexagono-halo-activo') !== null)).toEqual(activos);
  });
});
