/** Corrida do DNA: parear as bases e, no nível difícil, ler as trincas. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto } from './arena';
import { acertoDaFita, fita, trincasDe, type Base } from './regras';

const COR: Record<Base, string> = { A: '#8ce99a', T: '#ffa8a8', U: '#ffc078', C: '#74c0fc', G: '#ffe066' };
const NOME: Record<Base, string> = { A: 'adenina', T: 'timina', U: 'uracila', C: 'citosina', G: 'guanina' };

montarJogo({
  pagina: 'jogo-dna.html',
  comoJogar: ['Olhe a base marcada na fita de cima.', 'Toque na base que faz par com ela. No teclado, use as letras.', 'Complete a fita. Cada erro tira pontos da rodada.'],
  niveis: ['Copiar o DNA: A com T e C com G.', 'Fazer o RNA mensageiro: no lugar da T entra a U.', 'Fazer o RNA e descobrir o aminoácido de cada trinca.'],
  tempo: [25, 30, 75],
  rodadas: 5,
  roteiro: {
    objetivo: 'Aplicar o pareamento das bases na cópia do DNA e na transcrição e ler as trincas do RNA mensageiro.',
    perguntas: ['Por que no RNA aparece U onde o DNA teria T?', 'Quantas bases do RNA correspondem a um aminoácido?', 'Se uma base for trocada, o aminoácido sempre muda?'],
    atividade: 'No nível difícil, a equipe escreve a fita de RNA no caderno, separa em trincas e procura o aminoácido na tabela do painel. Depois, troca uma base e discute se o resultado mudaria. O jogo usa trechos curtos, sem o códon de início.',
  },
  criar(c) {
    const cena = tela('Fita de DNA e a fita nova em montagem', '#10264d');
    const desenho = svg('g');
    cena.append(desenho);
    const missao = el('p', { class: 'missao' });
    const bases = el('div', { class: 'bases' });
    const aminos = el('div', { class: 'aminos' });
    const aviso = el('p', { role: 'status' });
    const controles = el('div', { class: 'jogo-controles' }, missao, bases, aminos, aviso);
    let f = fita(0, Math.random);
    let feitas = 0;
    let lidas = 0;
    let erros = 0;

    function peca(x: number, y: number, base: Base | null, acima: boolean, atual: boolean) {
      const forma = acima ? 'M-42 -60 H42 V34 L0 62 L-42 34 Z' : 'M-42 60 H42 V-62 L0 -34 L-42 -62 Z';
      return svg('g', { transform: `translate(${x} ${y})` },
        svg('path', { d: forma, fill: base ? COR[base] : 'none', stroke: atual ? '#ffd43b' : base ? '#fff' : '#8fa9cc', 'stroke-width': atual ? 8 : 4, ...(base ? {} : { 'stroke-dasharray': '10 8' }) }),
        ...(base ? [texto(0, acima ? 10 : 24, base, 52)] : []));
    }
    function pintar(tudo = false) {
      const n = f.molde.length;
      const x = (i: number) => 500 + (i - (n - 1) / 2) * 106;
      const [ate, trincas] = [tudo ? n : feitas, f.aminoacidos.length > 0];
      const larg = n * 106 + 20;
      desenho.replaceChildren(
        texto(500, 62, 'Fita de DNA (molde, de 3′ para 5′)', 34, { fill: '#fff' }), texto(500, 520, f.rna ? 'RNA mensageiro (de 5′ para 3′)' : 'Fita nova de DNA (de 5′ para 3′)', 34, { fill: '#fff' }),
        svg('rect', { x: 500 - larg / 2, y: 105, width: larg, height: 26, rx: 13, fill: '#a5b8d9' }), svg('rect', { x: 500 - larg / 2, y: 432, width: larg, height: 26, rx: 13, fill: f.rna ? '#f3a953' : '#a5b8d9' }),
        ...f.molde.map((b, i) => peca(x(i), 190, b, true, !tudo && i === feitas)),
        ...f.resposta.map((b, i) => peca(x(i), 372, i < ate ? b : null, false, !tudo && i === feitas)),
        ...(trincas && ate === n ? [0, 1].map((k) => svg('g', {}, svg('path', { d: `M${x(k * 3) - 44} 464 V478 H${x(k * 3 + 2) + 44} V464`, fill: 'none', stroke: tudo || k < lidas ? '#8ce99a' : k === lidas ? '#ffd43b' : '#8fa9cc', 'stroke-width': 6 }), texto(x(k * 3 + 1), 574, tudo || k < lidas ? f.aminoacidos[k] : '?', 36, { fill: '#fff' }))) : []));
    }
    function botoes() {
      const lendo = feitas === f.molde.length;
      bases.hidden = lendo;
      aminos.hidden = !lendo;
      missao.textContent = lendo ? `Qual aminoácido a trinca ${f.resposta.slice(lidas * 3, lidas * 3 + 3).join('')} indica?` : `Qual base faz par com ${f.molde[feitas]}?`;
      if (lendo) aminos.replaceChildren(...f.opcoes.map((a) => { const b = botao(a, () => ler(a), 'claro'); b.append(' ', el('small', {}, trincasDe(a).join(', '))); return b; }));
    }
    function errar(dica: string) {
      erros++;
      c.som('errado');
      aviso.textContent = `${dica} Erros: ${erros}.`;
      controles.classList.remove('treme');
      void controles.offsetWidth;
      controles.classList.add('treme');
    }
    const regra = () => (f.rna ? 'No RNA: A pede U, T pede A, C pede G e G pede C.' : 'No DNA: A com T e C com G.');
    const fim = () => c.terminar(acertoDaFita(erros), `${f.molde.join('')} forma ${f.resposta.join('')}. ${regra()}${f.aminoacidos.length ? ` Aminoácidos: ${f.aminoacidos.join(' e ')}.` : ''}${erros ? ` Erros: ${erros}.` : ''}`);
    function por(b: Base) {
      if (!c.valendo() || feitas >= f.molde.length) return;
      if (f.resposta[feitas] !== b) return errar(`${b} não faz par com ${f.molde[feitas]}.`);
      feitas++;
      aviso.textContent = '';
      c.som('toque');
      pintar();
      if (feitas < f.molde.length || f.aminoacidos.length) botoes();
      else fim();
    }
    function ler(a: string) {
      if (!c.valendo()) return;
      if (f.aminoacidos[lidas] !== a) return errar('Procure a trinca na lista de cada aminoácido.');
      lidas++;
      aviso.textContent = '';
      c.som('toque');
      pintar();
      if (lidas < f.aminoacidos.length) botoes();
      else fim();
    }
    document.addEventListener('keydown', (e) => {
      const b = e.key.toUpperCase() as Base;
      if (!e.ctrlKey && !e.metaKey && !e.altKey && !bases.hidden && [...bases.children].some((x) => (x as HTMLElement).dataset.base === b)) por(b);
    });
    return {
      cena,
      controles,
      nova(nivel) {
        f = fita(nivel, Math.random);
        feitas = lidas = erros = 0;
        aviso.textContent = '';
        bases.replaceChildren(...(['A', f.rna ? 'U' : 'T', 'C', 'G'] as Base[]).map((b) => {
          const x = botao(b, () => por(b));
          x.dataset.base = b;
          x.setAttribute('aria-label', `${b}, ${NOME[b]}`);
          x.style.background = COR[b];
          return x;
        }));
        pintar();
        botoes();
      },
      esgotou: () => { pintar(true); return `${f.molde.join('')} forma ${f.resposta.join('')}. ${regra()}`; },
    };
  },
});
