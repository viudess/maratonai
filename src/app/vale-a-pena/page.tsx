import type { Metadata } from "next";
import { AbasStreamings } from "@/components/AbasStreamings";
import { ValeAPena } from "@/components/ValeAPena";

export const metadata: Metadata = {
  title: "Qual streaming vale a pena assinar?",
  description: "Descubra qual assinatura cobre mais títulos da sua lista e quanto custa cada um.",
};

export default function PaginaValeAPena() {
  return (
    <div className="miolo pt-5 lg:pt-10">
      <AbasStreamings atual="/vale-a-pena" />
      <h1 className="titulo max-w-3xl text-3xl sm:text-5xl">Qual streaming vale a pena assinar?</h1>
      <p className="mb-6 mt-2 sm:mb-8 sm:mt-3 max-w-prose text-suave">
        A conta usa os títulos que você marcou em “Quero ver”. O que importa aqui é quanto cada
        assinatura acrescenta para você, e não o tamanho do catálogo.
      </p>
      <ValeAPena />
    </div>
  );
}
