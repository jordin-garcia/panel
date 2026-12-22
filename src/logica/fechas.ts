function dos(n: number): string {
  return String(n).padStart(2, '0');
}

function hora(fecha: Date): string {
  return `${dos(fecha.getUTCHours())}:${dos(fecha.getUTCMinutes())}`;
}

export function formatearEnVivo(fecha: Date): string {
  return `En vivo · leído a las ${hora(fecha)} UTC`;
}

export function formatearCupoAgotado(reinicio: Date): string {
  return `Sin datos en vivo hasta las ${hora(reinicio)} UTC: se agotó el cupo de la API de GitHub.`;
}

export function formatearActualizado(fecha: Date): string {
  return `Actualizado ${dos(fecha.getUTCDate())}/${dos(fecha.getUTCMonth() + 1)} a las ${dos(fecha.getUTCHours())}:${dos(fecha.getUTCMinutes())} UTC`;
}
