import type { ResultadoEjecuciones, ResultadoIssues } from './lectura';

export const INTERVALO_MS = 3 * 60 * 1000;

/** Milisegundos que faltan para la próxima lectura (0 si ya toca). */
export function esperaHastaLectura(ultimaLectura: number, ahora: number): number {
  return Math.max(0, ultimaLectura + INTERVALO_MS - ahora);
}

/** Hora hasta la que no se debe pedir a la API, si la respuesta indica que no queda cupo. */
export function reinicioDeCupo(resultado: ResultadoIssues | ResultadoEjecuciones): Date | null {
  if (resultado.tipo === 'cupo-agotado') return resultado.reinicio;
  if (resultado.tipo === 'ok' && resultado.cupo.restantes === 0) return resultado.cupo.reinicio;
  return null;
}

export function apiBloqueada(hasta: Date | null, ahora: number): boolean {
  return hasta !== null && ahora < hasta.getTime();
}
