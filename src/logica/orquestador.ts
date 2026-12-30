import { AGENTES } from './agentes';

// Medidas y colores de docs/referencia-graficos/orquestador.js (viewBox «0 -78 700 832»).
const X = 350;
const Y = 300;
const RADIO = 138;
const Y_PLATAFORMA = 590;
const TOTAL_PUNTOS = 230;
const DISTANCIA_ENLACE = 0.27;
const SEMILLA = 7;

const POSICIONES = {
  planificador: { x: 95, y: 425 },
  implementador: { x: 110, y: 175 },
  revisor: { x: 350, y: 62 },
  puerta: { x: 590, y: 175 },
  verificador: { x: 605, y: 425 },
} as const;

/** radio, desplazamiento vertical, grosor, opacidad y contorno de cada anillo. */
const ANILLOS = [
  [225, 20, 1, 0.35, '#2aa5ff'],
  [205, 16, 1.5, 0.6, '#2aa5ff'],
  [190, 10, 7, 0.35, '#0f3f86'],
  [172, 4, 1.5, 0.9, '#2aa5ff'],
  [150, 0, 1, 0.6, '#2aa5ff'],
  [122, -3, 4, 0.45, '#2aa5ff'],
  [96, -5, 2, 1, '#2aa5ff'],
] as const;

const COLORES_CARAS = ['#1f8ff5', '#0c4a9e', '#0a3a80', '#1262c4', '#1677dd', '#48b9ff'];

type Azar = () => number;
type Punto = { x: number; y: number };

/** Generador de Park-Miller: la misma semilla da siempre la misma serie, entre 0 y 1. */
function generador(semilla: number): Azar {
  let s = semilla;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const redondear = (n: number) => Math.round(n * 10) / 10;

function vertices(radio: number): Punto[] {
  return [0, 1, 2, 3, 4, 5].map((i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return { x: redondear(X + radio * Math.cos(a)), y: redondear(Y + radio * Math.sin(a)) };
  });
}

function caras() {
  const fuera = vertices(100);
  const dentro = vertices(80);
  return COLORES_CARAS.map((color, i) => {
    const j = (i + 1) % 6;
    const esquinas = [fuera[i]!, fuera[j]!, dentro[j]!, dentro[i]!];
    return { puntos: esquinas.map((p) => `${p.x},${p.y}`).join(' '), color };
  });
}

function plataforma() {
  return ANILLOS.map(([rx, dy, grosor, opacidad, contorno]) => ({
    cx: X,
    cy: Y_PLATAFORMA + dy,
    rx,
    ry: rx * 0.25,
    contorno,
    grosor,
    opacidad,
    // Solo el anillo de radio 172 va relleno.
    relleno: rx === 172 ? { color: '#041232', opacidad: 0.85 } : null,
  }));
}

function circuitos(azar: Azar) {
  return ([-1, 1] as const).flatMap((lado) =>
    Array.from({ length: 11 }, (_, k) => {
      const y0 = Y + (k - 5) * 8;
      const y1 = Y + 20 + (k - 5) * 9.5;
      const x0 = X + lado * (RADIO + 2);
      const x1 = x0 + lado * (22 + azar() * 50);
      const x2 = x1 + lado * Math.abs(y1 - y0);
      const x3 = X + lado * (290 + azar() * 60);
      const naranja = k % 4 === 1;
      return {
        lado,
        trazado: `M${redondear(x0)} ${y0}H${redondear(x1)}L${redondear(x2)} ${y1}H${redondear(x3)}`,
        fin: { x: redondear(x3), y: y1 },
        color: naranja ? '#ff8a3d' : '#1e8fff',
        grosor: naranja ? 1.6 : 1,
        opacidad: naranja ? 0.8 : 0.55,
        luz: k % 2 ? { retardo: redondear(azar() * 5) } : null,
      };
    }),
  );
}

function particulas(azar: Azar) {
  return Array.from({ length: 46 }, (_, k) => {
    const t = azar() * 2 - 1;
    const retardo = redondear(azar() * 3.6);
    return {
      x: redondear(X + t * 70),
      y: redondear(Y_PLATAFORMA - 6 - azar() * 22),
      radio: redondear(0.6 + azar() * 1.5),
      naranja: k % 7 === 0,
      retardo,
    };
  });
}

function esfera(azar: Azar) {
  const unidad = Array.from({ length: TOTAL_PUNTOS }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / TOTAL_PUNTOS;
    const q = Math.sqrt(1 - y * y);
    const a = i * 2.39996 + azar() * 0.25;
    return { x: q * Math.cos(a), y, z: q * Math.sin(a) };
  });
  // Se trunca hacia el centro: redondear al más cercano podría sacar un punto del borde.
  const proyectar = (n: number) => Math.trunc(n * RADIO * 10) / 10;
  const puntos = unidad.map((p, i) => ({
    x: X + proyectar(p.x),
    y: Y + proyectar(p.y),
    delante: p.z > 0,
    naranja: i % 11 === 0,
  }));
  const enlaces: { desde: number; hasta: number; profundidad: number; naranja: boolean }[] = [];
  unidad.forEach((p, i) => {
    for (let j = i + 1; j < unidad.length; j++) {
      const q = unidad[j]!;
      if (Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) >= DISTANCIA_ENLACE) continue;
      enlaces.push({ desde: i, hasta: j, profundidad: (p.z + q.z) / 2, naranja: (i * 7 + j) % 9 === 0 });
    }
  });
  return { puntos, enlaces };
}

/** Línea quebrada en la dirección de `destino`, entre dos distancias al centro de la esfera. */
function trazo(azar: Azar, destino: Punto, desde: number, hasta: number, amplitud: number): string {
  const largo = Math.hypot(destino.x - X, destino.y - Y);
  const ux = (destino.x - X) / largo;
  const uy = (destino.y - Y) / largo;
  const tramos = 9;
  let trazado = '';
  for (let i = 0; i <= tramos; i++) {
    const t = desde + ((hasta - desde) * i) / tramos;
    // Los extremos no se desvían.
    const w = i > 0 && i < tramos ? (azar() - 0.5) * amplitud : 0;
    trazado += `${i ? 'L' : 'M'}${redondear(X + ux * t - uy * w)} ${redondear(Y + uy * t + ux * w)}`;
  }
  return trazado;
}

function rayos(azar: Azar) {
  return AGENTES.map(({ rol }) => {
    const destino = POSICIONES[rol];
    const largo = Math.hypot(destino.x - X, destino.y - Y);
    return {
      rol,
      principal: trazo(azar, destino, RADIO - 14, largo - 44, 20),
      naranja: trazo(azar, destino, RADIO - 22, largo - 50, 30),
      azul: trazo(azar, destino, RADIO - 10, largo - 44, 14),
    };
  });
}

/** Los datos del dibujo del orquestador. El orden de las llamadas fija qué números toca a cada parte. */
export function geometriaOrquestador() {
  const azar = generador(SEMILLA);
  return {
    circuitos: circuitos(azar),
    particulas: particulas(azar),
    ...esfera(azar),
    rayos: rayos(azar),
    agentes: AGENTES.map(({ rol }) => ({ rol, ...POSICIONES[rol] })),
    plataforma: plataforma(),
    caras: caras(),
  };
}
