import './Cabecera.css';

export type Senal = { texto: string; enVivo: boolean };

export function Cabecera({ senal, avisos }: { senal: Senal | null; avisos: string[] }) {
  return (
    <header className="cabecera">
      <div className="cabecera-marca">
        <svg className="marca" viewBox="0 0 32 32" width="40" height="40" aria-hidden="true" focusable="false">
          <rect x="3" y="3" width="26" height="26" rx="6" fill="none" stroke="var(--brillo)" strokeWidth="2" />
          <path d="M9 21 L9 14 L14 17 L14 11 L19 14 L19 21 Z" fill="var(--brillo)" opacity="0.85" />
          <rect x="21" y="9" width="3" height="12" rx="1" fill="var(--brillo)" />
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
