import { AGENTES } from './agentes';
import { ESTACIONES, RAMAS, type IdEstacionORama } from './estaciones';

export type Orientacion = 'horizontal' | 'vertical';

export type Placa = { id: IdEstacionORama; x: number; y: number; ancho: number; alto: number };
export type Nucleo = { rol: string; x: number; y: number; radio: number };

export type Disposicion = {
  ancho: number;
  alto: number;
  estaciones: Placa[];
  ramas: Placa[];
  nucleos: Nucleo[];
  pista: { x1: number; y1: number; x2: number; y2: number };
};

export type FichasPorId = Partial<Record<IdEstacionORama, number>>;

const ANCHO_PLACA = 116;
const SEPARACION = 28;
const MARGEN = 10;
const Y_PLACAS = 130;
const ALTO_PLACA = 70;
const Y_MINIMA_RAMAS = 285;
const ALTO_RAMA = ALTO_PLACA;
const HUECO_RAMAS = 10;
/** Lo que las esquinas marcadas de una placa con issues sobresalen de ella. */
export const SALIENTE_ESQUINA = 5;
/** Del texto «+N»: su línea base bajo la primera fila libre y lo que baja de ella. */
export const BASE_RESTO = 14;
const BAJO_BASE = 4;
const RADIO_NUCLEO = 22;
const Y_NUCLEO = 40;

export const PASO_X_FICHA = 40;
export const PASO_Y_FICHA = 24;
export const COLUMNAS_VERTICAL = 4;
export const COLUMNAS_HORIZONTAL = 3;
export const HUECO_FICHAS = 8;
const ALTO_FICHA = PASO_Y_FICHA - 4;
const MAX_FICHAS = 15;
const ANCHO_PLACA_V = 180;
const X_NUCLEO_V = 64;
const X_PISTA_V = 134;
const X_PLACA_V = 150;
const SEPARACION_V = 16;

function filasDeFichas(n: number): number {
  const visibles = Math.min(n, MAX_FICHAS);
  return Math.ceil(visibles / COLUMNAS_VERTICAL) + (n > MAX_FICHAS ? 1 : 0);
}

function disposicionVertical(fichas: FichasPorId): Disposicion {
  let y = MARGEN;
  const colocar = (id: IdEstacionORama): Placa => {
    const filas = filasDeFichas(fichas[id] ?? 0);
    const alto = ALTO_PLACA + (filas > 0 ? filas * PASO_Y_FICHA + 8 : 0);
    const placa = { id, x: X_PLACA_V, y, ancho: ANCHO_PLACA_V, alto };
    y += alto + SEPARACION_V;
    return placa;
  };
  const estaciones = ESTACIONES.map((e) => colocar(e.id));
  const ramas = RAMAS.map((r) => colocar(r.id));
  const nucleos: Nucleo[] = AGENTES.map((a) => {
    const placa = estaciones.find((p) => p.id === a.estacion)!;
    return { rol: a.rol, x: X_NUCLEO_V, y: placa.y + RADIO_NUCLEO, radio: RADIO_NUCLEO };
  });
  const primera = estaciones[0]!;
  const ultima = estaciones[estaciones.length - 1]!;
  return {
    ancho: X_PLACA_V + ANCHO_PLACA_V + MARGEN,
    alto: y - SEPARACION_V + MARGEN,
    estaciones,
    ramas,
    nucleos,
    pista: {
      x1: X_PISTA_V,
      x2: X_PISTA_V,
      y1: primera.y + ALTO_PLACA / 2,
      y2: ultima.y + ALTO_PLACA / 2,
    },
  };
}

/** Hasta dónde llegan, en horizontal, las fichas o el «+N» que cuelgan de una placa en `y`. */
function finDeFichas(y: number, n: number): number {
  if (n === 0) return 0;
  const primera = y + ALTO_PLACA + HUECO_FICHAS;
  const filas = Math.ceil(Math.min(n, MAX_FICHAS) / COLUMNAS_HORIZONTAL);
  return n > MAX_FICHAS
    ? primera + filas * PASO_Y_FICHA + BASE_RESTO + BAJO_BASE
    : primera + (filas - 1) * PASO_Y_FICHA + ALTO_FICHA;
}

export function disposicionDeLinea(orientacion: Orientacion, fichas: FichasPorId = {}): Disposicion {
  if (orientacion === 'vertical') return disposicionVertical(fichas);
  const estaciones: Placa[] = ESTACIONES.map((e, i) => ({
    id: e.id,
    x: MARGEN + i * (ANCHO_PLACA + SEPARACION),
    y: Y_PLACAS,
    ancho: ANCHO_PLACA,
    alto: ALTO_PLACA,
  }));
  const indiceDe = (id: string) => ESTACIONES.findIndex((e) => e.id === id);
  const yRamas = Math.max(
    Y_MINIMA_RAMAS,
    ...(['implementar', 'aprobar'] as const).map((id) => finDeFichas(Y_PLACAS, fichas[id] ?? 0) + HUECO_RAMAS),
  );
  const ramas: Placa[] = RAMAS.map((r, i) => ({
    id: r.id,
    x: estaciones[i === 0 ? indiceDe('implementar') : indiceDe('aprobar')]!.x,
    y: yRamas,
    ancho: ANCHO_PLACA,
    alto: ALTO_RAMA,
  }));
  const nucleos: Nucleo[] = AGENTES.map((a) => {
    const placa = estaciones[indiceDe(a.estacion)]!;
    return { rol: a.rol, x: placa.x + placa.ancho / 2, y: Y_NUCLEO, radio: RADIO_NUCLEO };
  });
  const ultima = estaciones[estaciones.length - 1]!;
  const yPista = Y_PLACAS + ALTO_PLACA / 2;
  const fondos = [...estaciones, ...ramas].map((p) => {
    const n = fichas[p.id] ?? 0;
    return Math.max(p.y + p.alto + (n > 0 ? SALIENTE_ESQUINA : 0), finDeFichas(p.y, n));
  });
  return {
    ancho: ultima.x + ultima.ancho + MARGEN,
    alto: Math.max(...fondos) + MARGEN,
    estaciones,
    ramas,
    nucleos,
    pista: { x1: MARGEN, y1: yPista, x2: ultima.x + ultima.ancho, y2: yPista },
  };
}
