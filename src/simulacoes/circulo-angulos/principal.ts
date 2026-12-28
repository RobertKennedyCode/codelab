/** Ângulos e circunferência (9º ano): central e inscrito, mesmo arco e paralelas com transversal. */
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { alca, limitar, pintar, previsao } from '../mat9/comum';
import { anguloDoPonto, arcoOposto, inscrito, medidaNasParalelas, naCircunferencia, PARES, volta, type Par } from './calculos';
import { cenaCirculo, cenaParalelas, xNaTransversal } from './desenho';

type Id = 'central' | 'arco' | 'paralelas' | 'desafio';
type Cena = Exclude<Id, 'desafio'>;
const inicio = () => ({ a: 210, b: 330, p: 100, abertura: 80, t: 60, par: 'correspondentes' as Par });
let s = inicio();
let aba: Id = 'central';
let cenaDesafio: Cena = 'central';

const abas: Aba<Id>[] = [
  { id: 'central', rotulo: 'Central e inscrito', mostrar: [['inscrito', 'Ângulo inscrito'], ['central', 'Ângulo central'], ['arco', 'Arco']] },
  { id: 'arco', rotulo: 'Mesmo arco', relogio: { duracao: 1, porSegundo: 0.2, passo: 0.125 }, mostrar: [['inscrito', 'Ângulo inscrito'], ['central', 'Ângulo central'], ['rastro', 'Rastro de P']] },
  { id: 'paralelas', rotulo: 'Paralelas', relogio: { duracao: 1, porSegundo: 0.45, passo: 0.25 }, mostrar: [['medidas', 'Medidas'], ['relacao', 'Relação'], ['prova', 'Justificativa']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'circulo-angulos.html',
  titulo: 'Ângulos e circunferência',
  descricao: 'Circunferência com pontos móveis e duas retas paralelas cortadas por uma transversal',
  roteiro: {
    objetivo: 'Relacionar arco, ângulo central e ângulo inscrito e justificar relações entre os ângulos formados por paralelas e uma transversal.',
    perguntas: [
      'Movendo só o ponto P, o ângulo inscrito muda? E quando P passa para o outro arco?',
      'Que relação há entre o ângulo central e o inscrito que enxergam o mesmo arco?',
      'Por que todo ângulo inscrito numa semicircunferência é reto?',
      'Sabendo que correspondentes são iguais, como justificar que os alternos internos também são?',
    ],
    atividade: 'Cada dupla traça uma circunferência com compasso, marca um arco e três ângulos inscritos que o enxergam, mede com transferidor e compara com o central. Em seguida escreve a justificativa para o caso em que um lado do ângulo é um diâmetro.',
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

/* ---------- Pontos móveis ---------- */
/** Os três pontos não se sobrepõem. */
function moverPonto(nome: 'a' | 'b' | 'p', v: number) {
  const outros = (['a', 'b', 'p'] as const).filter((n) => n !== nome);
  if (outros.some((n) => Math.min(volta(v - s[n]), volta(s[n] - v)) < 10)) return;
  s[nome] = volta(v);
  palco.atualizar();
}
function saltar(nome: 'a' | 'b' | 'p', sentido: number) {
  for (let k = 1; k <= 8; k++) {
    const antes = s[nome];
    moverPonto(nome, antes + sentido * 5 * k);
    if (s[nome] !== antes) return;
  }
}
const alcas = (['a', 'b', 'p'] as const).map((n) => [n, alca(cena, `Ponto ${n.toUpperCase()}`, (p) => moverPonto(n, anguloDoPonto(p)), (dx, dy) => saltar(n, dx - dy > 0 ? 1 : -1), n === 'p' ? '#4dabf7' : '#ffd43b')] as const);
const girarT = (t: number) => { s.t = limitar(Math.round(t / 5) * 5, 35, 145); relogio.voltar(); };
const alcaT = alca(cena, 'Inclinação da transversal', (p) => girarT((Math.atan2(300 - p.y, p.x - 500) * 180) / Math.PI), (dx, dy) => girarT(s.t + (-dx - dy) * 5));
mundo.append(cenaG, ...alcas.map(([, a]) => a.g), alcaT.g);
const ligar = (...ids: string[]) => {
  const rotulos = abas.find((a) => a.id === aba)!.mostrar!;
  document.querySelectorAll<HTMLInputElement>('.tela-mostrar input').forEach((c, i) => ids.includes(rotulos[i][0]) && !c.checked && c.click());
};
const correr = () => {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(1);
  else relogio.tocar();
};

/* ---------- Central e inscrito ---------- */
const p1 = previsao({
  pergunta: 'O arco AB mede 100°. Quanto mede o ângulo inscrito que enxerga esse arco?',
  opcoes: ['100°', '50°', '200°'],
  certa: 1,
  explicacao: 'O ângulo central mede o mesmo que o arco (100°) e o inscrito é a metade dele: 50°.',
}, () => { s.a = 220; s.b = 320; s.p = 90; ligar('inscrito', 'central', 'arco'); palco.atualizar(); });
palco.painel('central').append(el('p', { class: 'explicacao' }, 'Arraste A, B e P, ou escolha um ponto com Tab e use as setas. Antes de ligar as medidas, estime os ângulos.'));
palco.rodape('central').append(p1.secao);

/* ---------- Mesmo arco ---------- */
const ctrlArco = deslizante('Arco AB', { min: 40, max: 220, passo: 10 }, (v) => `${v}°`, (v) => { s.abertura = v; relogio.voltar(); });
const p2 = previsao({
  pergunta: 'AB é um diâmetro e P anda pela circunferência. O que acontece com o ângulo APB?',
  opcoes: ['Aumenta quando P se aproxima de A', 'Fica sempre em 90°', 'Fica sempre em 180°'],
  certa: 1,
  explicacao: 'O diâmetro separa arcos de 180°. O inscrito que enxerga 180° mede 90°, onde quer que P esteja.',
}, () => { s.abertura = 180; ligar('inscrito', 'rastro'); correr(); }, 'Mover P e observar');
palco.painel('arco').append(ctrlArco.caixa, el('p', { class: 'explicacao' }, 'Toque ▶: P percorre o outro arco, sempre olhando para o mesmo AB.'));
palco.rodape('arco').append(p2.secao);

/* ---------- Paralelas ---------- */
const pares = escolha<Par>('Par de ângulos', 'grade pares', (Object.keys(PARES) as Par[]).map((k) => [k, PARES[k].nome]), (v) => { s.par = v; relogio.voltar(); });
const ctrlT = deslizante('Inclinação da transversal', { min: 35, max: 145, passo: 5 }, (v) => `${v}°`, girarT);
const prova = el('p', { class: 'explicacao', 'aria-live': 'polite' });
const PROVAS: Record<Par, string> = {
  correspondentes: 'Deslizando a reta r pela transversal até s, o ângulo 1 cai sobre o 5: como as retas são paralelas, a direção não muda. Aceitamos essa igualdade como ponto de partida.',
  alternos: '3 = 1 (opostos pelo vértice) e 1 = 5 (correspondentes). Logo 3 = 5.',
  colaterais: '4 + 1 = 180° (formam uma reta) e 1 = 5 (correspondentes). Logo 4 + 5 = 180°.',
  opostos: '1 + 2 = 180° e 2 + 3 = 180°, pois cada par forma uma reta. Logo 1 = 3, com ou sem paralelas.',
};
const p3 = previsao({
  pergunta: 'As retas são paralelas e um ângulo agudo mede 65°. Quanto mede o colateral interno dele?',
  opcoes: ['65°', '115°', '25°'],
  certa: 1,
  explicacao: 'Colaterais internos ficam do mesmo lado da transversal, entre as paralelas, e somam 180°: 180° − 65° = 115°.',
}, () => { s.t = 65; s.par = 'colaterais'; ligar('medidas', 'relacao'); correr(); });
palco.painel('paralelas').append(pares.grupo, ctrlT.caixa, botao('Ver o movimento', correr, 'observar'));
palco.rodape('paralelas').append(prova, p3.secao);
const previsoes = [p1, p2, p3];

/* ---------- Desafios ---------- */
const em = (c: Cena, preparar: () => void) => () => { cenaDesafio = c; relogio.voltar(); preparar(); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'posicione os pontos para o ângulo inscrito APB medir 30°.', explicacao: 'O arco AB precisa medir 60°, o dobro do inscrito.', conferir: () => inscrito(s.a, s.b, s.p) === 30, preparar: em('central', () => { s.a = 200; s.b = 340; s.p = 90; }) },
  { enunciado: 'faça o ângulo APB ficar reto.', explicacao: 'AB tem de ser um diâmetro: o arco mede 180°.', conferir: () => arcoOposto(s.a, s.b, s.p) === 180, preparar: em('central', () => { s.a = 210; s.b = 320; s.p = 90; }) },
  { enunciado: 'faça o ângulo inscrito ficar obtuso, com 110°.', explicacao: 'P precisa ficar no arco menor, enxergando um arco de 220°.', conferir: () => inscrito(s.a, s.b, s.p) === 110, preparar: em('central', () => { s.a = 200; s.b = 340; s.p = 90; }) },
  { enunciado: 'incline a transversal para os ângulos 1 e 2 ficarem iguais.', explicacao: 'Eles somam 180°; iguais, cada um mede 90°: a transversal é perpendicular.', conferir: () => medidaNasParalelas(1, s.t) === medidaNasParalelas(2, s.t), preparar: em('paralelas', () => { s.t = 60; s.par = 'correspondentes'; }) },
  { enunciado: 'um ângulo central mede 130°. Quanto mede um inscrito que enxerga o mesmo arco?', opcoes: ['260°', '65°', '130°'], certa: 1, explicacao: 'O inscrito é metade do central.', preparar: em('central', () => {}) },
  { enunciado: 'dois ângulos alternos internos, entre paralelas, medem 3x e x + 40°. Quanto vale x?', opcoes: ['20°', '35°', '10°'], certa: 0, explicacao: 'São iguais: 3x = x + 40, então x = 20°.', preparar: em('paralelas', () => { s.par = 'alternos'; }) },
]));
const extras = el('div', { class: 'tela-painel' });
palco.painel('desafio').append(trilha.caixa, extras);
extras.append(el('p', { class: 'explicacao' }, 'Arraste os pontos do desenho ou use Tab e setas.'));

function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  aba = atual;
  const tela: Cena = atual === 'desafio' ? cenaDesafio : atual;
  const ver = atual === 'desafio' ? new Set<string>() : mostrar;
  if (tela === 'central') pintar(cenaG, cenaCirculo(s.a, s.b, s.p, ver));
  else if (tela === 'arco') {
    // A e B simétricos embaixo; P percorre o arco de cima, sem encostar nas pontas.
    const a = volta(270 - s.abertura / 2);
    const b = volta(270 + s.abertura / 2);
    const livre = 360 - s.abertura;
    const em = (k: number) => b + 12 + (livre - 24) * k;
    const rastro = ver.has('rastro') ? Array.from({ length: Math.floor(tempo * 8) + 1 }, (_, i) => em(i / 8)) : [];
    pintar(cenaG, cenaCirculo(a, b, volta(em(tempo)), ver, rastro));
  } else pintar(cenaG, cenaParalelas(s.t, s.par, atual === 'desafio' ? 0 : tempo, ver));
  for (const [n, a] of alcas) {
    a.visivel(tela === 'central');
    const q = naCircunferencia(s[n]);
    a.em(q.x, q.y, `Ponto ${n.toUpperCase()} a ${s[n]} graus na circunferência`);
  }
  alcaT.visivel(tela === 'paralelas');
  alcaT.em(xNaTransversal(s.t, 90), 90, `Transversal inclinada ${s.t} graus`);
  ctrlArco.definir(s.abertura);
  ctrlT.definir(s.t);
  pares.marcar(s.par);
  prova.hidden = !(atual === 'paralelas' && mostrar.has('prova'));
  if (prova.textContent !== PROVAS[s.par]) prova.textContent = PROVAS[s.par];
}

palco.iniciar();
relogio.pausar();
