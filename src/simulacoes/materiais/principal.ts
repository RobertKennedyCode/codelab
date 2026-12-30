/** Caixa de materiais (6º ano): misturar, classificar e separar. */
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { arrastavel, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { limitar, lista, nota, previsao } from '../mat8/ui';
import { abrirTampa, ALT, analisar, criarCaixa, FICHAS, LARG, MATERIAIS, type Material } from './calculos';
import './estilo.css';

type Tela = 'livre' | 'separar' | 'desafio';
const PALETA: Material[] = ['areia', 'sal', 'agua', 'oleo', 'serragem', 'gelo', 'peneira', 'vidro', 'vazio'];
const nomeNaPaleta = (m: Material) => (m === 'vazio' ? 'apagar' : FICHAS[m].nome);
/** A janela da caixa no desenho; `k` é o tamanho de um quadradinho. */
const J = { x: 158, y: 64, k: 4.75 };
const caixa = criarCaixa();
const inicial = () => ({ material: 'areia' as Material, chapa: false, tampa: true, x: LARG / 2, qual: 'filtrar' });
let e = inicial();
let aba: Tela = 'livre';
let antes = 0;
let ampulheta = 0;

type Preparo = { nome: string; dica: string; montar: () => void };
const cheia = (m: Material, y0: number, y1: number) => caixa.retangulo(m, 0, y0, LARG, y1);
const PREPAROS: Record<string, Preparo> = {
  filtrar: { nome: 'Areia e água', dica: 'Que ferramenta segura a areia e deixa a água passar?', montar: () => { cheia('areia', 14, 26); cheia('agua', 2, 14); cheia('vidro', 30, 32); } },
  evaporar: { nome: 'Água com sal', dica: 'O sal não fica na peneira. O que acontece se a água virar vapor?', montar: () => { cheia('agua', 62, 88); cheia('sal', 52, 57); for (let i = 0; i < 1500; i++) caixa.passo(false); } },
  decantar: { nome: 'Água e óleo', dica: 'Mexa e espere. Quem fica em cima? Por quê?', montar: () => { cheia('agua', 62, 88); cheia('oleo', 42, 62); caixa.mexer(60000); } },
  flotar: { nome: 'Areia e serragem', dica: 'As duas são grãos secos. E se você puser água?', montar: () => { cheia('areia', 66, 88); cheia('serragem', 50, 66); caixa.mexer(90000); } },
};

const relogio = { duracao: 3600, porSegundo: 1, passo: 0.5 };
const ver: Array<[string, string]> = [['nomes', 'Materiais'], ['classe', 'Homogênea ou heterogênea?'], ['densidade', 'Densidades']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'caixa-materiais.html',
  titulo: 'Caixa de materiais',
  descricao: 'Caixa em que materiais caem, boiam, se dissolvem e podem ser separados',
  roteiro: {
    objetivo: 'Classificar misturas como homogêneas ou heterogêneas e escolher o método que separa cada uma, a partir das propriedades dos materiais.',
    perguntas: ['O sal sumiu na água? Como provar que ele ainda está lá?', 'Por que o óleo fica em cima, mesmo quando é despejado primeiro?', 'Que mistura a peneira separa? E qual ela não separa?', 'Como separar areia, sal e água, nessa ordem?'],
    atividade: 'Cada grupo recebe uma mistura (areia e água, água e sal, óleo e água), prevê quantas fases vai ver e escolhe um método de separação antes de usar a caixa. Depois repete com materiais de verdade, usando filtro de papel, prato ao sol e garrafa em repouso. Na sala, ninguém prova os materiais. No modelo, cada quadradinho é um pouco de material, não uma molécula, e o tempo está acelerado.',
  },
  abas: [
    { id: 'livre', rotulo: 'Experimentar', relogio, mostrar: ver },
    { id: 'separar', rotulo: 'Separar', relogio, mostrar: ver },
    { id: 'desafio', rotulo: 'Desafio', relogio, mostrar: ver },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    aba = nova;
    Object.assign(e, inicial());
    if (nova === 'desafio') trilha.abrir();
    else preparar(nova === 'separar' ? PREPAROS[e.qual].montar : montarLivre);
    palco.relogio.tocar();
  },
  aoReiniciar: () => {
    e = inicial();
    trilha.reiniciar();
    [p1, p2].forEach((p) => p.reiniciar());
    if (aba === 'desafio') trilha.abrir();
    else preparar(aba === 'separar' ? PREPAROS[e.qual].montar : montarLivre);
    palco.relogio.tocar();
  },
});
const montarLivre = () => { cheia('agua', 58, 88); caixa.por('areia', 40, 20, 9); caixa.por('oleo', 100, 26, 9); };
function preparar(montar: () => void) { caixa.limpar(); montar(); antes = palco.relogio.tempo; palco.atualizar(); }
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };

