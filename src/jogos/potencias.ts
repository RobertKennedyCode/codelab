/** Junta potências: quebra-cabeça de empurrar peças em que 2ⁿ + 2ⁿ = 2ⁿ⁺¹. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { semMovimento } from '../base/efeitos';
import { montarJogo, tela, texto } from './arena';
import { acertoDasPotencias, empurrar, META, novaPeca, temJogada, type Direcao, type Grade, type Nivel } from './regras';

const LADO = 132;
const px = (casa: number) => 500 + ((casa % 4) - 1.5) * LADO;
const py = (casa: number) => 300 + (Math.floor(casa / 4) - 1.5) * LADO;
const CORES = ['', '#dbe4ff', '#a5d8ff', '#74c0fc', '#69db7c', '#ffd43b', '#ffa94d', '#ff8787', '#e599f7'];
const exp = (n: number) => [...String(n)].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]).join('');
const TECLAS: Record<string, Direcao> = { ArrowLeft: 'esquerda', ArrowRight: 'direita', ArrowUp: 'cima', ArrowDown: 'baixo' };

montarJogo({
  pagina: 'jogo-potencias.html',
  comoJogar: ['Empurre todas as peças com as setas ou deslizando o dedo.', 'Duas peças iguais que se encontram viram uma só, com expoente 1 a mais.', 'Chegue à potência da meta antes que o tabuleiro encha.'],
  niveis: ['Meta 2⁵, com o valor de cada peça à mostra.', 'Meta 2⁶, só com as potências.', 'Meta 2⁷, só com as potências.'],
  tempo: [90, 150, 240],
  rodadas: 2,
  roteiro: {
    objetivo: 'Perceber que somar duas potências iguais de 2 aumenta o expoente em 1, e não dobra o expoente.',
    perguntas: ['Por que 2³ + 2³ é 2⁴ e não 2⁶?', 'Quanto é 2³ · 2³? Compare com a soma.', 'De quantas peças 2¹ você precisa para formar 2⁶?', 'E se as peças fossem potências de 3, quantas iguais seria preciso juntar?'],
    atividade: 'Durante o jogo, a outra equipe anota três junções na forma 2ⁿ + 2ⁿ = 2 · 2ⁿ = 2ⁿ⁺¹ e confere o valor de cada uma. No fim, a turma discute a diferença entre somar e multiplicar potências de mesma base.',
  },
  criar(c) {
    const cena = tela('Tabuleiro de quatro por quatro com potências de 2', '#1d2b52');
    cena.append(svg('rect', { x: 500 - 2 * LADO - 10, y: 300 - 2 * LADO - 10, width: 4 * LADO + 20, height: 4 * LADO + 20, rx: 18, fill: '#0f1a38' }), ...Array.from({ length: 16 }, (_, i) => svg('rect', { x: px(i) - 60, y: py(i) - 60, width: 120, height: 120, rx: 12, fill: '#2b3c6e' })));
    const pecas = svg('g');
    cena.append(pecas);
    const meta = el('p', { class: 'numerao' });
    const ultima = el('p', { class: 'missao', role: 'status' });
    const seta = (d: Direcao, t: string) => { const b = botao(t, () => jogar(d)); b.setAttribute('aria-label', `Empurrar para ${d === 'cima' || d === 'baixo' ? d : `a ${d}`}`); b.className = `seta-${d}`; return b; };
    const controles = el('div', { class: 'jogo-controles' }, el('p', { class: 'missao' }, 'Chegue a'), meta, el('div', { class: 'setas' }, seta('cima', '▲'), seta('esquerda', '◀'), seta('baixo', '▼'), seta('direita', '▶')), ultima, botao('Encerrar a rodada', () => encerrar('Rodada encerrada.'), 'claro'));
    let g: Grade = Array(16).fill(0);
    let nivel: Nivel = 0;
    let ocupado = false;
    const maior = () => Math.max(...g);

    const peca = (casa: number, v: number) => svg('g', { transform: `translate(${px(casa)} ${py(casa)})` },
      svg('rect', { x: -60, y: -60, width: 120, height: 120, rx: 12, fill: CORES[Math.min(v, 8)] }), texto(0, nivel === 0 ? 8 : 20, `2${exp(v)}`, 58), ...(nivel === 0 ? [texto(0, 46, String(2 ** v), 30, { 'font-weight': 600 })] : []));
    function desenhar(juntas: number[] = [], recente = -1) {
      pecas.replaceChildren(...g.flatMap((v, i) => {
        if (!v) return [];
        const p = peca(i, v);
        if (!semMovimento() && (juntas.includes(i) || i === recente)) {
          const base = `translate(${px(i)}px, ${py(i)}px)`;
          p.animate([{ transform: `${base} scale(${i === recente ? 0.3 : 1.18})` }, { transform: `${base} scale(1)` }], { duration: 140 });
        }
        return [p];
      }));
      cena.setAttribute('aria-label', `Tabuleiro: ${[0, 1, 2, 3].map((l) => g.slice(l * 4, l * 4 + 4).map((v) => (v ? `2 elevado a ${v}` : 'vazia')).join(', ')).join('; ')}`);
    }
    const resumo = () => `Você chegou a 2${exp(maior())} = ${2 ** maior()}. Cada junção segue a regra 2ⁿ + 2ⁿ = 2 · 2ⁿ = 2ⁿ⁺¹.`;
    function encerrar(porque: string) {
      if (!c.valendo()) return;
      c.terminar(acertoDasPotencias(maior(), META[nivel]), `${porque} ${resumo()}`);
    }
    function jogar(d: Direcao) {
      if (!c.valendo() || ocupado) return;
      const r = empurrar(g, d);
      if (!r.mudou) return;
      const chegar = () => {
        ocupado = false;
        const comNova = novaPeca(r.grade, Math.random);
        const recente = comNova.findIndex((v, i) => v !== r.grade[i]);
        g = comNova;
        desenhar(r.juntas, recente);
        if (r.juntas.length) {
          const n = Math.max(...r.juntas.map((i) => r.grade[i]));
          ultima.textContent = `2${exp(n - 1)} + 2${exp(n - 1)} = 2 · 2${exp(n - 1)} = 2${exp(n)}`;
          c.som('toque');
        }
        if (maior() >= META[nivel]) encerrar('Meta alcançada!');
        else if (!temJogada(g)) encerrar('O tabuleiro encheu.');
      };
      if (semMovimento()) return chegar();
      ocupado = true;
      const casas = g.flatMap((v, i) => (v ? [i] : []));
      const fim = [...pecas.children].map((p, k) => {
        const passo = r.passos.find((x) => x.de === casas[k])!;
        return p.animate([{ transform: `translate(${px(passo.de)}px, ${py(passo.de)}px)` }, { transform: `translate(${px(passo.para)}px, ${py(passo.para)}px)` }], { duration: 110, fill: 'forwards' }).finished;
      });
      void Promise.allSettled(fim).then(chegar);
    }
    document.addEventListener('keydown', (e) => {
      const d = TECLAS[e.key];
      if (!d || !c.valendo()) return;
      e.preventDefault();
      jogar(d);
    });
    let de = { x: 0, y: 0 };
    cena.style.touchAction = 'none';
    cena.addEventListener('pointerdown', (e) => { de = { x: (e as PointerEvent).clientX, y: (e as PointerEvent).clientY }; });
    cena.addEventListener('pointerup', (e) => {
      const [dx, dy] = [(e as PointerEvent).clientX - de.x, (e as PointerEvent).clientY - de.y];
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      jogar(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'direita' : 'esquerda') : dy > 0 ? 'baixo' : 'cima');
    });
    return {
      cena,
      controles,
      nova(n) {
        nivel = n;
        ocupado = false;
        g = novaPeca(novaPeca(Array(16).fill(0), Math.random), Math.random);
        meta.textContent = `2${exp(META[n])}`;
        ultima.textContent = 'Junte duas peças iguais.';
        desenhar();
      },
      esgotou: () => [acertoDasPotencias(maior(), META[nivel]), resumo()],
    };
  },
});
