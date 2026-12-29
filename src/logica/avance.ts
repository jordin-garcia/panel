import { repartirEstados } from './estaciones';
import type { EstadoDeIssue } from './issues';

export type Avance = { hechas: number; detenidas: number; enLinea: number; total: number; porcentajeHechas: number };

export function calcularAvance(estados: EstadoDeIssue[]): Avance {
  const { porEstacion } = repartirEstados(estados);
  const hechas = porEstacion.hecha.length;
  const total = Object.values(porEstacion).reduce((s, l) => s + l.length, 0);
  const detenidas = porEstacion.bloqueada.length + porEstacion.pausa.length;
  const enLinea = total - hechas - detenidas;
  return { hechas, detenidas, enLinea, total, porcentajeHechas: total === 0 ? 0 : Math.round((hechas / total) * 100) };
}
