/** Simulação de Misturas: classificar (EF06CI01) e separar (EF06CI03). */
import { botao, escolha } from '../base/controles';
import { el, svg } from '../base/dom';
import { confete, semMovimento } from '../base/efeitos';
import { criarEstado } from '../base/estado';
import { acomodar } from '../base/layout';
import { montarMoldura } from '../base/moldura';
import { avaliar, DESAFIOS, explicar, homogenea, MATERIAIS, METODOS, type Material, type Metodo } from './calculos';
import { aparelho, copo, lupa } from './desenho';
import './misturas.css';

type Modo = 'misturar' | 'separar';
type Tipo = 'homogenea' | 'heterogenea';

const estado = criarEstado({
  modo: 'misturar' as Modo,
  a: 'agua' as Material,
  b: 'oleo' as Material,
  misturado: false,
  palpite: null as Tipo | null,
  desafio: 0,
  metodo: null as Metodo | null,
});

function reiniciar() {
  const { modo } = estado.ler();
  estado.reiniciar();
  estado.mudar({ modo });
}

const { palco, controles, abas: barraAbas } = montarMoldura(document.body, {
  titulo: 'Laboratório das Misturas',
  aoReiniciar: reiniciar,
  bncc: {
    etapa: 'Ensino Fundamental',
    ano: '6º ano',
    componente: 'Ciências',
    unidadeTematica: 'Matéria e energia',
    objeto: 'Misturas homogêneas e heterogêneas; separação de materiais',
    habilidades: [
      {
        codigo: 'EF06CI01',
        texto: 'Classificar como homogênea ou heterogênea a mistura de dois ou mais materiais (água e sal, água e óleo, água e areia etc.).',
      },
      {
        codigo: 'EF06CI03',
        texto:
          'Selecionar métodos mais adequados para a separação de diferentes sistemas heterogêneos a partir da identificação de processos de separação de materiais (como a produção de sal de cozinha, a destilação de petróleo, entre outros).',
      },
    ],
  },
  roteiro: {
    objetivo: 'Classificar misturas e escolher o método de separação mais adequado, justificando a escolha.',
    perguntas: [
      'O sal sumiu quando se dissolveu na água? Como você poderia provar que ele ainda está lá?',
      'Por que o óleo fica por cima da água?',
      'Uma mistura de sal e açúcar parece uniforme. Ela é homogênea?',
      'Que separações acontecem na sua casa?',
    ],
    atividade: 'Cada grupo prevê a classificação antes de misturar. Depois, no desafio, explica por que escolheu o método.',
  },
});

const abas = escolha<Modo>('Atividade', 'abas', [['misturar', 'Misturar'], ['separar', 'Separar']], (modo) => estado.mudar({ modo }));
barraAbas.append(abas.grupo);

/* ---------- Misturar ---------- */
const etapas = el('ol', { class: 'etapas' }, el('li', {}, '1. Prever'), el('li', {}, '2. Misturar'), el('li', {}, '3. Explicar'));
const pergunta = el('p', { class: 'veredito' });
const palpites = el('div', { class: 'palpites' });
const bancada = el('div', { class: 'bancada' });
const resposta = el('div', { class: 'resultado', 'aria-live': 'polite' });
const lugarDaPergunta = el('div');
const telaMisturar = el('div', {}, lugarDaPergunta, bancada, resposta);

