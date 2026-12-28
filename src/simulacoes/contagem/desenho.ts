import { cartao, fundo, tx } from '../mat8/ui';
import { caminho, casos, FACES, irredutivel, somas, total, type Experimento } from './calculos';

export const CAMISETAS = [['azul', '#1c7ed6'], ['vermelha', '#e03131'], ['verde', '#2f9e44'], ['roxa', '#7048e8']];
export const CALCAS = [['jeans', '#364fc7'], ['bege', '#c9a227'], ['preta', '#343a40']];
export const TENIS = [['branco', '#ffffff'], ['laranja', '#fd7e14']];

export const FOLHAS = { x: 590, y0: 40, alt: 520 };
export const yFolha = (i: number, n: number) => FOLHAS.y0 + ((i + 0.5) * FOLHAS.alt) / n;

const camiseta = (x: number, y: number, cor: string, s = 1) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M-14-14L-30-6l6 14 8-3v23h32V5l8 3 6-14-16-8q-14 12-28 0z" fill="${cor}" stroke="#14182b" stroke-width="2"/>`;
const calca = (x: number, y: number, cor: string, s = 1) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M-15-18h30l5 40h-14L0-2l-6 24h-14z" fill="${cor}" stroke="#14182b" stroke-width="2"/>`;
const sapato = (x: number, y: number, cor: string, s = 1) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M-16-10h12q4 10 20 12v8h-32z" fill="${cor}" stroke="#14182b" stroke-width="2"/>`;

export function cenaArvore(opcoes: number[], folha: number, mostrar: ReadonlySet<string>, contando = false) {
  const n = total(opcoes);
  const niveis = [180, 290, 400, 500].slice(0, opcoes.length + 1);
  const escolha = caminho(opcoes, folha);
  let s = fundo('#f1f3f5');
  if (contando) s += cartao(150, 14, 250, 48, '#e8590c') + tx(`combinação ${folha + 1} de ${n}`, 275, 46, 'p', '#a84300');
  let linhas = '';
  let nos = '';
  let blocos = 1;
  for (let d = 0; d < opcoes.length; d++) {
    const filhos = blocos * opcoes[d];
    for (let i = 0; i < filhos; i++) {
      const pai = Math.floor(i / opcoes[d]);
      const y = yFolha(i, filhos);
      const ativo = i === Math.floor(folha / (n / filhos));
      linhas += `<path d="M${niveis[d]} ${yFolha(pai, blocos)}L${niveis[d + 1]} ${y}" fill="none" stroke="${ativo ? '#e8590c' : '#adb5bd'}" stroke-width="${ativo ? 6 : 2}"/>`;
      const escala = Math.min(0.9, FOLHAS.alt / filhos / 42);
      const tipo = [camiseta, calca, sapato][d];
      const cor = [CAMISETAS, CALCAS, TENIS][d][i % opcoes[d]][1];
      nos += tipo(niveis[d + 1], y, cor, escala);
    }
    blocos = filhos;
  }
  s += linhas + `<circle cx="180" cy="${yFolha(0, 1)}" r="12" fill="#14182b"/>` + nos;
  for (let i = 0; i < n; i++) {
    const y = yFolha(i, n);
    s += `<circle cx="${FOLHAS.x}" cy="${y}" r="${Math.min(9, 200 / n)}" fill="${i === folha ? '#e8590c' : '#fff'}" stroke="#495057" stroke-width="2"/>`;
  }
  // Boneco vestido com o caminho escolhido.
  s += cartao(650, 60, 210, 420);
  s += `<circle cx="755" cy="135" r="34" fill="#c68863"/><path d="M721 128q4-42 44-32 30 6 24 34-16-22-68-2z" fill="#2b1d12"/>`;
  s += camiseta(755, 216, CAMISETAS[escolha[0]][1], 2.5) + calca(755, 312, CALCAS[escolha[1]][1], 2.5);
  if (opcoes.length > 2) s += sapato(728, 375, TENIS[escolha[2]][1], 1.4) + sapato(788, 375, TENIS[escolha[2]][1], 1.4);
  if (mostrar.has('nomes')) {
    s += tx(`camiseta ${CAMISETAS[escolha[0]][0]}`, 755, 420, 'p') + tx(`calça ${CALCAS[escolha[1]][0]}`, 755, 442, 'p');
    if (opcoes.length > 2) s += tx(`tênis ${TENIS[escolha[2]][0]}`, 755, 464, 'p');
  }
  if (mostrar.has('produto')) s += tx(opcoes.join(' × ') + ' = ?', 755, 520, 'g', '#6b21a8');
  if (mostrar.has('total')) s += tx(`${n} combinações`, 755, 560, '', '#1864ab');
  return s;
}

