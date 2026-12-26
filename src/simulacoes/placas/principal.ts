/** Placas tectônicas (7º ano): limites de placas, o caso do Brasil e a deriva dos continentes. */
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { confete, semMovimento } from '../../base/efeitos';
import { criarEstado } from '../../base/estado';
import { arrastavel, deslizante, escrito, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { acomodar } from '../../base/layout';
import { montarSimulacao } from '../../base/simulacao';
import { ABERTURA_ATLANTICO, deslocamentoKm, encaixou, LIMITES, limitarTempo, separacao, TEMPO_MAXIMO, type Limite } from './calculos';
import { AFRICA, AMERICA, corte, corteBrasil, DEFS } from './desenho';
import './estilo.css';

type Modo = 'limites' | 'brasil' | 'continentes' | 'desafio';
const LONGE = { dx: -130, dy: -15 }; // posição atual da América do Sul em relação à África

const estado = criarEstado({ modo: 'limites' as Modo, limite: 'divergente' as Limite, tempo: 0, dx: LONGE.dx, dy: LONGE.dy });

let animacao = 0;
const parar = () => cancelAnimationFrame(animacao);

const { palco, controles } = montarSimulacao(document.body, {
  pagina: 'placas-tectonicas.html',
  titulo: '🌋 Placas tectônicas',
  aoReiniciar: reiniciar,
  roteiro: {
    objetivo: 'Explicar terremotos, vulcões, tsunamis e o formato dos continentes com o modelo das placas tectônicas.',
    perguntas: [
      'Para onde vai a rocha da placa que mergulha?',
      'Por que há tantos terremotos no Chile e tão poucos, e fracos, no Brasil?',
      'O que aconteceria com uma estrada construída sobre uma falha transformante?',
      'Que pistas, além do formato, indicam que a América do Sul e a África já estiveram unidas?',
    ],
    atividade: 'Cada grupo escolhe um limite de placas, prevê o que vai surgir, observa e apresenta um exemplo real no mapa.',
  },
});

const abas = escolha<Modo>('Atividade', 'abas', [['limites', '🌋 Limites'], ['brasil', '🇧🇷 E o Brasil?'], ['continentes', '🧩 Continentes'], ['desafio', '⭐ Desafio']], (modo) => {
  parar();
  estado.mudar({ modo });
  if (modo === 'desafio') trilha.abrir();
});
palco.parentElement!.before(abas.grupo);

const desenho = (rotulo: string) => {
  return svg('svg', { viewBox: '0 0 800 450', class: 'cena', role: 'group', 'aria-label': rotulo }) as SVGSVGElement;
};

// Degradês em um SVG à parte: se ficassem numa cena escondida, as outras perderiam as cores.
const degrades = svg('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' });
degrades.innerHTML = DEFS;
document.body.append(degrades);

/* ---------- Limites de placas ---------- */
const cena = desenho('Corte das placas tectônicas');
const camada = svg('g');
const ondas = svg('g', { class: 'ondas', 'aria-hidden': 'true' });
const puxador = svg('g', {},
  svg('circle', { r: 30, fill: '#fff', stroke: '#2b3fb8', 'stroke-width': 5 }),
  escrito('⇆', 0, 11, { 'font-size': 32, fill: '#2b3fb8' }));
cena.append(camada, ondas, puxador);
const mover = (tempo: number) => {
  parar();
  estado.mudar({ tempo: limitarTempo(tempo) });
};
const rotularPuxador = arrastavel(cena, puxador, {
  rotulo: 'Puxador da placa',
  aoArrastar: (p) => mover((p.x - 500) / 24),
  aoMover: (dx, dy) => mover(estado.ler().tempo + dx - dy),
});

const info = el('div', { class: 'info', 'aria-live': 'polite' });
const tempoTexto = el('p', { class: 'leitura' });
const poe = preverObservarExplicar('▶️ Deixar o tempo passar', passarTempo);

