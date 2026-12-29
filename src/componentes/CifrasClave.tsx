import './CifrasClave.css';
import { calcularCifrasClave } from '../logica/cifrasClave';
import type { Entrada } from '../logica/indice';
import type { EstadoDeIssue } from '../logica/issues';

type Props = {
  nombre: string;
  estados: EstadoDeIssue[];
  entradas: Entrada[];
  trabajando: ReadonlySet<string>;
};

export function CifrasClave({ nombre, estados, entradas, trabajando }: Props) {
  const cifras = calcularCifrasClave(estados, entradas, trabajando);
  return (
    <div role="region" aria-label={`Cifras clave de ${nombre}`} className="cifras-clave">
      {cifras.map((c) => (
        <div key={c.etiqueta} className="placa-vidrio cifra-clave">
          <span className="cifra-clave-etiqueta">{c.etiqueta}</span>
          <span className="cifras cifra-clave-valor">{c.valor}</span>
          <span className="cifra-clave-detalle">{c.detalle}</span>
        </div>
      ))}
    </div>
  );
}
