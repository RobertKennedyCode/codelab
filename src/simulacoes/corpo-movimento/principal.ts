/** Corpo em movimento (6º ano): músculos, ossos e o caminho do impulso nervoso. */
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios, type Pergunta } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { bicepsComprimento, CAMINHOS, contrai, etapaEm, limitar, total, type Caminho, type Musculo } from './calculos';
import { anguloDoPonto, braco, cenaImpulso, mao, texto } from './desenho';
import './estilo.css';

type Id = 'braco' | 'impulso' | 'desafio';
const INICIAL = 40;
let angulo = INICIAL;
let ativo: Musculo | null = null;
let caminho: Caminho = 'voluntario';
let comecou = false;
let abaAtual: Id = 'braco';
let desafioVista: 'braco' | 'impulso' = 'braco';

const tempoDe = (c: Caminho) => ({ duracao: total(c), porSegundo: total(c) / 8, passo: 10 });
const mostrar: Array<[string, string]> = [['nomes', 'Nomes'], ['nervos', 'Nervos']];
/** O caminho mais longo define o relógio; o reflexo termina antes. */
const relogio3 = tempoDe('voluntario');
const palco = montarPalco<Id>(document.body, {
  pagina: 'corpo-movimento.html',
  titulo: 'Corpo em movimento',
  descricao: 'Braço com ossos e músculos, e o caminho do impulso nervoso',
  roteiro: {
    objetivo: 'Explicar como os sistemas nervoso, muscular e ósseo trabalham juntos no movimento, comparando um ato voluntário e um reflexo.',
    perguntas: [
      'Um músculo consegue empurrar um osso? Como o braço volta a se esticar?',
      'Que caminho a informação faz desde os olhos até a mão pegar o copo?',
      'Por que a mão sai da panela quente antes de você sentir a dor?',
      'O que sustenta o corpo quando os músculos puxam?',
    ],
    atividade: 'Com a mão no próprio braço, dobrem e estiquem o cotovelo e sintam qual músculo endurece em cada caso. Depois, em duplas, testem o tempo de reação segurando e soltando uma régua. Os tempos da simulação são valores arredondados e variam; o desenho mostra poucos músculos e nervos (há muitos outros envolvidos). Nunca teste reflexos com calor ou objetos perigosos.',
  },
  abas: [
    { id: 'braco', rotulo: '💪 Músculos e ossos', mostrar },
    { id: 'impulso', rotulo: '⚡ Impulso', relogio: relogio3, mostrar },
    { id: 'desafio', rotulo: '⭐ Desafio', relogio: relogio3, mostrar },
  ] satisfies Aba<Id>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    abaAtual = aba;
    comecou = false;
    ativo = null;
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    angulo = INICIAL;
    ativo = null;
    caminho = 'voluntario';
    comecou = false;
    novasPrevisoes();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { mundo, relogio } = palco;

/* ---------- Mão arrastável ---------- */
const desenhoMundo = svg('g');
const alvo = svg('g');
alvo.innerHTML = '<circle class="pega" r="48"/><path d="M-10-40l10-14 10 14M-10 40l10 14 10-14" fill="none" stroke="#14182b" stroke-width="5"/>';
mundo.append(desenhoMundo, alvo);
function moverBraco(a: number) {
  const novo = limitar(a);
  ativo = contrai(angulo, novo) ?? ativo;
  angulo = novo;
  palco.atualizar();
}
const rotular = arrastavel(palco.cena, alvo, {
  rotulo: 'Mão',
  aoArrastar: (p) => moverBraco(anguloDoPonto(p.x, p.y)),
  aoMover: (dx, dy) => moverBraco(angulo + (dx - dy) * 10),
});

/* ---------- Braço ---------- */
const ctrl = deslizante('Dobra do cotovelo', { min: 10, max: 140, passo: 5 }, (v) => `${v}°`, moverBraco);
const estado = el('p', { class: 'medida', 'aria-live': 'polite' });
palco.painel('braco').append(el('p', { class: 'observacao' }, 'Arraste a mão (ou use as setas).'), ctrl.caixa, estado);
const poeBraco = preverObservarExplicar('▶ Esticar e observar', () => moverBraco(10));
const P_BRACO: Pergunta = { pergunta: 'Com o cotovelo dobrado, que músculo puxa o antebraço para esticar o braço?', opcoes: ['O bíceps, empurrando', 'O tríceps, puxando', 'Os ossos sozinhos'], certa: 1, explicacao: 'Músculos só puxam. O tríceps, atrás do braço, contrai e estica o cotovelo enquanto o bíceps relaxa. Eles são antagonistas.' };
palco.rodape('braco').append(secao('🔎 Investigar: prever e observar', false, poeBraco.caixa));

/* ---------- Impulso ---------- */
function soltar(c: Caminho) {
  caminho = c;
  comecou = true;
  relogio.voltar();
  if (semMovimento()) relogio.irPara(total(c));
  else relogio.tocar();
}
const menu = escolha<Caminho>('Situação', 'caminho', [['voluntario', '🥤 Pegar o copo'], ['reflexo', '🔥 Panela quente']], (c) => {
  caminho = c;
  comecou = false;
  relogio.voltar();
});
const enviar = el('button', { type: 'button' }, '⚡ Enviar o impulso');
enviar.addEventListener('click', () => soltar(caminho));
const passos = el('ol', { class: 'observacao' });
palco.painel('impulso').append(menu.grupo, enviar, passos);
const poeImpulso = preverObservarExplicar('▶ Encostar e observar', () => soltar('reflexo'));
const P_IMPULSO: Pergunta = { pergunta: 'Você encosta na panela quente. O que acontece primeiro?', opcoes: ['Sinto a dor e depois tiro a mão', 'Tiro a mão e depois sinto a dor', 'O cérebro pensa e decide tirar'], certa: 1, explicacao: 'No reflexo, a medula responde direto ao músculo. O aviso ao cérebro chega um pouco depois.' };
palco.rodape('impulso').append(secao('🔎 Investigar: prever e observar', false, poeImpulso.caixa));
function novasPrevisoes() {
  poeBraco.definir(P_BRACO);
  poeImpulso.definir(P_IMPULSO);
}

/* ---------- Desafios ---------- */
const vistaBraco = (a: number) => () => {
  desafioVista = 'braco';
  angulo = a;
  ativo = null;
  palco.atualizar();
};
const vistaImpulso = (c: Caminho) => () => {
  desafioVista = 'impulso';
  caminho = c;
  comecou = false;
  relogio.voltar();
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Mova a mão até o bíceps ficar bem encurtado.', explicacao: 'Ao dobrar bastante o cotovelo, o bíceps contrai, fica mais curto e mais grosso.', conferir: () => bicepsComprimento(angulo) < 0.8, preparar: vistaBraco(20) },
  { enunciado: 'Estique o braço quase todo. Deixe o bíceps relaxado.', explicacao: 'Quem puxa para esticar é o tríceps.', conferir: () => angulo <= 30, preparar: vistaBraco(110) },
  { enunciado: 'No reflexo, quem manda o músculo se mexer primeiro?', opcoes: ['O cérebro', 'A medula espinhal', 'O osso'], certa: 1, explicacao: 'A medula responde rápido, antes de o cérebro perceber.', preparar: vistaImpulso('reflexo') },
  { enunciado: 'O que une o músculo ao osso?', opcoes: ['Tendões', 'Nervos', 'Pele'], certa: 0, explicacao: 'Os tendões transmitem a força do músculo ao osso.', preparar: vistaBraco(60) },
  { enunciado: 'Ao pegar o copo por vontade própria, onde a decisão é tomada?', opcoes: ['No músculo', 'No cérebro', 'Na pele'], certa: 1, explicacao: 'O cérebro recebe a informação dos olhos, decide e envia a ordem.', preparar: vistaImpulso('voluntario') },
]));
palco.painel('desafio').append(trilha.caixa);

