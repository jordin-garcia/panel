// Marca de la factory: un núcleo dentro de un hexágono, con los colores de los agentes. Decorativa.
export function Logo() {
  return (
    <svg className="marca-logo" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="logo-borde" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b7cff" />
          <stop offset="0.5" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#2dd4bf" />
        </linearGradient>
        <radialGradient id="logo-nucleo" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#7dd3fc" />
          <stop offset="1" stopColor="#8b7cff" />
        </radialGradient>
      </defs>
      <path d="M24 2.5 42.6 13.25v21.5L24 45.5 5.4 34.75v-21.5Z" fill="#0a1022" stroke="url(#logo-borde)" strokeWidth="2" />
      <path d="M24 10 36.1 17v14L24 38 11.9 31V17Z" fill="none" stroke="url(#logo-borde)" strokeOpacity="0.45" strokeWidth="1" />
      <path d="M24 10v6M36.1 31l-5.2-3M11.9 31l5.2-3" stroke="#38bdf8" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="24" cy="24" r="6.5" fill="url(#logo-nucleo)" />
    </svg>
  );
}
