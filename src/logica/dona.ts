/** Geometría de una dona en un lienzo de 200 × 200; los ángulos parten de arriba, en sentido horario. */
export interface Arco {
  indice: number;
  inicio: number;
  fin: number;
  d: string;
  borde: string;
}

const CENTRO = 100;
const EXTERIOR = 82;
const INTERIOR = 59;
const INTERIOR_BORDE = 80;
const HUECO = 0.022;

function sector(a: number, b: number, fuera: number, dentro: number): string {
  const p = (r: number, t: number) =>
    `${+(CENTRO + r * Math.sin(t)).toFixed(2)} ${+(CENTRO - r * Math.cos(t)).toFixed(2)}`;
  const largo = b - a > Math.PI ? 1 : 0;
  return (
    `M${p(fuera, a)}A${fuera} ${fuera} 0 ${largo} 1 ${p(fuera, b)}` +
    `L${p(dentro, b)}A${dentro} ${dentro} 0 ${largo} 0 ${p(dentro, a)}Z`
  );
}

export function calcularArcos(valores: number[]): Arco[] {
  const suma = valores.reduce((s, v) => s + Math.max(0, v), 0);
  const unico = valores.filter((v) => v > 0).length === 1;
  const arcos: Arco[] = [];
  let desde = 0;
  valores.forEach((v, indice) => {
    if (!(v > 0)) return;
    const hasta = desde + (v / suma) * 2 * Math.PI;
    const hueco = unico ? 0 : Math.min(HUECO, (hasta - desde) / 4);
    const inicio = desde + hueco;
    const fin = hasta - hueco;
    // Un arco de 360° no se dibuja: el anillo entero son dos mitades.
    const tramos: [number, number][] = unico
      ? [[0, Math.PI], [Math.PI, 2 * Math.PI]]
      : [[inicio, fin]];
    const trazar = (dentro: number) => tramos.map(([a, b]) => sector(a, b, EXTERIOR, dentro)).join('');
    arcos.push({ indice, inicio, fin, d: trazar(INTERIOR), borde: trazar(INTERIOR_BORDE) });
    desde = hasta;
  });
  return arcos;
}
