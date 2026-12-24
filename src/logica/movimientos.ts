import type { IdEstacionORama } from './estaciones';

export const EN_CURSO = 'en-curso';
export type Sitio = IdEstacionORama | typeof EN_CURSO;
export type EstacionesPorIssue = Record<number, Sitio>;
export type Movimiento = { tipo: 'desplazar'; desde: IdEstacionORama } | { tipo: 'aparecer' } | { tipo: 'ninguno' };

const NINGUNO: Movimiento = { tipo: 'ninguno' };

// `anteriores` es null cuando no se debe animar (primer dibujo, primeros datos reales, cambio de proyecto).
export function calcularMovimientos(
  anteriores: EstacionesPorIssue | null,
  actuales: EstacionesPorIssue,
): Record<number, Movimiento> {
  const resultado: Record<number, Movimiento> = {};
  for (const [clave, sitio] of Object.entries(actuales)) {
    const numero = Number(clave);
    const antes = anteriores?.[numero];
    if (anteriores === null || antes === sitio) resultado[numero] = NINGUNO;
    else if (antes === undefined || antes === EN_CURSO || sitio === EN_CURSO) resultado[numero] = { tipo: 'aparecer' };
    else resultado[numero] = { tipo: 'desplazar', desde: antes };
  }
  return resultado;
}

// Cuando solo cambia el índice (mismo refresco), cada issue que sigue en su sitio conserva su movimiento
// y los que el índice cambia de sitio por sí solo se muestran directamente, sin animar.
export function conservarMovimientos(
  anteriores: Record<number, Movimiento>,
  mapaAnterior: EstacionesPorIssue,
  actuales: EstacionesPorIssue,
): Record<number, Movimiento> {
  const resultado: Record<number, Movimiento> = {};
  for (const [clave, sitio] of Object.entries(actuales)) {
    const numero = Number(clave);
    resultado[numero] = mapaAnterior[numero] === sitio ? (anteriores[numero] ?? NINGUNO) : NINGUNO;
  }
  return resultado;
}
