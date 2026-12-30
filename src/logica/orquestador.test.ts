import { afterEach, expect, test, vi } from 'vitest';
import { geometriaOrquestador } from './orquestador';

const CENTRO = { x: 350, y: 300 };
const RADIO = 138;
const ROLES = ['planificador', 'implementador', 'revisor', 'puerta', 'verificador'];
const alCentro = (x: number, y: number) => Math.hypot(x - CENTRO.x, y - CENTRO.y);

afterEach(() => vi.restoreAllMocks());

test('dos llamadas seguidas devuelven lo mismo, sin usar Math.random', () => {
  const azar = vi.spyOn(Math, 'random');
  expect(geometriaOrquestador()).toEqual(geometriaOrquestador());
  expect(azar).not.toHaveBeenCalled();
});

test('hay 230 puntos dentro de la esfera, delante y detrás, algunos naranjas', () => {
  const { puntos } = geometriaOrquestador();
  expect(puntos).toHaveLength(230);
  for (const p of puntos) expect(alCentro(p.x, p.y)).toBeLessThanOrEqual(RADIO);
  expect(new Set(puntos.map((p) => p.delante))).toEqual(new Set([true, false]));
  expect(puntos.filter((p) => p.naranja)).toHaveLength(21);
});

test('los enlaces unen dos puntos cercanos de la esfera', () => {
  const { puntos, enlaces } = geometriaOrquestador();
  expect(enlaces.length).toBeGreaterThan(0);
  for (const { desde, hasta } of enlaces) {
    expect(desde).not.toBe(hasta);
    const a = puntos[desde]!;
    const b = puntos[hasta]!;
    // La proyección nunca alarga la distancia; se deja margen para el redondeo.
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(0.27 * RADIO + 0.3);
  }
});

test('los agentes están en su sitio, en el sentido de las agujas del reloj', () => {
  const { agentes } = geometriaOrquestador();
  expect(agentes).toEqual([
    { rol: 'planificador', x: 95, y: 425 },
    { rol: 'implementador', x: 110, y: 175 },
    { rol: 'revisor', x: 350, y: 62 },
    { rol: 'puerta', x: 590, y: 175 },
    { rol: 'verificador', x: 605, y: 425 },
  ]);
  // Con la y hacia abajo, un ángulo creciente gira como las agujas del reloj.
  const vuelta = 2 * Math.PI;
  const angulos = agentes.map((a) => Math.atan2(a.y - CENTRO.y, a.x - CENTRO.x));
  const giros = angulos.map((a) => (a - angulos[0]! + vuelta) % vuelta);
  expect(giros).toEqual([...giros].sort((a, b) => a - b));
});

test('cada rol tiene tres trazos que van de la esfera a su hexágono', () => {
  const { rayos, agentes } = geometriaOrquestador();
  expect(rayos.map((r) => r.rol)).toEqual(ROLES);
  rayos.forEach((rayo, i) => {
    const trazos = [rayo.principal, rayo.naranja, rayo.azul];
    expect(new Set(trazos).size).toBe(3);
    for (const trazo of trazos) {
      const n = trazo.match(/-?\d+(\.\d+)?/g)!.map(Number);
      expect(alCentro(n[0]!, n[1]!)).toBeLessThan(RADIO);
      // Acaba cerca del borde de un hexágono de radio 42.
      expect(Math.hypot(n.at(-2)! - agentes[i]!.x, n.at(-1)! - agentes[i]!.y)).toBeLessThanOrEqual(50.1);
    }
  });
});

test('hay 11 circuitos por lado, unos con luz y otros sin ella', () => {
  const { circuitos } = geometriaOrquestador();
  for (const lado of [-1, 1]) {
    const delLado = circuitos.filter((c) => c.lado === lado);
    expect(delLado).toHaveLength(11);
    expect(delLado.filter((c) => c.luz !== null)).toHaveLength(5);
    for (const c of delLado) expect(Math.sign(c.fin.x - CENTRO.x)).toBe(lado);
  }
});

test('hay 46 partículas con su retardo, 7 anillos de plataforma y 6 caras', () => {
  const { particulas, plataforma, caras } = geometriaOrquestador();
  expect(particulas).toHaveLength(46);
  for (const p of particulas) {
    expect(p.retardo).toBeGreaterThanOrEqual(0);
    expect(p.retardo).toBeLessThanOrEqual(3.6);
  }
  expect(plataforma.map((e) => e.rx)).toEqual([225, 205, 190, 172, 150, 122, 96]);
  expect(caras).toHaveLength(6);
  for (const c of caras) expect(c.puntos.split(' ')).toHaveLength(4);
});

test('ningún número es NaN', () => {
  const revisar = (valor: unknown): void => {
    if (typeof valor === 'number') expect(Number.isFinite(valor)).toBe(true);
    else if (typeof valor === 'string') expect(valor).not.toContain('NaN');
    else if (valor !== null && typeof valor === 'object') Object.values(valor).forEach(revisar);
  };
  revisar(geometriaOrquestador());
});
