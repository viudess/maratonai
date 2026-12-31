const dominio = process.env.SITE_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const URL_SITE = dominio
  ? dominio.startsWith("http")
    ? dominio
    : `https://${dominio}`
  : "http://localhost:3000";

export const DESCRICAO =
  "Descubra o que assistir e em qual streaming está. Filmes e séries, com os catálogos do Brasil.";
