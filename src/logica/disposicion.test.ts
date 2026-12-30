import { expect, test } from 'vitest';
import { disposicionDeLinea } from './disposicion';

test('las siete estaciones tienen una x creciente', () => {
  const { estaciones } = disposicionDeLinea('horizontal');
  expect(estaciones.map((e) => e.id)).toEqual([
    'plan', 'cola', 'implementar', 'revisar', 'aprobar', 'verificar', 'hecha',
  ]);
  for (let i = 1; i < estaciones.length; i++) {
    expect(estaciones[i]!.x).toBeGreaterThan(estaciones[i - 1]!.x);
  }
});

test('las ramas miden lo mismo que las estaciones, para que número y nombre no se solapen', () => {
  const d = disposicionDeLinea('horizontal');
  for (const r of d.ramas) expect(r.alto).toBe(d.estaciones[0]!.alto);
});

test('las ramas van debajo de la pista y los núcleos encima', () => {
  const d = disposicionDeLinea('horizontal');
  expect(d.ramas.map((r) => r.id)).toEqual(['bloqueada', 'pausa']);
  for (const r of d.ramas) expect(r.y).toBeGreaterThan(d.pista.y1);
  expect(d.nucleos.map((n) => n.rol)).toEqual(['planificador', 'implementador', 'revisor', 'puerta', 'verificador']);
  for (const n of d.nucleos) expect(n.y).toBeLessThan(d.estaciones[0]!.y);
});

test.each([
  ['una ficha en las cuatro', { implementar: 1, aprobar: 1, bloqueada: 1, pausa: 1 }, 285, 393],
  ['nada', {}, 285, 365],
  ['16 en Implementar', { implementar: 16, bloqueada: 1 }, 356, 464],
  ['18 en Aprobar', { aprobar: 18 }, 356, 436],
  ['18 en Hecha', { hecha: 18 }, 285, 365],
  ['18 en Bloqueada', { bloqueada: 18 }, 285, 511],
])('en horizontal, con %s, las ramas y el alto se ajustan', (_, fichas, yRamas, alto) => {
  const d = disposicionDeLinea('horizontal', fichas);
  expect(d.ramas.map((r) => r.y)).toEqual([yRamas, yRamas]);
  expect(d.alto).toBe(alto);
});

test('en vertical las siete estaciones comparten x y su y crece', () => {
  const { estaciones } = disposicionDeLinea('vertical');
  expect(estaciones).toHaveLength(7);
  for (let i = 1; i < estaciones.length; i++) {
    expect(estaciones[i]!.x).toBe(estaciones[0]!.x);
    expect(estaciones[i]!.y).toBeGreaterThanOrEqual(estaciones[i - 1]!.y + estaciones[i - 1]!.alto);
  }
});

test('en vertical las ramas van al final, la pista es vertical y los núcleos junto a su estación', () => {
  const d = disposicionDeLinea('vertical', { plan: 15 });
  const ultima = d.estaciones[6]!;
  expect(d.ramas.map((r) => r.id)).toEqual(['bloqueada', 'pausa']);
  for (const r of d.ramas) expect(r.y).toBeGreaterThan(ultima.y);
  expect(d.pista.x1).toBe(d.pista.x2);
  expect(d.pista.y2).toBeGreaterThan(d.pista.y1);
  const plan = d.estaciones[0]!;
  expect(plan.alto).toBeGreaterThan(d.estaciones[1]!.alto);
  const nucleo = d.nucleos.find((n) => n.rol === 'planificador')!;
  expect(nucleo.y).toBeGreaterThanOrEqual(plan.y);
  expect(nucleo.y).toBeLessThan(plan.y + plan.alto);
  expect(nucleo.x).toBeLessThan(plan.x);
});
