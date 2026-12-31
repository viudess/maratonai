"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { FaCheck, FaHeart, FaLink, FaShareNodes } from "react-icons/fa6";
import {
  DIAS_DO_GRUPO,
  juntarNomes,
  MAX_PESSOAS,
  type Grupo,
  type Preferido,
} from "@/lib/domain/grupo";
import { caminhoDe, refDe, type Carta } from "@/lib/domain/types";
import { medir } from "@/lib/medir";
import { entrarNoGrupo, esquecerGrupo, type Voto } from "@/lib/store/estado";
import { useApi } from "@/lib/store/usar-api";
import { atualizar, useEstado } from "@/lib/store/usar-estado";
import { enviar, FalhaApi, useGrupo } from "@/lib/store/usar-grupo";
import { Aviso, Carregando, FalhaDeConexao } from "./Aviso";
import { Baralho } from "./Baralho";
import { Poster } from "./Cartao";
import { CampoApelido, useEnvio } from "./CriarGrupo";
import { LogoPlataforma } from "./LogoPlataforma";
import { Pasta } from "./Pasta";
import { ListaRetratil } from "./Retratil";

const NOMES: Record<Voto, string> = { nao: "Passar", super: "Quero muito", sim: "Topo ver" };

export function SalaGrupo() {
  const { codigo } = useParams<{ codigo: string }>();
  const estado = useEstado();
  if (!estado) return <Carregando texto="Abrindo o grupo…" />;
  const pessoa = estado.grupos.find((g) => g.codigo === codigo)?.pessoa ?? null;
  return <Sala key={`${codigo}:${pessoa}`} codigo={codigo} pessoa={pessoa} />;
}

function Sala({ codigo, pessoa }: { codigo: string; pessoa: string | null }) {
  const { grupo, erro, setGrupo, repetir } = useGrupo(codigo, pessoa);

  if (erro?.status === 404 || erro?.status === 503) {
    return (
      <Aviso titulo={erro.message}>
        <p>Os grupos ficam abertos por {DIAS_DO_GRUPO} dias depois do último voto.</p>
        <Link
          href="/grupo"
          onClick={() => atualizar((e) => esquecerGrupo(e, codigo))}
          className="botao botao-roxo mt-5"
        >
          Criar outro grupo
        </Link>
      </Aviso>
    );
  }
  if (erro) return <FalhaDeConexao repetir={repetir} />;
  if (!grupo) return <Carregando texto="Abrindo o grupo…" />;
  // Sem senha, ou com uma que o banco não conhece mais.
  if (!pessoa || !grupo.pessoas.some((p) => p.eu)) return <Entrada codigo={codigo} grupo={grupo} />;
  return <Votacao codigo={codigo} pessoa={pessoa} grupo={grupo} setGrupo={setGrupo} />;
}

function Entrada({ codigo, grupo }: { codigo: string; grupo: Grupo }) {
  const { enviando, erro, aoEnviar } = useEnvio(async (nome) => {
    const { pessoa } = await enviar<{ pessoa: string }>(`/api/grupo/${codigo}/entrar`, { nome });
    medir("grupo-entrou");
    atualizar((e) => entrarNoGrupo(e, { codigo, pessoa, entrouEm: Date.now() }));
  });
  const quem = juntarNomes(grupo.pessoas);
  return (
    <div className="mx-auto max-w-2xl">
      <Pasta aba="Convite" cor="roxo">
        <h1 className="titulo text-4xl sm:text-6xl">
          {quem} {grupo.pessoas.length === 1 ? "quer" : "querem"} escolher o que ver com você
        </h1>
        <p className="mb-6 mt-4 text-lg">
          Cada pessoa arrasta as mesmas {grupo.titulos.length} cartas. Quando todo mundo gosta do
          mesmo título, dá match, e o site mostra onde assistir.
        </p>
        <form onSubmit={aoEnviar} className="space-y-5">
          <CampoApelido />
          <button
            type="submit"
            disabled={enviando}
            className="botao min-h-12 bg-white px-6 text-[#2b0072] hover:bg-verde disabled:opacity-70"
          >
            {enviando ? "Entrando…" : "Entrar no grupo"}
          </button>
          <p role="alert" className="font-semibold empty:hidden">
            {erro}
          </p>
        </form>
      </Pasta>
    </div>
  );
}

