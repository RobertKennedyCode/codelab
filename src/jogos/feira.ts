/** Feira das equações: dois recibos, dois preços para descobrir. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto } from './arena';
import { campo } from './passos';
import { acertoDaFeira, feira, vale, type Conta2 } from './regras3';

const maca = () => svg('g', {}, svg('path', { d: 'M0 -22C-30 -40 -44 -6 -30 20C-20 40 -8 36 0 31C8 36 20 40 30 20C44 -6 30 -40 0 -22Z', fill: '#e03131', stroke: '#7a1414', 'stroke-width': 4 }), svg('path', { d: 'M0 -22Q2 -40 12 -46', stroke: '#6b3a0e', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }), svg('path', { d: 'M6 -36Q26 -54 38 -36Q22 -26 6 -36Z', fill: '#51cf66', stroke: '#2b8a3e', 'stroke-width': 3 }));
const manga = () => svg('g', {}, svg('path', { d: 'M-34 12C-40 -22 -6 -42 20 -30C44 -18 40 16 16 30C-6 42 -30 34 -34 12Z', fill: '#ffa94d', stroke: '#a34d00', 'stroke-width': 4 }), svg('path', { d: 'M-30 4C-30 -20 -4 -34 14 -28C-4 -22 -16 -8 -18 12Z', fill: '#ff6b6b', opacity: 0.6 }), svg('path', { d: 'M18 -30Q22 -42 30 -46', stroke: '#6b3a0e', 'stroke-width': 6, 'stroke-linecap': 'round' }));

montarJogo({
  pagina: 'jogo-feira.html',
  comoJogar: ['Cada recibo mostra quantas frutas foram compradas e o total pago.', 'Descubra o preço de uma maçã (x) e de uma manga (y).', 'O preço precisa servir para os dois recibos ao mesmo tempo.'],
  niveis: ['Compras pequenas: até 2 de cada fruta.', 'Compras maiores, até 4 de cada.', 'Aparece desconto: um sinal de menos na equação.'],
  tempo: [60, 90, 120],
  rodadas: 5,
  roteiro: {
    objetivo: 'Montar e resolver sistemas de duas equações do 1º grau por comparação, substituição ou adição.',
    perguntas: ['O que mudou de um recibo para o outro?', 'Se eu dobrar o primeiro recibo inteiro, ele continua verdadeiro?', 'Por que um recibo só não basta para saber os dois preços?', 'Como conferir a resposta sem refazer a conta?'],
    atividade: 'Cada dupla inventa dois preços, escreve dois recibos e troca com outra dupla, que precisa descobrir os valores e contar qual método usou. Depois a turma compara os métodos: qual ficou mais rápido em cada caso?',
  },
  criar(c) {
    const cena = tela('Dois recibos da feira', '#fff4e0');
    const recibos = svg('g');
    cena.append(...Array.from({ length: 12 }, (_, i) => svg('rect', { x: -500 + i * 170, y: 0, width: 85, height: 52, fill: '#e03131' })), svg('path', { d: 'M-1000 52H2000', stroke: '#7a1414', 'stroke-width': 6 }), recibos);
    const x = campo('Maçã (x)', 0, 15, ' reais', () => {});
    const y = campo('Manga (y)', 0, 15, ' reais', () => {});
    const controles = el('div', { class: 'jogo-controles' }, el('p', { class: 'missao' }, 'Quanto custa cada fruta?'), x.caixa, y.caixa, botao('Conferir preços', responder, 'grande'));
    let q = feira(0, Math.random);
    const lado = (n: number, letra: string, primeiro: boolean) => `${n < 0 ? '− ' : primeiro ? '' : '+ '}${Math.abs(n) === 1 ? '' : Math.abs(n)}${letra}`;
    const equacao = ([a, b, t]: Conta2['a']) => `${lado(a, 'x', true)} ${lado(b, 'y', false)} = ${t}`;
    const ler = ([a, b, t]: Conta2['a']) => `${a} de maçã ${b < 0 ? 'menos' : 'mais'} ${Math.abs(b)} de manga, total ${t} reais`;
    function pintar(resposta = false) {
      recibos.replaceChildren(...[q.a, q.b].map((r, i) => {
        const y0 = 80 + i * 262;
        const g = svg('g', {}, svg('rect', { x: 30, y: y0, width: 940, height: 240, rx: 16, fill: '#fff', stroke: '#adb5bd', 'stroke-width': 4 }));
        const [a, b, t] = r;
        const n = a + Math.abs(b);
        const passo = Math.min(92, 610 / (n + 1));
        const k = Math.min(1, passo / 84);
        for (let j = 0; j < a; j++) { const m = maca(); m.setAttribute('transform', `translate(${88 + j * passo} ${y0 + 84}) scale(${k})`); g.append(m); }
        g.append(texto(88 + a * passo, y0 + 104, b < 0 ? '−' : '+', 60, { fill: b < 0 ? '#c92a2a' : '#14182b' }));
        for (let j = 0; j < Math.abs(b); j++) { const m = manga(); m.setAttribute('transform', `translate(${88 + (a + 1 + j) * passo} ${y0 + 84}) scale(${k})`); g.append(m); }
        g.append(texto(850, y0 + 104, `R$ ${t}`, 56, { fill: '#1b6b2c' }), svg('path', { d: `M50 ${y0 + 150}H950`, stroke: '#ced4da', 'stroke-width': 3, 'stroke-dasharray': '10 8' }), texto(500, y0 + 208, resposta ? `${equacao(r)}   ${vale(r, q.x, q.y) ? '✔' : ''}` : equacao(r), 46, { fill: '#364fc7' }));
        return g;
      }));
      cena.setAttribute('aria-label', `Recibo 1: ${ler(q.a)}. Recibo 2: ${ler(q.b)}.`);
    }
    /** Conta por adição, com os números da rodada. */
    function resolver() {
      const [[a1, b1, t1], [a2, b2, t2]] = [q.a, q.b];
      const d = a1 * b2 - a2 * b1;
      const s = d < 0 ? -1 : 1;
      const m = (n: number) => (n < 0 ? `(−${-n})` : String(n));
      const fim = 'Depois troque o x no 1º recibo.';
      if (b1 === b2) return `x = ${q.x} e y = ${q.y}. Os dois têm o mesmo tanto de y. Subtraia um recibo do outro: ${Math.abs(a1 - a2) === 1 ? '' : Math.abs(a1 - a2)}x = ${Math.abs(t1 - t2)}. ${fim}`;
      if (b1 === -b2) return `x = ${q.x} e y = ${q.y}. Some os dois recibos e o y desaparece: ${a1 + a2}x = ${t1 + t2}. ${fim}`;
      return `x = ${q.x} e y = ${q.y}. Para sumir com o y, multiplique o 1º recibo por ${m(b2)} e o 2º por ${m(b1)} e subtraia: ${Math.abs(d) === 1 ? '' : Math.abs(d)}x = ${s * (t1 * b2 - t2 * b1)}. ${fim}`;
    }
    function responder() {
      if (!c.valendo()) return;
      const nota = acertoDaFeira(q, x.valor, y.valor);
      pintar(true);
      const [um, dois] = [vale(q.a, x.valor, y.valor), vale(q.b, x.valor, y.valor)];
      c.terminar(nota, nota === 1 ? `Os dois recibos fecham com x = ${q.x} e y = ${q.y}.` : `${um || dois ? `Seus preços servem só para o recibo ${um ? 1 : 2}. ` : 'Seus preços não fecham nenhum recibo. '}${resolver()}`);
    }
    return {
      cena,
      controles,
      nova(nivel) { q = feira(nivel, Math.random); x.valor = y.valor = 0; pintar(); },
      esgotou: () => { pintar(true); return resolver(); },
    };
  },
});
