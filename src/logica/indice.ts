export type Entrada = {
  issue: number;
  tipo: 'tarea' | 'especificacion';
  rol: string;
  modelo: string | null;
  fin: string | null;
  estadoResultante: string;
};

function textoONulo(valor: unknown): string | null {
  return typeof valor === 'string' ? valor : null;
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
    entradas.push({
      issue: o.issue,
      tipo: o.tipo,
      rol: o.rol,
      modelo: textoONulo(o.modelo),
      fin: textoONulo(o.fin),
      estadoResultante: o.estadoResultante,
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
