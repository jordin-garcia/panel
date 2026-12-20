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
  for (const r of d.ramas) expect(r.y).toBeGreaterThan(d.pista.y);
  expect(d.nucleos.map((n) => n.rol)).toEqual(['planificador', 'implementador', 'revisor', 'puerta', 'verificador']);
  for (const n of d.nucleos) expect(n.y).toBeLessThan(d.estaciones[0]!.y);
});
