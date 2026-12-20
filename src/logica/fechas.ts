function dos(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatearActualizado(fecha: Date): string {
  return `Actualizado ${dos(fecha.getUTCDate())}/${dos(fecha.getUTCMonth() + 1)} a las ${dos(fecha.getUTCHours())}:${dos(fecha.getUTCMinutes())} UTC`;
}