function passarTempo() {
  parar();
  if (semMovimento()) return estado.mudar({ tempo: TEMPO_MAXIMO });
  const inicio = performance.now();
  const quadro = (agora: number) => {
    const tempo = Math.min(TEMPO_MAXIMO, (agora - inicio) / 500);
    estado.mudar({ tempo });
    if (tempo < TEMPO_MAXIMO) animacao = requestAnimationFrame(quadro);
  };
  estado.mudar({ tempo: 0 });
  animacao = requestAnimationFrame(quadro);
}

const PERGUNTAS: Record<Limite, { opcoes: string[]; certa: number; explicacao: string }> = {
  divergente: { opcoes: ['Uma cadeia de montanhas submarinas', 'Uma fossa profunda', 'Nada muda'], certa: 0, explicacao: 'O magma sobe no espaço aberto, esfria e forma rocha nova: é a dorsal oceânica.' },
  subducao: { opcoes: ['Uma dorsal no meio do mar', 'Fossa e montanhas com vulcões', 'Só uma estrada torta'], certa: 1, explicacao: 'A placa oceânica afunda (subducção). Surgem a fossa, os vulcões e terremotos que podem gerar tsunamis.' },
  colisao: { opcoes: ['Montanhas muito altas', 'Um oceano novo', 'Uma fossa profunda'], certa: 0, explicacao: 'Crosta continental é pouco densa e não afunda facilmente: ela se dobra e se empilha em montanhas.' },
  transformante: { opcoes: ['Vulcões em fila', 'Estrada e rio deslocados, com terremotos', 'Rocha nova'], certa: 1, explicacao: 'As placas travam, acumulam tensão e escorregam de repente: terremoto.' },
};
const novaPrevisao = (limite: Limite) => poe.definir({ pergunta: `Se ${LIMITES[limite].movimento}, o que vai aparecer?`, ...PERGUNTAS[limite] });

const tipos = escolha<Limite>('Tipo de limite', 'limite', (Object.keys(LIMITES) as Limite[]).map((l) => [l, LIMITES[l].nome]), (limite) => {
  parar();
  novaPrevisao(limite);
  estado.mudar({ limite, tempo: 0 });
});
const ctrlTempo = deslizante('Tempo', { min: 0, max: TEMPO_MAXIMO, passo: 0.5 }, (v) => `${v.toFixed(1).replace('.', ',')} milhões de anos`, mover);
const tremer = botao('〰️ Provocar terremoto', () => {
  const { limite } = estado.ler();
  const foco = { divergente: [400, 265], subducao: [500, 330], colisao: [400, 270], transformante: [400, 222] }[limite];
  ondas.replaceChildren(...[0, 1, 2, 3].map((i) => svg('circle', { cx: foco[0], cy: foco[1], r: 26 + (semMovimento() ? i * 32 : 0), style: `animation-delay:${i * 0.25}s` })), svg('circle', { cx: foco[0], cy: foco[1], r: 8, class: 'foco' }));
  if (!semMovimento()) cena.animate([{ transform: 'translate(-6px, 2px)' }, { transform: 'translate(6px, -2px)' }, { transform: 'none' }], { duration: 90, iterations: 10 });
}, 'grande');
const telaLimites = el('div', {}, tempoTexto, cena, info);
const painelLimites = el('div', {}, tipos.grupo, ctrlTempo.caixa, tremer);

/* ---------- Brasil ---------- */
const brasil = desenho('Corte da placa Sul-Americana, dos Andes à Dorsal Mesoatlântica');
brasil.append(...corteBrasil());
const telaBrasil = el('div', {}, brasil,
  el('p', { class: 'explicacao' }, 'O Brasil está no interior da placa Sul-Americana, longe das bordas, onde a maior parte da energia se acumula. Por isso terremotos fortes são raros aqui. Há abalos menores, ligados a falhas antigas: em 1986, João Câmara (RN) sentiu um tremor de magnitude próxima de 5.'),
  el('p', { class: 'observacao' }, 'Os pontos amarelos marcam onde nascem terremotos. Os maiores estão junto aos Andes. Desenho fora de escala.'));

