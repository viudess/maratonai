import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { FaPlay, FaStar } from "react-icons/fa6";
import { duracao, nota, plural } from "@/lib/domain/formato";
import { lerRef, type TipoMidia, type TituloDetalhado } from "@/lib/domain/types";
import { chaveConfigurada } from "@/lib/tmdb/cliente";
import { detalhes } from "@/lib/tmdb/catalogo";
import { LinkComparacao } from "./BarraComparacao";
import { BotaoDuvida, BotoesLista, MinhaNota } from "./AcoesTitulo";
import { Poster } from "./Cartao";
import { Catalogo } from "./Catalogo";
import { Fileira } from "./Fileira";
import { Imagem, urlImagem } from "./Imagem";
import { OndeAssistir, OndeResumo } from "./OndeAssistir";
import { ListaRetratil, TextoRetratil } from "./Retratil";

const buscar = cache(async (tipo: TipoMidia, id: string) => {
  const ref = lerRef(`${tipo}-${id}`);
  return ref && detalhes(ref.tipo, ref.id);
});

export async function metadadosDoTitulo(tipo: TipoMidia, id: string): Promise<Metadata> {
  if (!chaveConfigurada()) return {};
  // Se o catálogo falhar, quem mostra o erro é a página.
  const t = await buscar(tipo, id).catch(() => null);
  if (!t) return {};
  const nome = t.ano ? `${t.nome} (${t.ano})` : t.nome;
  return {
    title: `Onde assistir ${nome}`,
    description: t.sinopse.slice(0, 160) || `Veja em qual streaming está ${nome}.`,
    openGraph: t.fundo ? { images: [urlImagem(t.fundo, 1280)] } : undefined,
  };
}

export function PaginaTitulo({ tipo, id }: { tipo: TipoMidia; id: string }) {
  return (
    <Catalogo
      conteudo={async () => {
        const titulo = await buscar(tipo, id);
        if (!titulo) notFound();
        return <Detalhes t={titulo} />;
      }}
    />
  );
}

