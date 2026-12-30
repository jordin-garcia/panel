import type { CostoIssue } from './costos';

// Las coordenadas van de 0 a 100: sirven como porcentaje y como viewBox estirado.
export type Vertice = { numero: number; valor: number; x: number; y: number };

const MAX_NUMEROS = 10;

function pasoRedondo(minimo: number): number {
  const base = 10 ** Math.floor(Math.log10(minimo));
  return base * [1, 2, 2.5, 5, 10].find((m) => m * base >= minimo * 0.999)!;
}

export function trazo(vertices: Vertice[]): string {
  return vertices.map((v, k) => `${k ? 'L' : 'M'}${v.x} ${v.y}`).join('');
}

// Índice del issue más cercano a una fracción del ancho de la gráfica.
export function indiceCercano(fraccion: number, total: number): number {
  return Math.max(0, Math.min(total - 1, Math.round(fraccion * (total - 1))));
}

// Costo acumulado en una caja de 104 de ancho: el cero en y = 50 y el total en y = 6.
export function calcularCurva(issues: CostoIssue[]): Vertice[] | null {
  if (issues.length < 2) return null;
  const datos = [...issues].sort((a, b) => a.numero - b.numero);
  const total = datos.reduce((s, i) => s + i.total, 0) || 1;
  let suma = 0;
  return datos.map((i, k) => {
    suma += i.total;
    return { numero: i.numero, valor: suma, x: (k * 104) / (datos.length - 1), y: 50 - (suma / total) * 44 };
  });
}

export function calcularGrafica(issues: CostoIssue[]) {
  const datos = [...issues].sort((a, b) => a.numero - b.numero);
  const max = Math.max(0, ...datos.map((i) => i.total)) || 1;
  const paso = pasoRedondo(max / 4);
  const pasos = Math.ceil(max / paso - 1e-9);
  let decimales = 0;
  while (Math.abs(paso * 10 ** decimales - Math.round(paso * 10 ** decimales)) > 1e-6) decimales++;
  const y = (valor: number) => 100 - (valor / (pasos * paso)) * 100;
  const vertice = (numero: number, valor: number, k: number): Vertice => ({
    numero,
    valor,
    x: datos.length === 1 ? 50 : (k * 100) / (datos.length - 1),
    y: y(valor),
  });
  const total = datos.map((i, k) => vertice(i.numero, i.total, k));
  const cada = Math.ceil(datos.length / MAX_NUMEROS);
  return {
    total,
    revisor: datos.flatMap((i, k) => (i.revisor === null ? [] : [vertice(i.numero, i.revisor, k)])),
    marcas: Array.from({ length: pasos + 1 }, (_, k) => k * paso).map((valor) =>
      ({ valor, y: y(valor), texto: valor.toFixed(decimales).replace('.', ',') })),
    numeros: total.filter((_, k) => k % cada === 0),
  };
}
