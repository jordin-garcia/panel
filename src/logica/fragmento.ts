import type { Proyecto } from './proyectos';

export function proyectoElegido(proyectos: Proyecto[], hash: string): Proyecto | null {
  const primero = proyectos[0] ?? null;
  const crudo = hash.startsWith('#') ? hash.slice(1) : hash;
  let nombre: string;
  try {
    nombre = decodeURIComponent(crudo);
  } catch {
    return primero;
  }
  if (nombre === '') return primero;
  return proyectos.find((p) => p.nombre === nombre) ?? primero;
}
