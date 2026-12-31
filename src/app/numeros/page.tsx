import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { connection } from "next/server";
import { Suspense } from "react";
import { Aviso, Carregando } from "@/components/Aviso";
import { bancoConfigurado, comoCampos, redis } from "@/lib/banco";
import { porcento, somar, ultimosDias, type Totais } from "@/lib/domain/metricas";

export const metadata: Metadata = { title: "Números do site", robots: { index: false } };

const DIAS = 30;

export default function PaginaNumeros() {
  return (
    <div className="miolo max-w-3xl pt-5 lg:pt-10">
      <h1 className="titulo text-3xl sm:text-5xl">Números do site</h1>
      <p className="mb-8 mt-3 max-w-prose text-suave">
        Últimos {DIAS} dias. Cada ação conta uma vez por visita, sem identificar ninguém. Quem pede
        ao navegador para não ser medido fica de fora.
      </p>
      <Suspense fallback={<Carregando texto="Somando…" />}>
        <Numeros />
      </Suspense>
    </div>
  );
}

async function totais(dias: string[]): Promise<Totais> {
  "use cache: remote";
  cacheLife("minutes");
  return somar((await redis(...dias.map((d) => ["HGETALL", `metricas:${d}`]))).map(comoCampos));
}

async function Numeros() {
  await connection();
  if (!bancoConfigurado()) {
    return (
      <Aviso titulo="As métricas ainda não estão ligadas">
        <p>Falta conectar o banco de dados. O passo a passo está no README do projeto.</p>
      </Aviso>
    );
  }
  const t = await totais(ultimosDias(new Date(), DIAS));
  return (
    <div className="space-y-10">
      <Tabela
        nome="Do quiz até onde assistir"
        linhas={[
          ["Começaram o quiz", t["quiz-comecou"], ""],
          ["Terminaram o quiz", t["quiz-terminou"], porcento(t["quiz-terminou"], t["quiz-comecou"])],
          ["Depois abriram um título", t["quiz-onde"], porcento(t["quiz-onde"], t["quiz-comecou"])],
        ]}
        base="de quem começou"
      />
      <Tabela
        nome="Grupos"
        linhas={[
          ["Criaram um grupo", t["grupo-criado"], ""],
          ["Entraram por convite", t["grupo-entrou"], ""],
          ["Viram um match", t["grupo-match"], ""],
        ]}
      />
      <Tabela
        nome="No site todo"
        linhas={[
          ["Visitas", t.visita, ""],
          ["Viram onde assistir a um título", t["onde-assistir"], porcento(t["onde-assistir"], t.visita)],
          ["Abriram os links para assistir", t["abriu-links"], porcento(t["abriu-links"], t.visita)],
          ["Arrastaram cartas na seleção", t.descobrir, porcento(t.descobrir, t.visita)],
        ]}
        base="das visitas"
      />
    </div>
  );
}

function Tabela({
  nome,
  linhas,
  base,
}: {
  nome: string;
  linhas: [rotulo: string, total: number, parte: string][];
  base?: string;
}) {
  return (
    <table className="w-full text-left">
      <caption className="titulo mb-3 text-left text-3xl">{nome}</caption>
      <tbody>
        {linhas.map(([rotulo, total, parte]) => (
          <tr key={rotulo} className="border-t border-linha">
            <th scope="row" className="py-3 pr-4 font-normal">
              {rotulo}
            </th>
            <td className="w-20 py-3 text-right text-xl font-bold tabular-nums">
              {total.toLocaleString("pt-BR")}
            </td>
            <td className="w-32 py-3 pl-4 text-right text-sm text-suave sm:w-44">
              {parte && `${parte} ${parte.endsWith("%") ? base : ""}`}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
