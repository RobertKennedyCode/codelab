/** Peças comuns às simulações de Matemática do 8º ano. */
import { el, svg } from '../../base/dom';
import { arrastavel, preverObservarExplicar, type Pergunta, type Ponto } from '../../base/interacao';
import { secao } from '../../base/palco/palco';
import { botao } from '../../base/controles';
import '../mat6/mat6.css';
import './mat8.css';

export { pintar, tx } from '../mat6/svg';

/** Número com vírgula decimal e separador de milhar. */
export const num = (v: number, casas = 4) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas });

/** Fundo liso com uma trama discreta de pontos, como papel de caderno. */
export const fundo = (cor: string) => `<defs><pattern id="mat8-trama" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="20" cy="20" r="2.200" fill="#7f8cbf" opacity=".28"/></pattern></defs><rect x="-2000" y="-2000" width="5000" height="5000" fill="${cor}"/><rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#mat8-trama)"/>`;

/** Cartão branco de fundo para um trecho do desenho. */
export const cartao = (x: number, y: number, w: number, h: number, borda = '#adb5bd') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#fff" stroke="${borda}" stroke-width="3"/>`;

/** Seção "Prever e observar" com uma pergunta fixa. */
export function previsao(pergunta: Pergunta, aoObservar: () => void = () => {}, rotulo = 'Observar') {
  const poe = preverObservarExplicar(rotulo, aoObservar);
  const reiniciar = () => poe.definir({ ...pergunta, opcoes: [...pergunta.opcoes] });
  reiniciar();
  const caixa = secao('Prever e observar', false, poe.caixa);
  return {
    caixa,
    reiniciar() {
      reiniciar();
      caixa.open = false;
    },
  };
}

/** Puxador redondo do desenho: arrasta com o ponteiro e anda com as setas. */
export function alca(
  cena: SVGSVGElement,
  rotulo: string,
  aoArrastar: (p: Ponto) => void,
  aoMover: (dx: number, dy: number) => void,
  cor = '#ffd43b',
) {
  const g = svg('g', { class: 'alca' },
    svg('circle', { class: 'area', r: 30 }),
    svg('circle', { r: 15, fill: cor, stroke: '#14182b', 'stroke-width': 4 }));
  const rotular = arrastavel(cena, g, { rotulo, aoArrastar, aoMover });
  return {
    g,
    rotular,
    por(x: number, y: number, visivel = true) {
      g.setAttribute('transform', `translate(${x} ${y})`);
      g.setAttribute('display', visivel ? 'inline' : 'none');
    },
  };
}

/** Fileira de botões. */
export const fileira = (...itens: Array<[string, () => void]>) =>
  el('div', { class: 'numeros' }, ...itens.map(([texto, acao]) => botao(texto, acao, 'opcional')));

/** Lista suspensa com rótulo. */
export function lista<T extends string>(rotulo: string, itens: Array<[T, string]>, aoEscolher: (v: T) => void) {
  const entrada = el('select', {}, ...itens.map(([v, t]) => el('option', { value: v }, t)));
  entrada.addEventListener('change', () => aoEscolher(entrada.value as T));
  return {
    caixa: el('label', { class: 'campo' }, rotulo, entrada),
    definir: (v: T) => (entrada.value = v),
  };
}

export const nota = (texto: string) => el('p', { class: 'explicacao' }, texto);

export const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
export const arredondar = (v: number, passo: number) => Math.round(v / passo) * passo;
