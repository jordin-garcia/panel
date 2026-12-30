import './CifrasClave.css';
import { AGENTES } from '../logica/agentes';
import { calcularCifrasClave } from '../logica/cifrasClave';
import { calcularCostos } from '../logica/costos';
import { CurvaCosto } from './CurvaCosto';
import { HexagonoVidrio } from './HexagonoVidrio';
import type { Entrada } from '../logica/indice';
import type { EstadoDeIssue } from '../logica/issues';

type Props = {
  nombre: string;
  estados: EstadoDeIssue[];
  entradas: Entrada[];
  trabajando: ReadonlySet<string>;
};

// Uno por cada una de las tres primeras cifras: controles, marca de verificación y procesador.
const ICONOS = [
  { color: '#1ea7ff', trazo: 'M-9-6H9M-9 0H9M-9 6H9M-4-8V-4M3-2V2M-2 4V8' },
  { color: '#4ade80', trazo: 'M-8 0-3 6 8-6' },
  { color: '#8fdcff', trazo: 'M-5-5H5V5H-5ZM0-9V-5M0 5V9M-9 0H-5M5 0H9' },
];

export function CifrasClave({ nombre, estados, entradas, trabajando }: Props) {
  const cifras = calcularCifrasClave(estados, entradas, trabajando);
  return (
    <div role="region" aria-label={`Cifras clave de ${nombre}`} className="cifras-clave">
      {cifras.map((c, i) => {
        const icono = ICONOS[i];
        return (
          <div key={c.etiqueta} className="placa-vidrio cifra-clave">
            <span className="cifra-clave-etiqueta">{c.etiqueta}</span>
            <span className="cifras cifra-clave-valor">{c.valor}</span>
            <span className="cifra-clave-detalle">{c.detalle}</span>
            {icono && (
              <svg className="cifra-clave-hexagono" width={56} height={56} viewBox="-30 -30 60 60" aria-hidden="true" focusable="false">
                <HexagonoVidrio
                  x={0}
                  y={0}
                  radio={24}
                  color={icono.color}
                  trazos={[icono.trazo]}
                  // Solo el procesador (la tercera) se activa.
                  activo={i === 2 && AGENTES.some((a) => trabajando.has(a.rol))}
                />
              </svg>
            )}
            {/* La cuarta cifra es el costo. */}
            {i === 3 && <CurvaCosto issues={calcularCostos(entradas).issues} />}
          </div>
        );
      })}
    </div>
  );
}
