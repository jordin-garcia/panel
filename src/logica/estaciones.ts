import type { Entrada } from './indice';
import { combinarConIndice } from './issues';
import type { EstadoDeIssue } from './issues';

export const ESTACIONES = [
  { id: 'plan', nombre: 'Plan', estados: ['factory:lista', 'factory:plan-propuesto', 'factory:plan-aprobado'] },
  { id: 'cola', nombre: 'En cola', estados: ['factory:pendiente'] },
  { id: 'implementar', nombre: 'Implementar', estados: ['factory:implementar', 'factory:cambios-pedidos'] },
  { id: 'revisar', nombre: 'Revisar', estados: ['factory:en-revision'] },
  { id: 'aprobar', nombre: 'Aprobar', estados: ['factory:esperando-aprobacion'] },
  { id: 'verificar', nombre: 'Verificar', estados: ['factory:fusionada'] },
  { id: 'hecha', nombre: 'Hecha', estados: ['factory:hecha'] },
] as const;

export const RAMAS = [
  { id: 'bloqueada', nombre: 'Bloqueada', estados: ['factory:bloqueada'] },
  { id: 'pausa', nombre: 'En pausa', estados: ['factory:en-pausa'] },
] as const;

export type IdEstacionORama = (typeof ESTACIONES)[number]['id'] | (typeof RAMAS)[number]['id'];

export type Issue = { numero: number; tipo: Entrada['tipo'] };

export function estacionDeEstado(estado: string): IdEstacionORama | null {
  for (const grupo of [...ESTACIONES, ...RAMAS]) {
    if ((grupo.estados as readonly string[]).includes(estado)) return grupo.id;
  }
  return null;
}

export function repartirIssues(entradas: Entrada[]): {
  porEstacion: Record<IdEstacionORama, Issue[]>;
  especificacionesEnCurso: Issue[];
} {
  return repartirEstados(combinarConIndice(null, entradas));
}

export function repartirEstados(estados: EstadoDeIssue[]): {
  porEstacion: Record<IdEstacionORama, Issue[]>;
  especificacionesEnCurso: Issue[];
} {
  const porEstacion = {} as Record<IdEstacionORama, Issue[]>;
  for (const g of [...ESTACIONES, ...RAMAS]) porEstacion[g.id] = [];
  const especificacionesEnCurso: Issue[] = [];

  for (const e of [...estados].sort((a, b) => a.numero - b.numero)) {
    const issue: Issue = { numero: e.numero, tipo: e.tipo };
    if (e.tipo === 'especificacion' && e.estado === 'factory:en-curso') {
      especificacionesEnCurso.push(issue);
      continue;
    }
    const id = estacionDeEstado(e.estado);
    if (id !== null) porEstacion[id].push(issue);
  }
  return { porEstacion, especificacionesEnCurso };
}
