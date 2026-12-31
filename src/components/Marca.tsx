/** A pasta verde e roxa do cinema-app, agora com um play vazado. */
export function Simbolo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 88 60" className={className} aria-hidden="true">
      <path
        fill="#00ba61"
        d="M5 6.5h18.500a3 3 0 0 0 3-3A3.500 3.500 0 0 1 30 0h45.500a5 5 0 0 1 5 5v8L60 57H6a6 6 0 0 1-6-6V11.500a5 5 0 0 1 5-5Z"
      />
      <path
        fill="#6100ff"
        fillRule="evenodd"
        d="M13.500 19.500H39a5 5 0 0 0 4.500-3l1.300-3.200a5 5 0 0 1 4.500-3.200h34a5 5 0 0 1 4.900 5.900l-7 37a5 5 0 0 1-4.900 4H6.400a5 5 0 0 1-4.800-6.200l7-27.500a5 5 0 0 1 4.900-3.800ZM37 28.500v18.600a1.500 1.500 0 0 0 2.300 1.300l15.200-9.300a1.500 1.500 0 0 0 0-2.600l-15.200-9.300a1.500 1.500 0 0 0-2.300 1.300Z"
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