/* ---------- Cena: a caixa é um <canvas> atrás do desenho ---------- */
const tela = el('canvas', { class: 'caixa-materiais', width: String(LARG), height: String(ALT), 'aria-hidden': 'true' });
const pincel = tela.getContext('2d')!;
const imagem = pincel.createImageData(LARG, ALT);
const fundo = svg('g');
const janela = svg('rect', { x: J.x, y: J.y, width: LARG * J.k, height: ALT * J.k, fill: '#fff', 'fill-opacity': 0.001, style: 'cursor:crosshair;touch-action:none' });
const funil = svg('g', { class: 'funil' }, svg('rect', { class: 'area', x: -34, y: -34, width: 68, height: 60 }), svg('path', { d: 'M-26 -26H26L9 0V18H-9V0Z', fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4, 'stroke-linejoin': 'round' }));
palco.mundo.append(fundo, janela, funil);
palco.cena.style.background = 'transparent';
palco.cena.before(tela);
/** Encaixa o canvas embaixo da janela, em qualquer tamanho de tela e com a cena ampliada. */
function encaixar() {
  const area = palco.cena.parentElement!;
  const [r, a] = [janela.getBoundingClientRect(), area.getBoundingClientRect()];
  Object.assign(tela.style, { left: `${r.x - a.x + area.scrollLeft}px`, top: `${r.y - a.y + area.scrollTop}px`, width: `${r.width}px`, height: `${r.height}px` });
}
new ResizeObserver(encaixar).observe(palco.cena);
const naCaixa = (ev: PointerEvent) => {
  const r = janela.getBoundingClientRect();
  return { x: limitar(Math.floor(((ev.clientX - r.x) / r.width) * LARG), 0, LARG - 1), y: limitar(Math.floor(((ev.clientY - r.y) / r.height) * ALT), 0, ALT - 1) };
};
let ultimo: { x: number; y: number } | null = null;
function pintar(p: { x: number; y: number }) {
  const de = ultimo ?? p;
  const n = Math.max(1, Math.abs(p.x - de.x), Math.abs(p.y - de.y));
  const fixo = e.material === 'peneira' || e.material === 'vidro';
  for (let k = 0; k <= n; k += fixo ? 1 : 3) caixa.por(e.material, Math.round(de.x + ((p.x - de.x) * k) / n), Math.round(de.y + ((p.y - de.y) * k) / n), fixo ? 0 : e.material === 'vazio' ? 5 : 4, fixo || e.material === 'vazio' ? 1 : 0.7);
  ultimo = p;
  palco.atualizar();
}
janela.addEventListener('pointerdown', (ev) => { const p = ev as PointerEvent; janela.setPointerCapture(p.pointerId); ultimo = null; pintar(naCaixa(p)); });
janela.addEventListener('pointermove', (ev) => { if (ultimo) pintar(naCaixa(ev as PointerEvent)); });
for (const t of ['pointerup', 'pointercancel']) janela.addEventListener(t, () => { ultimo = null; });
const rotular = arrastavel(palco.cena, funil, { rotulo: 'Funil', aoArrastar: (p) => mudar({ x: limitar(Math.round((p.x - J.x) / J.k), 5, LARG - 6) }), aoMover: (dx) => mudar({ x: limitar(e.x + dx * 6, 5, LARG - 6) }) });

