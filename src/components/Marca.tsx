/** Três pastas em fila, uma maratona. O ícone da aba (icon.svg) é o mesmo desenho, ajustado para 16 px. */
export function Simbolo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 70 64" className={className} aria-hidden="true">
      <path
        fill="#00ba61"
        d="M14 15A7 7 0 0 1 21 8L41.59 8A3 3 0 0 0 43.9 6.92L47.1 3.08A3 3 0 0 1 49.41 2L62 2A7 7 0 0 1 69 9L69 39A7 7 0 0 1 62 46L21 46A7 7 0 0 1 14 39Z"
      />
      <path
        fill="#b794ff"
        d="M7.5 23A7 7 0 0 1 14.5 16L28.59 16A3 3 0 0 0 30.9 14.92L34.1 11.08A3 3 0 0 1 36.41 10L55.5 10A7 7 0 0 1 62.5 17L62.5 47A7 7 0 0 1 55.5 54L14.5 54A7 7 0 0 1 7.5 47Z"
      />
      <path
        fill="#6100ff"
        d="M1 31A7 7 0 0 1 8 24L15.59 24A3 3 0 0 0 17.9 22.92L21.1 19.08A3 3 0 0 1 23.41 18L49 18A7 7 0 0 1 56 25L56 55A7 7 0 0 1 49 62L8 62A7 7 0 0 1 1 55Z"
      />
      <path
        fill="#fff"
        d="M19.2 33.4A2 2 0 0 1 22.17 31.65L39.45 41.25A2 2 0 0 1 39.45 44.75L22.17 54.35A2 2 0 0 1 19.2 52.6Z"
      />
    </svg>
  );
}

export function Marca() {
  return (
    <span className="flex items-center gap-2.5">
      <Simbolo className="h-7 w-auto" />
      <span className="titulo text-2xl">Maratonaí</span>
    </span>
  );
}
