import { AGENTES } from './agentes';
import type { IssueDeApi } from './issues';

export type Ejecucion = {
  nombre: string;
  evento: string;
  titulo: string | null;
  rama: string | null;
};

type Rol = (typeof AGENTES)[number]['rol'];

const TABLA: Record<string, { rol: Rol; evento: string; por: 'titulo' | 'rama' }> = {
  'factory:lista': { rol: 'planificador', evento: 'issues', por: 'titulo' },
  'factory:implementar': { rol: 'implementador', evento: 'issues', por: 'titulo' },
  'factory:cambios-pedidos': { rol: 'implementador', evento: 'issues', por: 'titulo' },
  'factory:en-revision': { rol: 'revisor', evento: 'issues', por: 'titulo' },
  'factory:esperando-aprobacion': { rol: 'puerta', evento: 'pull_request_review', por: 'rama' },
  'factory:fusionada': { rol: 'verificador', evento: 'pull_request', por: 'rama' },
};

export function validarEjecuciones(
  datos: unknown,
): { ok: true; ejecuciones: Ejecucion[] } | { ok: false } {
  if (typeof datos !== 'object' || datos === null || Array.isArray(datos)) return { ok: false };
  const lista = (datos as Record<string, unknown>).workflow_runs;
  if (!Array.isArray(lista)) return { ok: false };
  const ejecuciones: Ejecucion[] = [];
  for (const item of lista as unknown[]) {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) continue;
    const o = item as Record<string, unknown>;
    if (typeof o.name !== 'string' || typeof o.event !== 'string') continue;
    ejecuciones.push({
      nombre: o.name,
      evento: o.event,
      titulo: typeof o.display_title === 'string' ? o.display_title : null,
      rama: typeof o.head_branch === 'string' ? o.head_branch : null,
    });
  }
  return { ok: true, ejecuciones };
}

function estadoDeTabla(issue: IssueDeApi): string | null {
  if (!issue.abierto) return null;
  const factory = issue.etiquetas.filter((n) => n.startsWith('factory:'));
  if (factory.length !== 1) return null;
  return Object.hasOwn(TABLA, factory[0]) ? factory[0] : null;
}

export function agentesTrabajando(issues: IssueDeApi[], ejecuciones: Ejecucion[]): Set<string> {
  const activos = new Set<string>();
  for (const issue of issues) {
    const estado = estadoDeTabla(issue);
    if (estado === null) continue;
    const fila = TABLA[estado];
    const corresponde = ejecuciones.some(
      (e) =>
        e.nombre === 'factory' &&
        e.evento === fila.evento &&
        (fila.por === 'titulo' ? e.titulo === issue.titulo : e.rama === `factory/tarea-${issue.numero}`),
    );
    if (corresponde) activos.add(fila.rol);
  }
  return activos;
}

export function hayIssuesParaAgentes(issues: IssueDeApi[]): boolean {
  return issues.some((i) => estadoDeTabla(i) !== null);
}
