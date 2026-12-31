import type { ReactNode } from "react";

const CORES = {
  roxo: { aba: "bg-roxo text-white", rampa: "text-roxo", corpo: "bg-roxo text-white" },
  verde: { aba: "bg-verde text-[#04150c]", rampa: "text-verde", corpo: "bg-painel" },
  painel: { aba: "bg-painel text-lilas", rampa: "text-painel", corpo: "bg-painel" },
};

/** O lado inclinado da aba, igual ao do logotipo original. */
export const RampaAba = ({ className }: { className: string }) => (
  <svg viewBox="0 0 48 44" className={className} aria-hidden="true">
    <path fill="currentColor" d="M0 0h4c9 0 14 6 18 14l8 16c4 8 9 14 18 14H0Z" />
  </svg>
);

interface Props {
  aba: ReactNode;
  cor?: keyof typeof CORES;
  className?: string;
  children: ReactNode;
}

/** Painel em forma de pasta, com a aba inclinada do logotipo original. */
export function Pasta({ aba, cor = "painel", className = "", children }: Props) {
  const c = CORES[cor];
  return (
    <section>
      <div className="flex h-11">
        <h2 className={`flex items-center rounded-tl-3xl pl-6 pr-1 font-bold ${c.aba}`}>{aba}</h2>
        <RampaAba className={`-ml-px h-11 w-12 shrink-0 ${c.rampa}`} />
      </div>
      <div className={`-mt-px rounded-3xl rounded-tl-none p-5 sm:p-8 ${c.corpo} ${className}`}>
        {children}
      </div>
    </section>
  );
}
