import { AGENTES } from './agentes';
import { ESTACIONES, repartirEstados } from './estaciones';
import type { EstadoDeIssue } from './issues';

export type Resumen = {
  /** Issues en una estación de la línea que no es Hecha. */
  enLinea: number;
  hechas: number;
  /** Issues en las ramas Bloqueada y En pausa. */
  detenidas: number;
  especificaciones: number;
  agentesActivos: number;
  totalAgentes: number;
  /** Porcentaje de hechas sobre todo lo que hay en la planta, o null si no hay nada. */
  avance: number | null;
};

export function resumenDePlanta(estados: EstadoDeIssue[], trabajando: ReadonlySet<string>): Resumen {
  const { porEstacion, especificacionesEnCurso } = repartirEstados(estados);
  const hechas = porEstacion.hecha.length;
  const enLinea = ESTACIONES.filter((e) => e.id !== 'hecha').reduce((s, e) => s + porEstacion[e.id].length, 0);
  const detenidas = porEstacion.bloqueada.length + porEstacion.pausa.length;
  const total = hechas + enLinea + detenidas;
  return {
    enLinea,
    hechas,
    detenidas,
    especificaciones: especificacionesEnCurso.length,
    agentesActivos: AGENTES.filter((a) => trabajando.has(a.rol)).length,
    totalAgentes: AGENTES.length,
    avance: total === 0 ? null : Math.round((hechas / total) * 100),
  };
}
