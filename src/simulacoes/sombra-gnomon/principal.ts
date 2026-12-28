/** Sombra do gnômon (6º ano) na base de palco: ao longo do dia, do ano e a órbita. */
import { animador, suave } from '../../base/animar';
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { CIDADES, DATAS, dataDoDia, horaEscrita, maiorSombra, posicaoDoSol, rumo, sombra } from './calculos';
import { cenaPatio, DEFS, grafico, noCeu, orbita } from './desenho';
import './estilo.css';

type Id = 'dia' | 'ano' | 'orbita' | 'desafio';
type Cidade = (typeof CIDADES)[number]['id'];
const inicial = { cidade: 'saopaulo' as Cidade, diaFixo: 80, horaBase: 8, diaBase: 1, horaDoAno: 12 };
let { cidade, diaFixo, horaBase, diaBase, horaDoAno } = inicial;
let abaAtual: Id = 'dia';

/** Uma unidade do relógio é uma hora (aba do dia) ou um dia (abas do ano). */
const relogioDia = { duracao: 240, porSegundo: 0.8, passo: 1 };
const relogioAno = { duracao: 365 * 20, porSegundo: 18, passo: 1 };
const opcoesDia: Array<[string, string]> = [
  ['cardeais', 'Pontos cardeais'], ['marcas', 'Marcas da ponta da sombra'], ['trajetoria', 'Caminho do Sol'],
  ['angulo', 'Altura do Sol'], ['comprimento', 'Comprimento'], ['comparar', 'Comparar junho e dezembro'],
];
const abas: Aba<Id>[] = [
  { id: 'dia', rotulo: 'Um dia', relogio: relogioDia, mostrar: opcoesDia },
  { id: 'ano', rotulo: 'Um ano', relogio: relogioAno, mostrar: [...opcoesDia.filter(([id]) => id !== 'marcas'), ['rastro', 'Marcas de cada mês'], ['grafico', 'Gráfico do ano']] },
  { id: 'orbita', rotulo: 'Por quê?', relogio: relogioAno },
  { id: 'desafio', rotulo: 'Desafio', relogio: relogioDia, mostrar: opcoesDia },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'sombra-gnomon.html',
  titulo: 'Sombra do gnômon',
  descricao: 'Pátio com uma vara vertical, o Sol no céu e a sombra no chão',
  roteiro: {
    objetivo: 'Inferir que a mudança da sombra de uma vara ao longo do dia e do ano evidencia os movimentos da Terra e a inclinação do seu eixo.',
    perguntas: [
      'Em que horário a sombra fica mais curta? Para onde ela aponta de manhã e à tarde?',
      'A sombra do meio-dia é igual em junho e em dezembro? Compare duas cidades.',
      'O Sol se move pelo céu ou é a Terra que gira? O que a sombra sozinha mostra?',
      'Se o eixo da Terra não fosse inclinado, a sombra do meio-dia mudaria ao longo do ano?',
    ],
    atividade: 'Fixem uma vara bem vertical num chão plano. Marquem a ponta da sombra de hora em hora e repitam a cada dois meses. A linha da menor sombra indica a direção norte-sul. Nunca olhem diretamente para o Sol. A simulação usa a hora solar: o meio-dia solar pode diferir do relógio em dezenas de minutos, conforme a longitude e a época.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    anima.parar();
    abaAtual = aba;
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    anima.parar();
    ({ cidade, diaFixo, horaBase, diaBase, horaDoAno } = inicial);
    novaPrevisao();
    poeDia.definir(PREVISAO_DIA);
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
/** Ao trocar de cidade ou de data, o Sol desliza até o novo lugar. */
const anima = animador(() => palco.atualizar());
let deOnde = { lat: 0, dia: 0 };
function deslizar(mudar: () => void) {
  const antes = { lat: latitude(), dia: diaFixo };
  mudar();
  deOnde = antes;
  anima.tocar(1100);
}

const defs = svg('defs');
defs.innerHTML = DEFS;
cena.prepend(defs);

const latitude = () => CIDADES.find((c) => c.id === cidade)!.latitude;
/** O dia vai das 6h às 18h e recomeça (a noite é pulada). */
const horaAgora = () => 6 + ((horaBase - 6 + relogio.tempo) % 12);
const diaDoAno = () => ((diaBase - 1 + relogio.tempo) % 365) + 1;

/* ---------- Sol arrastável: mudar a hora ---------- */
const desenhoMundo = svg('g');
const sol = svg('g', {}, svg('circle', { class: 'sol-pega', r: 34 }));
function irParaHora(h: number) {
  anima.parar();
  horaBase = Math.min(17.95, Math.max(6, h));
  relogio.voltar();
}
const rotularSol = arrastavel(cena, sol, {
  rotulo: 'Sol',
  aoArrastar: (p) => {
    let melhor = 12;
    let menor = Infinity;
    for (let h = 6; h <= 17.9; h += 0.1) {
      const [x, y] = noCeu(posicaoDoSol(latitude(), diaFixo, h));
      const d = Math.hypot(x - p.x, y - p.y);
      if (d < menor) [menor, melhor] = [d, h];
    }
    irParaHora(Math.round(melhor * 10) / 10);
  },
  aoMover: (dx, dy) => irParaHora(Math.round((horaAgora() + (dx || -dy) * 0.5) * 2) / 2),
});
mundo.append(desenhoMundo, sol);

/* ---------- Painéis ---------- */
const escolhasCidade = (['dia', 'ano'] as const).map((aba) => {
  const e = escolha<Cidade>('Cidade', `cidade-${aba}`, CIDADES.map((c) => [c.id, c.nome]), (v) => {
    deslizar(() => { cidade = v; });
    novaPrevisao();
  });
  e.grupo.classList.add('cidade');
  palco.painel(aba).append(e.grupo);
  return e;
});
const escolhaData = escolha<string>('Data', 'data', DATAS.map((d) => [String(d.dia), d.nome]), (v) => {
  deslizar(() => { diaFixo = Number(v); });
});
escolhaData.grupo.classList.add('data');
const leitura = el('p', { class: 'medida' });
palco.painel('dia').append(escolhaData.grupo, leitura);

const PREVISAO_DIA = { pergunta: 'Entre as 8h e o meio-dia, o que acontece com a sombra?', opcoes: ['Fica mais comprida', 'Fica mais curta', 'Não muda'], certa: 1, explicacao: 'O Sol sobe no céu e a sombra encurta. Ao meio-dia solar ela é a menor do dia; depois volta a crescer, do outro lado.' };
const poeDia = preverObservarExplicar('▶ Das 8h em diante', () => {
  horaBase = 8;
  relogio.voltar();
  if (semMovimento()) relogio.irPara(4);
  else relogio.tocar();
});
poeDia.definir(PREVISAO_DIA);
palco.rodape('dia').append(
  secao('Investigar: prever e observar', false, poeDia.caixa),
  el('p', { class: 'explicacao' }, 'Toque ▶ ou arraste o Sol. Quem gira é a Terra, de oeste para leste: por isso vemos o Sol subir do lado leste e descer do lado oeste.'),
);

const ctrlHora = deslizante('Hora observada todo dia', { min: 8, max: 16 }, (v) => `${v}h`, (v) => {
  horaDoAno = v;
  palco.atualizar();
});
const leituraAno = el('p', { class: 'medida' });
palco.painel('ano').append(ctrlHora.caixa, leituraAno);

const poeAno = preverObservarExplicar('▶ Observar o ano', () => {
  diaBase = 1;
  relogio.voltar();
  if (semMovimento()) relogio.irPara(171);
  else relogio.tocar();
});
function novaPrevisao() {
  const r = maiorSombra(latitude());
  const nome = CIDADES.find((c) => c.id === cidade)!.nome;
  poeAno.definir({
    pergunta: `Em ${nome}, ao meio-dia, a sombra é maior em junho ou em dezembro?`,
    opcoes: ['Em junho', 'Em dezembro', 'Praticamente igual'],
    certa: r === 'junho' ? 0 : r === 'dezembro' ? 1 : 2,
    explicacao: r === 'iguais'
      ? 'Na linha do Equador o Sol passa 23° ao norte em junho e 23° ao sul em dezembro: as sombras têm o mesmo tamanho, em lados opostos.'
      : 'Em junho o hemisfério sul está inclinado para longe do Sol: ao meio-dia o Sol fica mais baixo, ao norte, e a sombra é maior.',
  });
}
palco.rodape('ano').append(secao('Investigar: prever e observar', false, poeAno.caixa));

palco.painel('orbita').append(
  el('p', { class: 'observacao' }, 'Toque ▶ para a Terra percorrer a órbita.'),
  el('p', { class: 'explicacao' }, 'A Terra dá uma volta em torno do Sol em cerca de um ano (translação) e gira em torno de si em cerca de um dia (rotação). O eixo é inclinado cerca de 23,4° e aponta sempre quase na mesma direção do espaço.'),
  el('p', { class: 'explicacao' }, 'Por isso, em junho o hemisfério norte recebe o Sol mais de frente e, em dezembro, o sul. As estações não são causadas pela distância ao Sol.'),
);

/* ---------- Desafios ---------- */
const comecar = (h: number, dia: number, c: Cidade = 'saopaulo') => () => {
  anima.parar();
  cidade = c;
  diaFixo = dia;
  horaBase = h;
  relogio.voltar();
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Encontre o horário em que a sombra é a menor do dia (arraste o Sol).', explicacao: 'É o meio-dia solar, quando o Sol está mais alto.', conferir: () => Math.abs(horaAgora() - 12) <= 0.25, preparar: comecar(8, 80) },
  { enunciado: 'Deixe a sombra apontando para o oeste (ligue os pontos cardeais).', explicacao: 'Com o Sol a leste, de manhã, a sombra cai para o oeste.', conferir: () => {
      const s = sombra(posicaoDoSol(latitude(), diaFixo, horaAgora()));
      return rumo(s.leste, s.norte) === 'oeste';
    }, preparar: comecar(15, 80) },
  { enunciado: 'Ao meio-dia de 21 de junho em São Paulo, para onde aponta a sombra?', opcoes: ['Norte', 'Sul', 'Não há sombra'], certa: 1, explicacao: 'O Sol está ao norte, então a sombra aponta para o sul.', preparar: comecar(12, 172) },
  { enunciado: 'Qual movimento da Terra explica a sombra mudar ao longo de um dia?', opcoes: ['Rotação', 'Translação', 'Nenhum'], certa: 0, explicacao: 'A rotação faz o Sol parecer atravessar o céu.', preparar: comecar(9, 80) },
  { enunciado: 'O que mais explica a sombra do meio-dia mudar ao longo do ano?', opcoes: ['A distância ao Sol', 'O eixo inclinado durante a translação', 'O Sol ficar maior'], certa: 1, explicacao: 'Com o eixo inclinado, a altura do Sol ao meio-dia muda enquanto a Terra percorre a órbita.', preparar: comecar(12, 355) },
]));
palco.painel('desafio').append(trilha.caixa);

