import { validarEjecuciones, type Ejecucion } from './ejecuciones';
import { validarIndice, type Entrada } from './indice';
import { validarIssues, type IssueDeApi } from './issues';
import { validarMetricas, type Criterio } from './metricas';
import { validarProyectos, type Proyecto } from './proyectos';

export const URL_PROYECTOS =
  'https://raw.githubusercontent.com/jordin-garcia/software-factory/main/proyectos.json';

export type Pedir = (url: string) => Promise<Response>;

export type ResultadoProyectos = { tipo: 'ok'; proyectos: Proyecto[] } | { tipo: 'error' };
export type ResultadoIndice =
  | { tipo: 'ok'; entradas: Entrada[] }
  | { tipo: 'sin-ejecuciones' }
  | { tipo: 'error' };

export function urlIndice(repo: string): string {
  return `https://raw.githubusercontent.com/${repo}/factory-datos/ejecuciones/indice.json`;
}

export async function leerProyectos(pedir: Pedir): Promise<ResultadoProyectos> {
  try {
    const respuesta = await pedir(URL_PROYECTOS);
    if (!respuesta.ok) return { tipo: 'error' };
    const validado = validarProyectos(await respuesta.json());
    return validado.ok ? { tipo: 'ok', proyectos: validado.proyectos } : { tipo: 'error' };
  } catch {
    return { tipo: 'error' };
  }
}

export type Cupo = { restantes: number | null; reinicio: Date | null };
export type ResultadoIssues =
  | { tipo: 'ok'; issues: IssueDeApi[]; leidoEn: Date; cupo: Cupo }
  | { tipo: 'cupo-agotado'; reinicio: Date }
  | { tipo: 'error' };

export function urlIssues(repo: string): string {
  return `https://api.github.com/repos/${repo}/issues?state=all&sort=updated&direction=desc&per_page=100`;
}

function numeroDeCabecera(respuesta: Response, nombre: string): number | null {
  const valor = respuesta.headers.get(nombre);
  if (valor === null || valor.trim() === '') return null;
  const n = Number(valor);
  return Number.isFinite(n) ? n : null;
}

export async function leerIssues(repo: string, pedir: Pedir, ahora: () => Date): Promise<ResultadoIssues> {
  try {
    const respuesta = await pedir(urlIssues(repo));
    const restantes = numeroDeCabecera(respuesta, 'X-RateLimit-Remaining');
    const segundos = numeroDeCabecera(respuesta, 'X-RateLimit-Reset');
    const reinicio = segundos === null ? null : new Date(segundos * 1000);
    const agotado: ResultadoIssues | null =
      restantes === 0 && reinicio ? { tipo: 'cupo-agotado', reinicio } : null;
    if (!respuesta.ok) return agotado ?? { tipo: 'error' };
    const validado = validarIssues(await respuesta.json().catch(() => null));
    if (!validado.ok) return agotado ?? { tipo: 'error' };
    return { tipo: 'ok', issues: validado.issues, leidoEn: ahora(), cupo: { restantes, reinicio } };
  } catch {
    return { tipo: 'error' };
  }
}

export type ResultadoEjecuciones =
  | { tipo: 'ok'; ejecuciones: Ejecucion[]; cupo: Cupo }
  | { tipo: 'cupo-agotado'; reinicio: Date }
  | { tipo: 'error' };

export function urlEjecuciones(repo: string): string {
  return `https://api.github.com/repos/${repo}/actions/runs?status=in_progress&per_page=100`;
}

export async function leerEjecuciones(repo: string, pedir: Pedir): Promise<ResultadoEjecuciones> {
  try {
    const respuesta = await pedir(urlEjecuciones(repo));
    const restantes = numeroDeCabecera(respuesta, 'X-RateLimit-Remaining');
    const segundos = numeroDeCabecera(respuesta, 'X-RateLimit-Reset');
    const reinicio = segundos === null ? null : new Date(segundos * 1000);
    const agotado: ResultadoEjecuciones | null =
      restantes === 0 && reinicio ? { tipo: 'cupo-agotado', reinicio } : null;
    if (!respuesta.ok) return agotado ?? { tipo: 'error' };
    const validado = validarEjecuciones(await respuesta.json().catch(() => null));
    if (!validado.ok) return agotado ?? { tipo: 'error' };
    return { tipo: 'ok', ejecuciones: validado.ejecuciones, cupo: { restantes, reinicio } };
  } catch {
    return { tipo: 'error' };
  }
}

export type ResultadoMetricas =
  | { tipo: 'ok'; criterio: Criterio }
  | { tipo: 'sin-metricas' }
  | { tipo: 'error' };

export function urlMetricas(repo: string): string {
  return `https://raw.githubusercontent.com/${repo}/factory-datos/ejecuciones/metricas.json`;
}

export async function leerMetricas(repo: string, pedir: Pedir): Promise<ResultadoMetricas> {
  try {
    const respuesta = await pedir(urlMetricas(repo));
    if (respuesta.status === 404) return { tipo: 'sin-metricas' };
    if (!respuesta.ok) return { tipo: 'error' };
    const validado = validarMetricas(await respuesta.json());
    return validado.ok ? { tipo: 'ok', criterio: validado.criterio } : { tipo: 'error' };
  } catch {
    return { tipo: 'error' };
  }
}

export async function leerIndice(repo: string, pedir: Pedir): Promise<ResultadoIndice> {
  try {
    const respuesta = await pedir(urlIndice(repo));
    if (respuesta.status === 404) return { tipo: 'sin-ejecuciones' };
    if (!respuesta.ok) return { tipo: 'error' };
    const validado = validarIndice(await respuesta.json());
    return validado.ok ? { tipo: 'ok', entradas: validado.entradas } : { tipo: 'error' };
  } catch {
    return { tipo: 'error' };
  }
}
