type RGB = [number, number, number];

export interface CorPasta {
  fundo: string;
  texto: string;
}

const CLARO: RGB = [255, 255, 255];
const ESCURO: RGB = [11, 9, 18];
/** Mínimo da WCAG para texto comum. */
const CONTRASTE = 4.5;
const FAIXAS = 24;

/**
 * Cor que domina a imagem, em pixels RGB seguidos.
 * Preto, branco e cinza só vencem se quase não houver outra cor: cenas de
 * cinema têm muita sombra, e quase toda pasta sairia preta.
 */
export function corPredominante(pixels: ArrayLike<number>): RGB {
  const faixas = Array.from({ length: FAIXAS }, () => ({ peso: 0, soma: [0, 0, 0] as RGB }));
  const neutro: RGB = [0, 0, 0];
  const total = Math.floor(pixels.length / 3);
  let coloridos = 0;

  for (let i = 0; i < total; i++) {
    const cor: RGB = [pixels[i * 3], pixels[i * 3 + 1], pixels[i * 3 + 2]];
    cor.forEach((v, c) => (neutro[c] += v / total));
    const { matiz, croma } = medir(cor);
    if (croma < 0.12) continue;
    coloridos++;
    const faixa = faixas[Math.floor((matiz / 360) * FAIXAS) % FAIXAS];
    faixa.peso += croma;
    cor.forEach((v, c) => (faixa.soma[c] += v * croma));
  }
  if (coloridos < total * 0.05) return neutro;

  // Junta cada faixa às vizinhas, para um tom na divisa não perder por estar repartido.
  const grupos = faixas.map((f, i) => {
    const trio = [faixas[(i + FAIXAS - 1) % FAIXAS], f, faixas[(i + 1) % FAIXAS]];
    const peso = trio.reduce((s, x) => s + x.peso, 0);
    return {
      peso,
      cor: [0, 1, 2].map((c) => trio.reduce((s, x) => s + x.soma[c], 0) / peso) as RGB,
    };
  });
  return grupos.reduce((a, b) => (b.peso > a.peso ? b : a)).cor;
}

/** Ajusta o tom para a pasta se destacar do fundo da página e o texto ser legível nela. */
export function corDaPasta(cor: RGB): CorPasta {
  // A média de muitos pixels sai apagada: um pouco mais de cor devolve o tom que se vê na imagem.
  let fundo = saturar(cor, 1.25);
  for (let i = 0; i < 40 && luminancia(fundo) < 0.045; i++) fundo = misturar(fundo, CLARO, 0.04);
  const texto = contraste(fundo, CLARO) >= CONTRASTE ? CLARO : ESCURO;
  for (let i = 0; i < 40 && contraste(fundo, texto) < CONTRASTE; i++) {
    fundo = misturar(fundo, CLARO, 0.04);
  }
  return { fundo: hex(fundo), texto: hex(texto) };
}

function medir([r, g, b]: RGB) {
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  const setor =
    d === 0 ? 0 : max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { matiz: (setor * 60 + 360) % 360, croma: d / 255 };
}

const misturar = (a: RGB, b: RGB, quanto: number) =>
  a.map((v, i) => v + (b[i] - v) * quanto) as RGB;

function saturar(cor: RGB, quanto: number) {
  const cinza = (Math.max(...cor) + Math.min(...cor)) / 2;
  return cor.map((v) => Math.min(255, Math.max(0, cinza + (v - cinza) * quanto))) as RGB;
}

function luminancia(cor: RGB) {
  const [r, g, b] = cor.map((v) => {
    const x = v / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a: RGB, b: RGB) {
  const [maior, menor] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (maior + 0.05) / (menor + 0.05);
}

const hex = (cor: RGB) =>
  `#${cor.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
