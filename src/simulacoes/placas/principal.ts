/** Placas tectônicas (7º ano): mapa-múndi com as 52 placas, limites em corte, Pangeia, Brasil e desafios. */
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios, type Ponto } from '../../base/interacao';
import { numero } from '../../base/palco/medidas';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { ANOS, CICLO, deslocamentoKm, DURACAO, HISTORIA, KM_POR_UNIDADE, LIMITES, vezesMaisEnergia, type Limite } from './calculos';
import { cenaCorte, DEFS } from './cortes';
import { FOSSEIS, SISMOS, SISMOS_DO_BRASIL, VULCOES, type Sismo } from './fatos';
import { desprojetar, limiteMaisProximo, lonLat, placa, placaEm, PLACAS, ponto, projetar, rumo, velocidadeEm, vizinhas, type Codigo, type V3, type Vista } from './geo';
import { cenaTerremoto, chegada, dano, deslizeM, distancia, distanciaPeloAtraso, DURA, EFEITOS, EMPURRA, fases, ESTACOES, intensidade, KM, rupturaKm, T, VP, VS, type Obra, type Solo, type Tremor } from './terremoto';
import { cenaTsunami, DURA_MAR, EMPURRA_MAR, kmPorHora, minutoDe, MURO, PESSOAS, propagar, type Camera, QUANDO, seguras, subida, type Falha, type Mar, type Onda } from './tsunami';
import { cenaVulcao, CICLO_V, ENCHE, estadoEm, explosao, ORIGENS, TIPOS_V, VEZES, type Magma, type Origem } from './vulcao';
import { alfinete, cenaMundo, cenaPangeia, centroDe, CURIOSIDADES, legenda, nomeCompleto, nomeCurto, TIPOS } from './mapa';
import './estilo.css';

type Id = 'mapa' | 'limites' | 'terremoto' | 'tsunami' | 'vulcao' | 'pangeia' | 'brasil' | 'desafio';
interface Olhar { globo: boolean; lon: number; lat: number; zoom: number }
const inicial = () => ({
  limite: 'divergente' as Limite, velocidade: 5, escolhida: null as Codigo | null, sismo: null as Sismo | null,
  olhares: { mapa: { globo: false, lon: 0, lat: 0, zoom: 1 }, pangeia: { globo: false, lon: 20, lat: 0, zoom: 1 }, brasil: { globo: false, lon: -57, lat: -19, zoom: 3.1 }, desafio: { globo: false, lon: 0, lat: 0, zoom: 1 } } as Record<'mapa' | 'pangeia' | 'brasil' | 'desafio', Olhar>,
  alfinete: ponto(-47.9, -15.8) as V3,
  tremor: { magnitude: 7, x: 400, prof: 12, solo: 'rocha', obra: 'comum' } as Tremor,
  mar: { magnitude: 9, fundo: 4000, falha: 'sobe', muro: false } as Mar,
  alarme: null as number | null,
  camera: 'auto' as Camera,
  magma: { origem: 'dorsal', espesso: 0, gas: 0 } as Magma,
});
let E = inicial();
/** Tocado no mapa: um vulcão ou terremoto. */
let marca = '';
/** No desafio, a cena pode ser o mapa ou um dos laboratórios. */
type Lab = 'terremoto' | 'tsunami' | 'vulcao';
let cenaDoDesafio: 'mapa' | Lab = 'mapa';
const relogios = {
  terremoto: { duracao: EMPURRA + DURA, porSegundo: 4, passo: 1 },
  tsunami: { duracao: DURA_MAR, porSegundo: 3, passo: 1 },
  vulcao: { duracao: CICLO_V * VEZES, porSegundo: 1.6, passo: 1 },
};