function Votacao({
  codigo,
  pessoa,
  grupo,
  setGrupo,
}: {
  codigo: string;
  pessoa: string;
  grupo: Grupo;
  setGrupo: (grupo: Grupo) => void;
}) {
  const { consulta, repetir } = useApi<Carta[]>(`/api/cartas?itens=${grupo.titulos.join(",")}`);
  // Votos ainda a caminho do servidor. null é um voto sendo desfeito.
  const [pendentes, setPendentes] = useState<Record<string, Voto | null>>({});
  const [historico, setHistorico] = useState<string[]>([]);
  const [falha, setFalha] = useState("");
  // Ao abrir a página, os matches antigos não disparam a comemoração de novo.
  const [vistos, setVistos] = useState(() => grupo.matches.map((m) => m.titulo));

  if (consulta.situacao === "erro") return <FalhaDeConexao repetir={repetir} />;
  if (consulta.situacao === "carregando") return <Carregando texto="Separando as cartas…" />;

  const cartas = consulta.dados;
  const carta = new Map(cartas.map((c) => [refDe(c), c]));
  const meus = { ...grupo.meus, ...pendentes };
  const restantes = cartas.filter((c) => !meus[refDe(c)]);
  const novo = grupo.matches.find((m) => !vistos.includes(m.titulo) && carta.has(m.titulo));
  const sozinho = grupo.pessoas.length === 1;

  async function mandar(titulo: string, voto: Voto | null) {
    setPendentes((p) => ({ ...p, [titulo]: voto }));
    setFalha("");
    try {
      setGrupo(await enviar<Grupo>(`/api/grupo/${codigo}/voto`, { pessoa, titulo, voto }));
    } catch (e) {
      setFalha(
        e instanceof FalhaApi
          ? e.message
          : "O último voto não chegou. Confira sua internet e vote de novo.",
      );
    } finally {
      setPendentes((p) => {
        const resto = { ...p };
        delete resto[titulo];
        return resto;
      });
    }
  }

  const ultimo = historico.at(-1);
  return (
    <>
      <h1 className="sr-only">Escolher em grupo</h1>
      {novo && (
        <Match
          key={novo.titulo}
          carta={carta.get(novo.titulo)!}
          grupo={grupo}
          fechar={() => setVistos((v) => [...v, novo.titulo])}
        />
      )}
      <div className="mx-auto mb-3 flex min-h-11 max-w-248 flex-wrap items-center justify-between gap-x-3 gap-y-3 sm:mb-5 sm:gap-x-6">
        <ul
          className="flex min-w-0 gap-2 max-sm:flex-[1_1_8rem] max-sm:overflow-x-auto max-sm:whitespace-nowrap max-sm:[scrollbar-width:none] sm:flex-wrap"
          aria-label="Pessoas no grupo">
          {grupo.pessoas.map((p, i) => (
            <li key={i} className="flex items-center gap-2 rounded-xl bg-painel px-3 py-1.5 text-sm">
              <strong>{p.eu ? "Você" : p.nome}</strong>
              <span className="text-suave">
                {p.votos >= grupo.titulos.length ? (
                  <>
                    <FaCheck className="inline text-verde" aria-hidden="true" /> terminou
                  </>
                ) : (
                  `${p.votos} de ${grupo.titulos.length}`
                )}
              </span>
            </li>
          ))}
        </ul>
        {!sozinho && grupo.pessoas.length < MAX_PESSOAS && <Convidar />}
      </div>
      {sozinho && (
        <div className="mx-auto mb-3 flex max-w-248 flex-wrap items-center justify-between gap-4 rounded-3xl bg-roxo p-5 max-sm:gap-2 max-sm:rounded-2xl max-sm:p-3 sm:mb-7">
          <p className="max-w-xl max-sm:flex-[1_1_8rem]">
            <strong className="block leading-tight sm:text-lg">Chame quem vai assistir com você</strong>
            <span className="max-sm:sr-only">
              Mande o link do grupo. Enquanto a pessoa não chega, você já pode ir votando.
            </span>
          </p>
          <Convidar destaque />
        </div>
      )}
      {/* O convite ocupa parte da tela: a carta desconta essa altura no celular, com folga para o texto quebrar em três linhas. */}
      <div className={sozinho ? "max-sm:[--fora:23.75rem]" : ""}>
      <Baralho
        cartas={restantes}
        nomes={NOMES}
        IconeSuper={FaHeart}
        decidir={(c, voto) => {
          setHistorico((h) => [...h, refDe(c)]);
          mandar(refDe(c), voto);
          return true;
        }}
        desfazer={
          ultimo && !(ultimo in pendentes)
            ? () => {
                setHistorico((h) => h.slice(0, -1));
                setVistos((v) => v.filter((t) => t !== ultimo));
                mandar(ultimo, null);
              }
            : undefined
        }
        vazio={
          <Aviso titulo="Você votou em todas as cartas">
            <p>
              {sozinho
                ? "Agora falta chamar alguém para o grupo."
                : "Esta página se atualiza sozinha conforme o grupo vota."}
            </p>
          </Aviso>
        }
      />
      </div>
      <p role="alert" className="mt-3 text-center font-semibold empty:hidden">
        {falha}
      </p>
      <Placar
        titulo="Deu match"
        itens={grupo.matches}
        carta={carta}
        total={grupo.pessoas.filter((p) => p.votos > 0).length}
      />
      <Placar
        titulo="Quase lá"
        itens={grupo.quase}
        carta={carta}
        total={grupo.pessoas.filter((p) => p.votos > 0).length}
      />
    </>
  );
}