/* ---------- Desenho ---------- */
function desenhar({ aba, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  const doDia = aba === 'dia' || aba === 'desafio';
  const hora = doDia ? horaAgora() : horaDoAno;
  const g = anima.ativo ? suave(anima.f) : 1;
  const dia = doDia ? Math.round(deOnde.dia + (diaFixo - deOnde.dia) * g) : Math.floor(diaDoAno());
  const lat = deOnde.lat + (latitude() - deOnde.lat) * g;
  desenhoMundo.innerHTML = aba === 'orbita'
    ? orbita(dia, latitude(), CIDADES.find((c) => c.id === cidade)!.nome.replace(/ \(.*/, ''))
    : cenaPatio({ latitude: lat, dia, hora, mostrar: doDia ? mostrar : new Set([...mostrar].filter((m) => m !== 'marcas')) }) + (aba === 'ano' && mostrar.has('grafico') ? grafico(lat, dia) : '');
  const [x, y] = noCeu(posicaoDoSol(lat, dia, hora));
  sol.setAttribute('display', doDia ? 'inline' : 'none');
  sol.setAttribute('transform', `translate(${x} ${y})`);
  rotularSol(`Sol, às ${horaEscrita(hora)}. Setas mudam a hora.`);

  for (const e of escolhasCidade) e.marcar(cidade);
  escolhaData.marcar(String(diaFixo));
  ctrlHora.definir(horaDoAno);
  const s = sombra(posicaoDoSol(lat, dia, hora));
  const para = Number.isFinite(s.comprimento) ? `sombra ${rumo(s.leste, s.norte).replace(/^(?!quase)/, 'para ')}` : 'Sol no horizonte';
  const marco = DATAS.find((d) => d.dia === diaFixo)!.marco;
  leitura.textContent = `${horaEscrita(hora)} · ${marco}`;
  leituraAno.textContent = `${dataDoDia(dia)} às ${horaDoAno}h · ${para}`;
}

novaPrevisao();
palco.iniciar();
// Começa parado, às 8h: a sombra só anda depois da previsão ou do ▶.
relogio.pausar();
