import './SelectorDeProyectos.css';

type Props = {
  nombres: string[];
  elegido: string;
  alElegir: (nombre: string) => void;
};

export function SelectorDeProyectos({ nombres, elegido, alElegir }: Props) {
  return (
    <div className="selector-de-proyectos">
      {nombres.map((nombre) => (
        <button
          key={nombre}
          type="button"
          aria-pressed={nombre === elegido ? 'true' : 'false'}
          onClick={() => alElegir(nombre)}
        >
          {nombre}
        </button>
      ))}
    </div>
  );
}
