/** Clima e tempo (8º ano): circulação, previsão do tempo, aquecimento global e cidade. */
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios, type Pergunta } from '../../base/interacao';
import { montarPalco, secao, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import {
  ACOES, calorDaCidade, cinturao, DURACAO, em2100, NOMES_VENTO, OBRAS, tempoEm, type Acao, type Obra,
} from './calculos';
import { cenaCidade, cenaPlaneta, cenaTempo, cenaVentos, frenteDoY, frenteNoMapa, latitudeDoY, textoLatitude, xDaBorda, yDaFrente, yDaLatitude } from './desenho';
import './estilo.css';

type Id = 'ventos' | 'previsao' | 'planeta' | 'cidade' | 'desafio';
type Vista = Exclude<Id, 'desafio'>;
let abaAtual: Id = 'ventos';
let desafioVista: Vista = 'ventos';
let latitude = 0;
let horaBase = 0;
const acoes = new Set<Acao>();
const obras = new Set<Obra>();

const vento = { duracao: 600, porSegundo: 1, passo: 0.5 };
const horas = { duracao: DURACAO, porSegundo: 4, passo: 3 };
const seculo = { duracao: 75, porSegundo: 6, passo: 5 };
const temporal = { duracao: 60, porSegundo: 6, passo: 5 };

const palco = montarPalco<Id>(document.body, {
  pagina: 'clima.html',
  titulo: 'Clima e tempo',
  descricao: 'Globo com ventos, estação meteorológica com mapa, gráfico do aquecimento e uma cidade',
  roteiro: {
    objetivo: 'Relacionar o aquecimento desigual da Terra à circulação da atmosfera e dos oceanos, usar variáveis do tempo para prever a chegada de uma frente fria e discutir ações que ajudam a restabelecer o equilíbrio ambiental.',
    perguntas: [
      'Qual a diferença entre tempo e clima?',
      'Por que o Equador é, em média, mais quente que os polos?',
      'Que sinais nos instrumentos avisam que uma frente fria está chegando?',
      'Que ações dependem de cada pessoa e quais dependem de governos e empresas?',
    ],
    atividade: 'Montem um pluviômetro com garrafa e régua e anotem por duas semanas chuva, temperatura, nebulosidade e vento, comparando com a previsão do INMET. Tempo é o que acontece em horas ou dias; clima é o padrão de muitos anos (em geral 30). Os modelos são simplificados e os valores são ilustrativos: relevo, oceanos e vegetação mudam muito o resultado real.',
  },
  abas: [
    { id: 'ventos', rotulo: 'Ventos', relogio: vento, mostrar: [['ventos', 'Ventos'], ['nuvens', 'Nuvens'], ['celulas', 'Células de ar'], ['correntes', 'Correntes do mar'], ['sol', 'Raios do Sol'], ['latitudes', 'Latitudes']] },
    { id: 'previsao', rotulo: 'Previsão', relogio: horas, mostrar: [['valores', 'Medidas'], ['grafico', 'Gráfico']] },
    { id: 'planeta', rotulo: 'Planeta', relogio: seculo, mostrar: [['comparar', 'Comparar sem ações']] },
    { id: 'cidade', rotulo: 'Cidade', relogio: temporal, mostrar: [['medidas', 'Medidas']] },
    { id: 'desafio', rotulo: 'Desafio' },
  ],
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    abaAtual = aba;
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    latitude = 0;
    horaBase = 0;
    acoes.clear();
    obras.clear();
    novasPrevisoes();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;

const hora = () => Math.min(DURACAO, horaBase + (abaAtual === 'previsao' ? relogio.tempo : 0));
const fundo = svg('g');
const marcador = svg('g', { class: 'marcador' }, svg('circle', { r: 17 }));
const frente = svg('g');
frente.innerHTML = frenteNoMapa;
mundo.append(fundo, marcador, frente);

const porLatitude = (l: number) => {
  latitude = Math.min(80, Math.max(-80, l));
  palco.atualizar();
};
const porHora = (h: number) => {
  horaBase = Math.min(DURACAO, Math.max(0, h));
  if (abaAtual === 'previsao') relogio.voltar();
  else palco.atualizar();
};
const rotularMarcador = arrastavel(cena, marcador, {
  rotulo: 'Latitude',
  aoArrastar: (p) => porLatitude(latitudeDoY(p.y)),
  aoMover: (dx, dy) => porLatitude(latitude - (dy || -dx) * 5),
});
// A frente avança para o norte: arrastá-la no mapa é escolher a hora.
const rotularFrente = arrastavel(cena, frente, {
  rotulo: 'Frente fria',
  aoArrastar: (p) => porHora(Math.round(12 + frenteDoY(p.y) * 48)),
  aoMover: (dx, dy) => porHora(Math.round(hora()) + (dx || -dy) * 3),
});

const assistir = (fim: number) => {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(fim);
  else relogio.tocar();
};

/* ---------- Ventos ---------- */
const ctrlLat = deslizante('Latitude', { min: -80, max: 80 }, (v) => `${Math.abs(v)}° ${v > 0 ? 'N' : v < 0 ? 'S' : ''}`, porLatitude);
const notaLat = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.painel('ventos').append(ctrlLat.caixa, notaLat,
  el('p', { class: 'observacao' }, 'O ar quente sobe no Equador e desce perto dos 30°. A rotação da Terra desvia os ventos: para a esquerda no hemisfério sul e para a direita no norte. As correntes marítimas levam calor entre as latitudes.'));
const poeVento = preverObservarExplicar('▶ Ver os ventos perto de 15° S', () => {
  latitude = -15;
  palco.atualizar();
});
const P_VENTO: Pergunta = { pergunta: 'No Brasil, perto de 15° S, de onde sopram em média os ventos alísios?', opcoes: ['De sudeste', 'De noroeste', 'Do sul para o polo'], certa: 0, explicacao: 'O ar volta ao Equador e é desviado para a esquerda no hemisfério sul: os alísios sopram de sudeste para noroeste (ligue “Ventos”).' };
palco.rodape('ventos').append(secao('Investigar: prever e observar', false, poeVento.caixa));

/* ---------- Previsão ---------- */
const ctrlHora = deslizante('Hora', { min: 0, max: DURACAO }, (v) => `${v} h`, porHora);
palco.painel('previsao').append(ctrlHora.caixa,
  el('p', { class: 'explicacao' }, 'Uma frente fria vem do sul. Arraste a linha azul no mapa, mova a hora ou toque ▶ e acompanhe os instrumentos.'),
  el('p', { class: 'observacao' }, 'Sinais de chegada: a pressão cai, o vento sopra do norte ou noroeste e as nuvens aumentam. Depois: vento do sul, pressão sobe e temperatura cai.'));
const poeHora = preverObservarExplicar('▶ Passar três dias', () => {
  horaBase = 0;
  assistir(DURACAO);
});
const P_HORA: Pergunta = { pergunta: 'Quando a frente fria passar, o que deve acontecer com a temperatura e a pressão?', opcoes: ['A temperatura cai e depois a pressão sobe', 'A temperatura sobe e a pressão cai sem parar', 'Nada muda'], certa: 0, explicacao: 'Chega uma massa de ar frio, mais densa: a temperatura cai e a pressão sobe. Antes disso, a pressão tinha caído.' };
palco.rodape('previsao').append(secao('Investigar: prever e observar', false, poeHora.caixa));

/* ---------- Listas de ações ---------- */
function lista<T extends string>(titulo: string, itens: Record<T, { nome: string }>, ligadas: Set<T>) {
  const caixas = (Object.keys(itens) as T[]).map((id) => {
    const c = el('input', { type: 'checkbox' });
    c.addEventListener('change', () => {
      if (c.checked) ligadas.add(id);
      else ligadas.delete(id);
      palco.atualizar();
    });
    return { id, c, rotulo: el('label', { class: 'opcao' }, c, el('span', {}, itens[id].nome)) };
  });
  return {
    grupo: el('fieldset', { class: 'lista' }, el('legend', {}, titulo), ...caixas.map((x) => x.rotulo)),
    marcar: () => caixas.forEach(({ id, c }) => (c.checked = ligadas.has(id))),
  };
}
const listaAcoes = lista<Acao>('Ações no mundo', ACOES, acoes);
const listaObras = lista<Obra>('Obras na cidade', OBRAS, obras);
palco.painel('planeta').append(listaAcoes.grupo,
  el('p', { class: 'explicacao' }, 'Gases como gás carbônico e metano retêm calor. Queimar combustíveis fósseis e desmatar aumentam essa quantidade. Toque ▶ para ir até 2100.'));
const poePlaneta = preverObservarExplicar('▶ Ir até 2100 sem ações', () => {
  acoes.clear();
  assistir(75);
});
const P_PLANETA: Pergunta = { pergunta: 'Sem novas ações, o que o modelo indica para 2100?', opcoes: ['A Terra continua aquecendo, para perto de 3 °C', 'A temperatura volta sozinha ao que era', 'Nada muda a partir de hoje'], certa: 0, explicacao: 'Os gases se acumulam na atmosfera. O aquecimento traz mais ondas de calor, chuvas extremas, secas e subida do mar. Cada décimo de grau evitado importa.' };
palco.rodape('planeta').append(secao('Investigar: prever e observar', false, poePlaneta.caixa));

palco.painel('cidade').append(listaObras.grupo,
  el('p', { class: 'explicacao' }, 'Asfalto e concreto esquentam muito e não absorvem água. Ligue “Medidas” para ver a temperatura e toque ▶ para começar um temporal.'));
const poeCidade = preverObservarExplicar('▶ Ver o temporal com parques', () => {
  obras.clear();
  obras.add('parques');
  obras.add('mata');
  assistir(60);
});
const P_CIDADE: Pergunta = { pergunta: 'Com parques e mata na margem do rio, o que acontece com a água na rua num temporal?', opcoes: ['Acumula menos, porque parte infiltra no solo', 'Acumula mais, porque há mais plantas', 'Fica igual'], certa: 0, explicacao: 'O solo permeável e as raízes ajudam a água a infiltrar e seguram as margens. Isso também reduz o calor.' };
palco.rodape('cidade').append(secao('Investigar: prever e observar', false, poeCidade.caixa));
function novasPrevisoes() {
  poeVento.definir(P_VENTO);
  poeHora.definir(P_HORA);
  poePlaneta.definir(P_PLANETA);
  poeCidade.definir(P_CIDADE);
}

/* ---------- Desafios ---------- */
const ver = (v: Vista) => () => {
  desafioVista = v;
  latitude = 0;
  horaBase = 0;
  acoes.clear();
  obras.clear();
  palco.atualizar();
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Leve o marcador a uma latitude em que os ventos de oeste predominam no hemisfério sul.', explicacao: 'Entre 30° S e 60° S.', conferir: () => latitude < 0 && cinturao(latitude) === 'oeste', preparar: ver('ventos') },
  { enunciado: 'Leve a frente até a hora em que chove forte na cidade.', explicacao: 'A chuva vem na passagem da frente, perto da hora 36.', conferir: () => tempoEm(hora()).chuva > 5, preparar: ver('previsao') },
  { enunciado: 'Escolha ações para que o modelo fique abaixo de 2 °C em 2100.', explicacao: 'É preciso combinar várias ações; a principal é substituir os combustíveis fósseis.', conferir: () => em2100(acoes) < 2, preparar: ver('planeta') },
  { enunciado: 'Faça a superfície da cidade ficar em 31 °C ou menos numa tarde de calor.', explicacao: 'Árvores, telhados claros ou verdes e parques baixam a temperatura.', conferir: () => calorDaCidade(obras) <= 31, preparar: ver('cidade') },
  { enunciado: 'Qual destas frases fala de clima, e não de tempo?', opcoes: ['O semiárido tem pouca chuva na maior parte dos anos', 'Hoje à tarde vai chover', 'Ontem fez muito frio'], certa: 0, explicacao: 'Clima é o padrão observado ao longo de muitos anos.' },
]));
const extras = el('div', { class: 'tela-painel' });
palco.painel('desafio').append(trilha.caixa, extras);
const controles: Record<Vista, HTMLElement> = { ventos: ctrlLat.caixa, previsao: ctrlHora.caixa, planeta: listaAcoes.grupo, cidade: listaObras.grupo };
let arranjo = '';
function arrumar(aba: Id) {
  const novo = aba === 'desafio' ? `desafio-${desafioVista}` : aba;
  if (novo === arranjo) return;
  arranjo = novo;
  for (const v of Object.keys(controles) as Vista[]) if (controles[v].parentElement === extras) palco.painel(v).prepend(controles[v]);
  if (aba === 'desafio') extras.append(controles[desafioVista]);
}

/* ---------- Desenho ---------- */
function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  arrumar(aba);
  const vista: Vista = aba === 'desafio' ? desafioVista : aba;
  const desafio = aba === 'desafio';
  const ligados = desafio ? new Set(['valores', 'latitudes', 'medidas']) : mostrar;
  const h = hora();
  fundo.innerHTML = vista === 'ventos' ? cenaVentos(latitude, tempo, ligados)
    : vista === 'previsao' ? cenaTempo(h, ligados)
      : vista === 'planeta' ? cenaPlaneta(2025 + (desafio ? 75 : tempo), acoes, ligados)
        : cenaCidade(desafio ? 0 : tempo, obras, ligados);
  marcador.setAttribute('display', vista === 'ventos' ? 'inline' : 'none');
  marcador.setAttribute('transform', `translate(${xDaBorda(latitude)} ${yDaLatitude(latitude)})`);
  rotularMarcador(`Latitude ${latitude}°. Setas para cima e para baixo mudam.`);
  frente.setAttribute('display', vista === 'previsao' ? 'inline' : 'none');
  frente.setAttribute('transform', `translate(722 ${yDaFrente(tempoEm(h).frente)})`);
  rotularFrente(`Frente fria, hora ${Math.floor(h)}. Setas mudam a hora.`);

  ctrlLat.definir(latitude);
  ctrlHora.definir(Math.floor(h));
  listaAcoes.marcar();
  listaObras.marcar();
  const nota = `${textoLatitude(latitude)} Ventos da faixa: ${NOMES_VENTO[cinturao(latitude)]}.`;
  if (notaLat.textContent !== nota) notaLat.textContent = nota;
}

novasPrevisoes();
palco.iniciar();
relogio.pausar();
