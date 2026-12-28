/** Desenho das peças da montagem livre, com os terminais em x = ±60. */
import type { Peca, Tipo } from './rede';

export const NOMES: Record<Tipo, string> = { pilha: 'Pilha', lampada: 'Lâmpada', chave: 'Chave', resistor: 'Resistor', amperimetro: 'Amperímetro', voltimetro: 'Voltímetro' };
export const TIPOS = Object.keys(NOMES) as Tipo[];
export const LADOS: Record<Tipo, [string, string]> = {
  pilha: ['polo negativo', 'polo positivo'],
  lampada: ['terminal esquerdo', 'terminal direito'],
  chave: ['terminal esquerdo', 'terminal direito'],
  resistor: ['terminal esquerdo', 'terminal direito'],
  amperimetro: ['terminal esquerdo', 'terminal direito'],
  voltimetro: ['terminal esquerdo', 'terminal direito'],
};

const hastes = (dentro: number, cor = '#adb5bd') =>
  `<path d="M-60 0H${-dentro}M${dentro} 0H60" stroke="#495057" stroke-width="10"/><path d="M-60 0H${-dentro}M${dentro} 0H60" stroke="${cor}" stroke-width="5"/>`;
const medidor = (cor: string) => `<rect x="-46" y="-32" width="92" height="64" rx="12" fill="${cor}" stroke="#14182b" stroke-width="2"/><rect x="-39" y="-12" width="78" height="34" rx="6" fill="#0b1f17"/>`;

/** Parte que gira junto com a peça. `forca` (0 a 1) é o brilho da lâmpada. */
export function corpo(p: Pick<Peca, 'tipo' | 'fechada'>, forca = 0) {
  const acesa = forca > 0;
  switch (p.tipo) {
    case 'pilha':
      return `${hastes(46)}<rect x="44" y="-9" width="9" height="18" rx="2" fill="#adb5bd" stroke="#14182b" stroke-width="2"/><rect x="-46" y="-25" width="91" height="50" rx="8" fill="#2b3fb8" stroke="#14182b" stroke-width="3"/><path d="M15-23.500H37a6.500 6.500 0 0 1 6.500 6.500V17a6.500 6.500 0 0 1-6.500 6.500H15z" fill="#e8590c"/><path d="M22 0h14M29-7V7M-39 0h12" stroke="#fff" stroke-width="4"/>`;
    case 'lampada':
      return `${hastes(26)}<rect x="-30" y="-9" width="60" height="22" rx="6" fill="#495057"/><rect x="-15" y="-23" width="30" height="16" fill="#adb5bd" stroke="#495057"/>
        <path d="M-14-23c0-10-16-14-16-29a30 30 0 1 1 60 0c0 15-16 19-16 29z" fill="${acesa ? '#fff3a3' : '#eef6ff'}" fill-opacity="${acesa ? 0.55 + forca * 0.45 : 0.88}" stroke="#495057" stroke-width="3"/>
        <path d="M-7-23l-6-27 7 7 6-9 6 9 7-7-6 27" fill="none" stroke="${acesa ? '#e8590c' : '#868e96'}" stroke-width="3"/>`;
    case 'chave':
      return `${hastes(30)}<rect x="-46" y="-14" width="92" height="30" rx="8" fill="#f8f9fa" stroke="#495057" stroke-width="2"/><path d="M-28 0H28" stroke="#c2410c" stroke-width="9" stroke-linecap="round" transform="${p.fechada ? '' : 'rotate(-38 -28 0)'}"/><circle cx="-28" r="7" fill="#495057"/><circle cx="28" r="7" fill="#495057"/>`;
    case 'resistor':
      return `${hastes(36)}<rect x="-42" y="-16" width="84" height="32" rx="13" fill="#e9c46a" stroke="#6b4e16" stroke-width="3"/><path d="M-20-15V15M-3-15V15M14-15V15" stroke="#7b3f00" stroke-width="7"/>`;
    default:
      return hastes(44, p.tipo === 'amperimetro' ? '#8ce99a' : '#ffd43b');
  }
}

/** Parte que fica sempre em pé: a caixa dos medidores. */
export const emPe = (tipo: Tipo) => (tipo === 'amperimetro' ? medidor('#2b8a3e') : tipo === 'voltimetro' ? medidor('#8a5a00') : '');

const traco = (d: string, largura = 5) => `<path d="${d}" fill="none" stroke="#14182b" stroke-width="${largura}" stroke-linejoin="round" stroke-linecap="round"/>`;
/** Símbolos usados nos esquemas dos livros. */
export function simbolo(p: Pick<Peca, 'tipo' | 'fechada'>, forca = 0) {
  const roda = `<circle r="27" fill="${forca > 0 ? '#fff3a3' : '#fff'}" stroke="#14182b" stroke-width="5"/>`;
  switch (p.tipo) {
    case 'pilha':
      return traco('M-60 0H-8M8 0H60') + traco('M8-30V30') + traco('M-8-15V15', 9) + traco('M26-20h14M33-27v14M-40-20h14', 3);
    case 'lampada':
      return traco('M-60 0H-27M27 0H60') + roda + traco('M-19-19 19 19M19-19-19 19');
    case 'chave':
      return traco('M-60 0H-28M28 0H60') + traco(p.fechada ? 'M-28 0H28' : 'M-28 0 20-32') + '<circle cx="-28" r="6"/><circle cx="28" r="6"/>';
    case 'resistor':
      return traco('M-60 0H-36l6-14 12 28 12-28 12 28 12-28 12 28 6-14H60');
    default:
      return traco('M-60 0H-27M27 0H60') + roda;
  }
}

/** Miniatura para o botão da caixa de peças. */
export const miniatura = (tipo: Tipo) =>
  `<svg viewBox="-68 ${tipo === 'lampada' ? -88 : -52} 136 104" aria-hidden="true">${corpo({ tipo, fechada: false })}${emPe(tipo)}${
    tipo === 'amperimetro' ? '<path d="M-9 14 0-7 9 14M-5 7H5" stroke="#fff" stroke-width="4" fill="none"/>' : tipo === 'voltimetro' ? '<path d="M-9-7 0 14 9-7" stroke="#fff" stroke-width="4" fill="none"/>' : ''}</svg>`;