/** O segundo béquer sobe, inclina e despeja no primeiro; só então a mistura aparece. */
async function despejar() {
  const pote = bancada.querySelector<SVGGElement>('.pote-1');
  if (!pote || semMovimento()) return estado.mudar({ misturado: true });
  const chaveAntes = desenhado;
  misturar.disabled = true;
  const jorro = svg('path', { d: 'M99 96 Q84 104 80 168', class: 'jorro', stroke: MATERIAIS[estado.ler().b].cor });
  pote.classList.add('despejando');
  pote.parentElement!.prepend(jorro);
  await pote.animate(
    [
      { transform: 'translate(0, 0) rotate(0deg)' },
      { transform: 'translate(0, -95px) rotate(0deg)', offset: 0.3 },
      { transform: 'translate(-60px, -42px) rotate(-68deg)', offset: 0.55 },
      { transform: 'translate(-60px, -42px) rotate(-92deg)' },
    ],
    { duration: 1700, easing: 'ease-in-out', fill: 'forwards' },
  ).finished.catch(() => {});
  misturar.disabled = false;
  // Se a turma trocou o material no meio do caminho, a mistura não acontece.
  if (desenhado === chaveAntes) estado.mudar({ misturado: true });
}
const misturar = botao('Misturar', () => void (estado.ler().misturado ? estado.mudar({ misturado: false, palpite: null }) : despejar()), 'grande');
const itens = (Object.keys(MATERIAIS) as Material[]).map((m): [Material, string] => [m, MATERIAIS[m].nome]);
const escolhaA = escolha<Material>('1º material', 'material-a', itens, (a) => estado.mudar({ a, misturado: false, palpite: null }));
const escolhaB = escolha<Material>('2º material', 'material-b', itens, (b) => estado.mudar({ b, misturado: false, palpite: null }));
const painelMisturar = el('div', {}, misturar, escolhaA.grupo, escolhaB.grupo);
acomodar(lugarDaPergunta, painelMisturar, etapas, pergunta, palpites);

const botoesPalpite = (['homogenea', 'heterogenea'] as const).map((tipo) => {
  const b = botao(tipo === 'homogenea' ? 'Homogênea' : 'Heterogênea', () => estado.mudar({ palpite: tipo }), 'palpite');
  palpites.append(b);
  return [tipo, b] as const;
});

/* ---------- Separar ---------- */
const placar = el('p', { class: 'placar' });
const enunciado = el('p', { class: 'veredito' });
const montagem = el('div', { class: 'bancada' });
const retorno = el('div', { class: 'resultado', 'aria-live': 'polite' });
const telaSeparar = el('div', {}, placar, enunciado, montagem, retorno);

const metodos = el('fieldset', {}, el('legend', {}, 'Qual método?'));
const botoesMetodo = METODOS.map(([metodo, rotulo]) => {
  const b = botao(rotulo, () => estado.mudar({ metodo }), 'metodo');
  metodos.append(b);
  return [metodo, b] as const;
});
const proximo = botao('Próxima mistura', () => estado.mudar({ metodo: null, desafio: (estado.ler().desafio + 1) % DESAFIOS.length }), 'grande');
/** Roda de novo a animação da separação. */
const deNovo = botao('Ver de novo', () => montagem.replaceChildren(...[...montagem.children].map((c) => c.cloneNode(true))));
const painelSeparar = el('div', {}, metodos, proximo, deNovo);

palco.append(telaMisturar, telaSeparar);
controles.append(painelMisturar, painelSeparar);

let desenhado = '';
let desenhoSeparacao = '';

