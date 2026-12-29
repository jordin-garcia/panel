const GLIFOS: Record<string, string[]> = {
  planificador: ['M-9,-7 L-3,-9 L3,-7 L9,-9 V7 L3,9 L-3,7 L-9,9 Z', 'M-3,-9 V7 M3,-7 V9'],
  implementador: ['M-4,-7 L-10,0 L-4,7 M4,-7 L10,0 L4,7'],
  revisor: ['M2.5,2.5 L9,9', 'M-2,-2 m-6,0 a6,6 0 1,0 12,0 a6,6 0 1,0 -12,0'],
  puerta: ['M0,-9 L8,-6 V1 C8,6 4,8 0,10 C-4,8 -8,6 -8,1 V-6 Z'],
  verificador: ['M-8,0 L-3,6 L8,-6'],
};

export function hexagono(x: number, y: number, r: number): string {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
}

/** Icono plano del rol, centrado en el origen (caja de unos 20 × 20). */
export function GlifoAgente({ rol, color }: { rol: string; color: string }) {
  return (
    <g fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {(GLIFOS[rol] ?? []).map((d) => (
        <path key={d} d={d} />
      ))}
    </g>
  );
}

export function IconoAgente({ rol, color, tamano }: { rol: string; color: string; tamano: number }) {
  return (
    <svg width={tamano} height={tamano} viewBox="-20 -20 40 40" aria-hidden="true" focusable="false">
      <polygon points={hexagono(0, 0, 18)} fill="#0b1226" stroke={color} strokeWidth={2} />
      <g transform="scale(0.8)">
        <GlifoAgente rol={rol} color={color} />
      </g>
    </svg>
  );
}
