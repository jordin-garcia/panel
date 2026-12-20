export type Proyecto = {
  nombre: string;
  repo: string;
  descripcion: string;
  plantilla: string;
  creado: string;
};

const REPO_VALIDO = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

function texto(valor: unknown): string {
  return typeof valor === 'string' ? valor : '';
}

export function validarProyectos(
  datos: unknown,
): { ok: true; proyectos: Proyecto[] } | { ok: false } {
  if (!Array.isArray(datos)) return { ok: false };
  const proyectos: Proyecto[] = [];
  for (const item of datos as unknown[]) {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) continue;
    const o = item as Record<string, unknown>;
    if (typeof o.nombre !== 'string' || o.nombre === '') continue;
    if (typeof o.repo !== 'string' || !REPO_VALIDO.test(o.repo)) continue;
    const [propietario, nombre] = o.repo.split('/');
    if (propietario === '.' || propietario === '..' || nombre === '.' || nombre === '..') continue;
    proyectos.push({
      nombre: o.nombre,
      repo: o.repo,
      descripcion: texto(o.descripcion),
      plantilla: texto(o.plantilla),
      creado: texto(o.creado),
    });
  }
  return { ok: true, proyectos };
}