/* ---------- Controles ---------- */
const FERRAMENTAS = new Set<Material>(['peneira', 'vidro']);
const despejar = () => {
  // Peneira e vidro pelo funil viram uma prateleira de lado a lado.
  if (FERRAMENTAS.has(e.material)) caixa.retangulo(e.material, 0, 44, LARG, e.material === 'vidro' ? 46 : 45);
  else if (e.material === 'vazio') caixa.por('vazio', e.x, 40, 16);
  else ampulheta = 45;
  palco.atualizar();
};
function paleta() {
  const botoes = PALETA.map((m) => {
    const b = botao('', () => mudar({ material: m }));
    const cor = FICHAS[m].cor;
    b.append(el('i', { style: m === 'vazio' ? 'background:repeating-linear-gradient(45deg,#fff 0 4px,#ffc9c9 4px 8px)' : `background:rgb(${cor.join(',')})` }), nomeNaPaleta(m));
    return [m, b] as const;
  });
  const chapa = botao('', () => mudar({ chapa: !e.chapa }), 'opcional');
  const tampa = botao('', () => mudar({ tampa: !e.tampa }), 'opcional');
  return {
    nos: [el('div', { class: 'paleta', role: 'group', 'aria-label': 'Material' }, ...botoes.map(([, b]) => b)), botao('Despejar pelo funil', despejar), el('div', { class: 'par' }, chapa, tampa), el('div', { class: 'par' }, botao('Mexer', () => { caixa.mexer(); palco.atualizar(); }, 'opcional'), botao('Esvaziar', () => { caixa.limpar(); palco.atualizar(); }, 'opcional'))],
    atualizar() {
      botoes.forEach(([m, b]) => b.setAttribute('aria-pressed', String(m === e.material)));
      chapa.textContent = e.chapa ? 'Chapa: ligada' : 'Chapa: desligada';
      tampa.textContent = e.tampa ? 'Tampa: fechada' : 'Tampa: aberta';
      chapa.setAttribute('aria-pressed', String(e.chapa));
      tampa.setAttribute('aria-pressed', String(e.tampa));
    },
  };
}
const paletas = [paleta(), paleta(), paleta()];
const dica = nota('');
const qual = lista('Mistura', Object.entries(PREPAROS).map(([k, p]) => [k, p.nome] as [string, string]), (k) => { Object.assign(e, { ...inicial(), qual: k }); preparar(PREPAROS[k].montar); });
palco.painel('livre').append(...paletas[0].nos);
palco.painel('separar').append(qual.caixa, dica, ...paletas[1].nos);
const p1 = previsao({ pergunta: 'O óleo é despejado antes, e a água depois. Quem fica em cima?', opcoes: ['A água', 'O óleo', 'Os dois se misturam'], certa: 1, explicacao: 'O óleo é menos denso que a água (0,9 contra 1,0 g/cm³) e não se mistura com ela. A ordem não importa.' }, () => { preparar(() => { cheia('oleo', 64, 88); cheia('agua', 20, 44); }); palco.marcar('densidade'); palco.relogio.tocar(); }, 'Despejar a água');
const p2 = previsao({ pergunta: 'Água com sal passa por uma peneira bem fina. O que fica na peneira?', opcoes: ['O sal', 'A água', 'Nada'], certa: 2, explicacao: 'O sal está dissolvido: as partículas dele são pequenas demais e passam junto com a água. Para separar, é preciso evaporar.' }, () => { preparar(() => { cheia('agua', 14, 34); cheia('sal', 6, 9); cheia('vidro', 40, 42); for (let i = 0; i < 900; i++) caixa.passo(false); caixa.retangulo('peneira', 0, 40, LARG, 41); caixa.retangulo('vazio', 0, 41, LARG, 42); }); palco.relogio.tocar(); }, 'Passar pela peneira');
palco.rodape('livre').append(p1.caixa);
palco.rodape('separar').append(p2.caixa);

