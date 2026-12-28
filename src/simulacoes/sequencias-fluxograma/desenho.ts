import { cartao, fundo, num, tx } from '../mat8/ui';
import { ALVOS, FORMULAS, PADROES, termos, TERMOS, type Regra } from './calculos';

export const TRILHO = { x0: 200, x1: 520, y: 520 };
export const xDoN = (n: number) => TRILHO.x0 + ((n - 1) / 7) * (TRILHO.x1 - TRILHO.x0);

/** Bloco de fluxograma: oval (início e fim), retângulo (ação), paralelogramo (saída), losango (decisão). */
function bloco(tipo: 'oval' | 'acao' | 'saida' | 'decisao', cx: number, cy: number, texto: string, ativo = false) {
  const cor = ativo ? '#ffd43b' : '#fff';
  const borda = `fill="${cor}" stroke="${ativo ? '#a84300' : '#364fc7'}" stroke-width="${ativo ? 6 : 3}"`;
  const forma =
    tipo === 'oval' ? `<rect x="${cx - 80}" y="${cy - 22}" width="160" height="44" rx="22" ${borda}/>` :
    tipo === 'acao' ? `<rect x="${cx - 100}" y="${cy - 25}" width="200" height="50" rx="4" ${borda}/>` :
    tipo === 'saida' ? `<path d="M${cx - 85} ${cy - 24}h190l-20 48h-190z" ${borda}/>` :
    `<path d="M${cx} ${cy - 38}L${cx + 105} ${cy}L${cx} ${cy + 38}L${cx - 105} ${cy}z" ${borda}/>`;
  return forma + tx(texto, cx, cy + 7, '');
}
const seta = (d: string) => `<path d="${d}" fill="none" stroke="#14182b" stroke-width="3" marker-end="url(#seta)"/>`;
const marcador = '<defs><marker id="seta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#14182b"/></marker></defs>';

export function cenaFiguras(padrao: number, n: number, formula: string, testou: boolean, mostrar: ReadonlySet<string>, f = 1) {
  const p = PADROES[padrao];
  let s = fundo('#f3f9ec') + marcador;
  [1, 2, 3].forEach((k, i) => {
    const u = 19;
    const x = 165 + i * 130;
    s += p.celulas(k).map(([c, l]) => `<rect x="${x + c * u}" y="${190 - l * u - u}" width="${u - 2}" height="${u - 2}" rx="3" fill="#40c057" stroke="#1b5e2a"/>`).join('');
    s += tx(`Figura ${k}`, x + 45, 220, 'p') + (mostrar.has('contagem') ? tx(`${p.celulas(k).length}`, x + 45, 246, '') : '');
  });
  const cel = p.celulas(n);
  const antes = new Set(n > 1 ? p.celulas(n - 1).map(String) : []);
  const lado = Math.max(...cel.map(([c, l]) => Math.max(c, l))) + 1;
  const u = Math.min(26, 220 / lado);
  s += cartao(165, 260, 390, 230) + tx(`Figura ${n}`, 250, 290, '');
  s += cel.map(([c, l]) => `<rect x="${330 + c * u}" y="${478 - (l + 1) * u}" width="${u - 2}" height="${u - 2}" rx="3" fill="${antes.has(String([c, l])) ? '#ffd8a8' : '#f08c00'}" stroke="#8a3600"/>`).join('');
  if (mostrar.has('contagem')) s += tx(`${cel.length} quadradinhos`, 262, 330, 'p', '#8a3600');
  s += `<path d="M${TRILHO.x0} ${TRILHO.y}H${TRILHO.x1}" stroke="#14182b" stroke-width="5"/>`;
  for (let k = 1; k <= 8; k++) s += tx(k, xDoN(k), TRILHO.y + 40, 'p');
  const conta = FORMULAS.find((x) => x.id === formula);
  /** Bloco por onde a ficha está passando durante o teste. */
  const onde = f < 1 ? Math.floor(f * 5) : -1;
  const acabou = testou && f >= 1;
  s += bloco('oval', 725, 50, 'Início', onde === 0) + seta('M725 74v28') + bloco('saida', 725, 130, `Ler n = ${n}`, onde === 1) + seta('M725 156v28') +
    bloco('acao', 725, 212, `T ← ${conta ? conta.texto : '?'}`, onde === 2 || acabou) + seta('M725 238v28') + bloco('saida', 725, 294, `Mostrar T${testou && conta && (acabou || onde >= 3) ? ` = ${num(conta.f(n))}` : ''}`, onde === 3) + seta('M725 320v28') + bloco('oval', 725, 372, 'Fim', onde === 4);
  if (acabou && conta) {
    s += cartao(590, 410, 270, 165) + tx('n', 620, 440, 'p') + tx('figura', 710, 440, 'p') + tx('fluxograma', 810, 440, 'p');
    [1, 2, 3, n].forEach((k, i) => {
      const real = p.celulas(k).length;
      const y = 470 + i * 30;
      s += tx(k, 620, y, 'p') + tx(real, 710, y, 'p') + tx(`${num(conta.f(k))} ${conta.f(k) === real ? '✔' : '✘'}`, 810, y, 'p', conta.f(k) === real ? '#146c2e' : '#a84300');
    });
  }
  return s;
}