function Detalhes({ t }: { t: TituloDetalhado }) {
  const resumo = { tipo: t.tipo, id: t.id, nome: t.nome, ano: t.ano, poster: t.poster };
  const fatos = [
    t.tipo === "filme" ? "Filme" : "Série",
    t.ano,
    t.duracao && (t.tipo === "filme" ? duracao(t.duracao) : `episódios de ${duracao(t.duracao)}`),
    t.temporadas.length > 0 && plural(t.temporadas.length, "temporada", "temporadas"),
    t.generos.join(", "),
  ].filter(Boolean);

  return (
    <>
      {t.fundo && (
        <div className="relative aspect-video overflow-hidden sm:aspect-auto sm:h-96" aria-hidden="true">
          <Imagem tipo="fundo" caminho={t.fundo} alt="" sizes="100vw" prioridade className="size-full object-cover object-[50%_25%]" />
          <div className="absolute inset-0 bg-linear-to-t from-fundo to-fundo/20" />
        </div>
      )}
      <div className={`miolo space-y-9 sm:space-y-14 ${t.fundo ? "relative -mt-10 sm:-mt-40" : "pt-10"}`}>
        <div className="grid gap-x-5 gap-y-4 sm:gap-y-7 sm:grid-cols-[16rem_1fr] sm:gap-x-10">
          {/* No celular, a imagem grande do topo já apresenta o título. */}
          <div className={`sm:row-span-2 ${t.fundo ? "max-sm:hidden" : "max-sm:w-36"}`}>
            <Poster titulo={t} sizes="(min-width: 40rem) 16rem, 7rem" prioridade />
          </div>
          <div className="self-end">
            <h1 className="titulo text-4xl sm:text-6xl">{t.nome}</h1>
            {t.nomeOriginal && t.nomeOriginal !== t.nome && (
              <p className="mt-2 text-suave max-sm:text-sm">Título original: {t.nomeOriginal}</p>
            )}
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 max-sm:text-sm">
              {t.classificacao && <Classificacao valor={t.classificacao} />}
              <span>{fatos.join(" · ")}</span>
            </p>
          </div>
          <div className="flex flex-col gap-4 sm:gap-6">
            {t.votos > 0 && (
              <p className="flex items-center gap-2 max-sm:order-1">
                <FaStar className="text-verde" aria-hidden="true" />
                <strong className="text-xl">{nota(t.nota)}</strong>
                <span className="text-suave">
                  de 10, com {t.votos.toLocaleString("pt-BR")} {t.votos === 1 ? "voto" : "votos"} no TMDB
                </span>
              </p>
            )}
            <div className="max-sm:order-4">
            <TextoRetratil assunto="sinopse" className="leading-relaxed sm:text-lg">
              {t.sinopse || "Ainda não há sinopse em português."}
            </TextoRetratil>
            </div>
            {t.autoria.length > 0 && (
              <p className="text-suave max-sm:order-5">
                {t.tipo === "filme" ? "Direção" : "Criação"}:{" "}
                <span className="text-texto">{t.autoria.join(", ")}</span>
              </p>
            )}
            <div className="order-2 sm:hidden">
              <OndeResumo onde={t.disponibilidade} />
            </div>
            <div className="acoes max-sm:order-3">
              {t.trailer && (
                <a
                  href={`https://www.youtube.com/watch?v=${encodeURIComponent(t.trailer)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="botao botao-roxo"
                >
                  <FaPlay aria-hidden="true" /> <span>
                    <span className="max-sm:sr-only">Ver </span>
                    <span className="inline-block max-sm:first-letter:uppercase">trailer</span>
                  </span>
                </a>
              )}
              <BotoesLista titulo={resumo} />
              <BotaoDuvida titulo={resumo} />
              <div className="acoes-nota">
                <span className="text-sm text-suave sm:hidden">Sua nota</span>
                <MinhaNota titulo={resumo} />
              </div>
            </div>
            <div className="empty:hidden max-sm:order-3">
              <LinkComparacao />
            </div>
          </div>
        </div>

        <OndeAssistir onde={t.disponibilidade} />

        {t.temporadas.length > 0 && (
          <section>
            <h2 className="titulo mb-3 text-2xl sm:mb-4 sm:text-3xl">Temporadas</h2>
            <ListaRetratil total={t.temporadas.length} assunto="temporadas" className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
              {t.temporadas.map((s) => (
                <li key={s.numero} className="flex justify-between gap-4 border-b border-linha py-3">
                  <span className="font-semibold">{s.nome}</span>
                  <span className="shrink-0 text-suave">
                    {plural(s.episodios, "episódio", "episódios")}
                    {s.ano ? `, ${s.ano}` : ""}
                  </span>
                </li>
              ))}
            </ListaRetratil>
          </section>
        )}

        {t.elenco.length > 0 && (
          <section>
            <h2 className="titulo mb-3 text-2xl sm:mb-4 sm:text-3xl">Elenco</h2>
            <ListaRetratil total={t.elenco.length} assunto="elenco" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {t.elenco.map((p) => (
                <li key={p.id} className="flex items-center gap-3">
                  <span className="size-14 shrink-0 overflow-hidden rounded-xl bg-painel-2">
                    {p.foto && (
                      <Imagem tipo="foto" caminho={p.foto} alt="" sizes="3.5rem" className="size-full object-cover" />
                    )}
                  </span>
                  <span className="leading-tight">
                    <span className="font-semibold">{p.nome}</span>
                    {p.papel && <span className="mt-0.5 block text-sm text-suave">{p.papel}</span>}
                  </span>
                </li>
              ))}
            </ListaRetratil>
          </section>
        )}

        <Fileira nome="Se você gostou deste" titulos={t.parecidos} />
      </div>
    </>
  );
}

export function Classificacao({ valor }: { valor: string }) {
  const livre = valor.endsWith("L");
  return (
    <span className="rounded-md bg-texto px-2 py-0.5 text-sm font-bold text-fundo">
      {livre ? "Livre" : `${valor.replace("A", "")} anos`}
    </span>
  );
}
