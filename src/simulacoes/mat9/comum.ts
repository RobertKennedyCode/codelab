/** Peças comuns às simulações de Matemática do 9º ano. */
import { svg } from '../../base/dom';
import { arrastavel, preverObservarExplicar, type Pergunta, type Ponto } from '../../base/interacao';
import { secao } from '../../base/palco/palco';
import './mat9.css';

export { fracaoSvg, pintar, tx } from '../mat6/svg';

/** Número em português, com o sinal de menos tipográfico. */
export const num = (v: number, casas = 2) => (Math.abs(v) < 0.5 * 10 ** -casas ? 0 : v).toLocaleString('pt-BR', { maximumFractionDigits: casas }).replace('-', '−');
export const reais = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const fundo = (cor: string) => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${cor}"/>`;
export const cartao = (x: number, y: number, w: number, h: number, borda = '#767c99', cor = '#fff') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${cor}" stroke="${borda}" stroke-width="3"/>`;
export const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Prever, observar e explicar numa seção recolhível; `reiniciar` volta à previsão. */
export function previsao(pergunta: Pergunta, aoObservar: () => void, rotulo = 'Observar') {
  const poe = preverObservarExplicar(rotulo, aoObservar);
  poe.definir(pergunta);
  return { secao: secao('Prever e observar', false, poe.caixa), reiniciar: () => poe.definir(pergunta) };
}

/** Ponto arrastável (mouse, toque e setas), criado uma vez só para não perder o foco. */
export function alca(cena: SVGSVGElement, rotulo: string, aoArrastar: (p: Ponto) => void, aoMover: (dx: number, dy: number) => void, cor = '#ffd43b') {
  const g = svg('g', { class: 'alca' }, svg('circle', { r: 26, class: 'foco' }), svg('circle', { r: 13, fill: cor, stroke: '#14182b', 'stroke-width': 3 }));
  const rotular = arrastavel(cena, g, { rotulo, aoArrastar, aoMover });
  return {
    g,
    /** Põe a alça no lugar e, se quiser, atualiza o nome lido pelo leitor de tela. */
    em(x: number, y: number, nome?: string) {
      g.setAttribute('transform', `translate(${x} ${y})`);
      if (nome) rotular(`${nome}. Arraste ou use as setas.`);
    },
    visivel(sim: boolean) {
      g.setAttribute('display', sim ? 'inline' : 'none');
    },
  };
}
