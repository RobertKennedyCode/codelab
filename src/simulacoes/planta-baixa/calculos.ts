/** Planta baixa: posições em quadradinhos de 0,5 m. x cresce para a direita, y para o fundo da tela (para baixo). */
export const CELULA = 0.5; // metros
export interface Sala { largura: number; comprimento: number } // em quadradinhos
export type Nome = 'cama' | 'guarda' | 'mesa' | 'cadeira' | 'sofa' | 'tapete';
export interface Movel { nome: Nome; x: number; y: number; girado: boolean; na: boolean }

export const CATALOGO_MOVEIS: Record<Nome, { rotulo: string; c: number; l: number; altura: number; cor: string }> = {
  cama: { rotulo: 'Cama', c: 3, l: 4, altura: 0.5, cor: '#74c0fc' },
  guarda: { rotulo: 'Guarda-roupa', c: 3, l: 1, altura: 2, cor: '#c8965a' },
  mesa: { rotulo: 'Mesa', c: 2, l: 2, altura: 0.75, cor: '#ffd43b' },
  cadeira: { rotulo: 'Cadeira', c: 1, l: 1, altura: 0.45, cor: '#ff8787' },
  sofa: { rotulo: 'Sofá', c: 4, l: 2, altura: 0.8, cor: '#b197fc' },
  tapete: { rotulo: 'Tapete', c: 4, l: 3, altura: 0, cor: '#8ce99a' },
};

/** Largura e comprimento ocupados, já considerando o giro de 90°. */
export function ocupa(m: Movel) {
  const { c, l } = CATALOGO_MOVEIS[m.nome];
  return m.girado ? { c: l, l: c } : { c, l };
}

/** Mantém o móvel dentro das paredes. */
export function encaixar(m: Movel, sala: Sala): Movel {
  const { c, l } = ocupa(m);
  return { ...m, x: Math.min(sala.largura - c, Math.max(0, Math.round(m.x))), y: Math.min(sala.comprimento - l, Math.max(0, Math.round(m.y))) };
}

const sobrepoe = (a: { x: number; y: number; c: number; l: number }, b: typeof a) => a.x < b.x + b.c && b.x < a.x + a.c && a.y < b.y + b.l && b.y < a.y + a.l;
const area = (m: Movel) => ({ x: m.x, y: m.y, ...ocupa(m) });

/** Porta de 1 m na parede de baixo; abre para dentro. */
export const porta = (sala: Sala) => ({ x: 1, y: sala.comprimento - 2, c: 2, l: 2 });
/** Janela de 1,5 m no meio da parede de cima. */
export const janela = (sala: Sala) => ({ x: Math.floor((sala.largura - 3) / 2), c: 3 });

/** Problemas da arrumação; o tapete pode ficar embaixo dos outros. */
export function conflitos(moveis: Movel[], sala: Sala) {
  const solidos = moveis.filter((m) => m.na && m.nome !== 'tapete');
  const batem = solidos.some((a, i) => solidos.slice(i + 1).some((b) => sobrepoe(area(a), area(b))));
  const naPorta = solidos.some((m) => sobrepoe(area(m), porta(sala)));
  return { batem, naPorta };
}

export const metros = (q: number) => q * CELULA;
export const areaDaSala = (s: Sala) => metros(s.largura) * metros(s.comprimento);
export const perimetroDaSala = (s: Sala) => 2 * (metros(s.largura) + metros(s.comprimento));
export const texto = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 2 });

export const encostado = (m: Movel, sala: Sala) => {
  const { c, l } = ocupa(m);
  return m.x === 0 || m.y === 0 || m.x + c === sala.largura || m.y + l === sala.comprimento;
};
