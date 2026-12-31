/** Um M de fita dobrada, com as duas cores do cinema-app. */
export function Simbolo({ className }: { className?: string }) {
  return (
    <svg viewBox="7 3 58 54" className={className} aria-hidden="true">
      <g fill="none" strokeWidth="15" strokeLinejoin="round" strokeLinecap="round">
        <path stroke="#00ba61" d="M36 40 57 11v38" />
        <path stroke="#6100ff" d="M15 49V11l21 29" />
      </g>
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
