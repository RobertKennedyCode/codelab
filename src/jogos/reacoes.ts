/** Balanceia: escolher os coeficientes para o número de átomos ser igual dos dois lados. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { embaralhar } from '../base/sorteio';
import { montarJogo, tela, texto } from './arena';
import { acertoDaReacao, contarAtomos, escreverFormula, escreverReacao, REACOES, type Formula, type Nivel, type Reacao } from './regras';

const COR: Record<string, string> = { H: '#f8f9fa', O: '#e03131', C: '#343a40', N: '#1c7ed6', Cl: '#37b24d', Na: '#9775fa', Mg: '#82c91e', Fe: '#d9480f', Al: '#adb5bd', S: '#fcc419', Ca: '#f783ac', Zn: '#748ffc' };
const claro = (e: string) => ['H', 'Al', 'S', 'Mg'].includes(e);

/** Molécula esquemática: os átomos agrupados em volta do centro. */
function molecula(formula: Formula, r: number) {
  const atomos = formula.flatMap(([e, n]) => Array<string>(n).fill(e));
  const juntos = atomos.length > 12 ? 0.62 : atomos.length > 6 ? 0.78 : 1;
  return svg('g', {}, ...atomos.map((e, i) => {
    const [a, d] = [i * 2.4, atomos.length === 1 ? 0 : atomos.length === 2 ? r * 0.92 : r * juntos * 1.02 * Math.sqrt(i + 0.35)];
    const p = atomos.length === 2 ? { x: i ? d : -d, y: 0 } : { x: d * Math.cos(a), y: d * Math.sin(a) };
    return svg('g', { transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${juntos})` }, svg('circle', { r, fill: COR[e] ?? '#ced4da', stroke: '#14182b', 'stroke-width': 2.5 }), texto(0, r * 0.38, e, r * 1.05, { fill: claro(e) ? '#14182b' : '#fff' }));
  }));
}

montarJogo({
  pagina: 'jogo-reacoes.html',
  comoJogar: ['A equação está com os números errados.', 'Mude os números da frente (os coeficientes) até cada átomo aparecer igual dos dois lados.', 'Use os menores números possíveis e toque em Conferir.'],
  niveis: ['Reações curtas, com a contagem à mostra.', 'Mais substâncias, com a contagem à mostra.', 'Combustões e reações longas, sem a contagem.'],
  tempo: [60, 90, 120],
  rodadas: 5,
  roteiro: {
    objetivo: 'Balancear equações químicas usando a conservação dos átomos.',
    perguntas: ['Por que não podemos mudar o 2 de H₂O para acertar a conta?', 'O que acontece com a massa total se nenhum átomo some?', 'Por que é mais fácil deixar o oxigênio por último nas combustões?'],
    atividade: 'A equipe monta a primeira reação com bolinhas de massa de modelar ou tampinhas: uma cor para cada elemento. Conta os átomos antes e depois, acerta os coeficientes e só então responde no jogo. O desenho não está em escala nem mostra a forma real das moléculas.',
  },
  criar(c) {
    const cena = tela('Os dois lados da reação, com as moléculas desenhadas', '#e7f0fb');
    const desenho = svg('g');
    cena.append(desenho);
    const equacao = el('p', { class: 'missao equacao', role: 'status' });
    const botoes = el('div', { class: 'coeficientes' });
    const contagem = el('table', { class: 'leituras' });
    const controles = el('div', { class: 'jogo-controles' }, equacao, botoes, contagem, botao('Conferir', conferir, 'grande'));
    let nivel: Nivel = 0;
    let fila: Reacao[] = [];
    let q = REACOES[0][0];
    let coef: number[] = [];

    function lado(formulas: Formula[], valores: number[], x0: number) {
      const linhas = formulas.length;
      const alto = 440 / linhas;
      return formulas.flatMap((x, i) => {
        const n = valores[i];
        const cy = 112 + alto * (i + 0.5);
        const cols = Math.min(n, linhas === 1 ? 3 : 5);
        const filas = Math.ceil(n / cols);
        const atomos = x.reduce((s, [, k]) => s + k, 0);
        const r = Math.min(19, 270 / cols / (atomos > 6 ? 6.4 : atomos > 2 ? 4.4 : 4.5), alto / filas / (atomos > 6 ? 5.6 : 4));
        return [texto(x0 + 14, cy + 9, `${n > 1 ? `${n} ` : ''}${escreverFormula(x)}`, 25, { 'text-anchor': 'start' }), ...Array.from({ length: n }, (_, k) => {
          const m = molecula(x, r);
          const nesta = Math.floor(k / cols) === filas - 1 ? n - cols * (filas - 1) : cols;
          m.setAttribute('transform', `translate(${x0 + 288 + ((k % cols) - (nesta - 1) / 2) * (270 / cols)} ${cy + (Math.floor(k / cols) - (filas - 1) / 2) * (alto / filas) * 0.92})`);
          return m;
        })];
      });
    }
    function pintar(revelar = false) {
      const R = q.reagentes.length;
      desenho.replaceChildren(...[20, 548].flatMap((x, i) => [svg('rect', { x, y: 84, width: 432, height: 492, rx: 16, fill: '#fff', stroke: '#5c7c99', 'stroke-width': 4 }), texto(x + 216, 62, i ? 'depois' : 'antes', 32)]),
        svg('path', { d: 'M468 330H526M508 312L528 330L508 348', fill: 'none', stroke: '#14182b', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), ...lado(q.reagentes, coef.slice(0, R), 20), ...lado(q.produtos, coef.slice(R), 548));
      equacao.textContent = escreverReacao(q, coef);
      contagem.hidden = nivel === 2 && !revelar;
      contagem.replaceChildren(el('thead', {}, el('tr', {}, ...['Átomo', 'Antes', 'Depois', ''].map((t) => el('th', { scope: 'col' }, t)))), el('tbody', {}, ...contarAtomos(q, coef).map((a) => el('tr', {}, el('th', { scope: 'row' }, a.elemento), el('td', {}, String(a.antes)), el('td', {}, String(a.depois)), el('td', {}, a.antes === a.depois ? '✔ igual' : '≠')))));
      [...botoes.children].forEach((b, i) => { b.querySelector('output')!.textContent = String(coef[i]); });
    }
    const somar = (i: number, d: number) => { if (!c.valendo()) return; coef[i] = Math.min(9, Math.max(1, coef[i] + d)); c.som('toque'); pintar(); };
    function conferir() {
      if (!c.valendo()) return;
      const nota = acertoDaReacao(q, coef);
      const certa = escreverReacao(q, q.certos);
      if (nota === 1) return c.terminar(1, `${certa} (${q.nome}). Nenhum átomo sumiu nem apareceu.`);
      if (nota) return c.terminar(nota, `Os átomos estão iguais, mas dá para dividir tudo pelo mesmo número. Com os menores: ${certa}.`);
      const falha = contarAtomos(q, coef).find((a) => a.antes !== a.depois)!;
      c.terminar(0, `Na sua equação há ${falha.antes} de ${falha.elemento} antes e ${falha.depois} depois. O certo é ${certa} (${q.nome}).`);
    }
    return {
      cena,
      controles,
      nova(n, rodada) {
        if (rodada === 0 || nivel !== n || !fila.length) fila = embaralhar(REACOES[n]);
        nivel = n;
        q = fila[rodada % fila.length];
        coef = q.certos.map(() => 1);
        botoes.replaceChildren(...[...q.reagentes, ...q.produtos].map((x, i) => {
          const f = escreverFormula(x);
          const [menos, mais] = [botao('−', () => somar(i, -1), 'claro'), botao('+', () => somar(i, 1), 'claro')];
          menos.setAttribute('aria-label', `Diminuir ${f}`);
          mais.setAttribute('aria-label', `Aumentar ${f}`);
          return el('div', { class: 'coeficiente' }, el('span', {}, f), menos, el('output', {}, '1'), mais);
        }));
        pintar();
      },
      esgotou: () => `O certo é ${escreverReacao(q, q.certos)} (${q.nome}).`,
    };
  },
});
