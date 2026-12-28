/** Vistas e volumes (9º ano): pilhas de cubos, vistas ortogonais, prismas e cilindros. */
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar, previsao } from '../mat9/comum';
import { ALTURA_MAXIMA, BASES, cubos, gradeVazia, LADO, mesmasVistas, volumeCilindro, type Base, type Grade } from './calculos';
import { cenaCilindros, cenaPrisma, cenaVistas } from './desenho';
import './estilo.css';

type Id = 'vistas' | 'prisma' | 'cilindro' | 'desafio';
type Cena = Exclude<Id, 'desafio'>;
const modelo = (...linhas: string[]): Grade => linhas.map((l) => [...l].map(Number));
const inicio = () => ({ grade: modelo('2100', '1000', '3110', '0000'), giro: 30, base: 'retangulo' as Base, c: 6, l: 4, h: 5, a: { r: 3, h: 8 }, b: { r: 4, h: 5 } });
let s = inicio();
let aba: Id = 'vistas';
let cenaDesafio: Cena = 'vistas';
let alvo: Grade | undefined;

const ENCHER = { duracao: 1, porSegundo: 0.3, passo: 0.2 };
const abas: Aba<Id>[] = [
  { id: 'vistas', rotulo: 'Vistas', mostrar: [['frontal', 'De frente'], ['lateral', 'Pela direita'], ['superior', 'De cima'], ['volume', 'Volume']] },
  { id: 'prisma', rotulo: 'Prisma', relogio: ENCHER, mostrar: [['camadas', 'Camadas de 1 cm'], ['base', 'Área da base'], ['volume', 'Volume']] },
  { id: 'cilindro', rotulo: 'Cilindro', relogio: ENCHER, mostrar: [['base', 'Área da base'], ['volume', 'Volume'], ['litros', 'Em litros']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'vistas-volumes.html',
  titulo: 'Vistas e volumes',
  descricao: 'Pilhas de cubos que giram, vistas ortogonais, prismas e cilindros',
  roteiro: {
    objetivo: 'Reconhecer vistas ortogonais de figuras espaciais e calcular volumes de prismas e cilindros retos como área da base vezes altura.',
    perguntas: [
      'Duas construções diferentes podem ter exatamente as mesmas três vistas?',
      'Por que o volume de um prisma é a área da base multiplicada pela altura?',
      'Dobrar o raio de uma lata tem o mesmo efeito que dobrar a altura?',
      'Uma folha enrolada no sentido do comprimento ou da largura guarda a mesma quantidade?',
    ],
    atividade: 'Cada grupo monta uma construção com caixas iguais, desenha as três vistas e troca os desenhos com outro grupo para reconstruir. Depois medem uma lata, calculam o volume e comparam com o rótulo.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    aba = nova;
    relogio.pausar();
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    s = inicio();
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const cenaG = svg('g');

/* ---------- Girar arrastando ---------- */
const girar = (g: number) => { s.giro = ((Math.round(g / 5) * 5) % 360 + 360) % 360; palco.atualizar(); };
const prato = svg('g', { class: 'alca giravel' }, svg('ellipse', { cx: 390, cy: 545, rx: 110, ry: 26, fill: '#d0bfff', stroke: '#5f3dc4', 'stroke-width': 3 }));
const rotuloPrato = svg('text', { x: 390, y: 552, 'text-anchor': 'middle', fill: '#14182b' });
rotuloPrato.textContent = '↺ girar ↻';
prato.append(rotuloPrato);
let pega = { x: 0, giro: 0 };
arrastavel(cena, prato, {
  rotulo: 'Girar a construção: arraste para os lados ou use as setas',
  aoPegar: (p) => (pega = { x: p.x, giro: s.giro }),
  aoArrastar: (p) => girar(pega.giro - (p.x - pega.x) * 0.8),
  aoMover: (dx, dy) => girar(s.giro - (dx - dy) * 15),
});
mundo.append(cenaG, prato);
const ligar = (...ids: string[]) => {
  const rotulos = abas.find((a) => a.id === aba)!.mostrar!;
  document.querySelectorAll<HTMLInputElement>('.tela-mostrar input').forEach((c, i) => ids.includes(rotulos[i]?.[0]) && !c.checked && c.click());
};
const encher = () => {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(1);
  else relogio.tocar();
};

/* ---------- Vistas ---------- */
const botoesPlanta = Array.from({ length: LADO * LADO }, (_, k) => botao('', () => {
  const [j, i] = [Math.floor(k / LADO), k % LADO];
  s.grade[j][i] = (s.grade[j][i] + 1) % (ALTURA_MAXIMA + 1);
  palco.atualizar();
}));
const planta = el('div', { class: 'planta', role: 'group', 'aria-label': 'Planta: cubos em cada lugar' }, ...botoesPlanta);
const avisoPlanta = el('p', { class: 'explicacao' }, 'Planta (a frente é a linha de baixo): cada toque põe um cubo; depois de 4, esvazia.');
const limpar = botao('Limpar a planta', () => { s.grade = gradeVazia(); palco.atualizar(); }, 'opcional');
const p1 = previsao({
  pergunta: 'Se duas construções têm as três vistas iguais, elas têm sempre o mesmo número de cubos?',
  opcoes: ['Sim, as vistas mostram tudo', 'Não, pode haver cubos escondidos a mais ou a menos', 'Só se forem cúbicas'],
  certa: 1,
  explicacao: 'Neste bloco 2 × 2 de altura 2, uma pilha foi rebaixada: de frente, de lado e de cima nada muda, mas há um cubo a menos.',
}, () => { s.grade = modelo('1200', '2200', '0000', '0000'); s.giro = 30; ligar('frontal', 'lateral', 'superior', 'volume'); palco.atualizar(); });
palco.painel('vistas').append(avisoPlanta, planta, limpar);
palco.rodape('vistas').append(p1.secao);

/* ---------- Prisma ---------- */
const bases = escolha<Base>('Base do prisma', 'grade bases', (Object.keys(BASES) as Base[]).map((k) => [k, BASES[k].nome]), (v) => { s.base = v; relogio.voltar(); });
const ctrlC = deslizante('Comprimento', { min: 2, max: 8, passo: 2 }, (v) => `${v} cm`, (v) => { s.c = v; relogio.voltar(); });
const ctrlL = deslizante('Largura', { min: 2, max: 6, passo: 2 }, (v) => `${v} cm`, (v) => { s.l = v; relogio.voltar(); });
const ctrlH = deslizante('Altura', { min: 1, max: 8 }, (v) => `${v} cm`, (v) => { s.h = v; relogio.voltar(); });
const p2 = previsao({
  pergunta: 'Um prisma de base triangular e um de base retangular têm mesmo comprimento, largura e altura. Como são os volumes?',
  opcoes: ['Iguais', 'O triangular é a metade', 'O triangular é um terço'],
  certa: 1,
  explicacao: 'A base triangular tem metade da área do retângulo, e a altura é a mesma: o volume cai pela metade.',
}, () => { s.base = 'triangulo'; ligar('base', 'volume', 'camadas'); encher(); });
palco.painel('prisma').append(bases.grupo, ctrlC.caixa, ctrlL.caixa, ctrlH.caixa, botao('Encher', encher, 'observar'));
palco.rodape('prisma').append(p2.secao);

/* ---------- Cilindro ---------- */
const lata = (k: 'a' | 'b', nome: string) => ({
  r: deslizante(`Raio da ${nome}`, { min: 1, max: 5 }, (v) => `${v} cm`, (v) => { s[k] = { ...s[k], r: v }; relogio.voltar(); }),
  h: deslizante(`Altura da ${nome}`, { min: 2, max: 12 }, (v) => `${v} cm`, (v) => { s[k] = { ...s[k], h: v }; relogio.voltar(); }),
});
const ctrlA = lata('a', 'lata A');
const ctrlB = lata('b', 'lata B');
const p3 = previsao({
  pergunta: 'A lata A tem raio 2 cm e altura 12 cm. A lata B tem raio 4 cm e altura 6 cm. Qual guarda mais?',
  opcoes: ['A lata A, que é mais alta', 'As duas guardam o mesmo', 'A lata B'],
  certa: 2,
  explicacao: 'A: 3,14 × 2² × 12 ≈ 151 cm³. B: 3,14 × 4² × 6 ≈ 301 cm³. O raio entra ao quadrado: dobrar o raio e reduzir a altura à metade ainda dobra o volume.',
}, () => { s.a = { r: 2, h: 12 }; s.b = { r: 4, h: 6 }; ligar('volume'); encher(); }, 'Encher e observar');
palco.painel('cilindro').append(ctrlA.r.caixa, ctrlA.h.caixa, ctrlB.r.caixa, ctrlB.h.caixa, botao('Encher', encher, 'observar'));
palco.rodape('cilindro').append(p3.secao);
const previsoes = [p1, p2, p3];

/* ---------- Desafios ---------- */
const em = (c: Cena, preparar: () => void, vistas?: Grade) => () => { cenaDesafio = c; alvo = vistas; relogio.voltar(); preparar(); palco.atualizar(); };
const limpo = () => { s.grade = gradeVazia(); s.giro = 30; };
const ESCADA = modelo('0000', '3000', '2000', '1000');
// Três lugares em L: com as três pilhas em 2 são 6 cubos; a do canto pode cair para 1.
const CANTO = modelo('0000', '0220', '0200', '0000');
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'monte uma construção com as três vistas mostradas à direita.', explicacao: 'As vistas batem: de frente dão as alturas das colunas, pela direita as das fileiras e de cima os lugares ocupados.', conferir: () => mesmasVistas(s.grade, ESCADA), preparar: em('vistas', limpo, ESCADA) },
  { enunciado: 'atenda a estas vistas usando exatamente 5 cubos.', explicacao: 'Uma das pilhas pode ser menor sem mudar as vistas.', conferir: () => mesmasVistas(s.grade, CANTO) && cubos(s.grade) === 5, preparar: em('vistas', limpo, CANTO) },
  { enunciado: 'faça um prisma de base retangular com 72 cm³.', explicacao: 'Qualquer trio com produto 72, como 6 × 4 × 3 ou 6 × 2 × 6.', conferir: () => s.base === 'retangulo' && s.c * s.l * s.h === 72, preparar: em('prisma', () => { s.base = 'retangulo'; s.c = 4; s.l = 2; s.h = 2; }) },
  { enunciado: 'deixe a lata B com 4 vezes o volume da lata A, sem mudar a altura.', explicacao: 'Com a mesma altura, dobrar o raio multiplica o volume por 4.', conferir: () => s.a.h === s.b.h && volumeCilindro(s.b.r, s.b.h) === 4 * volumeCilindro(s.a.r, s.a.h), preparar: em('cilindro', () => { s.a = { r: 2, h: 8 }; s.b = { r: 2, h: 8 }; }) },
  { enunciado: 'uma caixa-d’água tem base de 3 m² e 2 m de altura. Quantos litros cabem?', opcoes: ['6 L', '600 L', '6 000 L'], certa: 2, explicacao: '3 × 2 = 6 m³, e cada metro cúbico são 1 000 L.', preparar: em('prisma', () => {}) },
  { enunciado: 'uma lata tem raio 5 cm e altura 10 cm. Use π ≈ 3,14: qual é o volume?', opcoes: ['314 cm³', '785 cm³', '1 570 cm³'], certa: 1, explicacao: '3,14 × 25 × 10 = 785 cm³.', preparar: em('cilindro', () => {}) },
]));
const extras = el('div', { class: 'tela-painel' });
palco.painel('desafio').append(trilha.caixa, extras);

