import type { ModeloDeAgente } from '../logica/agentes';

type Props = {
  x: number;
  y: number;
  radio: number;
  color: string;
  nombre: string;
  modelo: ModeloDeAgente;
  trabajando?: boolean;
};

const MAX_CARACTERES = 16;

function textoDeModelo(modelo: ModeloDeAgente): string {
  if (modelo.tipo === 'modelo') return modelo.modelo;
  return modelo.tipo === 'sin-modelo' ? 'sin modelo' : 'sin ejecuciones';
}

export function NucleoAgente({ x, y, radio, color, nombre, modelo, trabajando = false }: Props) {
  const texto = textoDeModelo(modelo);
  const visible = texto.length > MAX_CARACTERES ? `${texto.slice(0, MAX_CARACTERES - 1)}…` : texto;
  return (
    <g
      role="group"
      aria-label={`Agente ${nombre}: ${texto}${trabajando ? ', trabajando' : ''}`}
      className={trabajando ? 'nucleo nucleo-trabajando' : 'nucleo'}
    >
      {trabajando && (
        <circle cx={x} cy={y} r={radio + 6} fill={color} className="halo" data-testid="halo" />
      )}
      <circle cx={x} cy={y} r={radio} fill={color} />
      <text x={x} y={y + radio + 16} textAnchor="middle" className="nucleo-nombre">
        {nombre}
      </text>
      <text x={x} y={y + radio + 32} textAnchor="middle" className="nucleo-modelo">
        {visible}
      </text>
      {trabajando && (
        <text x={x} y={y + radio + 48} textAnchor="middle" className="nucleo-trabajando-texto">
          trabajando
        </text>
      )}
    </g>
  );
}
