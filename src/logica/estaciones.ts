import type { Entrada } from './indice';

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
  const ultimas = new Map<number, Entrada>();
  for (const e of entradas) ultimas.set(e.issue, e);

  const porEstacion = {} as Record<IdEstacionORama, Issue[]>;
  for (const g of [...ESTACIONES, ...RAMAS]) porEstacion[g.id] = [];
  const especificacionesEnCurso: Issue[] = [];

  const ordenadas = [...ultimas.values()].sort((a, b) => a.issue - b.issue);
  for (const e of ordenadas) {
    const issue: Issue = { numero: e.issue, tipo: e.tipo };
    if (e.tipo === 'especificacion' && e.estadoResultante === 'factory:en-curso') {
      especificacionesEnCurso.push(issue);
      continue;
    }
    const id = estacionDeEstado(e.estadoResultante);
    if (id !== null) porEstacion[id].push(issue);
  }
  return { porEstacion, especificacionesEnCurso };
}
