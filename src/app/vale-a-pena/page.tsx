import type { Metadata } from "next";
import { ValeAPena } from "@/components/ValeAPena";

export const metadata: Metadata = {
  title: "Qual streaming vale a pena assinar?",
  description: "Descubra qual assinatura cobre mais títulos da sua lista e quanto custa cada um.",
};

export default function PaginaValeAPena() {
  return (
    <div className="miolo pt-10">
      <h1 className="titulo max-w-3xl text-5xl">Qual streaming vale a pena assinar?</h1>
      <p className="mb-8 mt-3 max-w-prose text-suave">
        A conta usa os títulos que você marcou em “Quero ver”. O que importa aqui é quanto cada
        assinatura acrescenta para você, e não o tamanho do catálogo.
      </p>
      <ValeAPena />
    </div>
  );
}
