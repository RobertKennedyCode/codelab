/** Medidas (6º ano): massa na balança, capacidade na jarra e volume com cubinhos. */
import { animador } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios, type Ponto } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { cubinhos, emMassa, PESOS, somar, type Peso } from './calculos';
import { cenaBalanca, cenaBlocos, cenaJarra, desenhoPeso, OBJETOS } from './desenho';
import './estilo.css';

type Id = 'massa' | 'capacidade' | 'volume' | 'desafio';
type Cena = 'massa' | 'capacidade' | 'volume';
const inicial = () => ({ objeto: 2, pesos: [] as Peso[], jarra: 0, copo: 200, despejo: 0, c: 4, l: 3, a: 2 });
let e = inicial();
let aba: Id = 'massa';
let cenaDesafio: Cena = 'massa';

const relogioJarra = () => ({ duracao: e.despejo / 100, porSegundo: 1.5, passo: 0.5 });
const abas: Aba<Id>[] = [
  { id: 'massa', rotulo: 'Massa', mostrar: [['estado', 'Qual lado pesa mais'], ['total', 'Soma dos pesos']] },
  { id: 'capacidade', rotulo: 'Capacidade', relogio: relogioJarra(), mostrar: [['volume', 'Quanto há na jarra'], ['copos', 'Quantos copos']] },
  { id: 'volume', rotulo: 'Volume', mostrar: [['camadas', 'Separar camadas'], ['camada', 'Contar por camada'], ['total', 'Volume']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'medidas.html',
  titulo: 'Medidas',
  descricao: 'Bancada com balança, jarra graduada ou blocos de cubinhos',
  roteiro: {
    objetivo: 'Resolver problemas com massa, capacidade e volume usando unidades padronizadas, contagem e decomposição, sem fórmulas decoradas.',
    perguntas: [
      'Quantos gramas há em 1 kg? E em meio quilo?',
      'Que combinações de pesos equilibram o mesmo objeto?',
      'Quantos copos de 200 mL enchem uma garrafa de 2 L?',
      'Como contar os cubinhos de um bloco sem contar um por um?',
    ],
    atividade: 'Os grupos estimam a massa de objetos da mochila e a capacidade de recipientes da cozinha, depois medem com balança e copo medidor de verdade. Montem um bloco de 24 cubinhos de várias formas e registrem as dimensões.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    parar();
    // O copo que estava caindo termina de cair quando se troca de aba.
    // (O palco já redesenhou a aba nova, então `aba` não serve para saber de onde veio.)
    e.jarra = Math.min(1200, e.jarra + e.despejo);
    e.despejo = 0;
    aba = nova;
    if (nova === 'capacidade') relogio.configurar(relogioJarra());
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    parar();
    e = inicial();
    cenaDesafio = 'massa';
    if (aba === 'capacidade') relogio.configurar(relogioJarra());
    novas();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const fundo = svg('g');
mundo.append(fundo);
const anima = animador(() => palco.atualizar());
let pesosAntes: Peso[] = [];
let montando = false;
function parar() { montando = false; pesosAntes = e.pesos; anima.parar(); }
/** Muda os pesos do prato e deixa a balança oscilar até parar. */
function pesar(novos: Peso[]) { parar(); e.pesos = novos; anima.tocar(1300, () => (pesosAntes = e.pesos)); }
function montarBloco() { parar(); montando = true; anima.tocar(Math.min(7000, 700 + cubinhos(e.c, e.l, e.a) * 130), () => (montando = false)); }

/* ---------- Pesos: arraste até o prato direito, ou Enter ---------- */
const prateleira = svg('g');
mundo.append(prateleira);
function por(p: Peso) {
  if (e.pesos.length < 12) pesar([...e.pesos, p].sort((a, b) => b - a));
}
function tirar() {
  pesar(e.pesos.slice(0, -1));
}
PESOS.forEach((p, i) => {
  const casa = { x: 260 + i * 120, y: 575 };
  const g = svg('g', { class: 'alca' });
  g.innerHTML = `<rect class="area" x="-40" y="-64" width="80" height="72" rx="10"/>${desenhoPeso(p)}`;
  const ir = (q: Ponto) => g.setAttribute('transform', `translate(${q.x} ${q.y})`);
  ir(casa);
  let ultimo: Ponto | null = null;
  arrastavel(cena, g, {
    rotulo: `Peso de ${emMassa(p)}: arraste até o prato direito ou aperte Enter`,
    aoPegar: () => (ultimo = casa),
    aoArrastar: (q) => { ultimo = q; ir(q); },
    aoMover: (dx, dy) => (dy < 0 || dx > 0 ? por(p) : tirar()),
  });
  g.addEventListener('pointerup', () => {
    // Toque simples também põe no prato.
    if (ultimo && (ultimo === casa || (ultimo.x > 580 && ultimo.y < 480))) por(p);
    ultimo = null;
    ir(casa);
  });
  g.addEventListener('pointercancel', () => ir(casa));
  g.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Enter' && ev.key !== ' ') return;
    ev.preventDefault();
    por(p);
  });
  prateleira.append(g);
});

/* ---------- Painéis ---------- */
const objetos = escolha<string>('Objeto', 'duas objeto', OBJETOS.map((o, i) => [String(i), o.nome]), (i) => { e.objeto = Number(i); e.pesos = []; parar(); palco.atualizar(); });
palco.painel('massa').append(objetos.grupo, el('div', { class: 'numeros' }, botao('↩ Tirar um peso', tirar, 'opcional'), botao('Esvaziar o prato', () => pesar([]), 'opcional')),
  el('p', { class: 'explicacao' }, 'Arraste (ou toque) um peso para o prato da direita. No teclado, Enter põe o peso.'));

function despejar(ml: number) {
  // O que já caiu fica na jarra; a torneira começa um novo despejo.
  e.jarra = Math.min(1200, e.jarra + (relogio.tempo * 100));
  e.despejo = Math.max(0, Math.min(ml, 1200 - e.jarra));
  relogio.configurar(relogioJarra());
  if (semMovimento()) relogio.irPara(e.despejo / 100);
  else relogio.tocar();
}
const copos = escolha<string>('Tamanho do copo', 'duas copo', [['200', '200 mL'], ['250', '250 mL'], ['100', '100 mL'], ['500', '500 mL']], (v) => { e.copo = Number(v); palco.atualizar(); });
palco.painel('capacidade').append(copos.grupo, el('div', { class: 'numeros' }, botao('Despejar 1 copo', () => despejar(e.copo), 'observar'), botao('Esvaziar', () => { e.jarra = 0; e.despejo = 0; relogio.configurar(relogioJarra()); }, 'opcional')));

const dims = (['c', 'l', 'a'] as const).map((k) => {
  const nome = { c: 'Comprimento', l: 'Largura', a: 'Altura' }[k];
  const d = deslizante(nome, { min: 1, max: 10 }, (v) => `${v} cm`, (v) => { parar(); e[k] = v; palco.atualizar(); });
  palco.painel('volume').append(d.caixa);
  return { k, d };
});
palco.painel('volume').append(botao('Montar cubinho por cubinho', montarBloco));

const poeMassa = preverObservarExplicar('Pesar e observar', () => { e.objeto = 1; e.pesos = []; pesar([500, 200, 200, 100]); });
const poeJarra = preverObservarExplicar('Despejar e observar', () => { e.jarra = 0; e.despejo = 0; e.copo = 250; relogio.configurar(relogioJarra()); despejar(1000); });
const poeBloco = preverObservarExplicar('Montar e observar', () => { Object.assign(e, { c: 10, l: 10, a: 10 }); montarBloco(); });
function novas() {
  poeMassa.definir({ pergunta: 'O pacote de arroz tem 1 kg. Quais pesos equilibram a balança?', opcoes: ['500 g + 200 g + 200 g + 100 g', '500 g + 200 g + 100 g', '100 g + 100 g'], certa: 0, explicacao: '1 kg = 1000 g, e 500 + 200 + 200 + 100 = 1000.' });
  poeJarra.definir({ pergunta: 'Quantos copos de 250 mL são necessários para encher 1 litro?', opcoes: ['2', '4', '5'], certa: 1, explicacao: '1 L = 1000 mL e 250 + 250 + 250 + 250 = 1000. São 4 copos.' });
  poeBloco.definir({ pergunta: 'Um cubo com 10 cm de cada lado guarda quanta água?', opcoes: ['10 mL', '100 mL', '1 L'], certa: 2, explicacao: 'Cada camada tem 10 × 10 = 100 cubinhos; 10 camadas são 1000 cm³. Cada cm³ guarda 1 mL, então cabem 1000 mL = 1 L.' });
}
palco.rodape('massa').append(secao('Prever e observar', false, poeMassa.caixa));
palco.rodape('capacidade').append(secao('Prever e observar', false, poeJarra.caixa), el('p', { class: 'explicacao' }, '1 L = 1000 mL.'));
palco.rodape('volume').append(secao('Prever e observar', false, poeBloco.caixa), el('p', { class: 'explicacao' }, 'Cada cubinho tem 1 cm de aresta: é 1 cm³.'));

/* ---------- Desafios ---------- */
const limpar = (c: Cena, extra: () => void = () => {}) => () => {
  parar();
  cenaDesafio = c;
  Object.assign(e, { pesos: [], jarra: 0, despejo: 0, c: 2, l: 2, a: 1 });
  extra();
  pesosAntes = e.pesos;
  relogio.configurar({ duracao: 0, porSegundo: 0, passo: 0 });
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'equilibre a caixa surpresa. Depois diga a massa dela: qual é?', opcoes: ['750 g', '850 g', '8,5 kg'], certa: 1, explicacao: '500 + 200 + 100 + 50 = 850 g.', preparar: limpar('massa', () => (e.objeto = 4)) },
  { enunciado: 'equilibre o abacaxi com os pesos.', conferir: () => somar(e.pesos) === OBJETOS[0].massa, explicacao: '1 kg + 200 g + 100 g = 1300 g = 1,3 kg.', preparar: limpar('massa', () => (e.objeto = 0)) },
  { enunciado: 'uma garrafa de 1,5 L enche quantos copos de 250 mL?', opcoes: ['4', '6', '15'], certa: 1, explicacao: '1500 ÷ 250 = 6.', preparar: limpar('capacidade', () => (e.copo = 250)) },
  { enunciado: 'monte um bloco de 24 cm³ com altura maior que 1 cm.', conferir: () => cubinhos(e.c, e.l, e.a) === 24 && e.a > 1, explicacao: 'Há várias formas: 4 × 3 × 2, 6 × 2 × 2, 2 × 3 × 4…', preparar: limpar('volume') },
  { enunciado: 'uma caixa de 5 cm por 4 cm por 3 cm comporta quantos cubinhos de 1 cm?', opcoes: ['12', '47', '60'], certa: 2, explicacao: 'Uma camada: 5 × 4 = 20. Três camadas: 60.', preparar: limpar('volume', () => Object.assign(e, { c: 5, l: 4, a: 3 })) },
]));
// No desafio, os controles da cena voltam ao painel para montar a resposta.
const controlesDesafio = el('div', { class: 'tela-painel' });
const dimsDesafio = (['c', 'l', 'a'] as const).map((k) => {
  const d = deslizante({ c: 'Comprimento', l: 'Largura', a: 'Altura' }[k], { min: 1, max: 10 }, (v) => `${v} cm`, (v) => { e[k] = v; palco.atualizar(); });
  controlesDesafio.append(d.caixa);
  return { k, d };
});
const tirarDesafio = botao('↩ Tirar um peso', tirar, 'opcional');
palco.painel('desafio').append(trilha.caixa, controlesDesafio, tirarDesafio);

function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  aba = atual;
  const qual: Cena = atual === 'desafio' ? cenaDesafio : atual;
  const ver = atual === 'desafio' ? new Set<string>() : mostrar;
  const ml = e.jarra + tempo * 100;
  pintar(fundo, qual === 'massa' ? cenaBalanca(e.objeto, e.pesos, ver, pesosAntes, montando ? 1 : anima.f) : qual === 'capacidade' ? cenaJarra(ml, e.copo, atual === 'capacidade' && tempo > 0 && tempo < e.despejo / 100 ? 1 - ((tempo * 100) % e.copo) / e.copo : null, ver) : cenaBlocos(e.c, e.l, e.a, ver, montando ? Math.floor(anima.f * cubinhos(e.c, e.l, e.a)) : undefined));
  prateleira.setAttribute('display', qual === 'massa' ? 'inline' : 'none');
  objetos.marcar(String(e.objeto));
  copos.marcar(String(e.copo));
  for (const { k, d } of [...dims, ...dimsDesafio]) d.definir(e[k]);
  controlesDesafio.hidden = cenaDesafio !== 'volume';
  tirarDesafio.hidden = cenaDesafio !== 'massa';
}

novas();
palco.iniciar();
relogio.pausar();