const em = (montar: () => void = () => {}) => () => { e = inicial(); preparar(montar); palco.relogio.tocar(); };
/** Quanto de um material está acima (ou abaixo) da peneira. */
const parte = (m: Material, acima: boolean) => { let [n, t] = [0, 0]; const y = Array.from({ length: ALT }, (_, q) => q).find((q) => caixa.ler(LARG >> 1, q) === 'peneira') ?? -1; for (let q = 0; q < ALT; q++) for (let x = 0; x < LARG; x++) if (caixa.ler(x, q) === m) { t++; if (q < y === acima) n++; } return y < 0 || !t ? 0 : n / t; };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Faça uma mistura homogênea: dois materiais e uma fase só.', explicacao: 'O sal se dissolve na água. São dois materiais, mas a olho nu só se vê uma fase.', conferir: () => analisar(caixa).tipo === 'homogênea', preparar: em() },
  { enunciado: 'Faça três camadas que não se misturam: areia, água e óleo.', explicacao: 'As camadas seguem a densidade: areia (2,6), água (1,0) e óleo (0,9 g/cm³).', conferir: () => analisar(caixa).fases.slice().sort().join() === ['areia', 'água', 'óleo'].sort().join(), preparar: em() },
  { enunciado: 'Separe a areia da água usando a peneira. Deixe a areia em cima dela.', explicacao: 'Filtração: os grãos são maiores que os furos, e a água passa.', conferir: () => parte('areia', true) > 0.95 && parte('agua', false) > 0.9 && caixa.contar().agua > 400, preparar: em(PREPAROS.filtrar.montar) },
  { enunciado: 'Recupere o sal que está dissolvido na água.', explicacao: 'Evaporação: a água vira vapor e sai pela tampa aberta; o sal fica no fundo. É assim que funcionam as salinas.', conferir: () => { const n = caixa.contar(); return n.sal > 400 && n.agua + n.salgada < 60; }, preparar: em(PREPAROS.evaporar.montar) },
  { enunciado: 'Água, areia e óleo juntos formam uma mistura com quantas fases?', opcoes: ['1', '2', '3'], certa: 2, explicacao: 'Cada parte que dá para distinguir é uma fase: três, uma mistura heterogênea.', preparar: em(() => { cheia('areia', 74, 88); cheia('agua', 56, 74); cheia('oleo', 44, 56); }) },
]));
palco.painel('desafio').append(trilha.caixa, ...paletas[2].nos);

