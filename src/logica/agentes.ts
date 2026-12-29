import type { Entrada } from './indice';

export const AGENTES = [
  { estacion: 'plan', nombre: 'Planificador', rol: 'planificador' },
  { estacion: 'implementar', nombre: 'Implementador', rol: 'implementador' },
  { estacion: 'revisar', nombre: 'Revisor', rol: 'revisor' },
  { estacion: 'aprobar', nombre: 'Puerta', rol: 'puerta' },
  { estacion: 'verificar', nombre: 'Verificador', rol: 'verificador' },
] as const;

export type ModeloDeAgente =
  | { tipo: 'modelo'; modelo: string }
  | { tipo: 'sin-modelo' }
  | { tipo: 'sin-ejecuciones' };

/** `claude-opus-5-6` es «Opus 5.6». Lo que no tiene esa forma se deja como está. */
export function nombreDeModelo(id: string): string {
  const partes = /^claude-([a-z])([a-z]*)-(\d{1,2})(?:-(\d{1,2}))?(?:-\d{8})?$/.exec(id);
  if (!partes) return id;
  const [, inicial = '', resto = '', mayor = '', menor] = partes;
  return `${inicial.toUpperCase()}${resto} ${mayor}${menor === undefined ? '' : `.${menor}`}`;
}

/** El modelo de la última ejecución de cada agente: la versión que respondió o, si no se registró, el alias. */
export function modelosDeAgentes(entradas: Entrada[]): Record<string, ModeloDeAgente> {
  const resultado: Record<string, ModeloDeAgente> = {};
  for (const a of AGENTES) {
    let ultima: Entrada | null = null;
    for (const e of entradas) if (e.rol === a.rol) ultima = e;
    if (ultima === null) {
      resultado[a.rol] = { tipo: 'sin-ejecuciones' };
      continue;
    }
    const version = ultima.modelos?.at(-1);
    const modelo = version === undefined ? ultima.modelo : nombreDeModelo(version);
    resultado[a.rol] = modelo === null ? { tipo: 'sin-modelo' } : { tipo: 'modelo', modelo };
  }
  return resultado;
}
