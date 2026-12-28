/** Camadas da Terra (6º ano): interior, atmosfera e as ondas sísmicas como evidência. */
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { numero } from '../../base/palco/medidas';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { altitudeEmY, ATMOSFERA, camadaEm, INTERIOR, RAIO_KM, temperaturaAr, temperaturaInterior, yDaAltitude, type Onda } from './calculos';
import { CENTRO, cenaAtmosfera, cenaInterior, cenaOndas, DEFS, profundidadeEmY, yDaProfundidade } from './desenho';
import './estilo.css';

type Id = 'interior' | 'atmosfera' | 'ondas' | 'desafio';
/** `alvo` guarda onde a sonda foi posta; `null` significa que ela viaja com o relógio. */
let fixoFundo: number | null = 0;
let fixoAr: number | null = 0;
let onda: Onda = 'P';
let abaAtual: Id = 'interior';
/** Desafio atual mostra o interior ou o ar. */
let desafioNoAr = false;

const VIAGEM = 30;
const relogio3 = { duracao: 3600, porSegundo: 1, passo: 1 };
const nomes: [string, string] = ['nomes', 'Nomes e limites'];
const abas: Aba<Id>[] = [
  { id: 'interior', rotulo: 'Por dentro', relogio: relogio3, mostrar: [nomes, ['regua', 'Espessuras'], ['lupa', 'Lupa na crosta'], ['poco', 'Poço mais fundo']] },
  { id: 'atmosfera', rotulo: 'Atmosfera', relogio: relogio3, mostrar: [nomes, ['temperatura', 'Gráfico da temperatura'], ['ozonio', 'Camada de ozônio']] },
  { id: 'ondas', rotulo: 'Como sabemos?', relogio: relogio3, mostrar: [nomes, ['sombra', 'Zona de sombra']] },
  { id: 'desafio', rotulo: 'Desafio', relogio: relogio3, mostrar: [nomes] },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'camadas-terra.html',
  titulo: 'Camadas da Terra',
  descricao: 'Corte da Terra, da atmosfera e ondas sísmicas',
  roteiro: {
    objetivo: 'Identificar as camadas da Terra, do núcleo à atmosfera, e suas principais características.',
    perguntas: [
      'Qual é a camada mais fina do interior? Compare com a casca de uma maçã.',
      'O que acontece com a temperatura à medida que a sonda desce? E quando o balão sobe?',
      'Por que o núcleo interno é sólido mesmo sendo o lugar mais quente?',
      'Se ninguém perfurou mais que cerca de 12 km, como sabemos que o núcleo externo é líquido?',
    ],
    atividade: 'Os grupos montam uma ficha para cada camada (estado, composição, temperatura, um fato). Depois desenham um corte em escala, usando 1 cm para cada 500 km. Os valores mostrados são médias aproximadas; no fundo da Terra as incertezas são de centenas de graus. O manto não é um mar de magma: é rocha sólida que flui muito devagar.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    abaAtual = aba;
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    fixoFundo = fixoAr = 0;
    onda = 'P';
    poe.definir(PREVISAO);
    poeOndas.definir(PREVISAO_ONDAS);
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;

const defs = svg('defs');
defs.innerHTML = DEFS;
cena.prepend(defs);

/* ---------- Sondas arrastáveis ---------- */
const desenhoMundo = svg('g');
const sonda = svg('g');
sonda.innerHTML = `<rect class="sonda-pega" x="-30" y="-34" width="60" height="68" rx="14"/><path d="M-15-14h30v18L0 22-15 4z" fill="#dee2e6" stroke="#14182b" stroke-width="3"/><circle cy="-4" r="7" fill="#4dabf7" stroke="#14182b" stroke-width="2"/><path d="M-10-14v-8h20v8" fill="#adb5bd" stroke="#14182b" stroke-width="3"/>`;
const balao = svg('g');
balao.innerHTML = `<rect class="sonda-pega" x="-30" y="-58" width="60" height="78" rx="14"/><ellipse cy="-34" rx="22" ry="26" fill="#ff6b6b" stroke="#fff" stroke-width="3"/><path d="M-9-10L-4 4M9-10L4 4" stroke="#fff" stroke-width="2"/><rect x="-9" y="2" width="18" height="14" rx="3" fill="#ffd43b" stroke="#14182b" stroke-width="2"/>`;
const etiqueta = svg('g', { 'aria-hidden': 'true' });
mundo.append(desenhoMundo, sonda, balao, etiqueta);

/** Profundidade e altitude agora: fixas, ou em viagem de ida e volta. */
const vaiEVolta = (t: number) => 1 - Math.abs(((t / VIAGEM) % 2) - 1);
const fundoAgora = () => fixoFundo ?? vaiEVolta(relogio.tempo) * RAIO_KM;
const arAgora = () => fixoAr ?? altitudeEmY(520 - vaiEVolta(relogio.tempo) * 480);

const moverSonda = (km: number) => {
  fixoFundo = Math.min(RAIO_KM, Math.max(0, km));
  palco.atualizar();
};
const moverBalao = (km: number) => {
  fixoAr = Math.min(1000, Math.max(0, km));
  palco.atualizar();
};
const rotularSonda = arrastavel(cena, sonda, {
  rotulo: 'Sonda',
  aoArrastar: (p) => moverSonda(profundidadeEmY(p.y)),
  aoMover: (_, dy) => moverSonda(fundoAgora() + dy * (fundoAgora() + dy < 100 ? 5 : 100)),
});
const rotularBalao = arrastavel(cena, balao, {
  rotulo: 'Balão',
  aoArrastar: (p) => moverBalao(altitudeEmY(p.y)),
  aoMover: (_, dy) => {
    const a = arAgora();
    moverBalao(a - dy * (a < 50 ? 2 : a < 100 ? 5 : 50));
  },
});

/* ---------- Painéis ---------- */
function painelDeViagem(rotulo: string, aoViajar: () => void) {
  const leituras = el('dl', { class: 'leituras', 'aria-live': 'off' });
  const nota = el('p', { class: 'explicacao', 'aria-live': 'polite' });
  const viajar = el('button', { type: 'button' }, rotulo);
  viajar.addEventListener('click', aoViajar);
  return { leituras, nota, viajar };
}
const viajar = (qual: 'fundo' | 'ar') => () => {
  if (qual === 'fundo') fixoFundo = semMovimento() ? RAIO_KM : null;
  else fixoAr = semMovimento() ? 400 : null;
  relogio.voltar();
  if (!semMovimento()) relogio.tocar();
};
const dentro = painelDeViagem('Viajar ao centro', viajar('fundo'));
const fora = painelDeViagem('Soltar o balão', viajar('ar'));
palco.painel('interior').append(dentro.viajar, dentro.leituras);
palco.painel('atmosfera').append(fora.viajar, fora.leituras);

const PREVISAO = { pergunta: 'Indo para o centro da Terra, a temperatura…', opcoes: ['só aumenta', 'diminui', 'fica igual'], certa: 0, explicacao: 'Ela aumenta de cerca de 15 °C na superfície para mais de 5 000 °C no centro.' };
const poe = preverObservarExplicar('▶ Viajar e observar', viajar('fundo'));
poe.definir(PREVISAO);
palco.rodape('interior').append(secao('Investigar: prever e observar', false, poe.caixa), dentro.nota);
palco.rodape('atmosfera').append(fora.nota, el('p', { class: 'observacao' }, 'Na termosfera a temperatura é alta, mas há tão poucas partículas que quase não transmitiriam calor a você.'));

const tipoOnda = escolha<Onda>('Onda do terremoto', 'onda', [['P', 'Onda P'], ['S', 'Onda S']], (v) => {
  onda = v;
  relogio.voltar();
  if (!semMovimento()) relogio.tocar();
});
const PREVISAO_ONDAS = { pergunta: 'As ondas S não atravessam líquidos. Do outro lado do planeta, o que as estações registram?', opcoes: ['A onda S mais forte', 'Nenhuma onda S direta', 'Só ondas S'], certa: 1, explicacao: 'As ondas S param no núcleo externo. Essa sombra é uma das evidências de que ele é líquido. As ondas P passam, mas mudam de direção.' };
const poeOndas = preverObservarExplicar('▶ Soltar a onda S', () => {
  onda = 'S';
  relogio.voltar();
  if (semMovimento()) relogio.irPara(6);
  else relogio.tocar();
});
poeOndas.definir(PREVISAO_ONDAS);
const notaOndas = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.painel('ondas').append(tipoOnda.grupo);
palco.rodape('ondas').append(secao('Investigar: prever e observar', false, poeOndas.caixa), notaOndas);

/* ---------- Desafios ---------- */
const interior = () => {
  desafioNoAr = false;
  fixoFundo = 0;
  palco.atualizar();
};
const ar = () => {
  desafioNoAr = true;
  fixoAr = 0;
  palco.atualizar();
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Leve a sonda até a única camada líquida do interior.', explicacao: 'O núcleo externo é de ferro e níquel líquidos.', conferir: () => camadaEm(INTERIOR, fundoAgora()).id === 'nucleo-ext', preparar: interior },
  { enunciado: 'Leve o balão até a camada onde está o ozônio.', explicacao: 'A camada de ozônio fica na estratosfera e filtra grande parte dos raios ultravioleta.', conferir: () => camadaEm(ATMOSFERA, arAgora()).id === 'estratosfera', preparar: ar },
  { enunciado: 'Qual é a camada mais espessa do interior (somando suas partes)?', opcoes: ['Crosta', 'Manto', 'Núcleo interno'], certa: 1, explicacao: 'O manto vai até cerca de 2 890 km de profundidade.', preparar: interior },
  { enunciado: 'Leve o balão até onde a maioria dos meteoros se queima.', explicacao: 'É a mesosfera, entre cerca de 50 e 85 km.', conferir: () => camadaEm(ATMOSFERA, arAgora()).id === 'mesosfera', preparar: ar },
  { enunciado: 'Como os cientistas estudam o núcleo da Terra?', opcoes: ['Perfurando até lá', 'Analisando ondas de terremotos', 'Olhando com telescópios'], certa: 1, explicacao: 'O caminho e a velocidade das ondas revelam o estado e a densidade das camadas.', preparar: interior },
]));
const leiturasDesafio = el('dl', { class: 'leituras' });
palco.painel('desafio').append(trilha.caixa, leiturasDesafio);

