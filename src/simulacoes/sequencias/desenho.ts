/** Cenas: figuras de palitos, mesas e azulejos, com tabela e grupos coloridos. */
import { suave } from '../../base/animar';
import { tx } from '../mat6/svg';
import { EXPRESSOES, pecas, quantidade, regraEscrita, REGRAS, type Padrao } from './calculos';

const CORES = ['#e8590c', '#1864ab', '#087f5b'];
const MADEIRA = '#c98a3b';

const mesaDeTrabalho = () => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e6fcf5"/>
  ${Array.from({ length: 30 }, (_, i) => `<path d="M${-700 + i * 80} -2000V3000" stroke="#c3fae8" stroke-width="2"/>`).join('')}
  ${Array.from({ length: 16 }, (_, i) => `<path d="M-2000 ${i * 80 - 320}H3000" stroke="#c3fae8" stroke-width="2"/>`).join('')}`;

/** Figura n centrada em (500, cy). `cor` escolhe a cor de cada peça. */
function figura(p: Padrao, n: number, cy: number, corBase: (i: number) => string, chega = 1) {
  const lista = pecas(p, n);
  let s = '';
  // As peças desta figura que não estavam na anterior caem do alto, em destaque.
  const antes = n > 1 ? pecas(p, n - 1).length : 0;
  const nova = (i: number) => antes > 0 && (p === 'mesas' ? i >= lista.length - 3 && i < lista.length - 1 : i >= antes);
  const cor = (i: number) => (chega < 1 && nova(i) ? '#f03e3e' : corBase(i));
  const alto = (i: number) => (chega < 1 && nova(i) ? -(1 - suave(Math.min(1, chega * 1.5 - (i % 4) * 0.12))) * 190 : 0);
  const cair = (i: number, desenho: string) => { const y = alto(i); return y ? `<g transform="translate(0 ${y.toFixed(1)})">${desenho}</g>` : desenho; };
  if (p === 'cruz') {
    const l = Math.min(48, 268 / (2 * n + 1));
    lista.forEach((k, i) => {
      s += cair(i, `<rect x="${500 + (k.x1 - 0.5) * l + 1}" y="${cy + (k.y1 - 0.5) * l + 1}" width="${l - 2}" height="${l - 2}" rx="5" fill="${cor(i)}" stroke="#14182b" stroke-width="2"/>`);
    });
    return s;
  }
  const l = Math.min(110, 620 / (n + 0.6));
  const largura = p === 'triangulos' ? (n + 1) / 2 : n;
  const x = (v: number) => 500 + (v - largura / 2) * l;
  const y = (v: number) => cy + (v - 0.5) * l * (p === 'triangulos' ? 0.866 : 1);
  if (p === 'mesas') {
    for (let i = 0; i < n; i++) s += `<rect x="${x(i) + 2}" y="${y(0)}" width="${l - 4}" height="${l}" rx="6" fill="#d9a066" stroke="#8a5a22" stroke-width="4"/>`;
    lista.forEach((k, i) => {
      // Cada lugar é uma pessoa: a cor da roupa marca o grupo.
      const r = Math.min(22, l * 0.24);
      const pele = ['#8d5a3b', '#f1c27d', '#c68642', '#ffdbac'][(i * 7) % 4];
      s += cair(i, `<circle cx="${x(k.x1)}" cy="${y(k.y1)}" r="${r}" fill="${cor(i)}" stroke="#14182b" stroke-width="3"/><circle cx="${x(k.x1)}" cy="${y(k.y1)}" r="${r * 0.62}" fill="${pele}"/><path d="M${x(k.x1) - r * 0.62} ${y(k.y1)}a${r * 0.62} ${r * 0.62} 0 0 1 ${r * 1.24} 0q${-r * 0.62} ${-r * 0.35} ${-r * 1.24} 0z" fill="${i % 2 ? '#14182b' : '#5c3317'}"/>`);
    });
    return s;
  }
  lista.forEach((k, i) => {
    // Palito um pouco menor que o módulo, com a cabeça marcada.
    const de = { x: x(k.x1) + (x(k.x2) - x(k.x1)) * 0.06, y: y(k.y1) + (y(k.y2) - y(k.y1)) * 0.06 };
    const ate = { x: x(k.x1) + (x(k.x2) - x(k.x1)) * 0.94, y: y(k.y1) + (y(k.y2) - y(k.y1)) * 0.94 };
    s += cair(i, `<path d="M${de.x} ${de.y}L${ate.x} ${ate.y}" stroke="${cor(i)}" stroke-width="11" stroke-linecap="round"/><circle cx="${ate.x}" cy="${ate.y}" r="8" fill="#c92a2a"/>`);
  });
  return s;
}

const cartao = (y: number, texto: string, cor = '#14182b', classe = 'p') => `<rect x="160" y="${y}" width="680" height="38" rx="12" fill="#fff" opacity=".95"/>${tx(texto, 500, y + 26, classe, cor)}`;
const inteira = (p: Padrao) => (p === 'cruz' ? '#74c0fc' : p === 'mesas' ? '#ffa94d' : MADEIRA);

export const TRILHO = 356;
export function cenaFiguras(p: Padrao, n: number, mostrar: ReadonlySet<string>, chega = 1, comTrilho = false) {
  const r = REGRAS[p];
  let s = mesaDeTrabalho() + cartao(16, `${r.nome}: figura ${n}`) + figura(p, n, 200, () => inteira(p), chega);
  if (comTrilho) s += `<path d="M200 ${TRILHO}H795" stroke="#495057" stroke-width="8" stroke-linecap="round"/>${Array.from({ length: 8 }, (_, i) => `<path d="M${200 + i * 85} ${TRILHO - 9}v18" stroke="#495057" stroke-width="4"/>${tx(i + 1, 200 + i * 85, TRILHO + 36, 'p')}`).join('')}`;
  if (mostrar.has('total')) s += cartao(400, `Figura ${n}: ${quantidade(p, n)} ${r.peca}`, '#a84300');
  if (mostrar.has('tabela')) {
    s += `<rect x="160" y="446" width="680" height="76" rx="12" fill="#fff"/><path d="M160 484h680" stroke="#adb5bd" stroke-width="2"/>` + tx('figura', 205, 472, 'p') + tx(r.peca === 'cadeiras' ? 'lugares' : 'peças', 205, 510, 'p');
    for (let k = 1; k <= 8; k++) s += tx(k, 225 + k * 68, 472, 'p') + tx(k <= n ? quantidade(p, k) : '·', 225 + k * 68, 510, 'p', '#1864ab');
  }
  if (mostrar.has('recursiva')) s += cartao(528, `De uma figura para a seguinte: + ${r.passo}`, '#087f5b');
  if (mostrar.has('regra')) s += cartao(570, `Direto pelo número n da figura: ${regraEscrita(r.passo, r.inicio)}`, '#5f3dc4');
  return s;
}

export function cenaExpressoes(p: Padrao, n: number, e: number, mostrar: ReadonlySet<string>, chega = 1) {
  const exp = EXPRESSOES[p][e];
  const lista = pecas(p, n);
  const grupos = lista.map((k, i) => exp.grupo(i, k, lista.length));
  let s = mesaDeTrabalho() + cartao(16, `Figura ${n}, vista como ${exp.texto}`, '#14182b') + figura(p, n, 250, (i) => CORES[grupos[i]], chega);
  if (mostrar.has('como')) s += `<rect x="160" y="424" width="680" height="62" rx="12" fill="#fff"/>` + dividir(exp.comoVer).map((t, i) => tx(t, 500, 450 + i * 26, 'p')).join('');
  if (mostrar.has('conta')) s += cartao(496, `n = ${n}: ${exp.conta(n)} = ${quantidade(p, n)}`, '#a84300');
  if (mostrar.has('iguais')) s += cartao(540, `${EXPRESSOES[p].map((x) => x.texto).join('  =  ')}`, '#5f3dc4');
  return s;
}

/** Quebra uma frase em até duas linhas. */
function dividir(texto: string) {
  if (texto.length <= 52) return [texto];
  const corte = texto.lastIndexOf(' ', Math.ceil(texto.length / 2) + 4);
  return [texto.slice(0, corte), texto.slice(corte + 1)];
}

/** Desafio: a turma monta a regra e compara com a tabela da sequência misteriosa. */
export function cenaRegra(termos: number[], passo: number, inicio: number) {
  let s = mesaDeTrabalho() + cartao(16, 'Sequência misteriosa e a sua regra');
  s += `<rect x="160" y="70" width="680" height="290" rx="14" fill="#fff"/>` + tx('n', 250, 108) + tx('sequência', 460, 108) + tx(`sua regra: ${regraEscrita(passo, inicio)}`, 680, 108, 'p', '#5f3dc4');
  termos.forEach((v, i) => {
    const y = 156 + i * 42;
    const meu = passo * (i + 1) + inicio;
    s += `<path d="M180 ${y - 30}h640" stroke="#dee2e6" stroke-width="2"/>` + tx(i + 1, 250, y) + tx(v, 460, y, '', '#1864ab') + tx(`${meu} ${meu === v ? '✓' : '✗'}`, 680, y, '', meu === v ? '#146c2e' : '#a61e1e');
  });
  return s;
}
