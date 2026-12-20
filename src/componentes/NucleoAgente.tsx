import type { ModeloDeAgente } from '../logica/agentes';

type Props = { x: number; y: number; radio: number; color: string; nombre: string; modelo: ModeloDeAgente };

function textoDeModelo(modelo: ModeloDeAgente): string {
  if (modelo.tipo === 'modelo') return modelo.modelo;
  return modelo.tipo === 'sin-modelo' ? 'sin modelo' : 'sin ejecuciones';
}

export function NucleoAgente({ x, y, radio, color, nombre, modelo }: Props) {
  const texto = textoDeModelo(modelo);
  return (
    <g role="group" aria-label={`Agente ${nombre}: ${texto}`} className="nucleo">
      <circle cx={x} cy={y} r={radio} fill={color} />
      <text x={x} y={y + radio + 16} textAnchor="middle" className="nucleo-nombre">
        {nombre}
      </text>
      <text x={x} y={y + radio + 32} textAnchor="middle" className="nucleo-modelo">
        {texto}
      </text>
    </g>
  );
}