estado.observar(({ modo, a, b, misturado, palpite, desafio, metodo }) => {
  abas.marcar(modo);
  telaMisturar.hidden = painelMisturar.hidden = modo !== 'misturar';
  telaSeparar.hidden = painelSeparar.hidden = modo !== 'separar';

  /* Misturar */
  escolhaA.marcar(a);
  escolhaB.marcar(b);
  // O mesmo material não pode ser escolhido duas vezes.
  escolhaA.grupo.querySelectorAll('input').forEach((i) => (i.disabled = i.value === b));
  escolhaB.grupo.querySelectorAll('input').forEach((i) => (i.disabled = i.value === a));
  misturar.textContent = misturado ? 'Separar os potes' : 'Misturar';
  etapas.querySelectorAll('li').forEach((li, i) => li.toggleAttribute('data-atual', i === (misturado ? 2 : 0)));
  pergunta.textContent = `${MATERIAIS[a].nome} + ${MATERIAIS[b].nome}: ${misturado ? 'o que aconteceu?' : 'a mistura será homogênea ou heterogênea?'}`;
  palpites.hidden = misturado;
  botoesPalpite.forEach(([tipo, botaoTipo]) => botaoTipo.setAttribute('aria-pressed', String(palpite === tipo)));

  const chave = `${a}-${b}-${misturado}`;
  if (chave !== desenhado) {
    desenhado = chave;
    bancada.replaceChildren(copo(a, b, misturado), ...(misturado ? [lupa(a, b)] : []));
    const tipo: Tipo = homogenea(a, b) ? 'homogenea' : 'heterogenea';
    const nome = tipo === 'homogenea' ? 'homogênea: 1 fase' : 'heterogênea: 2 fases';
    resposta.replaceChildren();
    if (misturado) {
      resposta.append(el('p', { class: 'veredito' }, `Mistura ${nome}.`), el('p', {}, explicar(a, b)), el('p', { class: 'nota' }, 'A lupa é um modelo, fora de escala.'));
      if (palpite) resposta.prepend(el('p', { class: palpite === tipo ? 'acerto' : 'erro' }, palpite === tipo ? '✔ A previsão estava certa!' : '✘ A previsão foi diferente.'));
      if (palpite === tipo) confete();
      // O sal continua lá: evaporar a água é a prova.
      if (tipo === 'homogenea' && [a, b].includes('sal')) {
        const prova = botao('O sal sumiu? Evaporar a água', () => {
          bancada.replaceChildren(aparelho('evaporacao', [a, b], true));
          resposta.replaceChildren(el('p', { class: 'acerto' }, 'A água vira vapor, e o sal reaparece no fundo: ele estava dissolvido.'));
        });
        resposta.append(prova);
      }
    }
  }

  /* Separar */
  const d = DESAFIOS[desafio];
  const avaliacao = metodo ? avaliar(d, metodo) : null;
  const acertou = avaliacao === 'certo';
  placar.replaceChildren(
    el('span', { role: 'img', 'aria-label': `Desafio ${desafio + 1} de ${DESAFIOS.length}` }, '★'.repeat(desafio + (acertou ? 1 : 0)) + '☆'.repeat(DESAFIOS.length - desafio - (acertou ? 1 : 0))),
  );
  enunciado.textContent = `Como separar: ${d.nome.toLowerCase()}?`;
  botoesMetodo.forEach(([m, botaoMetodo]) => {
    botaoMetodo.setAttribute('aria-pressed', String(metodo === m));
    botaoMetodo.disabled = acertou;
  });
  proximo.hidden = !acertou;
  deNovo.hidden = !acertou || semMovimento();
  proximo.textContent = desafio === DESAFIOS.length - 1 ? 'Jogar de novo' : 'Próxima mistura';

  const chaveSep = `${desafio}-${metodo}`;
  if (chaveSep === desenhoSeparacao) return;
  desenhoSeparacao = chaveSep;
  montagem.replaceChildren(metodo ? aparelho(metodo, d.materiais, avaliacao !== 'errado') : copo(d.materiais[0], d.materiais[1], true));
  if (!metodo) retorno.replaceChildren(el('p', {}, 'Escolha um método.'));
  else if (acertou) {
    retorno.replaceChildren(el('p', { class: 'acerto' }, '✔ Método certo!'), el('p', {}, d.porque), el('p', {}, d.noDiaADia));
    if (modo === 'separar') confete();
  } else if (avaliacao === 'parcial') {
    retorno.replaceChildren(el('p', { class: 'parcial' }, '◐ Funciona em parte.'), el('p', {}, d.parcial![metodo]!));
  } else {
    retorno.replaceChildren(el('p', { class: 'erro' }, '✘ Este não é o método mais adequado. Pense: o que um material tem de diferente do outro?'));
    if (!semMovimento()) montagem.animate([{ transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'none' }], { duration: 120, iterations: 3 });
  }
});
