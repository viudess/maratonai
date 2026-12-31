import type { Evento } from "@/lib/domain/metricas";

const CHAVE = "maratonai:medidos";

/**
 * Conta um acontecimento no máximo uma vez por visita. Não envia nenhum
 * identificador e respeita quem pede ao navegador para não ser medido.
 */
export function medir(evento: Evento) {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (nav.doNotTrack === "1" || nav.globalPrivacyControl) return;
  try {
    const feitos = jaMedidos();
    if (feitos.includes(evento)) return;
    sessionStorage.setItem(CHAVE, [...feitos, evento].join(","));
  } catch {
    // Sem armazenamento não dá para evitar repetição: melhor não contar.
    return;
  }
  fetch("/api/metricas", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ evento }),
    keepalive: true,
  })
    // Sem ler a resposta, o navegador mantém o pedido em aberto.
    .then((r) => r.text())
    .catch(() => {});
}

export const jaMedidos = () => (sessionStorage.getItem(CHAVE) ?? "").split(",").filter(Boolean);
