import type { Metadata } from "next";
import Link from "next/link";
import { MeusStreamings } from "@/components/MeusStreamings";

export const metadata: Metadata = {
  title: "Meus streamings",
  description: "Marque os streamings que você assina e veja primeiro o que já pode assistir.",
};

export default function PaginaStreamings() {
  return (
    <div className="miolo pt-10">
      <h1 className="titulo text-5xl">Meus streamings</h1>
      <p className="mb-8 mt-3 max-w-prose text-suave">
        Marque o que você assina. O quiz, a página inicial e a conta de assinaturas passam a
        considerar só isso. A escolha fica salva neste navegador.
      </p>
      <MeusStreamings />
      <Link href="/vale-a-pena" className="botao botao-linha mt-10">
        Ver se vale a pena assinar mais algum
      </Link>
    </div>
  );
}
