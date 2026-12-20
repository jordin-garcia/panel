import { AGENTES } from './agentes';
import { ESTACIONES, RAMAS, type IdEstacionORama } from './estaciones';

export type Orientacion = 'horizontal';

export type Placa = { id: IdEstacionORama; x: number; y: number; ancho: number; alto: number };
export type Nucleo = { rol: string; x: number; y: number; radio: number };

export type Disposicion = {
  ancho: number;
  alto: number;
  estaciones: Placa[];
  ramas: Placa[];
  nucleos: Nucleo[];
  pista: { x1: number; x2: number; y: number };
};

const ANCHO_PLACA = 116;
const SEPARACION = 28;
const MARGEN = 10;
const Y_PLACAS = 130;
const ALTO_PLACA = 70;
const Y_RAMAS = 390;
const ALTO_RAMA = ALTO_PLACA;
const RADIO_NUCLEO = 22;
const Y_NUCLEO = 40;

export function disposicionDeLinea(orientacion: Orientacion): Disposicion {
  if (orientacion !== 'horizontal') throw new Error(`Orientación no implementada: ${orientacion}`);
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
  return {
    ancho: ultima.x + ultima.ancho + MARGEN,
    alto: Y_RAMAS + ALTO_RAMA + 140 + MARGEN,
    estaciones,
    ramas,
    nucleos,
    pista: { x1: MARGEN, x2: ultima.x + ultima.ancho, y: Y_PLACAS + ALTO_PLACA / 2 },
  };
}