function Convidar({ destaque }: { destaque?: boolean }) {
  const [situacao, setSituacao] = useState<"" | "copiado" | "manual">("");
  async function compartilhar() {
    const url = location.href;
    // No celular, abre a lista de aplicativos; no computador, copia o link.
    if (matchMedia("(pointer: coarse)").matches && navigator.share) {
      try {
        await navigator.share({ title: "Maratonaí", text: "Bora escolher o que assistir?", url });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setSituacao("copiado");
    } catch {
      setSituacao("manual");
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={compartilhar}
        className={`botao ${destaque ? "bg-white text-[#2b0072] hover:bg-verde" : "botao-linha"}`}
      >
        {situacao === "copiado" ? <FaLink aria-hidden="true" /> : <FaShareNodes aria-hidden="true" />}
        {situacao === "copiado" ? "Link copiado" : "Convidar"}
      </button>
      <span role="status" className="sr-only">
        {situacao === "copiado" && "Link copiado"}
      </span>
      {situacao === "manual" && (
        <input
          readOnly
          aria-label="Link do grupo"
          value={location.href}
          onFocus={(e) => e.target.select()}
          className="campo w-72 max-w-full"
        />
      )}
    </div>
  );
}

function Match({ carta, grupo, fechar }: { carta: Carta; grupo: Grupo; fechar: () => void }) {
  return (
    <dialog
      ref={(el) => {
        if (el && !el.open) {
          el.showModal();
          medir("grupo-match");
        }
      }}
      onClose={fechar}
      aria-labelledby="match"
      className="m-auto w-[min(34rem,100%-2rem)] rounded-3xl bg-verde p-5 text-[#04150c] backdrop:bg-fundo/85 sm:p-7"
    >
      {/* No celular, o pôster vai em cima e encolhe em telas baixas, para os botões caberem. */}
      <div className="grid gap-5 max-sm:text-center sm:grid-cols-[10rem_1fr]">
        <div className="max-sm:mx-auto max-sm:w-[clamp(5rem,(100dvh-31rem)/1.5,12rem)]">
          <Poster titulo={carta} sizes="12rem" prioridade />
        </div>
        <div>
          <h2 id="match" className="titulo text-4xl sm:text-5xl">
            Deu match!
          </h2>
          <p className="mt-2 text-lg font-semibold">
            {juntarNomes(grupo.pessoas.filter((p) => p.votos > 0))} querem ver {carta.nome}
          </p>
          <ul className="mt-4 flex flex-col gap-2 max-sm:items-center" aria-label="Onde assistir">
            {carta.onde.slice(0, 3).map((p) => (
              <li key={p.chave} className="flex items-center gap-2 text-left font-semibold">
                <LogoPlataforma plataforma={p} className="size-8" /> {p.nome}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <form method="dialog" className="mt-6 flex flex-wrap gap-3 max-sm:flex-col">
        <Link href={caminhoDe(carta)} className="botao bg-fundo text-texto hover:bg-painel-2">
          Ver onde assistir
        </Link>
        <button className="botao border-[1.5px] border-[#04150c]/50 hover:border-[#04150c]">
          Continuar escolhendo
        </button>
      </form>
    </dialog>
  );
}

function Placar({
  titulo,
  itens,
  carta,
  total,
}: {
  titulo: string;
  itens: Preferido[];
  carta: Map<string, Carta>;
  total: number;
}) {
  const visiveis = itens.flatMap((i) => {
    const c = carta.get(i.titulo);
    return c ? [{ ...i, c }] : [];
  });
  if (visiveis.length === 0) return null;
  return (
    <section aria-label={titulo} className="mx-auto mt-10 max-w-248">
      <h2 className="titulo mb-4 text-3xl">{titulo}</h2>
      <ListaRetratil total={Math.min(visiveis.length, 10)} assunto={titulo.toLowerCase()} className="grid gap-3 sm:grid-cols-2">
        {visiveis.slice(0, 10).map(({ c, gostaram, supers }) => (
          <li key={refDe(c)}>
            <Link
              href={caminhoDe(c)}
              className="grid h-full grid-cols-[4.5rem_1fr] items-center gap-4 rounded-2xl border-2 border-transparent bg-painel p-3 hover:border-verde"
            >
              <Poster titulo={c} sizes="4.5rem" />
              <span>
                <strong className="titulo block text-2xl">{c.nome}</strong>
                <span className="mt-1 block text-sm text-suave">
                  {gostaram} de {total} querem ver
                  {supers > 0 && `, ${supers} ${supers === 1 ? "quer" : "querem"} muito`}
                </span>
                <span className="mt-1 block text-sm font-semibold">
                  {c.onde.slice(0, 3).map((p) => p.nome).join(", ")}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ListaRetratil>
    </section>
  );
}
