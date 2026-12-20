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

export function modelosDeAgentes(entradas: Entrada[]): Record<string, ModeloDeAgente> {
  const resultado: Record<string, ModeloDeAgente> = {};
  for (const a of AGENTES) {
    let ultima: Entrada | null = null;
    for (const e of entradas) if (e.rol === a.rol) ultima = e;
    resultado[a.rol] =
      ultima === null
        ? { tipo: 'sin-ejecuciones' }
        : ultima.modelo === null
          ? { tipo: 'sin-modelo' }
          : { tipo: 'modelo', modelo: ultima.modelo };
  }
  return resultado;
}
