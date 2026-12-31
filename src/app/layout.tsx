import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { Cabecalho } from "@/components/Cabecalho";
import { Medir } from "@/components/Medir";
import { Rodape } from "@/components/Rodape";
import { DESCRICAO, URL_SITE } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });

export const metadata: Metadata = {
  metadataBase: new URL(URL_SITE),
  title: { default: "Maratonaí: o que assistir e onde", template: "%s | Maratonaí" },
  description: DESCRICAO,
  openGraph: { siteName: "Maratonaí", locale: "pt_BR", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#0b0912" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={archivo.variable}>
      <body className="flex min-h-dvh flex-col">
        <a href="#conteudo" className="botao botao-roxo sr-only z-30 focus:not-sr-only focus:fixed focus:left-4 focus:top-3">
          Pular para o conteúdo
        </a>
        <Cabecalho />
        <Medir evento="visita" />
        <main id="conteudo" className="flex-1">
          {children}
        </main>
        <Rodape />
      </body>
    </html>
  );
}
