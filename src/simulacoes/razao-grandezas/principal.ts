/** Razões e proporções (9º ano): velocidade, densidade demográfica, torneiras e escala de mapa. */
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { alca, limitar, num, pintar, previsao } from '../mat9/comum';
import { CM, densidade, distanciaNoMapa, tempoParaEncher } from './calculos';
import { cenaDensidade, cenaMapa, cenaTorneiras, cenaVelocidade, type Cidade } from './desenho';

type Id = 'velocidade' | 'densidade' | 'inversa' | 'escala' | 'desafio';
type Cena = Exclude<Id, 'desafio'>;
const inicio = () => ({
  va: 60, vb: 90,
  a: { habitantes: 3600, km2: 36 } as Cidade, b: { habitantes: 2000, km2: 25 } as Cidade,
  torneiras: 1, historico: [] as number[],
  p: { x: 320, y: 220 }, q: { x: 640, y: 360 }, escala: 1_000_000,
});
let s = inicio();
let aba: Id = 'velocidade';
let cenaDesafio: Cena = 'velocidade';

const horas = (t: number) => `${num(t, 1)} h`;
const encher = () => ({ duracao: tempoParaEncher(s.torneiras), porSegundo: 2.5, passo: 1 });
const abas: Aba<Id>[] = [
  { id: 'velocidade', rotulo: 'Velocidade', relogio: { duracao: 3, porSegundo: 0.5, passo: 0.5 }, cronometro: horas, mostrar: [['distancias', 'Distâncias'], ['velocidades', 'Velocidades'], ['grafico', 'Gráfico']] },
  { id: 'densidade', rotulo: 'Densidade', mostrar: [['grade', 'Quadrados de 1 km²'], ['densidade', 'Densidade']] },
  { id: 'inversa', rotulo: 'Torneiras', relogio: { duracao: 12, porSegundo: 2.5, passo: 1 }, mostrar: [['produto', 'Produto'], ['curva', 'Curva']] },
  { id: 'escala', rotulo: 'Escala', fita: { x: 1 / CM, y: 1 / CM, unidade: 'cm' }, mostrar: [['mapa', 'Medida no mapa'], ['real', 'Medida real']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'razao-grandezas.html',
  titulo: 'Razões e proporções',
  descricao: 'Estrada com dois carros, vilas vistas de cima, tanque com torneiras e mapa em escala',
  roteiro: {
    objetivo: 'Resolver problemas com razão entre grandezas de espécies diferentes e distinguir proporção direta de inversa, incluindo escala.',
    perguntas: [
      'O carro que andou mais quilômetros é sempre o mais veloz?',
      'Duas vilas com a mesma população podem ter densidades diferentes? Como isso muda a vida de quem mora lá?',
      'Se o número de torneiras dobra, o que acontece com o tempo? E com o produto torneiras × horas?',
      'Numa escala 1 : 1 000 000, o que significa cada centímetro do mapa?',
    ],
    atividade: 'Os grupos pesquisam população e área do município e de um vizinho, calculam as densidades e discutem a diferença. Depois desenham a planta da sala numa escala escolhida por eles.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    aba = nova;
    relogio.pausar();
    if (nova === 'inversa') relogio.configurar(encher());
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    s = inicio();
    if (aba === 'inversa') relogio.configurar(encher());
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const cenaG = svg('g');
const limite = (p: { x: number; y: number }) => ({ x: limitar(p.x, 200, 800), y: limitar(p.y, 100, 480) });
const cidadeA = alca(cena, 'Cidade Porto Azul', (p) => { s.p = limite(p); palco.atualizar(); }, (dx, dy) => { s.p = limite({ x: s.p.x + dx * (CM / 2), y: s.p.y + dy * (CM / 2) }); palco.atualizar(); }, '#ff8787');
const cidadeB = alca(cena, 'Cidade Serra Alta', (p) => { s.q = limite(p); palco.atualizar(); }, (dx, dy) => { s.q = limite({ x: s.q.x + dx * (CM / 2), y: s.q.y + dy * (CM / 2) }); palco.atualizar(); }, '#b197fc');
mundo.append(cenaG, cidadeA.g, cidadeB.g);
const ligarMostrar = () => document.querySelectorAll<HTMLInputElement>('.tela-mostrar input').forEach((c) => !c.checked && !/Fita|Cron/.test(c.parentElement!.textContent!) && c.click());
const correr = (fim: number) => {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(fim);
  else relogio.tocar();
};

/* ---------- Velocidade ---------- */
const ctrlVa = deslizante('Carro A', { min: 10, max: 120, passo: 5 }, (v) => `${v} km/h`, (v) => { s.va = v; relogio.voltar(); });
const ctrlVb = deslizante('Carro B', { min: 10, max: 120, passo: 5 }, (v) => `${v} km/h`, (v) => { s.vb = v; relogio.voltar(); });
const p1 = previsao({
  pergunta: 'O carro A faz 150 km em 2 h. O carro B faz 210 km em 3 h. Qual é mais rápido?',
  opcoes: ['O carro A', 'O carro B, pois andou mais', 'Os dois têm a mesma velocidade'],
  certa: 0,
  explicacao: 'Velocidade média é a razão distância ÷ tempo. A: 150 ÷ 2 = 75 km/h. B: 210 ÷ 3 = 70 km/h.',
}, () => { s.va = 75; s.vb = 70; ligarMostrar(); correr(3); }, 'Largar e observar');
palco.painel('velocidade').append(ctrlVa.caixa, ctrlVb.caixa);
palco.rodape('velocidade').append(p1.secao);

/* ---------- Densidade ---------- */
const controlesCidade = (c: 'a' | 'b', nome: string) => {
  const hab = deslizante(`Habitantes da ${nome}`, { min: 500, max: 6000, passo: 500 }, (v) => v.toLocaleString('pt-BR'), (v) => { s[c] = { ...s[c], habitantes: v }; palco.atualizar(); });
  const area = deslizante(`Área da ${nome}`, { min: 4, max: 36 }, (v) => `${v} km²`, (v) => { s[c] = { ...s[c], km2: v }; palco.atualizar(); });
  return { hab, area };
};
const ctrlA = controlesCidade('a', 'Vila A');
const ctrlB = controlesCidade('b', 'Vila B');
const p2 = previsao({
  pergunta: 'A Vila A tem 3 600 habitantes em 36 km². A Vila B tem 2 000 habitantes em 10 km². Qual é mais densamente povoada?',
  opcoes: ['A Vila A', 'A Vila B', 'São iguais'],
  certa: 1,
  explicacao: 'Densidade demográfica é habitantes ÷ área. A: 3 600 ÷ 36 = 100 hab/km². B: 2 000 ÷ 10 = 200 hab/km². A vila com menos gente é a mais apertada.',
}, () => { s.a = { habitantes: 3600, km2: 36 }; s.b = { habitantes: 2000, km2: 10 }; ligarMostrar(); palco.atualizar(); });
palco.painel('densidade').append(ctrlA.hab.caixa, ctrlA.area.caixa, ctrlB.hab.caixa, ctrlB.area.caixa);
palco.rodape('densidade').append(p2.secao);

/* ---------- Torneiras ---------- */
const ctrlTorneiras = deslizante('Torneiras abertas', { min: 1, max: 6 }, String, (v) => { s.torneiras = v; relogio.configurar(encher()); });
const tabela = el('tbody');
const p3 = previsao({
  pergunta: '3 torneiras iguais enchem o tanque em 4 horas. Em quanto tempo 6 torneiras enchem?',
  opcoes: ['8 horas', '2 horas', '4 horas'],
  certa: 1,
  explicacao: 'Com o dobro de torneiras, o tempo cai à metade: são grandezas inversamente proporcionais. O produto não muda: 3 × 4 = 6 × 2 = 12.',
}, () => { s.torneiras = 6; relogio.configurar(encher()); correr(2); });
palco.painel('inversa').append(ctrlTorneiras.caixa, botao('Encher o tanque', () => correr(tempoParaEncher(s.torneiras)), 'observar'));
palco.rodape('inversa').append(
  el('table', { class: 'tabela' }, el('caption', {}, 'Enchimentos observados'), el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Torneiras'), el('th', { scope: 'col' }, 'Horas'))), tabela),
  p3.secao);

/* ---------- Escala ---------- */
const escalas = escolha<string>('Escala do mapa', 'grade escalas', [['100000', '1 : 100 000'], ['500000', '1 : 500 000'], ['1000000', '1 : 1 000 000'], ['2000000', '1 : 2 000 000']], (v) => { s.escala = Number(v); palco.atualizar(); });
const p4 = previsao({
  pergunta: 'Na escala 1 : 1 000 000, quanto valem 3 cm do mapa no terreno?',
  opcoes: ['3 km', '30 km', '300 km'],
  certa: 1,
  explicacao: '1 cm no mapa são 1 000 000 cm no terreno, ou seja, 10 km. Então 3 cm são 30 km.',
}, () => { s.escala = 1_000_000; s.p = { x: 400, y: 280 }; s.q = { x: 400 + 3 * CM, y: 280 }; ligarMostrar(); palco.atualizar(); });
palco.painel('escala').append(escalas.grupo, el('p', { class: 'explicacao' }, 'Arraste as cidades. Ligue a fita métrica para medir no mapa e calcule a distância real.'));
palco.rodape('escala').append(p4.secao);
const previsoes = [p1, p2, p3, p4];

/* ---------- Desafios ---------- */
const em = (c: Cena, preparar: () => void) => () => { cenaDesafio = c; relogio.voltar(); preparar(); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'ajuste o carro A para percorrer 240 km em 3 horas.', explicacao: '240 ÷ 3 = 80 km/h.', conferir: () => s.va === 80, preparar: em('velocidade', () => { s.va = 60; s.vb = 90; }) },
  { enunciado: 'sem mudar a população, ajuste a área da Vila B para ela ficar com a mesma densidade da Vila A.', explicacao: 'A tem 100 hab/km². Com 2 000 habitantes, B precisa de 20 km².', conferir: () => densidade(s.a.habitantes, s.a.km2) === densidade(s.b.habitantes, s.b.km2) && s.b.habitantes === 2000, preparar: em('densidade', () => { s.a = { habitantes: 3000, km2: 30 }; s.b = { habitantes: 2000, km2: 8 }; }) },
  { enunciado: 'quantas torneiras enchem o tanque em 3 horas?', explicacao: 'Torneiras × horas = 12, então 12 ÷ 3 = 4 torneiras.', conferir: () => s.torneiras === 4, preparar: em('inversa', () => { s.torneiras = 1; }) },
  { enunciado: 'na escala 1 : 500 000, deixe as duas cidades a 25 km uma da outra.', explicacao: 'Cada cm vale 5 km, logo são 5 cm no mapa.', conferir: () => s.escala === 500000 && Math.abs(distanciaNoMapa(s.p, s.q) - 5) <= 0.1, preparar: em('escala', () => { s.escala = 500000; s.p = { x: 300, y: 300 }; s.q = { x: 620, y: 300 }; }) },
  { enunciado: 'R$ 600,00 serão divididos entre dois irmãos em partes proporcionais a 2 e 3. Quanto recebe o que ficar com a maior parte?', opcoes: ['R$ 300,00', 'R$ 360,00', 'R$ 400,00'], certa: 1, explicacao: 'São 2 + 3 = 5 partes de R$ 120,00. A maior parte são 3 delas: R$ 360,00.', preparar: em('velocidade', () => {}) },
  { enunciado: '8 operários fazem um muro em 6 dias. No mesmo ritmo, quantos dias levam 12 operários?', opcoes: ['9', '4', '3'], certa: 1, explicacao: 'É inversa: 8 × 6 = 48 diárias, e 48 ÷ 12 = 4 dias.', preparar: em('inversa', () => {}) },
]));
const extras = el('div', { class: 'tela-painel' });
palco.painel('desafio').append(trilha.caixa, extras);

const CONTROLES: Record<Cena, HTMLElement[]> = {
  velocidade: [ctrlVa.caixa, ctrlVb.caixa],
  densidade: [ctrlB.area.caixa],
  inversa: [ctrlTorneiras.caixa],
  escala: [escalas.grupo],
};
const casas = new Map(Object.values(CONTROLES).flat().map((c) => [c, { pai: c.parentNode!, antes: c.nextSibling }]));
function posicionar() {
  const querem = aba === 'desafio' ? CONTROLES[cenaDesafio] : [];
  for (const [c, casa] of [...casas].reverse()) if (!querem.includes(c) && c.parentNode === extras) casa.pai.insertBefore(c, casa.antes);
  for (const c of querem) if (c.parentNode !== extras) extras.append(c);
}

function desenhar({ aba: atual, tempo, tocando, mostrar }: Quadro<Id>) {
  aba = atual;
  const tela: Cena = atual === 'desafio' ? cenaDesafio : atual;
  const ver = atual === 'desafio' ? new Set<string>(tela === 'escala' ? ['mapa'] : []) : mostrar;
  // Só entra no registro o enchimento que foi visto até o fim.
  if (atual === 'inversa' && !tocando && tempo >= tempoParaEncher(s.torneiras) - 1e-9 && !s.historico.includes(s.torneiras)) s.historico = [...s.historico, s.torneiras];
  pintar(cenaG, tela === 'velocidade' ? cenaVelocidade(s.va, s.vb, atual === 'desafio' ? 0 : tempo, ver)
    : tela === 'densidade' ? cenaDensidade(s.a, s.b, ver)
    : tela === 'inversa' ? cenaTorneiras(s.torneiras, atual === 'desafio' ? 0 : tempo, atual === 'desafio' ? [] : s.historico, ver)
    : cenaMapa(s.p, s.q, s.escala, ver));
  cidadeA.visivel(tela === 'escala');
  cidadeB.visivel(tela === 'escala');
  cidadeA.em(s.p.x, s.p.y, 'Cidade Porto Azul');
  cidadeB.em(s.q.x, s.q.y, 'Cidade Serra Alta');
  posicionar();
  ctrlVa.definir(s.va);
  ctrlVb.definir(s.vb);
  for (const [c, v] of [[ctrlA, s.a], [ctrlB, s.b]] as const) { c.hab.definir(v.habitantes); c.area.definir(v.km2); }
  ctrlTorneiras.definir(s.torneiras);
  escalas.marcar(String(s.escala));
  tabela.replaceChildren(...s.historico.map((q) => el('tr', {}, el('td', {}, String(q)), el('td', {}, num(tempoParaEncher(q), 1)))));
}

palco.iniciar();
relogio.pausar();