/* ---------- Continentes ---------- */
const globo = desenho('Quebra-cabeça dos continentes: arraste a América do Sul até a África');
const fossil = (x: number, y: number) =>
  `<g transform="translate(${x} ${y}) rotate(35)"><ellipse rx="17" ry="7" fill="#fff3bf" stroke="#5c3d1e" stroke-width="2"/><path d="M-30 0h13M17 0h16M-6 6l-6 9M8 6l6 9M-6-6l-6-9M8-6l6-9" stroke="#5c3d1e" stroke-width="3" fill="none"/><circle cx="23" r="5" fill="#fff3bf" stroke="#5c3d1e" stroke-width="2"/></g>`;
globo.innerHTML += `<rect width="800" height="450" fill="#1971c2"/>
  <path d="M0 90h800M0 225h800M0 360h800M140 0v450M400 0v450M660 0v450" stroke="#ffffff33"/>
  <path d="${AFRICA}" fill="#e9a23b" stroke="#7a4a00" stroke-width="3" stroke-linejoin="round"/>${fossil(428, 305)}`;
globo.append(escrito('África', 480, 200, { 'font-size': 24, fill: '#3b2500' }));
const america = svg('g');
america.innerHTML = `<path d="${AMERICA}" fill="#69b34c" stroke="#1b4d0e" stroke-width="3" stroke-linejoin="round"/>${fossil(352, 320)}`;
america.append(escrito('América do Sul', 275, 225, { 'font-size': 20, fill: '#0b2a04' }));
globo.append(america);
const rotularAmerica = arrastavel(globo, america, {
  rotulo: 'América do Sul',
  aoArrastar: (p) => moverAmerica(p.x - 290, p.y - 260),
  aoMover: (dx, dy) => moverAmerica(estado.ler().dx + dx * 10, estado.ler().dy + dy * 10),
});
function moverAmerica(dx: number, dy: number) {
  const antes = encaixou(estado.ler().dx, estado.ler().dy);
  dx = Math.min(120, Math.max(-150, dx));
  dy = Math.min(0, Math.max(-100, dy));
  const junto = encaixou(dx, dy);
  estado.mudar(junto ? { dx: 0, dy: 0 } : { dx, dy });
  if (junto && !antes) confete();
}
const situacao = el('p', { class: 'leitura', 'aria-live': 'polite' });
const ctrlEpoca = deslizante('Há quanto tempo', { min: 0, max: 200, passo: 10 }, (v) => (v === 0 ? 'hoje' : `${v} milhões de anos`), (v) => {
  const f = separacao(v);
  estado.mudar({ dx: LONGE.dx * f, dy: LONGE.dy * f });
});
const telaContinentes = el('div', {}, situacao, globo,
  el('p', { class: 'observacao' }, 'Contornos simplificados. Fósseis do réptil Mesosaurus aparecem nos dois continentes, e ele não atravessaria um oceano a nado.'));
const painelContinentes = el('div', {}, el('p', {}, 'Arraste a América do Sul (ou use as setas) até encaixar. Ou volte no tempo:'), ctrlEpoca.caixa);

/* ---------- Desafios ---------- */
const trilha = trilhaDeDesafios([
  { enunciado: 'Em qual limite de placas surge rocha nova no fundo do mar?', opcoes: ['Divergente', 'Convergente', 'Transformante'], certa: 0, explicacao: 'No limite divergente o magma sobe e forma crosta nova.' },
  { enunciado: 'Que encontro de placas formou a Cordilheira dos Andes?', opcoes: ['Duas placas se afastando', 'Placa oceânica mergulhando sob a continental', 'Duas placas deslizando'], certa: 1, explicacao: 'A placa de Nazca mergulha sob a Sul-Americana.' },
  { enunciado: 'Por que terremotos fortes são raros no Brasil?', opcoes: ['Porque o clima é tropical', 'Porque o país está no meio de uma placa', 'Porque não há rochas antigas'], certa: 1, explicacao: 'Longe das bordas, há muito menos tensão acumulada.' },
  { enunciado: 'A 5 cm por ano, quanto uma placa anda em 10 milhões de anos?', opcoes: ['5 km', '50 km', '500 km'], certa: 2, explicacao: '5 cm × 10 000 000 = 50 000 000 cm = 500 km.' },
  { enunciado: 'O que o encaixe das costas e os fósseis iguais sugerem?', opcoes: ['Os continentes já estiveram juntos', 'Os oceanos sempre tiveram o mesmo tamanho', 'Os fósseis vieram do espaço'], certa: 0, explicacao: `América do Sul e África começaram a se separar há cerca de ${ABERTURA_ATLANTICO} milhões de anos.` },
]);

