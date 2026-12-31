/**
 * Imita as rotas do TMDB que o site usa, com títulos inventados.
 * Aplica os filtros de verdade, para os testes pegarem parâmetros errados.
 */
import { createServer } from "node:http";

const PLATAFORMAS = [
  [8, "Netflix"],
  [1796, "Netflix Standard with Ads"],
  [119, "Amazon Prime Video"],
  [337, "Disney Plus"],
  [1899, "HBO Max"],
  [307, "Globoplay"],
  [300, "Pluto TV"],
  [3, "Google Play Movies"],
].map(([provider_id, provider_name], i) => ({
  provider_id,
  provider_name,
  logo_path: `/logo-${provider_id}.jpg`,
  display_priorities: { BR: i },
}));
const plataforma = (id) => PLATAFORMAS.find((p) => p.provider_id === id);

// [id, nome, ano, gêneros, minutos, nota, votos, classificação, assinatura, grátis]
const FILMES = [
  [1, "O Último Farol", 2024, [18, 9648], 118, 8.1, 5200, "14", [8, 1796]],
  [2, "Risada Geral", 2023, [35], 92, 7.8, 3100, "12", [119]],
  [3, "Férias com a Vovó", 2022, [35, 10751], 88, 7.6, 2400, "L", [337]],
  [4, "Noite Sem Lua", 2025, [27, 53], 101, 7.2, 1800, "16", [8]],
  [5, "A Cidade Submersa", 2021, [878, 12], 142, 8.4, 9100, "12", [1899]],
  [6, "Dois Cafés", 2020, [10749, 35], 95, 7.4, 1500, "10", [119, 307]],
  [7, "O Robô Jardineiro", 2024, [16, 10751, 35], 84, 8.0, 4000, "L", [337]],
  [8, "Cartas do Sertão", 2019, [18, 36], 124, 7.9, 900, "12", [307]],
  [9, "Fuga em Alto-Mar", 2023, [28, 12], 110, 7.0, 2700, "14", [], [300]],
  [10, "O Colecionador de Mapas", 2018, [99, 36], 89, 7.7, 600, "L", [8]],
  [11, "Sem Streaming", 2025, [18], 105, 7.1, 700, "14", []],
  [12, "Piada Interna", 2021, [35], 90, 7.5, 2000, "14", [8]],
  [13, "Trote de Calouro", 2020, [35], 93, 6.9, 1100, "14", [8]],
  [14, "Um Voto Só", 2025, [35], 94, 10, 101, "14", [8]],
  [15, "O Casamento do Ano", 2022, [35, 10749], 97, 7.3, 2100, "12", [119]],
];
const SERIES = [
  [1, "Bairro dos Ipês", 2022, [35], 28, 8.2, 1900, "12", [307]],
  [2, "Protocolo Zero", 2023, [80, 18], 52, 8.6, 6000, "16", [8]],
  [3, "Além da Órbita", 2021, [10765], 48, 8.3, 4100, "12", [1899]],
  [4, "Turma do Quintal", 2024, [10762, 16], 12, 7.9, 800, "L", [337]],
  [5, "A Herança", 2020, [18], 45, 8.0, 3000, "14", [119]],
];

const montar = (tipo) => ([id, nome, ano, generos, minutos, nota, votos, classificacao, assinatura, gratis = []]) => ({
  tipo, id, nome, ano, generos, minutos, nota, votos, classificacao, assinatura, gratis,
});
const TITULOS = [...FILMES.map(montar("movie")), ...SERIES.map(montar("tv"))];

const resumo = (t) => ({
  id: t.id,
  media_type: t.tipo,
  ...(t.tipo === "movie"
    ? { title: t.nome, release_date: `${t.ano}-05-10` }
    : { name: t.nome, first_air_date: `${t.ano}-05-10` }),
  overview: `${t.nome} acompanha pessoas comuns diante de uma escolha que muda tudo, em uma história sobre amizade, coragem e recomeço.`,
  poster_path: `/poster-${t.tipo}-${t.id}.jpg`,
  backdrop_path: `/fundo-${t.tipo}-${t.id}.jpg`,
  vote_average: t.nota,
  vote_count: t.votos,
  popularity: t.votos / 10,
  genre_ids: t.generos,
});

const onde = (t) => ({
  results: {
    BR: {
      link: `https://www.themoviedb.org/${t.tipo}/${t.id}/watch?locale=BR`,
      ...(t.assinatura.length && { flatrate: t.assinatura.map(plataforma) }),
      ...(t.gratis.length && { ads: t.gratis.map(plataforma) }),
      ...(t.tipo === "movie" && { rent: [plataforma(3)], buy: [plataforma(3)] }),
    },
  },
});

