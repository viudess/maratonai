# Maratonaí

Ajuda quem não sabe o que assistir e mostra em qual streaming está, com os catálogos do Brasil.

![Página inicial do Maratonaí, com a pergunta "O que você quer sentir hoje?"](docs/inicio.png)

<sub>A imagem usa os títulos fictícios dos testes.</sub>

## O problema

Quem assina vários streamings perde tempo em duas etapas: decidir o que ver e descobrir onde está. E paga por serviços sem saber se eles têm o que quer assistir. O Maratonaí trata as três coisas:

| Pergunta da pessoa | O que o site oferece |
| --- | --- |
| O que eu vejo hoje? | Quiz de quatro perguntas, com três sugestões e o motivo de cada uma |
| Onde está? | Assinatura, grátis, aluguel e compra no Brasil, com destaque para o que ela já assina |
| Qual assinatura vale a pena? | Quanto cada serviço acrescenta à lista dela e quanto custa por título |

Também tem busca com filtros, página de cada título com trailer, elenco e temporadas, lista pessoal com notas, sorteio e comparação de até quatro títulos.

## Decisões de produto

- **Assinatura se mede pelo que acrescenta.** O ranking conta só os títulos da lista que a pessoa ainda não consegue ver. Um catálogo enorme que repete o que ela já tem não ajuda.
- **Preço é informado por quem usa.** Mensalidades mudam o tempo todo, e um valor desatualizado levaria a uma decisão errada.
- **Poucos votos não vencem muitos.** A nota usada nas sugestões é uma média bayesiana.
- **Com crianças, o que falta conta contra.** Título sem classificação indicativa informada não é sugerido.
- **Sem cadastro.** Lista, notas e streamings ficam no navegador. Menos atrito para começar e nenhum dado pessoal para guardar.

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
  e2e/          jornadas completas, contra um TMDB falso
```

- A chave do TMDB nunca chega ao navegador: as páginas e as rotas `/api` consultam o catálogo pelo servidor.
- As respostas do TMDB ficam em cache por horas, para a página abrir rápido e respeitar os limites da API.
- As rotas de API validam a entrada com Zod e limitam a quantidade de itens.
- O TMDB separa um serviço do seu plano com anúncios. O site junta os dois, porque para quem assina é a mesma coisa.
- Os testes de ponta a ponta usam um servidor que imita o TMDB e aplica os filtros, então rodam sem internet e sem chave.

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

Cada envio à branch `main` publica uma versão nova. Se mudar uma variável depois, faça um novo deploy para ela valer. Com domínio próprio, defina também `SITE_URL`.

## Créditos

Este produto usa a API do [TMDB](https://www.themoviedb.org), mas não é endossado nem certificado pelo TMDB. Os dados de onde assistir são da [JustWatch](https://www.justwatch.com/br). O uso gratuito da API do TMDB vale para projetos não comerciais.

É a evolução do [cinema-app](https://github.com/viudess/cinema-app), de onde vieram o roxo, o verde e a pasta do logotipo.