/* ---------- Desenho ---------- */
const escrever = (no: HTMLElement, t: string) => {
  if (no.textContent !== t) no.textContent = t;
};
let listaDe = '';
function desenhar({ aba, tempo, mostrar: ligados }: Quadro<Id>) {
  abaAtual = aba;
  const vista = aba === 'desafio' ? desafioVista : aba;
  const ms = comecou ? Math.min(tempo, total(caminho)) : 0;
  if (comecou && tempo >= total(caminho) && relogio.tocando) queueMicrotask(() => relogio.pausar());
  desenhoMundo.innerHTML = vista === 'braco'
    ? `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#fff4e6"/>${braco(angulo, ativo, ligados)}${texto(ativo ? `contraindo: ${ativo === 'biceps' ? 'bíceps' : 'tríceps'}` : 'braço parado', 640, 90)}${texto('modelo simplificado', 650, 575)}`
    : cenaImpulso(caminho, ms, comecou, ligados);
  const m = mao(angulo);
  alvo.setAttribute('display', vista === 'braco' ? 'inline' : 'none');
  alvo.setAttribute('transform', `translate(${m.x} ${m.y})`);
  rotular(`Mão. Cotovelo dobrado ${Math.round(angulo)} graus. Setas para cima dobram.`);
  ctrl.definir(Math.round(angulo));
  escrever(estado, ativo === 'biceps' ? 'Bíceps contrai (encurta); tríceps relaxa.' : ativo === 'triceps' ? 'Tríceps contrai; bíceps relaxa.' : 'Mova o braço e observe.');
  menu.marcar(caminho);
  const atual = comecou ? etapaEm(caminho, ms).indice : -1;
  const chave = `${caminho}${atual}`;
  if (chave !== listaDe) {
    listaDe = chave;
    passos.replaceChildren(...CAMINHOS[caminho].slice(0, atual + 1).map((e) => el('li', {}, e.texto)));
  }
}

novasPrevisoes();
palco.iniciar();
relogio.pausar();
