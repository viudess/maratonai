import type { Metadata } from "next";
import Link from "next/link";
import { AbasStreamings } from "@/components/AbasStreamings";
import { MeusStreamings } from "@/components/MeusStreamings";

export const metadata: Metadata = {
  title: "Meus streamings",
  description: "Marque os streamings que você assina e veja primeiro o que já pode assistir.",
};

export default function PaginaStreamings() {
  return (
    <div className="miolo pt-5 lg:pt-10">
      <AbasStreamings atual="/meus-streamings" />
      <h1 className="titulo text-3xl sm:text-5xl">Meus streamings</h1>
      <p className="mb-5 mt-2 sm:mb-8 sm:mt-3 max-w-prose text-suave">
        Marque o que você assina, e o site mostra primeiro o que já dá para ver. A escolha fica
        salva neste navegador.
      </p>
      <MeusStreamings />
      <Link href="/vale-a-pena" className="botao botao-linha mt-10 max-lg:hidden">
        Ver se vale a pena assinar mais algum
      </Link>
    </div>
  );
}