const geologico = { duracao: DURACAO, porSegundo: 3, passo: 1 };
const falhaEmAnos = { duracao: ANOS, porSegundo: 40, passo: 10 };
const NOMES: [string, string] = ['nomes', 'Nomes'];
const PONTOS: Array<[string, string]> = [['vulcoes', 'Vulcões'], ['terremotos', 'Grandes terremotos']];
const abas: Aba<Id>[] = [
  { id: 'mapa', rotulo: 'Mapa das placas', relogio: { duracao: 50, porSegundo: 5, passo: 5 }, mostrar: [NOMES, ['setas', 'Para onde vão'], ...PONTOS] },
  { id: 'limites', rotulo: 'Limites', relogio: geologico, fita: { x: KM_POR_UNIDADE, y: null, unidade: 'km' }, mostrar: [NOMES, ['setas', 'Sentido das placas'], ['terremotos', 'Focos de terremotos'], ['conveccao', 'Movimento do manto'], ['idade', 'Idade da rocha'], ['faixas', 'Faixas magnéticas']] },
  { id: 'terremoto', rotulo: 'Terremoto', relogio: relogios.terremoto, mostrar: [NOMES, ['setas', 'Movimento da falha'], ['atraso', 'Atraso entre as ondas']] },
  { id: 'tsunami', rotulo: 'Tsunami', relogio: relogios.tsunami, mostrar: [NOMES, ['setas', 'Movimento do fundo'], ['velocidade', 'Velocidade da onda']] },
  { id: 'vulcao', rotulo: 'Vulcão', relogio: relogios.vulcao, mostrar: [NOMES] },
  { id: 'pangeia', rotulo: 'Pangeia', relogio: { duracao: HISTORIA, porSegundo: 14, passo: 10 }, mostrar: [NOMES, ['fosseis', 'Fósseis iguais'], ['serras', 'Serras antigas']] },
  { id: 'brasil', rotulo: 'E o Brasil?', mostrar: [NOMES, ['setas', 'Para onde vão'], ...PONTOS] },
  { id: 'desafio', rotulo: 'Desafio', relogio: relogios.terremoto },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'placas-tectonicas.html',
  titulo: 'Placas tectônicas',
  descricao: 'Mapa-múndi com as placas tectônicas, cortes da crosta e laboratórios de terremoto, tsunami e vulcão',
  roteiro: {
    objetivo: 'Reconhecer as placas tectônicas da Terra e explicar terremotos, vulcões, tsunamis, cordilheiras e o formato dos continentes pelo movimento delas.',
    perguntas: [
      'Ligue "Vulcões" e "Grandes terremotos" no mapa. Onde eles se concentram? Há exceções?',
      'Siga a borda da placa do Pacífico. Que tipo de limite aparece mais? O que isso explica?',
      'Por que há tantos terremotos fortes no Chile e tão poucos no Brasil?',
      'O mesmo terremoto pode destruir uma cidade e quase não ser sentido em outra? O que muda?',
      'Por que o mar recua antes de o tsunami chegar? O que fazer se isso acontecer?',
      'O que faz um vulcão explodir e outro só escorrer lava?',
      'Que pistas, além do formato, indicam que a América do Sul e a África já estiveram unidas?',
    ],
    atividade: 'Cada grupo escolhe uma placa no mapa, descobre para onde ela vai e que vizinhas tem, prevê o que acontece em cada borda e confere na aba Limites. Lembre a turma de que o manto é sólido e flui muito devagar, e de que o peso da placa que afunda é a principal força que puxa as placas.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    abaAtual = aba;
    marca = '';
    ondas.replaceChildren();
    nomesLigados();
    if (aba === 'limites') { relogio.configurar(E.limite === 'transformante' ? falhaEmAnos : geologico); novaPrevisao(); }
    if ((aba === 'limites' || aba === 'pangeia') && !semMovimento()) relogio.tocar();
    if (aba === 'vulcao' && !semMovimento()) relogio.tocar();
    // Nestas abas nada acontece sozinho: quem começa é a turma, no botão.
    if (aba === 'mapa' || aba === 'terremoto' || aba === 'tsunami' || aba === 'desafio') queueMicrotask(() => { if (relogio.tocando) relogio.voltar(); });
    if (aba === 'desafio') { E.escolhida = null; trilha.abrir(); }
    if (aba === 'brasil' && E.escolhida) E.escolhida = null;
    if (aba === 'brasil') palco.marcar('terremotos');
  },
  aoReiniciar: () => {
    E = inicial();
    marca = '';
    ondas.replaceChildren();
    if (abaAtual === 'limites') relogio.configurar(geologico);
    cenaDoDesafio = 'mapa';
    novasPrevisoes();
    trilha.reiniciar();
    nomesLigados();
    if (abaAtual === 'brasil') palco.marcar('terremotos');
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
let abaAtual: Id = 'mapa';
/** Nomes já aparecem: o mapa serve para conhecer as placas. */
function nomesLigados() { palco.marcar('nomes'); }

const defs = svg('defs');
defs.innerHTML = DEFS;
cena.prepend(defs);
const desenho = svg('g');
const chao = svg('g', { class: 'chao' }, svg('rect', { x: -500, y: -200, width: 2000, height: 1000 }));
const ondas = svg('g', { class: 'ondas', 'aria-hidden': 'true' });
const pino = svg('g', { class: 'pino' }, svg('path', { d: 'M0 0L-13-26a17 17 0 1 1 26 0z' }), svg('circle', { cy: -34, r: 6 }), svg('circle', { class: 'area', cy: -24, r: 32 }));
const foco = svg('g', { class: 'foco' }, svg('circle', { class: 'area', r: 34 }), svg('path', { d: 'M0-19L5-6 18-9 9 2 16 14 3 9-5 19-6 7-19 7-8-1-15-13-3-7z' }));
mundo.append(desenho, chao, ondas, pino, foco);

/* ---------- Olhar para o mapa ---------- */
const estreita = matchMedia('(max-width: 48rem)');
estreita.addEventListener('change', () => palco.atualizar());
const olharAtual = () => E.olhares[abaAtual === 'pangeia' || abaAtual === 'brasil' || abaAtual === 'desafio' ? abaAtual : 'mapa'];
function vista(o = olharAtual()): Vista {
  const base = o.globo ? 262 : estreita.matches ? 137 : 180;
  return { globo: o.globo, lon: o.lon, lat: o.lat, raio: base * o.zoom, cx: 500, cy: o.globo ? 282 : 286 };
}
function mover(dx: number, dy: number) {
  const o = olharAtual();
  const v = vista();
  const graus = 180 / Math.PI / v.raio;
  o.lon = (((o.lon - dx * graus * (o.globo ? 1 / Math.max(0.35, Math.cos((o.lat * Math.PI) / 180)) : 1.18) + 540) % 360) + 360) % 360 - 180;
  // No mapa plano, só dá para subir ou descer o que sobra fora da tela.
  const limite = o.globo ? 85 : Math.min(78, 82 * (1 - 1 / o.zoom));
  o.lat = Math.max(-limite, Math.min(limite, o.lat + dy * graus));
  palco.atualizar();
}
function ampliar(fator: number) {
  const o = olharAtual();
  o.zoom = Math.max(1, Math.min(6, o.zoom * fator));
  mover(0, 0);
}
let pegou = { x: 0, y: 0, andou: 0 };
const rotularChao = arrastavel(cena, chao, {
  rotulo: 'Mapa',
  aoPegar: (p) => (pegou = { ...p, andou: 0 }),
  aoArrastar: (p) => {
    const [dx, dy] = [p.x - pegou.x, p.y - pegou.y];
    pegou.andou += Math.hypot(dx, dy);
    if (pegou.andou < 8) return;
    pegou.x = p.x;
    pegou.y = p.y;
    mover(dx, dy);
  },
  aoMover: (dx, dy) => mover(-dx * 60, -dy * 60),
});
chao.addEventListener('pointerup', () => { if (pegou.andou < 8) tocar(pegou); });
chao.addEventListener('keydown', (e) => {
  if (e.key === '+' || e.key === '=') ampliar(1.4);
  if (e.key === '-') ampliar(1 / 1.4);
});
chao.addEventListener('wheel', (e) => { e.preventDefault(); ampliar((e as WheelEvent).deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });

let ligados: ReadonlySet<string> = new Set();
function tocar(p: Ponto) {
  if (abaAtual === 'pangeia' || abaAtual === 'limites' || (abaAtual === 'desafio' && cenaDoDesafio !== 'mapa')) return;
  const v = vista();
  if (abaAtual === 'mapa' && relogio.tempo) relogio.voltar();
  marca = '';
  const perto = (lon: number, lat: number) => { const a = projetar(ponto(lon, lat), v); return a.visivel ? Math.hypot(a.x - p.x, a.y - p.y) : Infinity; };
  const candidatos: Array<[number, () => void]> = [];
  if (abaAtual !== 'desafio' && ligados.has('vulcoes')) for (const q of VULCOES) candidatos.push([perto(q.lon, q.lat), () => { marca = `Vulcão ${q.nome}. ${q.quente ? 'Não está em uma subducção: nasceu num ponto quente ou onde a placa se rasga.' : 'Nasceu porque uma placa mergulha ali perto e faz o manto derreter.'}`; }]);
  if (abaAtual !== 'desafio' && ligados.has('terremotos')) for (const q of abaAtual === 'brasil' ? [...SISMOS, ...SISMOS_DO_BRASIL] : SISMOS) candidatos.push([perto(q.lon, q.lat), () => { E.sismo = q; marca = descrever(q); }]);
  candidatos.sort((a, b) => a[0] - b[0]);
  if (candidatos[0]?.[0] < 16) candidatos[0][1]();
  else {
    const lugar = desprojetar(p.x, p.y, v);
    E.escolhida = lugar ? placaEm(lugar)?.codigo ?? null : null;
    if (abaAtual === 'brasil' && lugar) E.alfinete = lugar;
  }
  palco.atualizar();
}
function descrever(q: Sismo) {
  const base = `${q.nome}, ${q.ano}: magnitude ${numero(q.magnitude, 1)}. ${q.nota ?? ''}`;
  if (abaAtual !== 'brasil') return base;
  const r = vezesMaisEnergia(9.5, q.magnitude);
  return q.magnitude > 9.4 ? base : `${base} O do Chile, em 1960 (9,5), liberou cerca de ${porExtenso(r)} vezes mais energia.`;
}
const rotularPino = arrastavel(cena, pino, {
  rotulo: 'Alfinete',
  aoArrastar: (p) => {
    const lugar = desprojetar(p.x, p.y, vista());
    if (lugar) E.alfinete = lugar;
    palco.atualizar();
  },
  aoMover: (dx, dy) => {
    const [lon, lat] = lonLat(E.alfinete);
    E.alfinete = ponto(lon + dx * 2, Math.max(-80, Math.min(80, lat - dy * 2)));
    palco.atualizar();
  },
});

/* ---------- Painel: mapa ---------- */
type Modo = 'plano' | 'globo';
const modos = [0, 1].map((i) => escolha<Modo>('Ver a Terra como', `modo-${i}`, [['plano', 'Mapa'], ['globo', 'Globo']], (v) => {
  const o = olharAtual();
  o.globo = v === 'globo';
  o.zoom = 1;
  o.lat = 0;
  palco.atualizar();
}));
for (const m of modos) m.grupo.classList.add('modo');
const lupa = () => el('div', { class: 'numeros' }, botao('＋ Ampliar', () => ampliar(1.5), 'opcional'), botao('－ Afastar', () => ampliar(1 / 1.5), 'opcional'));
const seletor = el('select', {}, el('option', { value: '' }, 'escolha ou toque no mapa'), ...PLACAS.map((p) => p.codigo).sort((a, b) => nomeCurto(a).localeCompare(nomeCurto(b), 'pt')).map((c) => el('option', { value: c }, nomeCurto(c))));
seletor.addEventListener('change', () => {
  marca = '';
  E.escolhida = (seletor.value || null) as Codigo | null;
  if (relogio.tempo) relogio.voltar();
  if (E.escolhida) aproximar(...centroDe(E.escolhida), placa[E.escolhida].area < 2 ? 3.2 : placa[E.escolhida].area < 13 ? 1.7 : 1);
  palco.atualizar();
});
function aproximar(lon: number, lat: number, zoom: number) {
  const o = E.olhares.mapa;
  o.lon = lon;
  o.lat = lat;
  o.zoom = zoom;
  if (!o.globo && zoom === 1) { o.lon = 0; o.lat = 0; }
}
const ficha = el('div', { class: 'ficha', 'aria-live': 'polite' });
palco.painel('mapa').append(modos[0].grupo, lupa(), el('label', { class: 'campo' }, `Placa (são ${PLACAS.length} neste mapa)`, seletor), ficha);

const poeMapa = preverObservarExplicar('▶ Ver 50 milhões de anos à frente', () => {
  E.escolhida = null;
  Object.assign(E.olhares.mapa, { globo: false, lon: 0, lat: 0, zoom: 1 });
  relogio.voltar();
  if (semMovimento()) relogio.irPara(50);
  else relogio.tocar();
});
palco.rodape('mapa').append(
  secao('Prever: e no futuro?', false, poeMapa.caixa),
  el('p', { class: 'observacao' }, 'Toque ▶ para ver as placas andarem no ritmo de hoje. Arraste para girar o mapa. Fonte dos contornos: P. Bird (2003), modelo PB2002, digitalizado por H. Ahlenius (ODC-By); litoral: Natural Earth.'),
);

/** Tudo sobre uma placa, para o painel. */
function preencherFicha(c: Codigo | null) {
  const chave = `${c}|${marca}`;
  if (ficha.dataset.chave === chave) return;
  ficha.dataset.chave = chave;
  if (marca) { ficha.replaceChildren(el('p', { class: 'explicacao' }, marca)); return; }
  if (!c) { ficha.replaceChildren(el('p', { class: 'explicacao' }, 'Toque em uma placa para saber o tamanho, a velocidade e o que acontece nas bordas dela.')); return; }
  const p = placa[c];
  const lugar = PLACAS.indexOf(p) + 1;
  const [lon, lat] = centroDe(c);
  const v = velocidadeEm(c, lon, lat);
  const viz = vizinhas(c).filter((x) => x.km > 100).slice(0, 6);
  const area = p.area >= 1 ? `${numero(p.area, 1)} milhões de km²` : `${numero(Math.round(p.area * 1000))} mil km²`;
  const brasis = p.area / 8.5;
  ficha.replaceChildren(
    el('p', { class: 'medida' }, nomeCompleto(c)),
    el('p', {}, `${lugar}ª maior: ${area}${brasis >= 1.5 ? `, umas ${numero(Math.round(brasis))} vezes o Brasil` : ''}.`),
    el('p', {}, v.total > 14 ? 'Microplaca: gira depressa, presa entre as vizinhas.' : `Anda cerca de ${numero(v.total, 1)} cm por ano para ${rumo(v.leste, v.norte)}.`),
    ...(CURIOSIDADES[c] ? [el('p', {}, CURIOSIDADES[c]!)] : []),
    el('p', { class: 'medida' }, 'Nas bordas'),
    el('ul', {}, ...viz.map((x) => { const i = el('i', {}); i.style.background = TIPOS[x.tipo].cor; return el('li', {}, i, `${nomeCurto(x.codigo)}: ${TIPOS[x.tipo].como}`); })),
  );
}

/* ---------- Painel: limites ---------- */
const tipos = el('select', {}, ...(Object.keys(LIMITES) as Limite[]).map((l) => el('option', { value: l }, LIMITES[l].nome)));
tipos.addEventListener('change', () => trocarLimite(tipos.value as Limite));
function trocarLimite(novo: Limite) {
  E.limite = novo;
  ondas.replaceChildren();
  aviso.textContent = '';
  novaPrevisao();
  relogio.configurar(novo === 'transformante' ? falhaEmAnos : geologico);
  if (!semMovimento()) relogio.tocar();
  palco.atualizar();
}
const ctrlVelocidade = deslizante('Velocidade entre as placas', { min: 2, max: 10 }, (v) => `${v} cm por ano`, (v) => { E.velocidade = v; palco.atualizar(); });
const ctrlTempo = deslizante('Tempo', { min: 0, max: 100 }, (v) => (E.limite === 'transformante' ? `${numero(Math.round((v / 100) * ANOS))} anos` : `${numero((v / 100) * DURACAO, 1)} milhões de anos`), (v) => relogio.irPara((v / 100) * relogio.duracao));
const info = el('p', { class: 'explicacao', 'aria-live': 'polite' });
const leitura = el('p', { class: 'medida' });
const PERGUNTAS: Record<Limite, { opcoes: string[]; certa: number; explicacao: string }> = {
  divergente: { opcoes: ['Uma cadeia de montanhas submarinas', 'Uma fossa profunda', 'Nada muda'], certa: 0, explicacao: 'O magma sobe no espaço aberto, esfria e forma rocha nova: é a dorsal oceânica.' },
  rifte: { opcoes: ['Uma cordilheira', 'Um vale que pode virar mar', 'Uma fossa'], certa: 1, explicacao: 'A crosta estica, afina e afunda no meio. Se continuar, a água entra e nasce um oceano.' },
  subducao: { opcoes: ['Uma dorsal no meio do mar', 'Fossa e montanhas com vulcões', 'Só uma estrada torta'], certa: 1, explicacao: 'A placa oceânica afunda. A água que ela libera faz parte do manto acima derreter: surgem vulcões, além da fossa e de terremotos fortes.' },
  arco: { opcoes: ['Uma fila de ilhas vulcânicas', 'Um deserto', 'Um continente se parte'], certa: 0, explicacao: 'A rocha derretida sobe pelo fundo do mar. Os vulcões crescem até sair da água e formam um arco de ilhas.' },
  colisao: { opcoes: ['Montanhas muito altas', 'Um oceano novo', 'Uma fossa profunda'], certa: 0, explicacao: 'A crosta continental é pouco densa e não afunda facilmente: ela se dobra e se empilha, em cima e embaixo.' },
  transformante: { opcoes: ['Vulcões em fila', 'Estrada e rio deslocados, com terremotos', 'Rocha nova'], certa: 1, explicacao: 'A falha fica travada enquanto as placas andam. A tensão cresce até soltar de repente: terremoto.' },
  quente: { opcoes: ['Um vulcão só, cada vez maior', 'Uma fila de vulcões, dos novos aos antigos', 'Uma fossa'], certa: 1, explicacao: 'O ponto quente fica parado e a placa anda. Cada vulcão é levado embora, esfria e afunda, e outro nasce.' },
};
const poe = preverObservarExplicar('▶ Começar do zero e observar', () => {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(relogio.duracao * 0.6);
  else relogio.tocar();
});
function novaPrevisao() {
  poe.definir({ pergunta: `Se ${LIMITES[E.limite].movimento}, o que vai aparecer?`, ...PERGUNTAS[E.limite] });
}
const aviso = el('p', { class: 'observacao', role: 'status' });
const FOCO: Record<Limite, [number, number]> = { divergente: [470, 306], rifte: [470, 290], subducao: [420, 330], arco: [420, 330], colisao: [470, 300], transformante: [470, 450], quente: [300, 340] };
const tremer = botao('Provocar terremoto', () => {
  if (E.limite === 'transformante') {
    // Solta a falha: vai direto ao próximo terremoto.
    const alvo = (Math.floor(relogio.tempo / CICLO) + 1) * CICLO;
    relogio.irPara(alvo > ANOS ? CICLO : alvo);
    aviso.textContent = 'A falha se soltou: em segundos, os dois lados recuperaram os 150 anos em que ficaram presos.';
    return;
  }
  const [x, y] = FOCO[E.limite];
  if (!semMovimento()) desenho.animate(Array.from({ length: 22 }, (_, i) => ({ transform: `translate(${(i % 2 ? 1 : -1) * 10 * (1 - i / 21)}px, ${(i % 3 ? 1 : -1) * 5 * (1 - i / 21)}px)` })), { duration: 1500 });
  ondas.replaceChildren(...[0, 1, 2].map((i) => svg('circle', { cx: x, cy: y, r: semMovimento() ? 40 + i * 35 : 30, class: 'sismica', style: `animation-delay:${i * 0.3}s` })));
  if (E.limite === 'subducao' || E.limite === 'arco') {
    ondas.append(svg('path', { d: 'M360 240q22-40 46 0', class: 'tsunami' }), svg('path', { d: 'M390 240q22-40 46 0', class: 'tsunami volta' }));
    aviso.textContent = 'O fundo do mar subiu de repente junto à fossa e empurrou a água: começa um tsunami, para os dois lados.';
  } else aviso.textContent = 'As ondas sísmicas se espalham a partir do foco. Aqui, sem erguer o fundo do mar, o risco de tsunami é pequeno.';
});
const verNoMapa = botao('Ver um exemplo real no mapa', () => {
  const [lon, lat] = LIMITES[E.limite].onde;
  E.escolhida = null;
  Object.assign(E.olhares.mapa, { globo: false, lon, lat, zoom: 3 });
  palco.irPara('mapa');
  marca = `${LIMITES[E.limite].nome}: ${LIMITES[E.limite].exemplo}`;
  palco.atualizar();
}, 'opcional');
palco.painel('limites').append(el('label', { class: 'campo' }, 'O que está acontecendo', tipos), ctrlTempo.caixa, ctrlVelocidade.caixa, tremer, aviso);
palco.rodape('limites').append(info, leitura, verNoMapa, secao('Investigar: prever e observar', false, poe.caixa));

/* ---------- Laboratório: terremoto ---------- */
const doComeco = () => { relogio.voltar(); if (semMovimento()) relogio.irPara(relogio.duracao * 0.6); else relogio.tocar(); };
function mudarTremor(novo: Partial<Tremor>) {
  Object.assign(E.tremor, novo);
  relogio.voltar();
}
const rotularFoco = arrastavel(cena, foco, {
  rotulo: 'Foco do terremoto',
  aoArrastar: (p) => mudarTremor({ x: Math.round(Math.max(T.x0 + 40, Math.min(T.x1 - 40, p.x))), prof: Math.round(Math.max(5, Math.min(62, (p.y - T.y0) / KM))) }),
  aoMover: (dx, dy) => mudarTremor({ x: Math.max(T.x0 + 40, Math.min(T.x1 - 40, E.tremor.x + dx * 20)), prof: Math.max(5, Math.min(62, E.tremor.prof + dy * 3)) }),
});
const ctrlMagnitude = deslizante('Magnitude', { min: 4, max: 9, passo: 0.5 }, (v) => numero(v, 1), (v) => mudarTremor({ magnitude: v }));
const ctrlProf = deslizante('Profundidade do foco', { min: 5, max: 62 }, (v) => `${v} km`, (v) => mudarTremor({ prof: v }));
const solos = escolha<Solo>('Solo da cidade', 'solo', [['rocha', 'Rocha firme'], ['mole', 'Areia e lama']], (v) => mudarTremor({ solo: v }));
const obras = escolha<Obra>('Prédios', 'obra', [['comum', 'Comuns'], ['reforcada', 'Reforçados']], (v) => mudarTremor({ obra: v }));
for (const g of [solos, obras]) g.grupo.classList.add('modo');
const provocar = botao('▶ Chocar as placas', doComeco);
const lidoTremor = el('div', { class: 'ficha', 'aria-live': 'polite' });
palco.painel('terremoto').append(provocar, ctrlMagnitude.caixa, ctrlProf.caixa, solos.grupo, obras.grupo);
const poeTremor = preverObservarExplicar('▶ Testar com o foco a 60 km', () => { Object.assign(E.tremor, { magnitude: 7, prof: 60, solo: 'rocha', obra: 'comum' }); doComeco(); });
palco.rodape('terremoto').append(lidoTremor, secao('Investigar: prever e observar', false, poeTremor.caixa),
  el('p', { class: 'explicacao' }, 'As placas se empurram durante anos. A falha segura até não aguentar e desliza de repente: uma placa sobe sobre a outra. A energia sai do foco em ondas: a P chega primeiro e avisa; a S vem depois e derruba.'),
  el('p', { class: 'observacao' }, 'Arraste a estrela para mudar o foco. O deslize da falha e o balanço dos prédios estão exagerados. Intensidade estimada por fórmula média (Musson).'));

/* ---------- Laboratório: tsunami ---------- */
let onda: Onda = propagar(E.mar);
let chaveMar = '';
function ondaDeAgora() {
  const chave = JSON.stringify(E.mar);
  if (chave !== chaveMar) { chaveMar = chave; onda = propagar(E.mar); }
  return onda;
}
function mudarMar(novo: Partial<Mar>) {
  Object.assign(E.mar, novo);
  E.alarme = null;
  relogio.voltar();
}
const provocarMar = botao('▶ Chocar as placas no mar', () => { E.alarme = null; doComeco(); });
const alarme = botao('🔔 Tocar o alarme', () => { if (E.alarme === null) { E.alarme = minutoDe(relogio.tempo); palco.atualizar(); } });
const ctrlMagMar = deslizante('Magnitude', { min: 6.5, max: 9.5, passo: 0.5 }, (v) => numero(v, 1), (v) => mudarMar({ magnitude: v }));
const ctrlFundo = deslizante('Profundidade do oceano', { min: 2000, max: 6000, passo: 500 }, (v) => `${numero(v)} m`, (v) => mudarMar({ fundo: v }));
const falhas = escolha<Falha>('Como a falha se move', 'falha-mar', [['sobe', 'Uma placa sobe'], ['lado', 'Deslizam de lado']], (v) => mudarMar({ falha: v }));
falhas.grupo.classList.add('modo');
const cameras = escolha<Camera>('Câmera', 'camera', [['auto', 'Segue'], ['mar', 'Mar'], ['praia', 'Praia']], (v) => { E.camera = v; palco.atualizar(); });
const caixaMuro = el('input', { type: 'checkbox' });
caixaMuro.addEventListener('change', () => mudarMar({ muro: caixaMuro.checked }));
const muro = el('label', { class: 'opcao' }, caixaMuro, el('span', {}, `Muro de ${MURO} m na praia`));
const lidoMar = el('div', { class: 'ficha', 'aria-live': 'polite' });
palco.painel('tsunami').append(provocarMar, alarme, ctrlMagMar.caixa, ctrlFundo.caixa, falhas.grupo, muro, cameras.grupo);
const poeMar = preverObservarExplicar('▶ Observar o barco e a praia', () => { Object.assign(E.mar, { magnitude: 9, fundo: 4000, falha: 'sobe', muro: false }); E.alarme = null; doComeco(); });
palco.rodape('tsunami').append(lidoMar, secao('Investigar: prever e observar', false, poeMar.caixa),
  el('p', { class: 'explicacao' }, 'Tsunami é o nome usado hoje para o maremoto. Ele não é uma onda de vento: a água toda, do fundo à superfície, é empurrada quando o fundo do mar se move.'),
  el('p', { class: 'explicacao' }, 'Sentiu um tremor forte na praia, ou viu o mar recuar? Vá logo para um lugar alto e não volte: a primeira onda nem sempre é a maior.'),
  el('p', { class: 'observacao' }, 'A viagem da onda é calculada (águas rasas em uma dimensão). A altura no desenho está exagerada.'));

/* ---------- Laboratório: vulcão ---------- */
function mudarMagma(novo: Partial<Magma>) {
  Object.assign(E.magma, novo);
  if (E.magma.origem === 'dorsal') Object.assign(E.magma, { espesso: 0, gas: 0 });
  relogio.voltar();
  if (!semMovimento()) relogio.tocar();
}
const origens = el('select', {}, ...(Object.keys(ORIGENS) as Origem[]).map((o) => el('option', { value: o }, ORIGENS[o].nome)));
origens.addEventListener('change', () => { const o = origens.value as Origem; mudarMagma({ origem: o, espesso: ORIGENS[o].espesso, gas: ORIGENS[o].gas }); });
const ctrlEspesso = deslizante('Magma', { min: 0, max: 2 }, (v) => ['fluido, como mel', 'médio', 'espesso, como massa'][v], (v) => mudarMagma({ espesso: v }));
const ctrlGas = deslizante('Gás no magma', { min: 0, max: 2 }, (v) => ['pouco', 'médio', 'muito'][v], (v) => mudarMagma({ gas: v }));
const estourar = botao('▶ Entrar em erupção', () => {
  const n = Math.floor(relogio.tempo / CICLO_V);
  const inicio = n * CICLO_V + ENCHE;
  const alvo = relogio.tempo < inicio ? inicio : n + 1 < VEZES ? inicio + CICLO_V : ENCHE;
  relogio.irPara(alvo + (semMovimento() ? 4 : 0.05));
  if (!semMovimento()) relogio.tocar();
});
const lidoVulcao = el('div', { class: 'ficha', 'aria-live': 'polite' });
palco.painel('vulcao').append(estourar, el('label', { class: 'campo' }, 'Onde nasce o vulcão', origens), ctrlEspesso.caixa, ctrlGas.caixa);
const poeVulcao = preverObservarExplicar('▶ Testar magma espesso com muito gás', () => { mudarMagma({ origem: 'subducao', espesso: 2, gas: 2 }); relogio.irPara(ENCHE + (semMovimento() ? 4 : 0)); if (!semMovimento()) relogio.tocar(); });
palco.rodape('vulcao').append(lidoVulcao, secao('Investigar: prever e observar', false, poeVulcao.caixa),
  el('p', { class: 'explicacao' }, 'O magma é mais leve que a rocha em volta e sobe. Perto da superfície, o gás dissolvido vira bolhas, como numa garrafa de refrigerante aberta. É o gás que empurra tudo para fora.'),
  el('p', { class: 'observacao' }, 'Entre uma erupção e outra passam anos ou séculos: aqui o tempo está muito encurtado. Fora de escala.'));

/** Troca as linhas de uma ficha só quando mudam. */
function linhas(caixa: HTMLElement, itens: string[]) {
  const chave = itens.join('|');
  if (caixa.dataset.chave === chave) return;
  caixa.dataset.chave = chave;
  caixa.replaceChildren(...itens.map((t, i) => el('p', i ? {} : { class: 'medida' }, t)));
}

/* ---------- Painel: Pangeia ---------- */
const ctrlHistoria = deslizante('Há quanto tempo', { min: 0, max: HISTORIA, passo: 5 }, (v) => (v === HISTORIA ? 'hoje' : `${HISTORIA - v} milhões de anos`), (v) => relogio.irPara(v));
const chaveFosseis = el('ul', { class: 'fosseis' }, ...FOSSEIS.map((f) => { const i = el('i', {}); i.style.background = f.cor; return el('li', {}, i, `${f.nome}: ${f.nota}.`); }));
palco.painel('pangeia').append(modos[1].grupo, ctrlHistoria.caixa, lupa());
const poePangeia = preverObservarExplicar('▶ Voltar 200 milhões de anos', () => {
  Object.assign(E.olhares.pangeia, { globo: false, lon: 20, lat: 0, zoom: 1 });
  relogio.irPara(0);
});
palco.rodape('pangeia').append(chaveFosseis, secao('Investigar: prever e observar', false, poePangeia.caixa),
  el('p', { class: 'explicacao' }, 'Toque ▶ para ver os continentes viajarem da Pangeia até hoje. Eles seguem andando: a América do Sul se afasta da África uns 3 cm por ano.'),
  el('p', { class: 'observacao' }, 'Reconstrução simplificada: os litorais de hoje são levados de volta por rotações na esfera. O litoral daquela época era outro.'));

/* ---------- Painel: Brasil ---------- */
const aDistancia = el('p', { class: 'medida', 'aria-live': 'polite' });
const doBrasil = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.painel('brasil').append(aDistancia, lupa());
palco.rodape('brasil').append(doBrasil,
  el('p', { class: 'explicacao' }, 'O Brasil está no meio da placa Sul-Americana, longe das bordas, onde a maior parte da energia se acumula. Por isso terremotos fortes são raros aqui. Há abalos menores, ligados a falhas antigas dentro da placa.'),
  el('p', { class: 'observacao' }, 'Arraste o alfinete até a sua cidade. Toque num círculo para saber do terremoto: quanto maior o círculo, maior a magnitude.'));

function novasPrevisoes() {
  novaPrevisao();
  poeTremor.definir({ pergunta: 'O mesmo terremoto (magnitude 7) com o foco bem mais fundo causa mais ou menos estrago na cidade?', opcoes: ['Mais', 'Menos', 'Igual'], certa: 1, explicacao: 'As ondas andam mais antes de chegar e se espalham. A magnitude é a mesma, mas a intensidade sentida na superfície diminui.' });
  poeMar.definir({ pergunta: 'Uma onda de tsunami passa por baixo de um barco em mar aberto. O que acontece?', opcoes: ['Vira o barco', 'O barco quase não sente', 'O barco é levado até a praia'], certa: 1, explicacao: 'No mar fundo a onda tem poucos metros de altura e centenas de quilômetros de comprimento. Perto da praia ela freia, a água se amontoa e a altura cresce.' });
  poeVulcao.definir({ pergunta: 'Magma espesso e cheio de gás. Como será a erupção?', opcoes: ['Lava escorrendo calma', 'Explosão com cinzas', 'Nada sai'], certa: 1, explicacao: 'O gás não consegue escapar do magma espesso. A pressão cresce até estourar e pulverizar a rocha em cinzas.' });
  poeMapa.definir({ pergunta: 'Se as placas continuarem no ritmo de hoje, o que acontece com o oceano Atlântico?', opcoes: ['Fica mais largo', 'Fica mais estreito', 'Não muda'], certa: 0, explicacao: 'A dorsal no meio do Atlântico cria rocha nova e as Américas se afastam da África e da Europa. O Pacífico encolhe, porque o fundo dele mergulha nas bordas. É uma projeção: em milhões de anos, o movimento pode mudar.' });
  poePangeia.definir({ pergunta: 'Há 200 milhões de anos, o que havia ao lado do Nordeste do Brasil?', opcoes: ['O oceano Atlântico', 'A África', 'A Austrália'], certa: 1, explicacao: 'O litoral do Nordeste se encaixava no Golfo da Guiné. O Atlântico Sul só se abriu há cerca de 130 milhões de anos.' });
}

/* ---------- Desafios ---------- */
const olharPara = (lon: number, lat: number, zoom: number) => () => {
  cenaDoDesafio = 'mapa';
  E.escolhida = null;
  Object.assign(E.olhares.desafio, { globo: false, lon, lat, zoom });
  palco.atualizar();
};
const mundoTodo = olharPara(0, 0, 1);
/** Leva o desafio para um laboratório, com os controles dele. */
const noLab = (lab: Lab, ajustar: () => void) => () => {
  cenaDoDesafio = lab;
  ajustar();
  E.alarme = null;
  if (abaAtual === 'desafio') { relogio.configurar(relogios[lab]); palco.marcar('nomes'); }
};
const danos = () => ESTACOES.map((e) => intensidade(E.tremor.magnitude, distancia(E.tremor, e.x), E.tremor.solo));
const trilha = trilhaDeDesafios([
  { enunciado: 'Toque na placa em que fica o Brasil.', explicacao: 'É a Sul-Americana. Ela vai muito além do litoral: chega até o meio do Atlântico.', conferir: () => E.escolhida === 'SA', preparar: mundoTodo },
  { enunciado: 'Toque na maior placa da Terra.', explicacao: 'A do Pacífico tem mais de 100 milhões de km², doze vezes o Brasil.', conferir: () => E.escolhida === 'PA', preparar: mundoTodo },
  { enunciado: 'Toque na placa que mergulha sob a América do Sul e ergue os Andes.', explicacao: 'É a placa de Nazca. Os triângulos azuis apontam para a placa que fica por cima.', conferir: () => E.escolhida === 'NZ', preparar: mundoTodo },
  { enunciado: 'Que tipo de limite há entre a América do Sul e a África?', opcoes: ['Divergente', 'Convergente', 'Transformante'], certa: 0, explicacao: 'A linha vermelha é a Dorsal Mesoatlântica, cortada por pequenas falhas transformantes, em verde.', preparar: olharPara(-15, -10, 2) },
  { enunciado: 'Toque na placa que bateu na Ásia e formou o Himalaia.', explicacao: 'É a placa Indiana. A batida começou há cerca de 50 milhões de anos e continua.', conferir: () => E.escolhida === 'IN', preparar: mundoTodo },
  { enunciado: 'Duas placas se aproximam 7 cm por ano. Quanto se aproximam em 10 milhões de anos?', opcoes: ['70 km', '700 km', '7 km'], certa: 1, explicacao: '7 cm × 10 000 000 = 70 000 000 cm = 700 km.', preparar: mundoTodo },
  { enunciado: 'Prepare a cidade: num terremoto de magnitude 7 com foco a 10 km, nenhum prédio pode desabar.', explicacao: 'Não dá para impedir o terremoto. Solo firme e prédios reforçados é que salvam vidas.', conferir: () => E.tremor.magnitude === 7 && E.tremor.prof <= 10 && danos().every((i) => dano(i, E.tremor.obra) !== 'caido'), preparar: noLab('terremoto', () => Object.assign(E.tremor, { magnitude: 7, x: 400, prof: 10, solo: 'mole', obra: 'comum' })) },
  { enunciado: 'No sismógrafo, a onda S chegou 10 segundos depois da P. A que distância foi o terremoto?', opcoes: ['10 km', 'uns 84 km', 'uns 500 km'], certa: 1, explicacao: 'Cada segundo de atraso vale cerca de 8,4 km: 10 × 8,4 = 84 km. Com três estações, dá para achar o lugar exato.', preparar: noLab('terremoto', () => Object.assign(E.tremor, { magnitude: 7, x: 400, prof: 20, solo: 'rocha', obra: 'comum' })) },
  { enunciado: 'Choque as placas no mar e, depois do terremoto, toque o alarme a tempo de salvar todas as pessoas.', explicacao: 'O melhor aviso é o próprio terremoto. A onda leva minutos para chegar: é o tempo de subir o morro.', conferir: () => E.mar.magnitude >= 8.5 && E.mar.falha === 'sobe' && E.alarme !== null && E.alarme >= QUANDO && seguras(ondaDeAgora(), E.alarme, E.mar.muro) === PESSOAS, preparar: noLab('tsunami', () => Object.assign(E.mar, { magnitude: 9, fundo: 4000, falha: 'sobe', muro: false })) },
  { enunciado: 'Por que o terremoto de uma falha que desliza de lado quase nunca causa tsunami?', opcoes: ['Porque é sempre fraco', 'Porque não ergue o fundo do mar', 'Porque só acontece em terra'], certa: 1, explicacao: 'Sem o fundo subir ou descer, a água não é empurrada.', preparar: noLab('tsunami', () => Object.assign(E.mar, { magnitude: 8, fundo: 4000, falha: 'lado', muro: false })) },
  { enunciado: 'Monte um vulcão como os do Havaí: erupção calma, sem explosão.', explicacao: 'Magma fluido com pouco gás: a lava escorre longe e forma um vulcão largo e baixo, em escudo.', conferir: () => E.magma.origem !== 'dorsal' && explosao(E.magma) === 0, preparar: noLab('vulcao', () => Object.assign(E.magma, { origem: 'subducao', espesso: 2, gas: 2 })) },
  { enunciado: 'Em qual limite não se cria nem se destrói crosta?', opcoes: ['Divergente', 'Convergente', 'Transformante'], certa: 2, explicacao: 'No limite transformante as placas só deslizam uma ao lado da outra.', preparar: mundoTodo },
  { enunciado: 'Por que terremotos fortes são raros no Brasil?', opcoes: ['Porque o clima é tropical', 'Porque o país está no meio de uma placa', 'Porque não há rochas antigas'], certa: 1, explicacao: 'Longe das bordas, há muito menos tensão acumulada.', preparar: mundoTodo },
]);
const extras = el('div', { class: 'tela-painel' });
palco.painel('desafio').append(trilha.caixa, extras);
/** Os controles de cada laboratório servem à aba dele e ao desafio. */
const doLab: Record<Lab, HTMLElement> = { terremoto: el('div', { class: 'tela-painel' }), tsunami: el('div', { class: 'tela-painel' }), vulcao: el('div', { class: 'tela-painel' }) };
for (const l of Object.keys(doLab) as Lab[]) { doLab[l].append(...palco.painel(l).children); palco.painel(l).append(doLab[l]); }

/* ---------- Desenho ---------- */
/** Número grande arredondado, fácil de ler: 32 mil, 32 milhões. */
function porExtenso(v: number) {
  if (v >= 1e6) { const m = Math.round(v / 1e6); return `${numero(m)} ${m === 1 ? 'milhão de' : 'milhões de'}`; }
  return v >= 1000 ? `${numero(Math.round(v / 1000))} mil` : numero(Math.round(v));
}
function desenharLab(lab: Lab, tempo: number, mostrar: ReadonlySet<string>) {
  if (lab === 'terremoto') {
    const t = E.tremor;
    foco.setAttribute('transform', `translate(${t.x} ${T.y0 + t.prof * KM})`);
    rotularFoco(`Foco do terremoto a ${t.prof} quilômetros de profundidade. Arraste ou use as setas.`);
    ctrlMagnitude.definir(t.magnitude);
    ctrlProf.definir(t.prof);
    solos.marcar(t.solo);
    obras.marcar(t.obra);
    const perto = [...ESTACOES].sort((a, b) => distancia(t, a.x) - distancia(t, b.x))[0];
    const km = distancia(t, perto.x);
    const [tp, ts] = [chegada(km, VP), chegada(km, VS)];
    const i = Math.round(intensidade(t.magnitude, distancia(t, t.x), t.solo));
    const { s, aperto } = fases(tempo);
    linhas(lidoTremor, tempo < EMPURRA ? [
      aperto < 0.04 ? 'Duas placas, uma contra a outra' : 'As placas se empurram',
      'Elas não param de andar, alguns centímetros por ano. Mas o atrito trava a falha: a rocha é espremida, dobra e guarda energia, como uma mola.',
      'Toque em ▶ Chocar as placas e observe as camadas e as marcas perto da falha.',
    ] : [
      `Magnitude ${numero(t.magnitude, 1)}: a falha desliza ${deslizeM(t.magnitude) < 1 ? `${numero(Math.max(1, Math.round(deslizeM(t.magnitude) * 100)))} cm` : `uns ${numero(Math.round(deslizeM(t.magnitude)))} m`}`,
      `Rasga cerca de ${numero(Math.max(1, Math.round(rupturaKm(t.magnitude))))} km de rocha.${t.magnitude > 4 ? ` Libera cerca de ${porExtenso(vezesMaisEnergia(t.magnitude, 4))} vezes a energia de um tremor de magnitude 4.` : ''}`,
      ...(s > ts ? [`No epicentro, intensidade ${i} de 12: ${EFEITOS[i]}.`, `Estação ${perto.nome}: a onda S chegou ${numero(ts - tp, 1)} s depois da P. Distância: ${numero(ts - tp, 1)} × 8,4 = ${numero(Math.round(distanciaPeloAtraso(ts - tp)))} km.`] : [`A onda P anda ${VP} km por segundo; a S, ${numero(VS, 1)} km por segundo.`]),
    ]);
    return cenaTerremoto(t, tempo, mostrar);
  }
  if (lab === 'tsunami') {
    const o = ondaDeAgora();
    const minuto = minutoDe(tempo);
    ctrlMagMar.definir(E.mar.magnitude);
    ctrlFundo.definir(E.mar.fundo);
    falhas.marcar(E.mar.falha);
    caixaMuro.checked = E.mar.muro;
    cameras.marcar(E.camera);
    alarme.disabled = E.alarme !== null;
    const chegou = o.chegada !== null && minuto > o.chegada + 3;
    linhas(lidoMar, [
      tempo < EMPURRA_MAR ? (E.mar.falha === 'lado' ? 'As placas se esfregam de lado' : 'As placas se chocam no fundo do mar') : `O fundo do mar subiu ${numero(subida(E.mar), 1)} m`,
      ...(tempo < EMPURRA_MAR && E.mar.falha === 'sobe' ? ['A placa de baixo mergulha e, presa pelo atrito, arrasta a borda da placa de cima. O fundo entorta e guarda energia. Quando solta, ele salta para cima e empurra a água.'] : []),
      `No mar de ${numero(E.mar.fundo)} m, a onda anda a ${numero(Math.round(kmPorHora(E.mar.fundo) / 10) * 10)} km/h, como um avião. Perto da praia, com 10 m de água, cai para ${numero(Math.round(kmPorHora(10)))} km/h.`,
      ...(E.alarme !== null ? [`Alarme aos ${numero(Math.round(E.alarme))} minutos.`] : []),
      ...(chegou ? [`A onda chegou aos ${numero(Math.round(o.chegada!))} minutos e passou de ${numero(Math.floor(o.maximo))} m no porto.`, `Pessoas em segurança: ${seguras(o, E.alarme, E.mar.muro)} de ${PESSOAS}.${seguras(o, E.alarme, E.mar.muro) < PESSOAS ? ' Tente tocar o alarme mais cedo.' : ''}`] : minuto > QUANDO + 25 && o.maximo < 0.5 ? ['O mar mal se mexeu no porto.'] : []),
    ]);
    return cenaTsunami(E.mar, o, minuto, E.alarme, mostrar, E.camera);
  }
  const { espesso, gas, origem } = E.magma;
  origens.value = origem;
  ctrlEspesso.definir(espesso);
  ctrlGas.definir(gas);
  ctrlEspesso.caixa.hidden = ctrlGas.caixa.hidden = origem === 'dorsal';
  const tipo = TIPOS_V[explosao(E.magma)];
  const { feitas, enchendo } = estadoEm(tempo);
  linhas(lidoVulcao, [
    origem === 'dorsal' ? (enchendo ? 'As placas se afastam e a fenda abre' : 'O magma sobe do manto e sai') : enchendo && !feitas ? 'A câmara está enchendo' : tipo.nome,
    ORIGENS[origem].porque,
    ...(origem === 'dorsal' ? ['A lava esfria na água e vira rocha nova, que gruda nas placas. Na próxima abertura ela se parte ao meio e vai embora com elas: veja as faixas.', 'Se o vulcão passar do nível do mar, nasce uma ilha, como a Islândia.'] : !enchendo || feitas ? [tipo.como, `Exemplo real: ${tipo.exemplo}.`, ['Lava fluida espalha: o vulcão fica largo e baixo, em forma de escudo.', 'Lava e cinzas se alternam: o cone cresce em camadas.', 'Lava espessa e cinzas se empilham: o cone fica alto e íngreme.'][espesso]] : ['Observe as bolhas de gás e a pressão subindo.']),
  ]);
  return cenaVulcao(E.magma, tempo, mostrar);
}

function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  ligados = mostrar;
  const v = vista();
  const lab: Lab | null = aba === 'terremoto' || aba === 'tsunami' || aba === 'vulcao' ? aba : aba === 'desafio' && cenaDoDesafio !== 'mapa' ? cenaDoDesafio : null;
  for (const l of Object.keys(doLab) as Lab[]) { const destino = aba === 'desafio' && lab === l ? extras : palco.painel(l); if (doLab[l].parentElement !== destino) destino.append(doLab[l]); }
  const barra = document.querySelector<HTMLElement>('.tela-relogio')!;
  if (aba === 'desafio') barra.hidden = !lab;
  foco.setAttribute('display', lab === 'terremoto' ? 'inline' : 'none');
  const noMapa = aba !== 'limites' && !lab;
  chao.setAttribute('display', noMapa ? 'inline' : 'none');
  pino.setAttribute('display', aba === 'brasil' ? 'inline' : 'none');
  let html = '';
  if (aba === 'limites') html = cenaCorte(E.limite, { tempo, velocidade: E.velocidade, mostrar });
  else if (lab) html = desenharLab(lab, tempo, aba === 'desafio' ? new Set(lab === 'terremoto' ? ['nomes', 'atraso'] : ['nomes']) : mostrar);
  else if (aba === 'pangeia') html = cenaPangeia(v, HISTORIA - tempo, mostrar);
  else {
    const ma = aba === 'mapa' ? tempo : 0;
    html = cenaMundo({ vista: v, ma, escolhida: ma ? null : E.escolhida, mostrar: aba === 'desafio' ? new Set() : mostrar, brasil: aba === 'brasil', sismo: E.sismo }) + legenda(ma);
    if (ma) html += `<rect x="330" y="8" width="340" height="38" rx="14" fill="#fff" stroke="#c5cee8" stroke-width="2"/><text x="500" y="34" text-anchor="middle">daqui a ${Math.round(ma)} milhões de anos</text>`;
  }
  if (aba === 'brasil') {
    const { km, tipo, onde } = limiteMaisProximo(E.alfinete);
    const p = placaEm(E.alfinete);
    html += alfinete(E.alfinete, onde, km, v);
    const a = projetar(E.alfinete, v);
    pino.setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})`);
    aDistancia.textContent = `${p ? nomeCompleto(p.codigo) : 'Fora do mapa'}: o limite mais próximo (${TIPOS[tipo].nome}) está a ${numero(Math.round(km / 10) * 10)} km.`;
    rotularPino(`Alfinete a ${Math.round(km)} quilômetros do limite mais próximo. Arraste ou use as setas.`);
    doBrasil.hidden = !marca;
    if (doBrasil.textContent !== marca) doBrasil.textContent = marca;
  }
  desenho.innerHTML = html;
  rotularChao(`Mapa${E.escolhida ? `, ${nomeCompleto(E.escolhida)} escolhida` : ''}. Setas giram, mais e menos ampliam.`);

  modos[0].marcar(E.olhares.mapa.globo ? 'globo' : 'plano');
  modos[1].marcar(E.olhares.pangeia.globo ? 'globo' : 'plano');
  seletor.value = E.escolhida ?? '';
  preencherFicha(E.escolhida);
  tipos.value = E.limite;
  ctrlVelocidade.definir(E.velocidade);
  ctrlVelocidade.caixa.hidden = E.limite === 'transformante';
  if (aba === 'limites') ctrlTempo.definir(Math.round((tempo / relogio.duracao) * 100));
  if (aba === 'pangeia') ctrlHistoria.definir(Math.round(tempo));
  chaveFosseis.hidden = !mostrar.has('fosseis');
  const { nome, movimento, fenomenos, exemplo } = LIMITES[E.limite];
  const frase = `${nome}: ${movimento}.${poe.observado ? ` Resultado: ${fenomenos}.` : ''} Exemplo: ${exemplo}`;
  if (info.textContent !== frase) info.textContent = frase;
  leitura.hidden = E.limite === 'transformante';
  leitura.textContent = `${numero(tempo, 1)} milhões de anos: ${numero(Math.round(deslocamentoKm(tempo, E.velocidade)))} km de movimento`;
}

novasPrevisoes();
nomesLigados();
palco.iniciar();
relogio.pausar();
relogio.voltar();
