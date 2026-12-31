import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sobre o projeto",
  description: "Como o Maratonaí escolhe sugestões, de onde vêm os dados e o que ele guarda.",
};

const Secao = ({ titulo, children }: { titulo: string; children: React.ReactNode }) => (
  <section>
    <h2 className="titulo mb-3 text-3xl">{titulo}</h2>
    <div className="space-y-3 text-lg leading-relaxed">{children}</div>
  </section>
);

export default function PaginaSobre() {
  return (
    <div className="miolo pt-5 lg:pt-10">
      <div className="max-w-prose space-y-10 [&_a]:text-lilas [&_a]:underline">
        <h1 className="titulo text-3xl sm:text-5xl">Sobre o Maratonaí</h1>
        <Secao titulo="Que problema ele resolve">
          <p>
            Com tantos streamings, escolher o que ver demora, e descobrir onde está demora mais
            ainda. O Maratonaí junta as duas respostas, com os catálogos do Brasil.
          </p>
        </Secao>
        <Secao titulo="Como as sugestões são feitas">
          <p>
            Suas respostas viram filtros de gênero, duração e classificação. Os candidatos são
            ordenados pela nota, corrigida para que um título com poucos votos não passe na frente
            de um muito bem avaliado. Antes de aparecer, cada um é conferido: precisa estar em algum
            streaming e caber no tempo que você disse ter.
          </p>
          <p>
            Com crianças, só entram títulos com classificação livre ou de 10 anos. O que não tem
            classificação informada fica de fora.
          </p>
        </Secao>
        <Secao titulo="De onde vêm os dados">
          <p>
            Filmes, séries e imagens vêm do <a href="https://www.themoviedb.org">TMDB</a>. A
            disponibilidade nos streamings vem da{" "}
            <a href="https://www.justwatch.com/br">JustWatch</a>. Este produto usa a API do TMDB, mas
            não é endossado nem certificado pelo TMDB. Os catálogos mudam, então confirme no
            serviço antes de assinar.
          </p>
        </Secao>
        <Secao titulo="O que fica guardado">
          <p>
            Sua lista, suas notas e seus streamings ficam no seu navegador. Não há cadastro. Para
            gerar sugestões, o site envia ao próprio servidor os streamings
            marcados e os códigos dos títulos, sem identificar você.
          </p>
          <p>
            Nos grupos, o servidor guarda o apelido de cada pessoa e os votos dela, e apaga tudo 7
            dias depois do último voto. O grupo vê os apelidos e quantas pessoas gostaram de cada
            título, não quem votou contra. Para evitar abuso, quem cria um grupo tem o endereço de
            rede transformado em um código, que some em uma hora.
          </p>
          <p>
            O site também conta quantas visitas passam por cada etapa, como terminar o quiz. Só o
            total do dia é guardado, e quem pede ao navegador para não ser medido não é contado.
          </p>
        </Secao>
      </div>
    </div>
  );
}