const PONTOS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
function face(e: Experimento, v: number, x: number, y: number) {
  if (e === 'moedas')
    return `<circle cx="${x}" cy="${y}" r="17" fill="#ffd43b" stroke="#a87900" stroke-width="3"/>${tx(v ? 'C' : 'K', x, y + 6, 'p')}`;
  return `<rect x="${x - 16}" y="${y - 16}" width="32" height="32" rx="7" fill="#fff" stroke="#14182b" stroke-width="2"/>${PONTOS[v].map((p) => `<circle cx="${x - 9 + (p % 3) * 9}" cy="${y - 9 + Math.floor(p / 3) * 9}" r="3.4" fill="#14182b"/>`).join('')}`;
}

export function cenaChances(e: Experimento, evento: number, feitos: number[], mostrar: ReadonlySet<string>, rolando?: { dupla: [number, number]; f: number }) {
  const faces = FACES[e];
  const c = e === 'moedas' ? 110 : 46;
  const x0 = 190;
  const y0 = 80;
  let s = fundo('#e6fcf5');
  faces.forEach((a, i) => {
    s += face(e, a, x0 + i * c + c / 2, y0 - 26) + face(e, a, x0 - 26, y0 + i * c + c / 2);
    faces.forEach((b, j) => {
      const soma = a + b;
      const marcado = mostrar.has('evento') && soma === evento;
      const x = x0 + j * c;
      const y = y0 + i * c;
      s += `<rect x="${x + 2}" y="${y + 2}" width="${c - 4}" height="${c - 4}" rx="6" fill="${marcado ? '#ffa94d' : '#fff'}" stroke="${marcado ? '#a84300' : '#96f2d7'}" stroke-width="${marcado ? 4 : 2}"/>` + tx(soma, x + c / 2, y + c / 2 + 7, '');
    });
  });
  if (rolando) {
    const { dupla, f } = rolando;
    const parou = f >= 1;
    [0, 1].forEach((k) => {
      const v = parou ? dupla[k] : faces[(Math.floor(f * 12) * (k + 2) + k) % faces.length];
      const pulo = parou ? 0 : Math.abs(Math.sin(f * 3 * Math.PI)) * 60 * (1 - f);
      s += `<g transform="translate(${290 + k * 80} ${416 - pulo}) rotate(${parou ? 0 : (f * 720 * (k ? -1 : 1)).toFixed(0)}) scale(1.3)">${face(e, v, 0, 0)}</g>`;
    });
    if (parou) {
      const [i, j] = [faces.indexOf(dupla[0]), faces.indexOf(dupla[1])];
      s += `<rect x="${x0 + j * c}" y="${y0 + i * c}" width="${c}" height="${c}" rx="8" fill="none" stroke="#7048e8" stroke-width="6"/>`;
    }
  }
  s += tx(e === 'moedas' ? 'C = cara (1), K = coroa (0); número de caras' : 'Soma dos dois dados', x0 + (faces.length * c) / 2, y0 + faces.length * c + (e === 'moedas' ? 34 : 24), 'p');
  // Colunas: frequência observada de cada soma; marcas: probabilidade teórica.
  const teorico = somas(e);
  const chaves = [...teorico.keys()];
  const larg = 340 / chaves.length;
  const base = 440;
  const maxP = Math.max(...teorico.values()) / casos(e);
  const freq = chaves.map((k) => (feitos.length ? feitos.filter((v) => v === k).length / feitos.length : 0));
  const escala = 300 / Math.max(maxP, ...freq);
  s += cartao(505, 70, 360, 420);
  chaves.forEach((k, i) => {
    const x = 515 + i * larg;
    const h = freq[i] * escala;
    s += `<rect x="${x + 2}" y="${base - h}" width="${larg - 4}" height="${h}" fill="${k === evento ? '#e8590c' : '#1c7ed6'}"/>` + tx(k, x + larg / 2, base + 24, 'p');
    if (mostrar.has('teorica')) {
      const y = base - (teorico.get(k)! / casos(e)) * escala;
      s += `<path d="M${x} ${y}h${larg}" stroke="#14182b" stroke-width="4" stroke-dasharray="5 3"/>`;
    }
  });
  s += tx(`${feitos.length} lançamentos`, 685, 98, 'p') + tx('colunas: o que saiu', 685, 512, 'pp');
  if (mostrar.has('probabilidade')) {
    const q = teorico.get(evento)!;
    const [a, b] = irredutivel(q, casos(e));
    s += cartao(190, 440, 290, 90, '#e8590c') + tx(`P(${e === 'moedas' ? `${evento} cara${evento === 1 ? '' : 's'}` : `soma ${evento}`}) = ${q}/${casos(e)}${b !== casos(e) ? ` = ${a}/${b}` : ''}`, 335, 493, '');
  }
  if (mostrar.has('soma')) s += tx(`${[...teorico.values()].join(' + ')} = ${casos(e)} casos`, 500, 562, 'p', '#146c2e') + tx('então as probabilidades somam 1', 500, 588, 'p', '#146c2e');
  return s;
}