/** Ordem dos blocos ao executar: 0 início, 1 guardar, 2 mostrar, 3 decidir, 4 calcular, 5 fim. */
export function execucao(passos: number) {
  let atual = 0;
  let feitos = 0;
  for (let i = 0; i < passos && atual !== 5; i++) {
    if (atual === 0) atual = 1;
    else if (atual === 1 || atual === 4) atual = 2;
    else if (atual === 2) { feitos++; atual = 3; } else atual = feitos < TERMOS ? 4 : 5;
  }
  const mostrados = atual === 2 ? feitos + 1 : feitos;
  return { atual, mostrados };
}

export const textoRegra = (r: Regra) => `t ← ${r.op2 === 'nada' ? `t ${r.op1} ${r.k1}` : `(t ${r.op1} ${r.k1}) ${r.op2} ${r.k2}`}`;

export function cenaRecursiva(alvo: number, r: Regra, passos: number, mostrar: ReadonlySet<string>) {
  const { atual, mostrados } = execucao(passos);
  const meus = termos(r, TERMOS);
  const meta = termos(ALVOS[alvo], TERMOS);
  let s = fundo('#eef2ff') + marcador;
  s += bloco('oval', 300, 45, 'Início', atual === 0) + seta('M300 68v24') + bloco('acao', 300, 120, `t ← ${r.inicio}`, atual === 1) + seta('M300 146v30') +
    bloco('saida', 300, 202, 'Mostrar t', atual === 2) + seta('M300 228v30') + bloco('decisao', 300, 298, `${TERMOS} termos?`, atual === 3) +
    seta('M300 336v34') + tx('não', 325, 360, 'p') + bloco('acao', 300, 397, textoRegra(r), atual === 4) + seta('M200 397H165V202H205') +
    seta('M405 298h50v200h-75') + tx('sim', 432, 290, 'p') + bloco('oval', 300, 498, 'Fim', atual === 5);
  // Etiqueta com o valor guardado em t, no bloco da vez.
  if (atual > 0) {
    const y = [45, 120, 202, 298, 397, 498][atual];
    const t = meus[Math.min(TERMOS - 1, atual === 3 || atual === 5 ? mostrados - 1 : atual === 2 ? mostrados - 1 : atual === 1 ? 0 : mostrados)];
    s += `<rect x="150" y="${y - 48}" width="112" height="32" rx="16" fill="#5f3dc4" stroke="#fff" stroke-width="3"/>` + tx(`t = ${num(t)}`, 206, y - 25, 'p', '#fff');
  }
  s += cartao(490, 40, 370, 200) + tx('Sequência procurada', 675, 76, '');
  meta.forEach((t, i) => (s += tx(i < 4 || mostrar.has('alvo') ? num(t) : '?', 530 + i * 58, 130, '')));
  s += tx('Seu fluxograma mostrou', 675, 172, '');
  meus.slice(0, mostrados).forEach((t, i) => (s += tx(num(t), 530 + i * 58, 225, '', t === meta[i] ? '#146c2e' : '#a84300') + tx(t === meta[i] ? '✔' : '✘', 530 + i * 58, 200, 'pp', t === meta[i] ? '#146c2e' : '#a84300')));
  if (mostrar.has('diferencas')) {
    s += cartao(490, 270, 370, 130, '#5f3dc4') + tx('De um termo para o outro', 675, 302, 'p') + tx(meta.slice(1, 4).map((t, i) => `${num(meta[i])}→${num(t)}: ${t - meta[i] > 0 ? '+' : ''}${t - meta[i]}`).join('   '), 675, 345, 'p');
  }
  if (mostrados === TERMOS) s += tx(meus.every((t, i) => t === meta[i]) ? '✔ Sequência reproduzida!' : 'Ajuste a regra e execute de novo', 675, 460, '', meus.every((t, i) => t === meta[i]) ? '#146c2e' : '#a84300');
  return s;
}
