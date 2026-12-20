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
const Y_RAMAS = 390;
const ALTO_RAMA = ALTO_PLACA;
const RADIO_NUCLEO = 22;
const Y_NUCLEO = 40;

export const PASO_X_FICHA = 40;
export const PASO_Y_FICHA = 24;
export const COLUMNAS_VERTICAL = 4;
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
  const ramas: Placa[] = RAMAS.map((r, i) => ({
    id: r.id,
    x: estaciones[i === 0 ? indiceDe('implementar') : indiceDe('aprobar')]!.x,
    y: Y_RAMAS,
    ancho: ANCHO_PLACA,
    alto: ALTO_RAMA,
  }));
  const nucleos: Nucleo[] = AGENTES.map((a) => {
    const placa = estaciones[indiceDe(a.estacion)]!;
    return { rol: a.rol, x: placa.x + placa.ancho / 2, y: Y_NUCLEO, radio: RADIO_NUCLEO };
  });
  const ultima = estaciones[estaciones.length - 1]!;
  const yPista = Y_PLACAS + ALTO_PLACA / 2;
  return {
    ancho: ultima.x + ultima.ancho + MARGEN,
    alto: Y_RAMAS + ALTO_RAMA + 140 + MARGEN,
    estaciones,
    ramas,
    nucleos,
    pista: { x1: MARGEN, y1: yPista, x2: ultima.x + ultima.ancho, y2: yPista },
  };
}
