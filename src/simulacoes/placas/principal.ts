/** Placas tectônicas (7º ano) na base de palco: limites, continentes, Brasil e desafios. */
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { confete, semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { numero } from '../../base/palco/medidas';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { ABERTURA_ATLANTICO, deslocamentoKm, DURACAO, haQuanto, HISTORIA, KM_POR_UNIDADE, LIMITES, tempoPara, type Limite } from './calculos';
import { ABERTURA_X, cenaBrasil, cenaContinentes, cenaLimite, DEFS, deslocamentoAmerica } from './desenho';
import './estilo.css';

type Id = 'limites' | 'continentes' | 'brasil' | 'desafio';
const inicial = { limite: 'divergente' as Limite, velocidade: 5 };
let { limite, velocidade } = inicial;

const geologico = { duracao: DURACAO, porSegundo: 2, passo: 1 };
const fita = { x: KM_POR_UNIDADE, y: null, unidade: 'km' };
const cronometro = (t: number) => `${numero(t, 1)} Ma`;
const NOMES: [string, string] = ['nomes', 'Nomes'];
const TREMORES: [string, string] = ['terremotos', 'Focos de terremotos'];
const MANTO: [string, string] = ['conveccao', 'Movimento do manto'];
const SETAS: [string, string] = ['setas', 'Sentido das placas'];
const abas: Aba<Id>[] = [
  { id: 'limites', rotulo: 'Limites', relogio: geologico, fita, cronometro, mostrar: [NOMES, SETAS, TREMORES, MANTO, ['idade', 'Idade da rocha nova'], ['faixas', 'Faixas alternadas']] },
  { id: 'continentes', rotulo: 'Continentes', relogio: { duracao: HISTORIA, porSegundo: 10, passo: 10 }, cronometro, mostrar: [NOMES, ['fosseis', 'Fósseis iguais'], ['rochas', 'Rochas iguais'], ['dorsal', 'Dorsal no Atlântico']] },
  { id: 'brasil', rotulo: 'E o Brasil?', relogio: geologico, fita, cronometro, mostrar: [NOMES, SETAS, TREMORES, MANTO] },
  { id: 'desafio', rotulo: 'Desafio', relogio: geologico, fita, cronometro, mostrar: [NOMES, SETAS, TREMORES] },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'placas-tectonicas.html',
  titulo: 'Placas tectônicas',
  descricao: 'Cena das placas tectônicas',
  roteiro: {
    objetivo: 'Explicar terremotos, vulcões, tsunamis e o formato dos continentes com o modelo das placas tectônicas.',
    perguntas: [
      'Usando a fita e o cronômetro, a que velocidade as bandeiras A e B se aproximam ou se afastam?',
      'Para onde vai a rocha da placa que mergulha? Por que os vulcões não ficam sobre a fossa?',
      'Por que há tantos terremotos no Chile e tão poucos, e fracos, no Brasil?',
      'Que pistas, além do formato, indicam que a América do Sul e a África já estiveram unidas?',
    ],
    atividade: 'Cada grupo escolhe um limite, prevê o que vai surgir, observa, mede a velocidade e apresenta um exemplo real. Lembre a turma de que o manto é sólido e flui muito devagar, e de que o peso da placa que afunda é a principal força que puxa as placas.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    ondas.replaceChildren();
    if (aba === 'desafio') trilha.abrir();
    if (aba === 'limites') novaPrevisao();
  },
  aoReiniciar: () => {
    ({ limite, velocidade } = inicial);
    ondas.replaceChildren();
    novaPrevisao();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
let abaAtual: Id = 'limites';

const defs = svg('defs');
defs.innerHTML = DEFS;
cena.prepend(defs);

/* ---------- Placas arrastáveis: empurrar a placa é avançar o tempo ---------- */
let pego = { x: 0, y: 0, t: 0 };
/** `eixo` e `sentido` dizem para onde esta placa anda quando o tempo passa. */
function placa(rotulo: string, eixo: 'x' | 'y', sentido: () => number) {
  const alvo = svg('g', { class: 'placa' }, svg('rect', { class: 'area-placa' }));
  const rotular = arrastavel(cena, alvo, {
    rotulo,
    aoPegar: (p) => (pego = { ...p, t: relogio.tempo }),
    aoArrastar: (p) => relogio.irPara(pego.t + tempoPara((p[eixo] - pego[eixo]) * sentido() * (limite === 'subducao' ? 1 : 2), velocidade)),
    aoMover: (dx, dy) => relogio.irPara(relogio.tempo + (eixo === 'x' ? dx : dy) * sentido()),
  });
  return { alvo, rotular };
}
const esquerda = placa('Placa da esquerda', 'x', () => (limite === 'divergente' ? -1 : 1));
const direita = placa('Placa da direita', 'x', () => (limite === 'divergente' ? 1 : -1));
const cima = placa('Placa da esquerda, para cima', 'y', () => -1);
const baixo = placa('Placa da direita, para baixo', 'y', () => 1);
// O continente anda conforme a história: arrastar para longe aproxima de hoje.
let pegaTempo = 0;
const continente = svg('g', { class: 'placa' }, svg('rect', { class: 'area-placa', x: 310, y: 160, width: 170, height: 300 }));
const rotularContinente = arrastavel(cena, continente, {
  rotulo: 'América do Sul',
  aoPegar: (p) => (pegaTempo = p.x - deslocamentoAmerica(relogio.tempo)),
  aoArrastar: (p) => {
    const fracao = Math.min(1, Math.max(0, -(p.x - pegaTempo) / (ABERTURA_X / 2)));
    relogio.irPara(fracao === 0 ? HISTORIA - ABERTURA_ATLANTICO : HISTORIA - ABERTURA_ATLANTICO * (1 - fracao));
  },
  aoMover: (dx) => relogio.irPara(Math.max(HISTORIA - ABERTURA_ATLANTICO, relogio.tempo) - dx * 10),
});
const ondas = svg('g', { class: 'ondas', 'aria-hidden': 'true' });
const desenhoMundo = svg('g');
mundo.append(desenhoMundo, esquerda.alvo, direita.alvo, cima.alvo, baixo.alvo, continente, ondas);

function posicionar(alvo: SVGElement, visivel: boolean, x: number, y: number, largura: number, altura: number) {
  alvo.setAttribute('display', visivel ? 'inline' : 'none');
  const r = alvo.firstElementChild!;
  for (const [k, v] of Object.entries({ x, y, width: largura, height: altura })) r.setAttribute(k, String(v));
}

/* ---------- Painel: limites ---------- */
const tipos = escolha<Limite>('Tipo de limite', 'limite', [['divergente', 'Divergente'], ['subducao', 'Oceano × continente'], ['colisao', 'Dois continentes'], ['transformante', 'Transformante']], (novo) => {
  limite = novo;
  ondas.replaceChildren();
  novaPrevisao();
  relogio.voltar();
});
const ctrlVelocidade = deslizante('Velocidade entre as placas', { min: 2, max: 10 }, (v) => `${v} cm por ano`, (v) => {
  velocidade = v;
  palco.atualizar();
});
const leitura = el('p', { class: 'medida' });
const info = el('p', { class: 'explicacao', 'aria-live': 'polite' });

const PERGUNTAS: Record<Limite, { opcoes: string[]; certa: number; explicacao: string }> = {
  divergente: { opcoes: ['Uma cadeia de montanhas submarinas', 'Uma fossa profunda', 'Nada muda'], certa: 0, explicacao: 'O magma sobe no espaço aberto, esfria e forma rocha nova: é a dorsal oceânica.' },
  subducao: { opcoes: ['Uma dorsal no meio do mar', 'Fossa e montanhas com vulcões', 'Só uma estrada torta'], certa: 1, explicacao: 'A placa oceânica afunda. A água que ela libera faz parte do manto acima derreter: surgem vulcões, além da fossa e de terremotos fortes.' },
  colisao: { opcoes: ['Montanhas muito altas', 'Um oceano novo', 'Uma fossa profunda'], certa: 0, explicacao: 'A crosta continental é pouco densa e não afunda facilmente: ela se dobra e se empilha, em cima e embaixo.' },
  transformante: { opcoes: ['Vulcões em fila', 'Estrada e rio deslocados, com terremotos', 'Rocha nova'], certa: 1, explicacao: 'As placas travam, acumulam tensão e escorregam de repente: terremoto.' },
};
const poe = preverObservarExplicar('▶ Começar do zero e observar', () => {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(DURACAO / 2);
  else relogio.tocar();
});
function novaPrevisao() {
  poe.definir({ pergunta: `Se ${LIMITES[limite].movimento}, o que vai aparecer?`, ...PERGUNTAS[limite] });
}

const FOCO: Record<Limite, [number, number]> = { divergente: [500, 300], subducao: [590, 300], colisao: [500, 290], transformante: [500, 302] };
const aviso = el('p', { class: 'observacao', role: 'status' });
const tremer = botao('Provocar terremoto', () => {
  const [x, y] = FOCO[limite];
  // O chão treme: rápido no começo, cada vez mais fraco.
  if (!semMovimento()) desenhoMundo.animate(Array.from({ length: 22 }, (_, i) => ({ transform: `translate(${(i % 2 ? 1 : -1) * 11 * (1 - i / 21)}px, ${(i % 3 ? 1 : -1) * 5 * (1 - i / 21)}px)` })), { duration: 1500 });
  ondas.replaceChildren(...[0, 1, 2].map((i) => svg('circle', { cx: x, cy: y, r: semMovimento() ? 40 + i * 35 : 30, class: 'sismica', style: `animation-delay:${i * 0.3}s` })));
  if (limite === 'subducao') {
    // O fundo do mar sobe de repente junto à fossa e empurra a água: tsunami.
    ondas.append(svg('path', { d: 'M520 210q20-34 40 0', class: 'tsunami' }));
    aviso.textContent = 'O fundo do mar subiu de repente junto à fossa e empurrou a água: começa um tsunami.';
  } else aviso.textContent = 'As ondas sísmicas se espalham a partir do foco. Aqui, sem deslocar o fundo do mar para cima, o risco de tsunami é pequeno.';
});

palco.painel('limites').append(
  tipos.grupo, ctrlVelocidade.caixa,
);
palco.rodape('limites').append(
  secao('Investigar: prever e observar', false, poe.caixa),
  leitura, info, tremer, aviso,
);

/* ---------- Painéis das outras abas ---------- */
const situacao = el('p', { class: 'medida', 'aria-live': 'polite' });
palco.painel('continentes').append(situacao);
palco.rodape('continentes').append(
  el('p', { class: 'explicacao' }, `Toque ▶ para correr da Pangeia até hoje, ou arraste a América do Sul. Os dois continentes começaram a se separar há cerca de ${ABERTURA_ATLANTICO} milhões de anos.`),
  el('p', { class: 'observacao' }, 'Contornos muito simplificados. Fósseis do réptil Mesosaurus aparecem nos dois lados, e ele não atravessaria um oceano a nado.'),
);
palco.rodape('brasil').append(
  el('p', { class: 'explicacao' }, 'O Brasil está no interior da placa Sul-Americana, longe das bordas, onde a maior parte da energia se acumula. Por isso terremotos fortes são raros aqui. Há abalos menores, ligados a falhas antigas: em 1986, João Câmara (RN) sentiu um tremor de magnitude próxima de 5.'),
  el('p', { class: 'observacao' }, 'Marque "Focos de terremotos" e compare as bordas com o meio da placa. A dorsal aparece parada, como referência. Vertical fora de escala.'),
);

/* ---------- Desafios ---------- */
const preparar = (novo: Limite, v = 5) => () => {
  limite = novo;
  velocidade = v;
  relogio.voltar();
};
const trilha = trilhaDeDesafios([
  { enunciado: 'Ligue o cronômetro e a fita: quanto as bandeiras A e B se afastam por ano?', opcoes: ['2 cm', '5 cm', '10 cm'], certa: 2, explicacao: 'Elas se afastam 100 km a cada milhão de anos: 10 cm por ano.', preparar: preparar('divergente', 10) },
  { enunciado: 'Empurre ou deixe correr até as montanhas ganharem neve no alto.', explicacao: 'Quanto mais as placas encurtam a região, mais altas as montanhas e mais funda a sua raiz.', conferir: () => deslocamentoKm(relogio.tempo, velocidade) >= 500, preparar: preparar('colisao') },
  { enunciado: 'Que encontro de placas formou a Cordilheira dos Andes?', opcoes: ['Duas placas se afastando', 'Placa oceânica mergulhando sob a continental', 'Duas placas deslizando'], certa: 1, explicacao: 'A placa de Nazca mergulha sob a Sul-Americana.', preparar: preparar('subducao') },
  { enunciado: 'Em qual limite não se cria nem se destrói crosta?', opcoes: ['Divergente', 'Convergente', 'Transformante'], certa: 2, explicacao: 'No limite transformante as placas só deslizam uma ao lado da outra.', preparar: preparar('transformante') },
  { enunciado: 'Por que terremotos fortes são raros no Brasil?', opcoes: ['Porque o clima é tropical', 'Porque o país está no meio de uma placa', 'Porque não há rochas antigas'], certa: 1, explicacao: 'Longe das bordas, há muito menos tensão acumulada.' },
]);
palco.painel('desafio').append(trilha.caixa);

/* ---------- Desenho ---------- */
function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  const o = { tempo, velocidade, mostrar };
  desenhoMundo.innerHTML = aba === 'brasil' ? cenaBrasil(o) : aba === 'continentes' ? cenaContinentes(o) : cenaLimite(limite, o);
  const limites = aba === 'limites' || aba === 'desafio';
  const lado = limites && limite !== 'transformante';
  posicionar(esquerda.alvo, lado, 150, 220, 260, limite === 'colisao' ? 110 : 120);
  posicionar(direita.alvo, lado && limite !== 'subducao', 590, 220, 260, limite === 'colisao' ? 110 : 120);
  posicionar(cima.alvo, limites && limite === 'transformante', 180, 100, 280, 420);
  posicionar(baixo.alvo, limites && limite === 'transformante', 540, 100, 280, 420);
  continente.setAttribute('display', aba === 'continentes' ? 'inline' : 'none');
  continente.setAttribute('transform', `translate(${deslocamentoAmerica(tempo)} 0)`);
  for (const p of [esquerda, direita, cima, baixo]) p.rotular(`Placa: arraste ou use as setas para avançar e voltar o tempo. Agora ${numero(tempo, 1)} milhões de anos.`);
  rotularContinente(`América do Sul, há ${Math.round(haQuanto(tempo))} milhões de anos. Setas para os lados.`);

  tipos.marcar(limite);
  ctrlVelocidade.definir(velocidade);
  leitura.textContent = `${numero(tempo, 1)} milhões de anos · as placas andaram ${numero(deslocamentoKm(tempo, velocidade))} km uma em relação à outra`;
  const { nome, movimento, fenomenos, exemplo } = LIMITES[limite];
  const frase = poe.observado ? `${nome}: ${fenomenos}. Exemplo: ${exemplo}` : `Aqui ${movimento}. Faça a previsão e observe.`;
  if (info.textContent !== frase) info.textContent = frase;
  const ma = haQuanto(tempo);
  const onde = ma >= ABERTURA_ATLANTICO ? 'Unidas: parte da Pangeia' : ma > 0 ? 'O Atlântico Sul está se abrindo' : 'Posição de hoje';
  if (situacao.textContent !== onde) {
    if (ma === HISTORIA && aba === 'continentes') confete();
    situacao.textContent = onde;
  }
}

novaPrevisao();
palco.iniciar();
