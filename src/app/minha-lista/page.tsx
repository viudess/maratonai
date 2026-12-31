import type { Metadata } from "next";
import { MinhaLista } from "@/components/MinhaLista";

export const metadata: Metadata = { title: "Minha lista", robots: { index: false } };

export default function PaginaLista() {
  return (
    <div className="miolo pt-10">
      <h1 className="titulo mb-6 text-5xl">Minha lista</h1>
      <MinhaLista />
    </div>
  );
}