const detalhe = (t) => {
  const { genre_ids, ...base } = resumo(t);
  return {
    ...base,
    genres: genre_ids.map((id) => ({ id, name: NOMES[id] ?? "Outro" })),
    credits: {
      cast: ["Ana Prado", "Beto Lima", "Cida Reis", "Davi Nunes", "Eva Rocha", "Fábio Sá"].map((name, i) => ({
        id: i + 1, name, character: `Personagem ${i + 1}`, profile_path: null,
      })),
      crew: [{ name: "Elza Moura", job: "Director" }],
    },
    videos: { results: [{ key: "abc123", site: "YouTube", type: "Trailer", official: true, iso_639_1: "pt" }] },
    recommendations: pagina(TITULOS.filter((o) => o.tipo === t.tipo && o !== t), 1),
    "watch/providers": onde(t),
    ...(t.tipo === "movie"
      ? {
          runtime: t.minutos,
          release_dates: { results: [{ iso_3166_1: "BR", release_dates: [{ certification: t.classificacao }] }] },
        }
      : {
          episode_run_time: [t.minutos],
          created_by: [{ name: "Elza Moura" }],
          content_ratings: { results: [{ iso_3166_1: "BR", rating: t.classificacao }] },
          seasons: [1, 2].map((n) => ({
            season_number: n, name: `Temporada ${n}`, episode_count: 8, air_date: `${t.ano + n - 1}-05-10`,
          })),
        }),
  };
};

const NOMES = {
  12: "Aventura", 16: "Animação", 18: "Drama", 27: "Terror", 28: "Ação", 35: "Comédia", 36: "História",
  53: "Thriller", 80: "Crime", 99: "Documentário", 878: "Ficção científica", 9648: "Mistério",
  10749: "Romance", 10751: "Família", 10762: "Infantil", 10765: "Sci-Fi & Fantasy",
};

const POR_PAGINA = 20;
const pagina = (titulos, n) => ({
  page: n,
  total_pages: Math.max(1, Math.ceil(titulos.length / POR_PAGINA)),
  results: titulos.slice((n - 1) * POR_PAGINA, n * POR_PAGINA).map(resumo),
});

const IDADES = ["L", "10", "12", "14", "16", "18"];

function descobrir(tipo, p) {
  const ids = (nome) => p.get(nome)?.split("|").map(Number);
  const numero = (nome) => (p.has(nome) ? Number(p.get(nome)) : undefined);
  const generos = ids("with_genres");
  const servicos = ids("with_watch_providers");
  const ano = numero("primary_release_year") ?? numero("first_air_date_year");
  const [campo] = p.get("sort_by").split(".");
  return TITULOS.filter(
    (t) =>
      t.tipo === tipo &&
      (!generos || t.generos.some((g) => generos.includes(g))) &&
      (!servicos || [...t.assinatura, ...t.gratis].some((s) => servicos.includes(s))) &&
      (!p.has("with_watch_monetization_types") || t.assinatura.length + t.gratis.length > 0) &&
      (!ano || t.ano === ano) &&
      t.nota >= (numero("vote_average.gte") ?? 0) &&
      t.votos >= (numero("vote_count.gte") ?? 0) &&
      t.minutos <= (numero("with_runtime.lte") ?? Infinity) &&
      (!p.has("certification.lte") ||
        IDADES.indexOf(t.classificacao) <= IDADES.indexOf(p.get("certification.lte"))),
  ).sort((a, b) =>
    campo === "vote_average" ? b.nota - a.nota : campo.endsWith("date") ? b.ano - a.ano : b.votos - a.votos,
  );
}

function responder(caminho, p) {
  const n = Number(p.get("page") ?? 1);
  if (caminho === "/trending/all/week") return pagina(TITULOS, n);
  if (caminho.startsWith("/watch/providers/")) return { results: PLATAFORMAS };
  const lista = /^\/(discover|search)\/(movie|tv|multi)$/.exec(caminho);
  if (lista?.[1] === "discover") return pagina(descobrir(lista[2], p), n);
  if (lista) {
    if (p.get("query") === "falhar") return undefined;
    const texto = p.get("query").toLowerCase();
    const achados = TITULOS.filter(
      (t) => (lista[2] === "multi" || t.tipo === lista[2]) && t.nome.toLowerCase().includes(texto),
    );
    const resposta = pagina(achados, n);
    if (lista[2] === "multi") resposta.results.push({ id: 99, media_type: "person", name: "Pessoa" });
    return resposta;
  }
  const um = /^\/(movie|tv)\/(\d+)(\/watch\/providers)?$/.exec(caminho);
  const titulo = um && TITULOS.find((t) => t.tipo === um[1] && t.id === Number(um[2]));
  if (!titulo) return null;
  return um[3] ? onde(titulo) : detalhe(titulo);
}

createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const json = (status, corpo) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(corpo));
  };
  const caminho = url.pathname.replace(/^\/3/, "");
  if (caminho === "/saude") return json(200, {});
  if (req.headers.authorization !== "Bearer token-de-teste") return json(401, {});
  if (url.searchParams.get("language") !== "pt-BR") return json(400, {});
  const corpo = responder(caminho, url.searchParams);
  if (corpo === undefined) return json(500, {});
  return corpo === null ? json(404, {}) : json(200, corpo);
}).listen(Number(process.env.PORT ?? 3101));
