import { COLORES } from './colores';
import type { Entrada } from './indice';

const GRUPOS = [
  { nombre: 'Planificador', rol: 'planificador', color: COLORES.plan },
  { nombre: 'Implementador', rol: 'implementador', color: COLORES.implementar },
  { nombre: 'Revisor', rol: 'revisor', color: COLORES.revisar },
  { nombre: 'Otros', rol: '', color: '#93a3c4' },
] as const;

const MAX_VISIBLES = 15;

export type CostoGrupo = { nombre: string; color: string; total: number };
// `revisor` es null en una especificación, que no pasa por él.
export type CostoIssue = { numero: number; revisor: number | null; nombre: string; total: number; grupos: CostoGrupo[] };
export type Costos = {
  total: number;
  ejecuciones: number;
  grupos: CostoGrupo[];
  issues: CostoIssue[];
  visibles: CostoIssue[];
  totalIssues: number;
};
export type UsoHerramienta = {
  nombre: string;
  usos: number;
  grupos: { nombre: string; color: string; usos: number }[];
};

function indiceGrupo(rol: string): number {
  const i = GRUPOS.findIndex((g) => g.rol === rol && g.rol !== '');
  return i === -1 ? GRUPOS.length - 1 : i;
}

export function calcularCostos(entradas: Entrada[]): Costos {
  const totales = GRUPOS.map(() => 0);
  const presentes = GRUPOS.map(() => false);
  const porIssue = new Map<string, { n: number; tipo: Entrada['tipo']; sumas: number[]; con: boolean[] }>();
  let total = 0;
  let ejecuciones = 0;
  for (const e of entradas) {
    if (e.costoEstimadoUsd === null) continue;
    const g = indiceGrupo(e.rol);
    total += e.costoEstimadoUsd;
    ejecuciones += 1;
    totales[g]! += e.costoEstimadoUsd;
    presentes[g] = true;
    const clave = `${e.tipo}:${e.issue}`;
    let i = porIssue.get(clave);
    if (!i) {
      i = { n: e.issue, tipo: e.tipo, sumas: GRUPOS.map(() => 0), con: GRUPOS.map(() => false) };
      porIssue.set(clave, i);
    }
    i.sumas[g]! += e.costoEstimadoUsd;
    i.con[g] = true;
  }
  const grupos = (sumas: number[], con: boolean[]): CostoGrupo[] =>
    GRUPOS.flatMap((g, k) =>
      con[k] ? [{ nombre: g.nombre, color: g.color, total: sumas[k]! }] : [],
    );
  const issues = [...porIssue.values()]
    .sort((a, b) => b.n - a.n)
    .map((i) => ({
      numero: i.n,
      revisor: i.tipo === 'tarea' ? i.sumas[indiceGrupo('revisor')]! : null,
      nombre: `${i.tipo === 'tarea' ? 'Tarea' : 'Especificación'} #${i.n}`,
      total: i.sumas.reduce((a, b) => a + b, 0),
      grupos: grupos(i.sumas, i.con),
    }));
  return {
    total,
    ejecuciones,
    grupos: grupos(totales, presentes),
    issues,
    visibles: issues.slice(0, MAX_VISIBLES),
    totalIssues: issues.length,
  };
}

export function formatearImporte(valor: number): string {
  if (valor > 0 && valor < 0.005) return '< 0,01';
  return valor.toFixed(2).replace('.', ',');
}

export function calcularHerramientas(entradas: Entrada[]): UsoHerramienta[] {
  const mapa = new Map<string, number[]>();
  for (const e of entradas) {
    const g = indiceGrupo(e.rol);
    for (const [nombre, usos] of Object.entries(e.herramientas)) {
      if (nombre === 'StructuredOutput' || !(usos > 0)) continue;
      const v = mapa.get(nombre) ?? GRUPOS.map(() => 0);
      v[g]! += usos;
      mapa.set(nombre, v);
    }
  }
  return [...mapa.entries()]
    .map(([nombre, v]) => ({
      nombre,
      usos: v.reduce((a, b) => a + b, 0),
      grupos: GRUPOS.flatMap((g, k) =>
        v[k]! > 0 ? [{ nombre: g.nombre, color: g.color as string, usos: v[k]! }] : [],
      ),
    }))
    .sort((a, b) => b.usos - a.usos || (a.nombre < b.nombre ? -1 : a.nombre > b.nombre ? 1 : 0));
}