/* ---------- Desenho ---------- */
const CORES = MATERIAIS.map((m) => FICHAS[m].cor);
function pintarCaixa() {
  const d = imagem.data;
  caixa.celulas.forEach((v, i) => {
    const [r, g, b] = CORES[v];
    // Um leve granulado nos sólidos; furos na peneira.
    const x = i % LARG;
    const m = MATERIAIS[v];
    const t = m === 'peneira' && x % 3 === 0 ? 150 : FICHAS[m].tipo === 'grao' ? ((i * 7919) % 23) - 11 : 0;
    d[i * 4] = r + t;
    d[i * 4 + 1] = g + t;
    d[i * 4 + 2] = b + t;
    d[i * 4 + 3] = 255;
  });
  pincel.putImageData(imagem, 0, 0);
}
/** O fundo do desenho deixa um buraco na janela, por onde se vê a caixa. */
const [X1, Y1] = [J.x + LARG * J.k, J.y + ALT * J.k];
const MOLDURA = `<path fill-rule="evenodd" d="M-2000-2000H3000V3000H-2000zM${J.x} ${J.y}V${Y1}H${X1}V${J.y}z" fill="#e3ecf7"/><rect x="-2000" y="${Y1 + 34}" width="5000" height="2000" fill="#b77f48"/><rect x="-2000" y="${Y1 + 34}" width="5000" height="12" fill="#d9a066"/><path d="M${J.x - 4} ${J.y - 2}V${Y1 + 4}H${X1 + 4}V${J.y - 2}" fill="none" stroke="#5c7c99" stroke-width="9" stroke-linejoin="round"/>`;
function desenhar({ aba: qualAba, tempo, mostrar }: Quadro<Tela>) {
  aba = qualAba;
  // Um passo da caixa a cada 1/60 s de tempo da simulação; voltar no tempo só reinicia a contagem.
  const passos = Math.min(90, Math.max(0, Math.round((tempo - antes) * 60)));
  if (passos || tempo < antes) antes = tempo;
  for (let k = 0; k < passos; k++) {
    if (ampulheta > 0) { ampulheta--; caixa.por(e.material, e.x, 3, 3, 0.8); }
    caixa.passo(e.chapa);
    if (!e.tampa) abrirTampa(caixa);
  }
  pintarCaixa();
  const a = analisar(caixa);
  const n = caixa.contar();
  let s = MOLDURA + `<rect x="${J.x + 20}" y="${Y1 + 8}" width="${LARG * J.k - 40}" height="24" rx="6" fill="${e.chapa ? '#e8590c' : '#868e96'}" stroke="#14182b" stroke-width="3"/>${letra(e.chapa ? 'chapa ligada' : 'chapa desligada', 500, Y1 + 26, 17, '#fff')}`;
  s += e.tampa ? `<rect x="${J.x - 10}" y="${J.y - 12}" width="${LARG * J.k + 20}" height="12" rx="4" fill="#5c7c99"/>` : `<rect x="${J.x - 10}" y="${J.y - 20}" width="70" height="12" rx="4" fill="#5c7c99" transform="rotate(-38 ${J.x} ${J.y - 14})"/>`;
  const presentes = MATERIAIS.filter((m) => m !== 'vazio' && m !== 'vapor' && FICHAS[m].tipo !== 'fixo' && n[m] >= 40);
  const linhas: Array<[string, string]> = [];
  if (mostrar.has('classe')) linhas.push([a.tipo === 'vazia' ? 'caixa vazia' : a.tipo === 'substância' ? `um material só: ${a.fases[0]}` : `mistura ${a.tipo}: ${a.materiais.length} materiais, ${a.fases.length} ${a.fases.length === 1 ? 'fase' : 'fases'}`, a.tipo === 'homogênea' ? '#1b6b2c' : a.tipo === 'heterogênea' ? '#a33407' : '#495057']);
  if (mostrar.has('nomes')) linhas.push([presentes.length ? `na caixa: ${presentes.map((m) => FICHAS[m].nome).join(', ')}${n.vapor > 40 ? ', vapor' : ''}` : 'nenhum material', '#364fc7']);
  if (linhas.length) s += placa(140, 536, 720, 56).replace('height="56"', `height="${linhas.length * 26 + 4}"`).replace('y="536"', `y="${594 - linhas.length * 26 - 4}"`) + linhas.map(([t, c], i) => letra(t, 500, 594 - (linhas.length - i) * 26 + 19, 19, c)).join('');
  if (mostrar.has('densidade')) {
    // Etiqueta ao lado de cada camada, sem deixar uma em cima da outra.
    let livre = J.y + 24;
    const etiquetas = presentes.map((m) => ({ m, y: Y1 - (caixa.altura(m) ?? 0) * ALT * J.k })).sort((p, q) => p.y - q.y).map(({ m, y }) => { const em = Math.max(livre, y); livre = em + 32; return { m, em }; });
    const excesso = Math.max(0, (etiquetas.at(-1)?.em ?? 0) - (Y1 - 12));
    s += etiquetas.map(({ m, em: y }) => { const em = y - excesso; return `<rect x="${X1 - 214}" y="${em - 20}" width="206" height="28" rx="6" fill="#fff" fill-opacity=".9" stroke="#495057" stroke-width="2"/>${letra(`${FICHAS[m].nome}: ${FICHAS[m].densidade.toLocaleString('pt-BR')} g/cm³`, X1 - 111, em, 17)}`; }).join('');
  }
  fundo.innerHTML = s;
  funil.setAttribute('transform', `translate(${J.x + e.x * J.k} ${J.y - 26})`);
  rotular(`Funil de ${nomeNaPaleta(e.material)}. Setas movem; o botão Despejar solta o material.`);
  paletas.forEach((p) => p.atualizar());
  qual.definir(e.qual);
  dica.textContent = PREPAROS[e.qual].dica;
}
montarLivre();
palco.iniciar();
encaixar();
