/** Luz e cores (9º ano): misturar luzes, sombras coloridas, filtros, cor dos objetos e pixels da tela. */
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar as embaralharOpcoes } from '../desafios';
import { limitar, lista, previsao } from '../mat8/ui';
import { atravessar, COLUNAS, FILTROS, LINHAS, nomeDaCor, objeto, OBJETOS, paisagem, refletir, SOL, type IdFiltro, type IdObjeto, type RGB } from './calculos';
import { ALCA, alcaDoFoco, ampliacao, bancoOptico, boneco, casaDoFiltro, celular, centroDoPixel, CHAO, ENCAIXES, feira, filtros as cenaDosFiltros, LUGAR, lugarNoFeixe, lupa, misturar, NOMES_LUZ, objetoNaMesa, pixelEm, placaDeFiltro, raiosDoObjeto, sombras, teatro, type Ponto } from './desenho';
import './estilo.css';

type Cena = 'misturar' | 'sombras' | 'filtros' | 'objetos' | 'tela';
type Tela = Cena | 'desafio';

const FOCOS: Ponto[] = [{ x: 410, y: 225 }, { x: 590, y: 225 }, { x: 500, y: 365 }];
const inicial = () => ({
  luz: [1, 1, 1] as RGB,
  focos: FOCOS.map((f) => ({ ...f })),
  boneco: { x: 450, d: 1 },
  postos: [null, null] as [IdFiltro, IdFiltro],
  objeto: 'maca' as IdObjeto,
  pixel: { c: 14, l: 13 },
  /** Pixels que a turma pintou, por "coluna,linha". */
  pintados: new Map<string, RGB>(),
});
let e = inicial();
let aba: Tela = 'misturar';
let noDesafio = false;
/** Cena usada no desafio atual. */
let bancada: Cena = 'misturar';

