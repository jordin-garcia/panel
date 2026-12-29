const ZONA = '(hora de Guatemala)';
const SEIS_HORAS_MS = 6 * 60 * 60 * 1000;

function dos(n: number): string {
  return String(n).padStart(2, '0');
}

// Guatemala es UTC-6 todo el año (sin horario de verano): se resta 6 h y se leen los campos UTC.
function enGuatemala(fecha: Date): Date {
  return new Date(fecha.getTime() - SEIS_HORAS_MS);
}

function hora(fecha: Date): string {
  const g = enGuatemala(fecha);
  return `${dos(g.getUTCHours())}:${dos(g.getUTCMinutes())}`;
}

export function formatearEnVivo(fecha: Date): string {
  return `En vivo · leído a las ${hora(fecha)} ${ZONA}`;
}

export function formatearCupoAgotado(reinicio: Date): string {
  return `Sin datos en vivo hasta las ${hora(reinicio)} ${ZONA}: se agotó el cupo de la API de GitHub.`;
}

export function formatearActualizado(fecha: Date): string {
  const g = enGuatemala(fecha);
  return `Actualizado ${dos(g.getUTCDate())}/${dos(g.getUTCMonth() + 1)} a las ${hora(fecha)} ${ZONA}`;
}
