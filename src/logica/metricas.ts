export type Criterio = {
  tareasRiesgoBajo: number;
  aprobadasSinCambios: number;
  porcentaje: number;
  problemasTrasMerge: number;
  minimoTareas: number;
  minimoPorcentaje: number;
  cumple: boolean;
};

const NUMEROS = [
  'tareasRiesgoBajo',
  'aprobadasSinCambios',
  'porcentaje',
  'problemasTrasMerge',
  'minimoTareas',
  'minimoPorcentaje',
] as const;

/** «78,5 %», «90 %»: coma decimal y como mucho un decimal. */
export function formatearPorcentaje(n: number): string {
  const redondeado = Math.round(n * 10) / 10;
  return `${String(redondeado).replace('.', ',')} %`;
}

export function validarMetricas(datos: unknown): { ok: true; criterio: Criterio } | { ok: false } {
  if (typeof datos !== 'object' || datos === null || Array.isArray(datos)) return { ok: false };
  const c = (datos as Record<string, unknown>).criterio;
  if (typeof c !== 'object' || c === null || Array.isArray(c)) return { ok: false };
  const o = c as Record<string, unknown>;
  if (typeof o.cumple !== 'boolean') return { ok: false };
  const criterio = { cumple: o.cumple } as Criterio;
  for (const k of NUMEROS) {
    const v = o[k];
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) return { ok: false };
    criterio[k] = v;
  }
  return { ok: true, criterio };
}