const relogio = { duracao: 1e7, porSegundo: 1, passo: 0.2 };
const nomes: [string, string] = ['nomes', 'Nomes das cores'];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'luz-cores.html',
  titulo: 'Luz e cores',
  descricao: 'Teatro com refletores, sombras, filtros, objetos iluminados e tela de celular ampliada',
  roteiro: {
    objetivo: 'Mostrar que as cores de luz se formam a partir de vermelho, verde e azul e que a cor de um objeto depende da luz que o ilumina.',
    perguntas: [
      'Que cor aparece onde as três luzes se encontram?',
      'Por que a sombra de um boneco pode ser colorida?',
      'Um filtro vermelho pinta a luz de vermelho ou retira as outras cores?',
      'De que cor ficam as partes da bandeira do Brasil sob luz vermelha?',
      'Como a tela do celular mostra amarelo se só tem luzes vermelha, verde e azul?',
    ],
    atividade: 'Com três lanternas cobertas com celofane vermelho, verde e azul, a turma repete no escuro as misturas e as sombras coloridas e compara com a simulação. Depois, cada grupo olha objetos coloridos através do celofane e registra a cor vista em cada caso. Com uma gota d’água sobre a tela do celular (tela resistente à água e bem pouca água), dá para enxergar os pontos vermelhos, verdes e azuis. O modelo é idealizado: cada cor passa ou volta por inteiro, ou é toda absorvida. Celofane e tintas reais deixam passar um pouco das outras cores, por isso o preto costuma aparecer escuro, e não preto. Filtros um atrás do outro retiram cores, e com tintas acontece algo parecido: por isso misturar tintas dá um resultado diferente de misturar luzes.',
  },
  abas: [
    { id: 'misturar', rotulo: 'Misturar', mostrar: [nomes] },
    { id: 'sombras', rotulo: 'Sombras', mostrar: [nomes] },
    { id: 'filtros', rotulo: 'Filtros', relogio, mostrar: [nomes, ['quanto', 'Quanto passa']] },
    { id: 'objetos', rotulo: 'Objetos', relogio, mostrar: [nomes] },
    { id: 'tela', rotulo: 'Tela', mostrar: [nomes, ['valores', 'Força de cada luz']] },
    { id: 'desafio', rotulo: 'Desafio', relogio, mostrar: [nomes, ['quanto', 'Quanto passa'], ['valores', 'Força de cada luz']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    // Os desafios apagam as luzes: ao sair deles, voltam acesas.
    if (noDesafio && nova !== 'desafio') e.luz = [1, 1, 1];
    noDesafio = nova === 'desafio';
    aba = nova;
    if (nova === 'desafio') trilha.abrir();
    // Nas cenas com raios, a luz já aparece andando.
    if (['filtros', 'objetos', 'desafio'].includes(nova) && !semMovimento()) palco.relogio.tocar();
  },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'misturar';
    novaPrevisao();
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { mundo, cena } = palco;
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };

/* ---------- Peças permanentes ---------- */
const fixo = svg('g');
const movel = svg('g');
const camada = () => svg('g');
const grupos: Record<Cena, SVGElement> = { misturar: camada(), sombras: camada(), filtros: camada(), objetos: camada(), tela: camada() };
mundo.append(fixo, movel, ...Object.values(grupos));

const alcas = FOCOS.map((_, i) => {
  const g = svg('g');
  g.innerHTML = alcaDoFoco(i);
  grupos.misturar.append(g);
  const mover = (x: number, y: number) => mudar({ focos: e.focos.map((f, j) => (j === i ? { x: limitar(x, 180, 820), y: limitar(y, 120, 470) } : f)) });
  const rotular = arrastavel(cena, g, {
    rotulo: `Foco de luz ${NOMES_LUZ[i]}`,
    aoArrastar: (p) => mover(p.x - ALCA[i].x, p.y - ALCA[i].y),
    aoMover: (dx, dy) => mover(e.focos[i].x + dx * 15, e.focos[i].y + dy * 15),
  });
  return { g, rotular };
});

const vulto = svg('g');
vulto.innerHTML = boneco;
grupos.sombras.append(vulto);
const moverBoneco = (x: number) => mudar({ boneco: { ...e.boneco, x: limitar(Math.round(x), 260, 740) } });
let folgaDoBoneco = 0;
arrastavel(cena, vulto, {
  rotulo: 'Boneco. Setas para os lados movem.',
  aoPegar: (p) => (folgaDoBoneco = e.boneco.x - p.x),
  aoArrastar: (p) => moverBoneco(p.x + folgaDoBoneco),
  aoMover: (dx) => moverBoneco(e.boneco.x + dx * 15),
});

const ondeEsta = (id: string) => e.postos.indexOf(id);
function encaixar(id: string, posto: number) {
  const postos: [IdFiltro, IdFiltro] = [e.postos[0] === id ? null : e.postos[0], e.postos[1] === id ? null : e.postos[1]];
  if (posto >= 0) postos[posto] = id;
  mudar({ postos });
}
const alternarFiltro = (id: string) => encaixar(id, ondeEsta(id) >= 0 ? -1 : e.postos[0] === null ? 0 : 1);
const pecasDeFiltro = FILTROS.map((f, i) => {
  const g = svg('g');
  grupos.filtros.append(g);
  let mao: Ponto | null = null;
  let origem: Ponto = { x: 0, y: 0 };
  const rotular = arrastavel(cena, g, {
    rotulo: `Filtro ${f.nome}`,
    aoPegar: (p) => { origem = p; mao = null; },
    aoArrastar(p) {
      if (!mao && Math.hypot(p.x - origem.x, p.y - origem.y) < 10) return;
      mao = p;
      g.setAttribute('transform', `translate(${p.x} ${p.y})`);
    },
    // Setas: estante, primeiro encaixe, segundo encaixe.
    aoMover: (dx, dy) => encaixar(f.id, limitar(ondeEsta(f.id) + (dx - dy), -1, 1)),
  });
  g.addEventListener('pointerup', () => {
    if (!mao) return alternarFiltro(f.id);
    const p = mao;
    mao = null;
    encaixar(f.id, p.y < 440 ? ENCAIXES.findIndex((x) => Math.abs(x - p.x) < 100) : -1);
  });
  g.addEventListener('pointercancel', () => { mao = null; palco.atualizar(); });
  g.addEventListener('click', (ev) => { if ((ev as MouseEvent).detail === 0) alternarFiltro(f.id); });
  g.addEventListener('keydown', (ev) => {
    const { key } = ev as KeyboardEvent;
    if (key === 'Enter' || key === ' ') { ev.preventDefault(); alternarFiltro(f.id); }
  });
  let visto = '';
  return {
    atualizar() {
      if (mao) return;
      const posto = ondeEsta(f.id);
      const { x, y } = posto >= 0 ? lugarNoFeixe(posto) : casaDoFiltro(i);
      g.setAttribute('transform', `translate(${x} ${y})`);
      if (visto === String(posto)) return;
      visto = String(posto);
      g.innerHTML = placaDeFiltro(i, posto >= 0);
      rotular(`Filtro ${f.nome}: ${posto >= 0 ? `no ${posto + 1}º encaixe. Enter tira` : 'na estante. Enter põe no feixe'}.`);
    },
  };
});

function escolherObjeto(id: IdObjeto) {
  e.objeto = id;
  e.luz = [1, 1, 1];
  novaPrevisao();
  palco.atualizar();
}
const pecasDaFeira = OBJETOS.map((o, i) => {
  const g = svg('g', { class: 'na-mesa', role: 'button', tabindex: 0, 'aria-label': o.nome, transform: `translate(${LUGAR(i).x} ${LUGAR(i).y})` });
  g.addEventListener('click', () => escolherObjeto(o.id));
  g.addEventListener('keydown', (ev) => {
    const { key } = ev as KeyboardEvent;
    if (key === 'Enter' || key === ' ') { ev.preventDefault(); escolherObjeto(o.id); }
  });
  grupos.objetos.append(g);
  return g;
});

const corDoPixel = (c: number, l: number) => e.pintados.get(`${c},${l}`) ?? paisagem(c, l);
const irAoPixel = (c: number, l: number) => mudar({ pixel: { c: limitar(c, 0, COLUNAS - 1), l: limitar(l, 0, LINHAS - 1) } });
const lente = svg('g');
lente.innerHTML = lupa;
grupos.tela.append(lente);
const rotularLente = arrastavel(cena, lente, {
  rotulo: 'Lupa',
  aoArrastar: (p) => { const { c, l } = pixelEm(p); irAoPixel(c, l); },
  aoMover: (dx, dy) => irAoPixel(e.pixel.c + dx, e.pixel.l + dy),
});

/* ---------- Controles ---------- */
const porCento = (v: number) => `${v}%`;
/** Três deslizantes de cor, para as lâmpadas ou para o pixel. */
function tresLuzes(rotular: (nome: string) => string, ler: () => RGB, escrever: (cor: RGB) => void) {
  const canais = NOMES_LUZ.map((n, i) => {
    const d = deslizante(rotular(n), { min: 0, max: 100, passo: 10 }, porCento, (v) => escrever(ler().map((x, j) => (j === i ? v / 100 : x)) as RGB));
    d.caixa.classList.add(`canal-${i}`);
    return d;
  });
  return { nos: canais.map((d) => d.caixa), atualizar: () => ler().forEach((v, i) => canais[i].definir(Math.round(v * 100))) };
}
const lampadas = () => tresLuzes((n) => `Luz ${n}`, () => e.luz, (luz) => mudar({ luz }));
const LUZES: Array<[string, RGB]> = [['Branca', [1, 1, 1]], ['Vermelha', [1, 0, 0]], ['Verde', [0, 1, 0]], ['Azul', [0, 0, 1]]];
const atalhos = () => el('div', { class: 'luzes' }, ...LUZES.map(([nome, luz]) => botao(nome, () => mudar({ luz: [...luz] }), 'opcional')));

const cMisturar = lampadas();
const juntar = botao('Juntar os focos', () => mudar({ focos: FOCOS.map((f) => ({ ...f })) }), 'opcional');
palco.painel('misturar').append(...cMisturar.nos, juntar);

const cSombras = lampadas();
const perto = deslizante('Distância do boneco à parede', { min: 0.2, max: 1.6, passo: 0.2 }, (v) => `${v.toFixed(1).replace('.', ',')} m`, (d) => mudar({ boneco: { ...e.boneco, d } }));
palco.painel('sombras').append(perto.caixa, ...cSombras.nos);

function controlesDeFiltro() {
  const itens: Array<[string, string]> = [['', 'nenhum'], ...FILTROS.map((f) => [f.id, f.nome] as [string, string])];
  const listas = [0, 1].map((s) => lista(`${s + 1}º filtro`, itens, (id) => (id ? encaixar(id, s) : mudar({ postos: e.postos.map((p, j) => (j === s ? null : p)) as [IdFiltro, IdFiltro] }))));
  return { nos: listas.map((l) => l.caixa), atualizar: () => listas.forEach((l, s) => l.definir(e.postos[s] ?? '')) };
}
const cFiltros = controlesDeFiltro();
const corDaLampada = el('div', {}, el('p', { class: 'pronta' }, 'Cor da lâmpada:'), atalhos());
palco.painel('filtros').append(...cFiltros.nos, corDaLampada);

const cObjetos = lampadas();
palco.painel('objetos').append(atalhos(), ...cObjetos.nos);

const pintar = (cor: RGB) => { e.pintados.set(`${e.pixel.c},${e.pixel.l}`, cor); palco.atualizar(); };
const doPixel = () => tresLuzes((n) => `Pixel: luz ${n}`, () => corDoPixel(e.pixel.c, e.pixel.l), pintar);
const cTela = doPixel();
const limparTela = botao('Apagar o que pintei', () => { e.pintados.clear(); palco.atualizar(); }, 'opcional');
palco.painel('tela').append(...cTela.nos, limparTela);

/* ---------- Prever e observar ---------- */
const previsoes = [
  previsao({ pergunta: 'No escuro, uma luz vermelha e uma verde iluminam o mesmo lugar da tela. Que cor aparece?', opcoes: ['marrom', 'amarela', 'azul'], certa: 1, explicacao: 'Luzes se somam: vermelho com verde dá amarelo. Marrom seria o resultado aproximado de misturar tintas.' },
    () => { e.luz = [1, 1, 0]; e.focos = FOCOS.map((f) => ({ ...f })); palco.marcar('nomes'); }),
  previsao({ pergunta: 'A parede recebe as três luzes. Que cor tem a sombra onde falta só a luz vermelha?', opcoes: ['preta', 'vermelha', 'ciano'], certa: 2, explicacao: 'Ali ainda chegam a luz verde e a azul, e juntas elas dão ciano. Só onde as três são barradas a sombra fica preta.' },
    () => { e.luz = [1, 1, 1]; e.boneco = { x: 500, d: 1 }; palco.marcar('nomes'); }),
  previsao({ pergunta: 'A luz branca passa por um filtro amarelo e depois por um ciano. Que luz sai?', opcoes: ['verde', 'branca', 'nenhuma'], certa: 0, explicacao: 'O amarelo retira o azul e o ciano retira o vermelho. Sobra o verde. Filtros não pintam a luz: eles retiram cores.' },
    () => { e.luz = [1, 1, 1]; e.postos = ['amarelo', 'ciano']; palco.marcar('nomes'); palco.marcar('quanto'); if (!semMovimento()) palco.relogio.tocar(); }),
  previsao({ pergunta: 'O Sol aparece amarelo na tela. Que luzes estão acesas em cada pixel dele?', opcoes: ['só uma luz amarela', 'vermelha e verde', 'as três'], certa: 1, explicacao: 'A tela só tem luzes vermelhas, verdes e azuis. Elas são tão pequenas e juntas que o olho soma: vermelho com verde dá amarelo.' },
    () => { e.pintados.clear(); e.pixel = { ...SOL }; palco.marcar('nomes'); palco.marcar('valores'); }, 'Ampliar o Sol'),
];
(['misturar', 'sombras', 'filtros', 'tela'] as const).forEach((id, i) => palco.rodape(id).append(previsoes[i].caixa));

/** Na aba Objetos a pergunta acompanha o objeto escolhido. */
let luzPrevista: RGB = [0, 1, 0];
const poe = preverObservarExplicar('Acender essa luz', () => mudar({ luz: luzPrevista }));
palco.rodape('objetos').append(secao('Prever e observar', false, poe.caixa));
function novaPrevisao() {
  const o = objeto(e.objeto);
  // Cada objeto tem uma luz escolhida para surpreender.
  const [nome, luz] = LUZES[({ maca: 2, banana: 1, folha: 3, bola: 1, papel: 1, camisa: 0 } as Record<string, number>)[o.id]];
  luzPrevista = [...luz];
  const certa = nomeDaCor(refletir(luz, o.refletancia));
  const opcoes = [...new Set([certa, nomeDaCor(o.refletancia), 'branca', 'preta', 'vermelha'])].slice(0, 3);
  poe.definir({
    pergunta: `${o.nome} sob luz ${nome.toLowerCase()}: que cor vamos ver?`,
    opcoes,
    certa: 0,
    explicacao: `O objeto só devolve aos olhos as cores que chegam até ele e que ele reflete. Resultado: ${certa}.`,
  });
}

/* ---------- Desafios ---------- */
const em = (qual: Cena, preparar: () => void) => () => { bancada = qual; preparar(); palco.atualizar(); };
const apagado = em('misturar', () => { e.luz = [0, 0, 0]; e.focos = FOCOS.map((f) => ({ ...f })); });
const semFiltro = em('filtros', () => { e.luz = [1, 1, 1]; e.postos = [null, null]; });
const quase = (alvo: RGB, cor: RGB) => alvo.every((v, i) => Math.abs(v - cor[i]) <= 0.11);
const trilha = trilhaDeDesafios(embaralharOpcoes([
  { enunciado: 'Ajuste as luzes para formar amarelo.', explicacao: 'Vermelho + verde = amarelo.', conferir: () => quase([1, 1, 0], e.luz), preparar: apagado },
  { enunciado: 'Agora forme laranja.', explicacao: 'Vermelho forte com verde mais fraco dá laranja. Mudar a força das luzes cria milhões de cores.', conferir: () => nomeDaCor(e.luz) === 'laranja', preparar: apagado },
  { enunciado: 'Deixe passar só luz verde, sem usar o filtro verde.', explicacao: 'Amarelo retira o azul e ciano retira o vermelho.', conferir: () => !e.postos.includes('verde') && atravessar(e.luz, e.postos).join() === '0,1,0', preparar: semFiltro },
  { enunciado: 'Ponha dois filtros que não deixem passar nenhuma luz.', explicacao: 'Por exemplo, vermelho e azul: um retira o que o outro deixaria passar.', conferir: () => e.postos.every(Boolean) && atravessar(e.luz, e.postos).every((v) => v === 0), preparar: semFiltro },
  { enunciado: 'Uma maçã vermelha sob luz azul parece…', opcoes: ['vermelha', 'azul', 'preta'], certa: 2, explicacao: 'A maçã absorve o azul e não há vermelho para refletir.', preparar: em('objetos', () => { e.objeto = 'maca'; e.luz = [1, 1, 1]; }) },
  { enunciado: 'Sob luz vermelha, o verde da bandeira do Brasil parece…', opcoes: ['verde', 'preto', 'amarelo'], certa: 1, explicacao: 'O verde não reflete a luz vermelha. O amarelo e o branco refletem: os dois ficam vermelhos.', preparar: em('objetos', () => { e.objeto = 'folha'; e.luz = [1, 1, 1]; }) },
  { enunciado: 'Três luzes, vermelha, verde e azul, iluminam uma parede. A sombra em que falta só a azul é…', opcoes: ['amarela', 'azul', 'preta'], certa: 0, explicacao: 'Restam vermelho e verde, que somados dão amarelo.', preparar: em('sombras', () => { e.luz = [1, 1, 1]; }) },
  { enunciado: 'Pinte de ciano o pixel que está na lupa.', explicacao: 'Ciano é verde com azul, sem vermelho.', conferir: () => quase([0, 1, 1], corDoPixel(e.pixel.c, e.pixel.l)), preparar: em('tela', () => { e.pintados.clear(); e.pixel = { ...SOL }; }) },
]));
const dLuz = lampadas();
const dFiltros = controlesDeFiltro();
const dPixel = doPixel();
palco.painel('desafio').append(trilha.caixa, ...dLuz.nos, ...dFiltros.nos, ...dPixel.nos);

/* ---------- Desenho ---------- */
/** Partes que só mudam com o estado: refeitas quando a assinatura muda. */
let pronto = '';
function desenhar({ aba: telaAtual, tempo, mostrar }: Quadro<Tela>) {
  aba = telaAtual;
  const qual: Cena = aba === 'desafio' ? bancada : aba;
  const ver = { nomes: mostrar.has('nomes'), quanto: mostrar.has('quanto'), valores: mostrar.has('valores') };
  for (const [id, g] of Object.entries(grupos)) g.setAttribute('display', id === qual ? 'inline' : 'none');

  const assinatura = [qual, qual === 'objetos' ? `${e.luz}|${e.objeto}` : qual === 'tela' ? [...e.pintados].join() : ''].join('|');
  if (assinatura !== pronto) {
    pronto = assinatura;
    fixo.innerHTML = { misturar: teatro, sombras: () => '', filtros: bancoOptico, objetos: () => feira(e.luz), tela: () => celular(corDoPixel) }[qual]();
    if (qual === 'objetos') pecasDaFeira.forEach((g, i) => {
      g.innerHTML = objetoNaMesa(i, e.luz, OBJETOS[i].id === e.objeto);
      g.setAttribute('aria-pressed', String(OBJETOS[i].id === e.objeto));
      g.setAttribute('aria-label', `${OBJETOS[i].nome}: agora parece ${nomeDaCor(refletir(e.luz, OBJETOS[i].refletancia))}`);
    });
  }

  if (qual === 'misturar') {
    movel.innerHTML = misturar(e.luz, e.focos, ver.nomes);
    alcas.forEach(({ g, rotular }, i) => {
      g.setAttribute('transform', `translate(${e.focos[i].x + ALCA[i].x} ${e.focos[i].y + ALCA[i].y})`);
      rotular(`Foco de luz ${NOMES_LUZ[i]}, força ${Math.round(e.luz[i] * 100)}%. Setas movem.`);
    });
  } else if (qual === 'sombras') {
    movel.innerHTML = sombras(e.luz, e.boneco.x, e.boneco.d, ver.nomes);
    vulto.setAttribute('transform', `translate(${e.boneco.x} ${CHAO})`);
  } else if (qual === 'filtros') {
    movel.innerHTML = cenaDosFiltros(e.luz, e.postos, tempo, ver);
    pecasDeFiltro.forEach((p) => p.atualizar());
  } else if (qual === 'objetos') movel.innerHTML = raiosDoObjeto(e.luz, e.objeto, tempo, ver.nomes);
  else {
    movel.innerHTML = ampliacao(corDoPixel, e.pixel, ver);
    const p = centroDoPixel(e.pixel.c, e.pixel.l);
    lente.setAttribute('transform', `translate(${p.x} ${p.y})`);
    rotularLente(`Lupa na coluna ${e.pixel.c + 1}, linha ${e.pixel.l + 1}: pixel de cor ${nomeDaCor(corDoPixel(e.pixel.c, e.pixel.l))}. Setas movem.`);
  }

  [cMisturar, cSombras, cFiltros, cObjetos, cTela, dLuz, dFiltros, dPixel].forEach((c) => c.atualizar());
  perto.definir(e.boneco.d);
  limparTela.disabled = !e.pintados.size;
  dLuz.nos.forEach((n) => (n.hidden = !['misturar', 'sombras', 'objetos'].includes(bancada)));
  dFiltros.nos.forEach((n) => (n.hidden = bancada !== 'filtros'));
  dPixel.nos.forEach((n) => (n.hidden = bancada !== 'tela'));
}

novaPrevisao();
palco.iniciar();