const CONTROLES: Record<Cena, HTMLElement[]> = { vistas: [planta, limpar], prisma: [ctrlC.caixa, ctrlL.caixa, ctrlH.caixa], cilindro: [ctrlB.r.caixa, ctrlB.h.caixa] };
const casas = new Map(Object.values(CONTROLES).flat().map((c) => [c, { pai: c.parentNode!, antes: c.nextSibling }]));
function posicionar() {
  const querem = aba === 'desafio' ? CONTROLES[cenaDesafio] : [];
  for (const [c, casa] of [...casas].reverse()) if (!querem.includes(c) && c.parentNode === extras) casa.pai.insertBefore(c, casa.antes);
  for (const c of querem) if (c.parentNode !== extras) extras.append(c);
}

function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  aba = atual;
  const q: Cena = atual === 'desafio' ? cenaDesafio : atual;
  const ver = atual === 'desafio' ? new Set<string>() : mostrar;
  const t = atual === 'desafio' ? 0 : tempo;
  pintar(cenaG, q === 'vistas' ? cenaVistas(s.grade, s.giro, ver, atual === 'desafio' ? alvo : undefined)
    : q === 'prisma' ? cenaPrisma(s.base, s.c, s.l, s.h, t, ver)
    : cenaCilindros(s.a, s.b, t, ver));
  prato.setAttribute('display', q === 'vistas' ? 'inline' : 'none');
  botoesPlanta.forEach((b, k) => {
    const h = s.grade[Math.floor(k / LADO)][k % LADO];
    b.textContent = String(h);
    b.dataset.h = String(h);
    b.setAttribute('aria-label', `Fileira ${Math.floor(k / LADO) + 1}, coluna ${(k % LADO) + 1}: ${h} cubos. Toque para mudar.`);
  });
  posicionar();
  bases.marcar(s.base);
  ctrlC.definir(s.c);
  ctrlL.definir(s.l);
  ctrlH.definir(s.h);
  for (const [c, v] of [[ctrlA, s.a], [ctrlB, s.b]] as const) { c.r.definir(v.r); c.h.definir(v.h); }
}

palco.iniciar();
relogio.pausar();
