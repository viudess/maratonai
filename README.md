# Maratonaí

Ajuda quem não sabe o que assistir e mostra em qual streaming está, com os catálogos do Brasil.

![Página inicial do Maratonaí, com o carrossel de pastas aberto em um filme](docs/inicio.png)

## O problema

Quem assina vários streamings perde tempo em duas etapas: decidir o que ver e descobrir onde está. E paga por serviços sem saber se eles têm o que quer assistir. O Maratonaí trata as três coisas:

| Pergunta da pessoa | O que o site oferece |
| --- | --- |
| O que eu vejo hoje? | Quiz de quatro perguntas, com três sugestões e o motivo de cada uma |
| E se eu quiser só ir passando? | Cartas com sinopse e streaming: direita guarda, esquerda passa, para cima compara |
| E quando é mais gente? | Um link para o grupo: cada pessoa arrasta as mesmas cartas e, quando todos gostam, dá match |
| Onde está? | Assinatura, grátis, aluguel e compra no Brasil, com destaque para o que ela já assina |
| Qual assinatura vale a pena? | Quanto cada serviço acrescenta à lista dela e quanto custa por título |

![Uma carta da página Descobrir, com sinopse, nota e streamings do filme](docs/descobrir.jpg)

Quem dá notas ao que já viu ganha uma lista "Para você", com o motivo de cada indicação. Também tem busca com filtros, página de cada título com trailer, elenco e temporadas, lista pessoal com notas, sorteio e comparação de até quatro títulos.

## Decisões de produto

- **Assinatura se mede pelo que acrescenta.** O ranking conta só os títulos da lista que a pessoa ainda não consegue ver. Um catálogo enorme que repete o que ela já tem não ajuda.
- **Preço é informado por quem usa.** Mensalidades mudam o tempo todo, e um valor desatualizado levaria a uma decisão errada.
- **Poucos votos não vencem muitos.** A nota usada nas sugestões é uma média bayesiana.
- **Com crianças, o que falta conta contra.** Título sem classificação indicativa informada não é sugerido.
- **Sem cadastro.** Lista, notas e streamings ficam no navegador. O grupo só pede um apelido, e tudo dele é apagado 7 dias depois do último voto.
- **Quem abriu o convite e não votou não trava o grupo.** O match considera quem já começou a votar. Ninguém vê quem votou contra.
- **Medir sem vigiar.** O site conta quantas visitas terminam o quiz e chegam a "Onde assistir", e guarda só o total do dia. O resultado fica em `/numeros`.

## Como foi feito

Next.js 16 (App Router), React 19, TypeScript e Tailwind CSS 4. Testes com Vitest e Playwright.

```
src/
  lib/domain/   regras do negócio, em funções puras e testadas
  lib/tmdb/     acesso ao TMDB, só no servidor, com cache
  lib/store/    dados da pessoa, salvos no navegador
  app/          páginas e rotas de API
  components/   interface
tests/
  unidade/      regras, mapeamento dos dados e estado
  e2e/          jornadas completas, contra um TMDB e um Redis falsos
```

- A chave do TMDB nunca chega ao navegador: as páginas e as rotas `/api` consultam o catálogo pelo servidor.
- As respostas do TMDB ficam em cache por horas, para a página abrir rápido e respeitar os limites da API.
- O grupo usa um Redis: cada voto é um campo separado, então votos ao mesmo tempo não se perdem. As telas consultam o grupo a cada 3 segundos, menos quando ele está parado, e nunca com a página escondida.
- As rotas de API validam a entrada com Zod e limitam a quantidade de itens.
- O TMDB separa um serviço do seu plano com anúncios. O site junta os dois, porque para quem assina é a mesma coisa.
- Os testes de ponta a ponta usam um servidor que imita o TMDB e aplica os filtros, e outro que imita o Redis, então rodam sem internet e sem chave.

## Rodar no seu computador

Precisa do Node.js 22 ou mais novo.

```bash
npm install
cp .env.example .env.local   # depois, preencha TMDB_API_TOKEN
npm run dev
```

O token é gratuito: crie uma conta no [TMDB](https://www.themoviedb.org/signup) e copie o "API Read Access Token" em [Configurações > API](https://www.themoviedb.org/settings/api).

```bash
npm run lint
npm run typecheck
npm test
npm run build && npm run test:e2e   # na primeira vez: npx playwright install chromium
```

## Publicar na Vercel

1. Entre na [Vercel](https://vercel.com/signup) com a sua conta do GitHub.
2. [Importe este repositório](https://vercel.com/new). A Vercel reconhece o Next.js sozinha.
3. Em **Environment Variables**, crie `TMDB_API_TOKEN` com o token do TMDB.
4. Clique em **Deploy**.

### Ligar os grupos e as métricas

Sem banco de dados, o site funciona normalmente e só esconde esses dois recursos. Para ligar:

1. Instale o [Upstash for Redis](https://vercel.com/marketplace/upstash/upstash-kv) pela Vercel, no plano gratuito.
2. Conecte o banco ao projeto. A Vercel cria `KV_REST_API_URL` e `KV_REST_API_TOKEN` sozinha.
3. Faça um novo deploy.

### Atualizar

Cada envio à branch `main` publica uma versão nova. Se mudar uma variável depois, faça um novo deploy para ela valer. Com domínio próprio, defina também `SITE_URL`.

## Créditos

Este produto usa a API do [TMDB](https://www.themoviedb.org), mas não é endossado nem certificado pelo TMDB. Os dados de onde assistir são da [JustWatch](https://www.justwatch.com/br). O uso gratuito da API do TMDB vale para projetos não comerciais.

É a evolução do [cinema-app](https://github.com/viudess/cinema-app), de onde vieram o roxo, o verde e a pasta do logotipo.
