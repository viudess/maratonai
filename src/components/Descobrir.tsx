"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FaCodeCompare } from "react-icons/fa6";
import { refDe, type Carta } from "@/lib/domain/types";
import { medir } from "@/lib/medir";
import { decidir, decididos, desfazer, MAX_DUVIDA, type Voto } from "@/lib/store/estado";
import { atualizar, useEstado } from "@/lib/store/usar-estado";
import { Aviso, Carregando, FalhaDeConexao } from "./Aviso";
import { Baralho } from "./Baralho";
import { CamposFiltro, FILTRO_INICIAL } from "./FiltroCartas";

const NOMES: Record<Voto, string> = { nao: "Passar", super: "Comparar", sim: "Quero ver" };
const MINIMO = 4;

export function Descobrir() {
  const estado = useEstado();
  const [filtro, setFiltro] = useState(FILTRO_INICIAL);
  if (!estado) return <Carregando texto="Embaralhando…" />;

  const minhas = filtro.soMeus ? [...estado.plataformas].sort() : [];
  const consulta = new URLSearchParams({ tipo: filtro.tipo, plataformas: minhas.join(",") });
  if (filtro.genero) consulta.set("genero", filtro.genero);

  return (
    <>
      <div className="mx-auto mb-5 grid max-w-xl grid-cols-2 gap-x-3 lg:mb-7">
        <CamposFiltro filtro={filtro} mudar={setFiltro} temStreamings={estado.plataformas.length > 0} />
      </div>
      <Fila key={consulta.toString()} consulta={consulta.toString()} />
    </>
  );
}

function Fila({ consulta }: { consulta: string }) {
  const estado = useEstado();
  const [{ cartas, paginas, fim }, setMonte] = useState<{
    cartas: Carta[];
    paginas: number;
    fim: boolean;
  }>({ cartas: [], paginas: 0, fim: false });
  const [falhou, setFalhou] = useState(false);
  const [historico, setHistorico] = useState<Carta[]>([]);
  const [cheia, setCheia] = useState(false);

  const fora = estado ? decididos(estado) : new Set<string>();
  const restantes = cartas.filter((c) => !fora.has(refDe(c)));
  const proxima = !falhou && !fim && restantes.length < MINIMO ? paginas + 1 : null;

  useEffect(() => {
    if (!proxima) return;
    const controle = new AbortController();
    fetch(`/api/descobrir?${consulta}&pagina=${proxima}`, { signal: controle.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const novas = (await r.json()) as { cartas: Carta[]; fim: boolean };
        setMonte((m) => {
          const tem = new Set(m.cartas.map(refDe));
          return {
            cartas: [...m.cartas, ...novas.cartas.filter((c) => !tem.has(refDe(c)))],
            paginas: proxima,
            fim: novas.fim,
          };
        });
      })
      .catch(() => {
        if (!controle.signal.aborted) setFalhou(true);
      });
    return () => controle.abort();
  }, [consulta, proxima]);

  if (!estado) return null;
  if (restantes.length === 0 && falhou) return <FalhaDeConexao repetir={() => setFalhou(false)} />;
  if (restantes.length === 0 && !fim) return <Carregando texto="Embaralhando…" />;

  function escolher(carta: Carta, voto: Voto) {
    const semVaga = voto === "super" && (estado?.duvida.length ?? 0) >= MAX_DUVIDA;
    setCheia(semVaga);
    if (semVaga) return false;
    medir("descobrir");
    atualizar((e) => decidir(e, carta, voto, Date.now()));
    setHistorico((h) => [...h, carta]);
    // Uma falha anterior pode ter sido passageira.
    setFalhou(false);
    return true;
  }

  function voltar() {
    const ultima = historico.at(-1);
    if (!ultima) return;
    atualizar((e) => desfazer(e, ultima));
    setHistorico((h) => h.slice(0, -1));
    setCheia(false);
  }

  return (
    <>
      <Baralho
        cartas={restantes}
        decidir={escolher}
        desfazer={historico.length ? voltar : undefined}
        nomes={NOMES}
        IconeSuper={FaCodeCompare}
        vazio={
          <Aviso titulo="Você viu todas as cartas">
            <p>Troque o tipo, o gênero ou os streamings para embaralhar outras.</p>
          </Aviso>
        }
      />
      {estado.duvida.length > 0 && (
        <p className="mt-2 text-center" role={cheia ? "alert" : undefined}>
          {cheia && `A comparação já tem ${MAX_DUVIDA} títulos. Tire um para pôr outro. `}
          <Link href="/comparar" className="inline-flex min-h-11 items-center gap-2 font-semibold text-verde hover:underline">
            <FaCodeCompare aria-hidden="true" /> Ver comparação ({estado.duvida.length})
          </Link>
        </p>
      )}
    </>
  );
}
