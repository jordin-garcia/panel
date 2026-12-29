export type Entrada = {
  issue: number;
  tipo: 'tarea' | 'especificacion';
  rol: string;
  /** El alias configurado, por ejemplo `opus`. */
  modelo: string | null;
  /** Los modelos que respondieron, en orden. Falta si no se registraron. */
  modelos?: string[];
  fin: string | null;
  estadoResultante: string;
  costoEstimadoUsd: number | null;
  herramientas: Record<string, number>;
};

function costoONulo(valor: unknown): number | null {
  return typeof valor === 'number' && Number.isFinite(valor) && valor >= 0 ? valor : null;
}

function usosValidos(valor: unknown): Record<string, number> {
  const r: Record<string, number> = {};
  if (typeof valor !== 'object' || valor === null || Array.isArray(valor)) return r;
  for (const [k, v] of Object.entries(valor)) {
    if (typeof v === 'number' && Number.isInteger(v) && v > 0) r[k] = v;
  }
  return r;
}

function textoONulo(valor: unknown): string | null {
  return typeof valor === 'string' ? valor : null;
}

function modelosValidos(datos: unknown): string[] {
  if (typeof datos !== 'object' || datos === null) return [];
  const { modelos } = datos as Record<string, unknown>;
  if (!Array.isArray(modelos)) return [];
  return (modelos as unknown[]).filter((m): m is string => typeof m === 'string' && /^claude-[a-z0-9.-]{1,60}$/.test(m));
}

export function validarIndice(
  datos: unknown,
): { ok: true; entradas: Entrada[] } | { ok: false } {
  if (!Array.isArray(datos)) return { ok: false };
  const entradas: Entrada[] = [];
  for (const item of datos as unknown[]) {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) continue;
    const o = item as Record<string, unknown>;
    if (typeof o.issue !== 'number' || !Number.isInteger(o.issue)) continue;
    if (o.tipo !== 'tarea' && o.tipo !== 'especificacion') continue;
    if (typeof o.rol !== 'string') continue;
    if (typeof o.estadoResultante !== 'string') continue;
    const modelos = modelosValidos(o.datos);
    entradas.push({
      issue: o.issue,
      tipo: o.tipo,
      rol: o.rol,
      modelo: textoONulo(o.modelo),
      ...(modelos.length > 0 ? { modelos } : {}),
      fin: textoONulo(o.fin),
      estadoResultante: o.estadoResultante,
      costoEstimadoUsd: costoONulo(o.costoEstimadoUsd),
      herramientas: usosValidos(o.herramientas),
    });
  }
  return { ok: true, entradas };
}

export function finMasReciente(entradas: Entrada[]): Date | null {
  let mejor: Date | null = null;
  for (const e of entradas) {
    if (e.fin === null) continue;
    const fecha = new Date(e.fin);
    if (Number.isNaN(fecha.getTime())) continue;
    if (mejor === null || fecha.getTime() > mejor.getTime()) mejor = fecha;
  }
  return mejor;
}
