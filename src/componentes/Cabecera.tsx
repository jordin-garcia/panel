import './Cabecera.css';

export type Senal = { texto: string; enVivo: boolean };

export function Cabecera({ senal, avisos }: { senal: Senal | null; avisos: string[] }) {
  return (
    <header className="cabecera">
      <div className="cabecera-marca">
        <svg className="marca" viewBox="0 0 32 32" width="40" height="40" aria-hidden="true" focusable="false">
          <polygon points="16,2 28,9 28,23 16,30 4,23 4,9" fill="rgba(47,125,255,0.15)" stroke="var(--brillo)" strokeWidth="2" strokeLinejoin="round" />
          <path d="M10 21 L10 14 L14 17 L14 11 L18 14 L18 21 Z" fill="var(--brillo)" opacity="0.85" />
          <rect x="20" y="10" width="3" height="11" rx="1" fill="var(--brillo)" />
        </svg>
        <div>
          <p className="rotulo">IA Software Factory</p>
          <h1>Planta de la factory</h1>
        </div>
      </div>
      {senal && (
        <p className="senal cifras">
          <span className={senal.enVivo ? 'senal-punto latido' : 'senal-punto'} aria-hidden="true" />
          {senal.texto}
        </p>
      )}
      {avisos.map((aviso) => (
        <p key={aviso} className="tenue">
          {aviso}
        </p>
      ))}
    </header>
  );
}
