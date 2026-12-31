import type { Metadata } from "next";
import { Comparacao } from "@/components/Comparacao";

export const metadata: Metadata = { title: "Comparar títulos", robots: { index: false } };

export default function PaginaComparar() {
  return (
    <div className="miolo pt-10">
      <h1 className="titulo mb-6 text-5xl">Na dúvida entre estes</h1>
      <Comparacao />
    </div>
  );
}
