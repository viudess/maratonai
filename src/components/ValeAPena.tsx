"use client";

import Link from "next/link";
import {
  calcularCobertura,
  MAX_ITENS_COBERTURA,
  type ItemCobertura,
  type LinhaCobertura,
} from "@/lib/domain/cobertura";
import { plural, reais } from "@/lib/domain/formato";
import { refDe } from "@/lib/domain/types";
import { definirPreco } from "@/lib/store/estado";
import { useApi } from "@/lib/store/usar-api";
import { atualizar, useEstado } from "@/lib/store/usar-estado";
import { Aviso, Carregando, FalhaDeConexao } from "./Aviso";
import { LogoPlataforma } from "./LogoPlataforma";
import { Pasta } from "./Pasta";
import { ListaRetratil, TextoRetratil } from "./Retratil";

const titulos = (n: number) => plural(n, "título", "títulos");

export function ValeAPena() {
  const estado = useEstado();
  const queroVer = estado?.lista.filter((i) => i.situacao === "quero") ?? [];
  const analisados = queroVer.slice(0, MAX_ITENS_COBERTURA);
  const { consulta, repetir } = useApi<ItemCobertura[]>(
    analisados.length ? `/api/disponibilidade?itens=${analisados.map(refDe).sort().join(",")}` : null,
  );

  if (!estado) return <Carregando texto="Abrindo sua lista…" />;
  if (analisados.length === 0) {
    return (
      <Aviso titulo="Sua lista ainda está vazia">
        <p>Marque alguns filmes e séries como “Quero ver” e a gente faz a conta.</p>
        <Link href="/buscar" className="botao botao-roxo mt-5">
          Buscar títulos
        </Link>
      </Aviso>
    );
  }
  if (consulta.situacao === "erro") return <FalhaDeConexao repetir={repetir} />;
  if (consulta.situacao === "carregando") return <Carregando texto="Conferindo os catálogos…" />;

  const r = calcularCobertura(consulta.dados, estado.plataformas, estado.precos);
  const nomes = new Map(analisados.map((i) => [refDe(i), i.nome]));
  const listar = (refs: string[]) => refs.map((ref) => nomes.get(ref)).join(", ");

  return (
    <div className="space-y-12">
      <Pasta aba="Nossa recomendação" cor="roxo">
        {r.melhorEscolha ? (
          <>
            <p className="titulo max-w-3xl text-4xl sm:text-5xl">
              {r.melhorEscolha.plataforma.nome} acrescenta {titulos(r.melhorEscolha.novos.length)} da
              sua lista
            </p>
            <div className="mt-4">
              <TextoRetratil assunto="títulos que ela acrescenta" sobreCor>
                {listar(r.melhorEscolha.novos)}.
              </TextoRetratil>
            </div>
            {r.melhorDupla && (
              <p className="mt-4 max-w-prose">
                Se couber mais de uma, a melhor dupla é{" "}
                <strong>
                  {r.melhorDupla.plataformas[0].nome} e {r.melhorDupla.plataformas[1].nome}
                </strong>
                , com {titulos(r.melhorDupla.novos.length)}.
              </p>
            )}
          </>
        ) : (
          <p className="titulo max-w-3xl text-4xl sm:text-5xl">
            {r.jaCobertos.length > 0
              ? "Você não precisa de mais nenhuma assinatura para esta lista"
              : "Nenhum título da sua lista está em assinatura agora"}
          </p>
        )}
        <div className="mt-6 border-t border-white/30 pt-4">
          <TextoRetratil assunto="títulos fora das assinaturas" className="sm:max-w-none" sobreCor>
            {`Você já pode ver ${r.jaCobertos.length} de ${titulos(r.total)}.`}
            {r.semAssinatura.length > 0 &&
              ` Fora das assinaturas no momento: ${listar(r.semAssinatura)}.`}
          </TextoRetratil>
        </div>
      </Pasta>

      {r.linhas.length > 0 && (
        <section>
          <h2 className="titulo text-3xl">Comparação das assinaturas</h2>
          <p className="mb-5 mt-2 max-w-prose text-suave">
            Informe a mensalidade para ver quanto sai cada título. Os preços mudam com frequência,
            então confira no site de cada serviço.
          </p>
          <ListaRetratil total={r.linhas.length} assunto="assinaturas" className="space-y-3">
            {r.linhas.map((l) => (
              <Linha key={l.plataforma.chave} linha={l} total={r.total} preco={estado.precos[l.plataforma.chave]} />
            ))}
          </ListaRetratil>
        </section>
      )}

      <p className="text-sm text-suave">
        {queroVer.length > analisados.length &&
          `A conta usa os ${MAX_ITENS_COBERTURA} títulos mais recentes da lista. `}
        {estado.plataformas.length === 0 && (
          <>
            <Link href="/meus-streamings" className="text-lilas underline">
              Marque o que você já assina
            </Link>{" "}
            para a conta ficar certa.{" "}
          </>
        )}
        Disponibilidade no Brasil por JustWatch.
      </p>
    </div>
  );
}

function Linha({ linha: l, total, preco }: { linha: LinhaCobertura; total: number; preco?: number }) {
  return (
    <li className="grid items-center gap-x-6 gap-y-4 rounded-2xl bg-painel p-4 md:grid-cols-[15rem_1fr_9rem_8rem]">
      <div className="flex items-center gap-3">
        <LogoPlataforma plataforma={l.plataforma} />
        <span className="leading-tight">
          <span className="font-semibold">{l.plataforma.nome}</span>
          {l.jaAssina && <span className="block text-sm text-verde">Você já assina</span>}
        </span>
      </div>
      <div>
        <p className="mb-1.5 text-sm">
          Tem {l.titulos.length} de {total}
          {!l.jaAssina && l.novos.length !== l.titulos.length && (
            <span className="text-suave">, {l.novos.length === 1 ? "1 novo" : `${l.novos.length} novos`} para você</span>
          )}
        </p>
        <div className="h-2.5 overflow-hidden rounded-full bg-painel-2" aria-hidden="true">
          <div
            className={`h-full rounded-full ${l.jaAssina ? "bg-verde" : "bg-lilas"}`}
            style={{ width: `${(l.titulos.length / total) * 100}%` }}
          />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <span aria-hidden="true">R$</span>
        <span className="sr-only">Mensalidade de {l.plataforma.nome} em reais</span>
        <input
          type="number"
          inputMode="decimal"
          min={0}
          step="0.01"
          placeholder="por mês"
          defaultValue={preco}
          // Ao sair do campo, e não a cada tecla: o preço pode mudar a ordem das linhas.
          onBlur={(e) => {
            const valor = e.target.valueAsNumber;
            atualizar((s) => definirPreco(s, l.plataforma.chave, Number.isNaN(valor) ? null : valor));
          }}
          className="campo"
        />
      </label>
      <p className="text-sm">
        {l.custoPorTitulo !== null ? (
          <>
            <strong className="block text-lg">{reais(l.custoPorTitulo)}</strong>
            <span className="text-suave">{l.jaAssina ? "por título" : "por título novo"}</span>
          </>
        ) : null}
      </p>
    </li>
  );
}