palco.append(telaLimites, telaBrasil, telaContinentes, poe.caixa, trilha.caixa);
controles.append(painelLimites, painelContinentes, el('p', { class: 'notaModo' }));
acomodar(palco, controles, poe.caixa, trilha.caixa);
const nota = controles.querySelector<HTMLElement>('.notaModo')!;

let desenhado = '';
estado.observar(({ modo, limite, tempo, dx, dy }) => {
  abas.marcar(modo);
  tipos.marcar(limite);
  ctrlTempo.definir(tempo);
  telaLimites.hidden = painelLimites.hidden = modo !== 'limites' && modo !== 'desafio';
  telaBrasil.hidden = modo !== 'brasil';
  telaContinentes.hidden = painelContinentes.hidden = modo !== 'continentes';
  info.hidden = modo === 'desafio';
  poe.caixa.hidden = modo !== 'limites';
  trilha.caixa.hidden = modo !== 'desafio';
  nota.hidden = modo !== 'brasil';
  nota.textContent = 'Compare as bordas da placa com o seu interior. Onde os desenhos mostram vulcões e focos de terremoto?';

  // Nomes dos fenômenos e exemplo só depois de observar, para não entregar a previsão.
  const revelado = modo === 'limites' && poe.observado;
  const chave = `${limite}-${tempo}-${revelado}`;
  if (chave !== desenhado) {
    if (!desenhado.startsWith(limite)) ondas.replaceChildren();
    desenhado = chave;
    const { nome, movimento, fenomenos, exemplo } = LIMITES[limite];
    info.replaceChildren(el('p', {}, el('strong', {}, `${nome}. `), revelado ? `Fenômenos: ${fenomenos.join(', ').toLowerCase()}. Exemplo: ${exemplo}` : `Aqui ${movimento}. Faça a previsão e observe.`));
    camada.replaceChildren(...corte(limite, tempo, revelado));
  }
  puxador.setAttribute('transform', `translate(${500 + tempo * 24} 420)`);
  rotularPuxador(`Puxador da placa: ${tempo.toFixed(1)} milhões de anos. Setas mudam o tempo.`);
  tempoTexto.textContent = `${tempo.toFixed(1).replace('.', ',')} milhões de anos · cerca de ${Math.round(deslocamentoKm(tempo))} km de deslocamento`;

  america.setAttribute('transform', `translate(${dx} ${dy})`);
  const junto = encaixou(dx, dy);
  situacao.textContent = junto ? '🧩 Encaixou! Os dois formavam parte da Pangeia.' : 'Separadas pelo oceano Atlântico';
  ctrlEpoca.definir(Math.round((ABERTURA_ATLANTICO * (1 - Math.min(1, Math.max(0, dx / LONGE.dx)))) / 10) * 10);
  rotularAmerica(`América do Sul, ${junto ? 'encaixada na África' : 'afastada da África'}. Use as setas para mover.`);
});

function reiniciar() {
  parar();
  const { modo } = estado.ler();
  novaPrevisao('divergente');
  estado.reiniciar();
  estado.mudar({ modo });
  ondas.replaceChildren();
  trilha.reiniciar();
  if (modo === 'desafio') trilha.abrir();
}
novaPrevisao('divergente');
