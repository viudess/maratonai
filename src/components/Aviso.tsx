import type { ReactNode } from "react";

export function Aviso({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="rounded-3xl border-2 border-dashed border-linha px-6 py-10 text-center">
      <p className="titulo text-2xl">{titulo}</p>
      {children && <div className="mx-auto mt-3 max-w-prose text-suave">{children}</div>}
    </div>
  );
}

export function FalhaDeConexao({ repetir }: { repetir: () => void }) {
  return (
    <Aviso titulo="Não conseguimos carregar agora">
      <p>O catálogo não respondeu. Tente de novo em instantes.</p>
      <button type="button" onClick={repetir} className="botao botao-linha mt-5 text-texto">
        Tentar de novo
      </button>
    </Aviso>
  );
}

export const Carregando = ({ texto }: { texto: string }) => (
  <p role="status" className="py-10 text-center text-suave">
    {texto}
  </p>
);
