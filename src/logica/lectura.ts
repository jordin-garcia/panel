import { validarIndice, type Entrada } from './indice';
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