/* ---------- Desenho ---------- */
const linhas = (dl: HTMLElement, itens: Array<[string, string]>) => dl.replaceChildren(...itens.flatMap(([t, d]) => [el('dt', {}, t), el('dd', {}, d)]));
/** No fundo da Terra a incerteza é grande: arredonda de 10 em 10. */
const graus = (t: number, de: number) => `${numero(Math.round(t / de) * de)} °C`;

function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  const noAr = aba === 'atmosfera' || (aba === 'desafio' && desafioNoAr);
  const noFundo = aba === 'interior' || (aba === 'desafio' && !desafioNoAr);
  const km = fundoAgora();
  const alt = arAgora();
  desenhoMundo.innerHTML = noFundo ? cenaInterior(tempo, km, mostrar) : noAr ? cenaAtmosfera(tempo, mostrar) : cenaOndas(tempo, onda, mostrar);
  sonda.setAttribute('display', noFundo ? 'inline' : 'none');
  balao.setAttribute('display', noAr ? 'inline' : 'none');
  sonda.setAttribute('transform', `translate(${CENTRO.x} ${yDaProfundidade(km)})`);
  balao.setAttribute('transform', `translate(480 ${yDaAltitude(alt)})`);
  const c = noAr ? camadaEm(ATMOSFERA, alt) : camadaEm(INTERIOR, km);
  const valor = noAr ? `${numero(alt)} km` : `${numero(km)} km`;
  const temp = noAr ? graus(temperaturaAr(alt), 1) : graus(temperaturaInterior(km), km < 1 ? 1 : 10);
  etiqueta.innerHTML = noFundo || noAr
    ? `<g transform="translate(${noAr ? 570 : 215} ${Math.min(550, Math.max(40, noAr ? yDaAltitude(alt) : yDaProfundidade(km)))})"><rect x="-62" y="-30" width="124" height="54" rx="10" fill="#14182b" stroke="#fff" stroke-width="2"/><text text-anchor="middle" y="-7" fill="#fff">${valor}</text><text text-anchor="middle" y="17" fill="#ffd43b">${temp}</text></g>`
    : '';
  rotularSonda(`Sonda a ${valor} de profundidade, ${c.nome}. Setas para cima e para baixo.`);
  rotularBalao(`Balão a ${valor} de altitude, ${c.nome}. Setas para cima e para baixo.`);

  const dados: Array<[string, string]> = [[noAr ? 'Altitude' : 'Profundidade', valor], ['Temperatura', `≈ ${temp}`], ['Camada', c.nome], ['Estado', c.estado]];
  const painel = noAr ? fora : dentro;
  linhas(painel.leituras, noFundo ? [...dados, ['A 100 km/h', km < 100 ? `${numero(Math.round(km * 0.6))} min` : `${numero(Math.round(km / 100))} horas`]] : dados);
  if (aba === 'desafio') linhas(leiturasDesafio, dados.filter(([t]) => t === 'Altitude' || t === 'Profundidade'));
  const frase = `${c.nome}: ${c.destaque} Feita de ${c.feita}.`;
  if (painel.nota.textContent !== frase) painel.nota.textContent = frase;
  tipoOnda.marcar(onda);
  const sobre = onda === 'P' ? 'Onda P (de compressão): atravessa sólidos e líquidos, mas muda de direção no núcleo.' : 'Onda S (de cisalhamento): só atravessa sólidos. Ela para no núcleo externo.';
  if (notaOndas.textContent !== sobre) notaOndas.textContent = sobre;
}

palco.iniciar();
