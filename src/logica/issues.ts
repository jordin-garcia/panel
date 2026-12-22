import type { Entrada } from './indice';

export type IssueDeApi = { numero: number; titulo: string; abierto: boolean; etiquetas: string[] };

export type EstadoDeIssue = { numero: number; tipo: 'tarea' | 'especificacion'; estado: string };

const PREFIJO = 'factory:';
const ESTADOS_DE_ESPECIFICACION = [
  'factory:lista',
  'factory:plan-propuesto',
  'factory:plan-aprobado',
  'factory:en-curso',
];

export function validarIssues(datos: unknown): { ok: true; issues: IssueDeApi[] } | { ok: false } {
  if (!Array.isArray(datos)) return { ok: false };
  const issues: IssueDeApi[] = [];
  for (const item of datos as unknown[]) {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) continue;
    const o = item as Record<string, unknown>;
    if ('pull_request' in o) continue;
    if (typeof o.number !== 'number' || !Number.isInteger(o.number)) continue;
    if (typeof o.title !== 'string') continue;
    if (o.state !== 'open' && o.state !== 'closed') continue;
    if (!Array.isArray(o.labels)) continue;
    const etiquetas: string[] = [];
    for (const l of o.labels as unknown[]) {
      if (typeof l !== 'object' || l === null) continue;
      const nombre = (l as Record<string, unknown>).name;
      if (typeof nombre === 'string') etiquetas.push(nombre);
    }
    issues.push({ numero: o.number, titulo: o.title, abierto: o.state === 'open', etiquetas });
  }
  return { ok: true, issues };
}

export function combinarConIndice(api: IssueDeApi[] | null, entradas: Entrada[]): EstadoDeIssue[] {
  const ultimas = new Map<number, Entrada>();
  for (const e of entradas) ultimas.set(e.issue, e);

  const resultado = new Map<number, EstadoDeIssue>();
  const enApi = new Set<number>();

  for (const i of api ?? []) {
    enApi.add(i.numero);
    const factory = i.etiquetas.filter((n) => n.startsWith(PREFIJO));
    if (factory.length === 0) continue;
    let estado: string;
    if (i.abierto) {
      estado = factory.length === 1 ? factory[0] : 'factory:bloqueada';
    } else if (factory.includes('factory:hecha')) {
      estado = 'factory:hecha';
    } else {
      continue;
    }
    const previa = ultimas.get(i.numero);
    const tipo = previa
      ? previa.tipo
      : factory.some((n) => ESTADOS_DE_ESPECIFICACION.includes(n))
        ? 'especificacion'
        : 'tarea';
    resultado.set(i.numero, { numero: i.numero, tipo, estado });
  }

  for (const [numero, e] of ultimas) {
    if (enApi.has(numero)) continue;
    resultado.set(numero, { numero, tipo: e.tipo, estado: e.estadoResultante });
  }

  return [...resultado.values()].sort((a, b) => a.numero - b.numero);
}
