/** Luz e cores (9º ano): mistura aditiva de luzes e cor dos objetos sob cada iluminação. */
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { criarEstado } from '../../base/estado';
import { arrastavel, deslizante, escrito, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { acomodar } from '../../base/layout';
import { montarSimulacao } from '../../base/simulacao';
import { css, nomeDaCor, objeto, OBJETOS, refletir, somar, type IdObjeto, type RGB } from './calculos';
import './estilo.css';

type Modo = 'misturar' | 'objetos' | 'desafio';
interface Ponto { x: number; y: number }

const estado = criarEstado({
  modo: 'misturar' as Modo,
  r: 100,
  g: 100,
  b: 100,
  focos: [{ x: 320, y: 190 }, { x: 480, y: 190 }, { x: 400, y: 310 }] as Ponto[],
  objeto: 'maca' as IdObjeto,
});

const { palco, controles, abas: barraAbas } = montarSimulacao(document.body, {
  pagina: 'luz-cores.html',
  titulo: 'Luz e cores',
  aoReiniciar: reiniciar,
  roteiro: {
    objetivo: 'Mostrar que as cores de luz se formam a partir de vermelho, verde e azul e que a cor de um objeto depende da luz que o ilumina.',
    perguntas: [
      'Que cor aparece onde as três luzes se sobrepõem?',
      'Por que misturar luzes dá um resultado diferente de misturar tintas?',
      'Que cor terá uma maçã vermelha numa sala iluminada só com luz verde?',
      'Por que uma roupa preta esquenta mais ao sol?',
    ],
    atividade: 'Com lanternas e papel celofane (se houver), a turma repete as previsões feitas na simulação e compara os resultados.',
  },
});

const abas = escolha<Modo>('Atividade', 'abas', [['misturar', 'Misturar luzes'], ['objetos', 'Cor dos objetos'], ['desafio', 'Desafio']], (modo) => {
  // Os desafios apagam as luzes: ao sair deles, voltam acesas.
  const acender = estado.ler().modo === 'desafio' ? { r: 100, g: 100, b: 100 } : {};
  estado.mudar({ modo, ...acender });
  if (modo === 'desafio') trilha.abrir();
  else if (modo === 'objetos') novaPrevisao();
});
barraAbas.append(abas.grupo);

const NOMES = ['vermelha', 'verde', 'azul'];
const intensidades = (): [number, number, number] => {
  const { r, g, b } = estado.ler();
  return [r / 100, g / 100, b / 100];
};
const pura = (i: number, v: number): RGB => [i === 0 ? v : 0, i === 1 ? v : 0, i === 2 ? v : 0];

/* ---------- Três focos que se somam ---------- */
const escuro = svg('svg', { viewBox: '0 0 800 450', class: 'cena', role: 'group', 'aria-label': 'Sala escura com três focos de luz' }) as SVGSVGElement;
escuro.append(svg('rect', { width: 800, height: 450, fill: '#000' }));
const circulos = [0, 1, 2].map((i) => svg('circle', { r: 125, class: 'foco-luz', 'data-i': i }));
const lanternas = [0, 1, 2].map((i) => {
  const g = svg('g', { class: 'lanterna' });
  g.innerHTML = `<circle r="24" fill="#343a40" stroke="#fff" stroke-width="3"/><circle r="13" fill="${css(pura(i, 1))}"/>`;
  g.append(escrito(['R', 'G', 'B'][i], 0, 5, { 'font-size': 15, fill: i === 1 ? '#000' : '#fff' }));
  return g;
});
escuro.append(...circulos, ...lanternas);
const FORA = [[-75, -50], [75, -50], [0, 85]];
const rotular = lanternas.map((g, i) =>
  arrastavel(escuro, g, {
    rotulo: `Foco de luz ${NOMES[i]}`,
    // A lanterna fica fora do centro: o arraste compensa essa distância.
    aoArrastar: (p) => moverFoco(i, p.x - FORA[i][0], p.y - FORA[i][1]),
    aoMover: (dx, dy) => { const f = estado.ler().focos[i]; moverFoco(i, f.x + dx * 15, f.y + dy * 15); },
  }),
);
function moverFoco(i: number, x: number, y: number) {
  const ponto = { x: Math.min(760, Math.max(40, x)), y: Math.min(420, Math.max(30, y)) };
  estado.mudar({ focos: estado.ler().focos.map((f, j) => (j === i ? ponto : f)) });
}

/* ---------- Objeto sob a luz ---------- */
const palcoObjeto = svg('svg', { viewBox: '0 0 800 450', class: 'cena', role: 'img' }) as SVGSVGElement;

/** Desenho do objeto pintado com a cor que chega aos olhos. */
function formas(id: string, cor: string): string {
  const borda = 'stroke="#ffffffaa" stroke-width="3" stroke-linejoin="round"';
  return {
    maca: `<path d="M0-40C40-75 95-40 80 20 68 75 28 90 0 70-28 90-68 75-80 20-95-40-40-75 0-40z" fill="${cor}" ${borda}/><path d="M0-42q-4-30 14-42" fill="none" stroke="#aaa" stroke-width="7" stroke-linecap="round"/>`,
    banana: `<path d="M-95-30C-60 55 45 65 100-35l-14-14C50 20-45 15-78-45z" fill="${cor}" ${borda}/>`,
    folha: `<path d="M-95 30C-60-80 50-80 100-40 75 55-30 90-95 30z" fill="${cor}" ${borda}/><path d="M-105 40Q0 0 85-32" fill="none" stroke="#ffffff88" stroke-width="4"/>`,
    bola: `<circle r="80" fill="${cor}" ${borda}/><path d="M-72-35Q0 10 72-35M-72 35Q0-10 72 35" fill="none" stroke="#ffffff66" stroke-width="5"/>`,
    papel: `<path d="M-65-85h100l30 30v140H-65z" fill="${cor}" ${borda}/><path d="M35-85v30h30" fill="none" stroke="#ffffffaa" stroke-width="3"/>`,
    camisa: `<path d="M-45-75l-55 30 22 45 26-12v92h104V-12l26 12 22-45-55-30q-45 38-90 0z" fill="${cor}" ${borda}/>`,
  }[id]!;
}

function desenharObjeto(id: IdObjeto, luz: RGB) {
  const o = objeto(id);
  const visto = refletir(luz, o.refletancia);
  const raios = (x1: number, y1: number, x2: number, y2: number, v: RGB) =>
    [0, 1, 2]
      .filter((i) => v[i] > 0)
      .map((i) => `<path d="M${x1 + (i - 1) * 16} ${y1}L${x2 + (i - 1) * 16} ${y2}" stroke="${css(pura(i, 1))}" stroke-opacity="${0.3 + v[i] * 0.7}" stroke-width="7" class="raio"/>`)
      .join('');
  palcoObjeto.innerHTML = `<rect width="800" height="450" fill="#111318"/><rect y="370" width="800" height="80" fill="#2b2f38"/>
    ${raios(175, 115, 330, 210, luz)}${raios(475, 220, 640, 120, visto)}
    <path d="M70 40l90 5 45 70-75 45-45-75z" fill="#495057" stroke="#adb5bd" stroke-width="3"/><ellipse cx="170" cy="137" rx="17" ry="42" transform="rotate(-48 170 137)" fill="${css(luz)}" stroke="#adb5bd" stroke-width="3"/>
    <g transform="translate(400 270)">${formas(id, css(visto))}</g>
    <path d="M630 95q50-50 110 0-60 50-110 0z" fill="#fff"/><circle cx="675" cy="95" r="20" fill="#5f3dc4"/><circle cx="675" cy="95" r="9" fill="#000"/>
    <rect x="640" y="160" width="90" height="56" rx="12" fill="${css(visto)}" stroke="#fff" stroke-width="3"/>`;
  palcoObjeto.append(
    escrito('lâmpada', 110, 195, { 'font-size': 17, fill: '#fff' }),
    escrito('seus olhos', 685, 70, { 'font-size': 17, fill: '#fff' }),
    escrito('cor que você vê', 660, 240, { 'font-size': 15, fill: '#fff' }),
    escrito(o.nome, 400, 420, { 'font-size': 20, fill: '#fff' }),
  );
  palcoObjeto.setAttribute('aria-label', `${o.nome} sob luz ${nomeDaCor(luz)}. Cor vista: ${nomeDaCor(visto)}.`);
}

/* ---------- Ciclo e desafios ---------- */
const CORES_LUZ: Array<[string, RGB]> = [['Branca', [1, 1, 1]], ['Vermelha', [1, 0, 0]], ['Verde', [0, 1, 0]], ['Azul', [0, 0, 1]]];
const usarLuz = ([r, g, b]: RGB) => estado.mudar({ r: r * 100, g: g * 100, b: b * 100 });
let luzPrevista: RGB = [0, 1, 0];
const poe = preverObservarExplicar('Acender essa luz', () => usarLuz(luzPrevista));
function novaPrevisao() {
  const o = objeto(estado.ler().objeto);
  // Cada objeto tem uma luz escolhida para surpreender.
  const [nome, luz] = CORES_LUZ[{ maca: 2, banana: 1, folha: 3, bola: 1, papel: 1, camisa: 0 }[o.id as 'maca']];
  luzPrevista = luz;
  const certa = nomeDaCor(refletir(luz, o.refletancia));
  const opcoes = [...new Set([certa, nomeDaCor(refletir([1, 1, 1], o.refletancia)), 'branca', 'preta', 'vermelha'])].slice(0, 3).sort();
  poe.definir({
    pergunta: `${o.nome} sob luz ${nome.toLowerCase()}: que cor vamos ver?`,
    opcoes: opcoes.map((c) => c[0].toUpperCase() + c.slice(1)),
    certa: opcoes.indexOf(certa),
    explicacao: `O objeto só pode devolver aos olhos as cores que chegam até ele e que ele reflete. Resultado: ${certa}.`,
  });
}

const perto = (r: number, g: number, b: number) => () => {
  const e = estado.ler();
  return Math.abs(e.r - r) <= 10 && Math.abs(e.g - g) <= 10 && Math.abs(e.b - b) <= 10;
};
const apagar = () => estado.mudar({ r: 0, g: 0, b: 0 });
const trilha = trilhaDeDesafios([
  { enunciado: 'Ajuste as luzes para formar amarelo.', explicacao: 'Vermelho + verde = amarelo.', conferir: perto(100, 100, 0), preparar: apagar },
  { enunciado: 'Agora forme magenta.', explicacao: 'Vermelho + azul = magenta.', conferir: perto(100, 0, 100), preparar: apagar },
  { enunciado: 'Forme luz branca.', explicacao: 'As três primárias da luz juntas, na mesma intensidade, dão branco.', conferir: perto(100, 100, 100), preparar: apagar },
  { enunciado: 'Uma maçã vermelha sob luz azul parece:', opcoes: ['Vermelha', 'Azul', 'Preta'], certa: 2, explicacao: 'A maçã absorve o azul e não há vermelho para refletir.' },
  { enunciado: 'Um papel branco sob luz verde parece:', opcoes: ['Branco', 'Verde', 'Preto'], certa: 1, explicacao: 'O papel reflete o que chega: aqui, só verde.' },
]);

/* ---------- Controles ---------- */
const leitura = el('p', { class: 'leitura', 'aria-live': 'polite' });
const nota = el('p', { class: 'observacao' });
const ctrls = (['r', 'g', 'b'] as const).map((canal, i) =>
  deslizante(`Luz ${NOMES[i]}`, { min: 0, max: 100, passo: 10 }, (v) => `${v}%`, (v) => estado.mudar({ [canal]: v })),
);
ctrls.forEach((c, i) => c.caixa.classList.add(`canal-${i}`));
const atalhos = el('div', { class: 'palpites' }, ...CORES_LUZ.map(([nome, luz]) => botao(nome, () => usarLuz(luz), 'opcional')));
const escolhaObjeto = escolha<IdObjeto>('Objeto', 'objeto-luz', OBJETOS.map((o) => [o.id, o.nome]), (id) => {
  estado.mudar({ objeto: id, r: 100, g: 100, b: 100 });
  novaPrevisao();
});
const painelObjetos = el('div', {}, el('p', { class: 'pronta' }, 'Luz pronta:'), atalhos, escolhaObjeto.grupo);
palco.append(el('div', {}, leitura, escuro, palcoObjeto, nota), poe.caixa, trilha.caixa);
controles.append(...ctrls.map((c) => c.caixa), painelObjetos);
acomodar(palco, controles, poe.caixa, trilha.caixa);

estado.observar((e) => {
  abas.marcar(e.modo);
  escolhaObjeto.marcar(e.objeto);
  const valores = [e.r, e.g, e.b];
  ctrls.forEach((c, i) => c.definir(valores[i]));
  const objetos = e.modo === 'objetos';
  escuro.style.display = objetos ? 'none' : '';
  palcoObjeto.style.display = objetos ? '' : 'none';
  painelObjetos.hidden = !objetos;
  poe.caixa.hidden = !objetos;
  trilha.caixa.hidden = e.modo !== 'desafio';
  const luz = intensidades();
  if (objetos) {
    desenharObjeto(e.objeto, luz);
    leitura.textContent = `Luz ${nomeDaCor(luz)} → cor vista: ${nomeDaCor(refletir(luz, objeto(e.objeto).refletancia))}`;
    nota.textContent = 'Modelo idealizado: cada cor de luz é totalmente refletida ou totalmente absorvida.';
  } else {
    e.focos.forEach((f, i) => {
      circulos[i].setAttribute('cx', String(f.x));
      circulos[i].setAttribute('cy', String(f.y));
      circulos[i].setAttribute('fill', css(pura(i, luz[i])));
      // A lanterna fica no alto do foco, sem cobrir a região em que as cores se cruzam.
      const fora = FORA[i];
      lanternas[i].setAttribute('transform', `translate(${f.x + fora[0]} ${f.y + fora[1]})`);
      rotular[i](`Foco de luz ${NOMES[i]}, intensidade ${valores[i]}%. Use as setas para mover.`);
    });
    leitura.textContent = `As três luzes juntas: ${nomeDaCor(somar(pura(0, luz[0]), pura(1, luz[1]), pura(2, luz[2])))}`;
    nota.textContent = 'Arraste os focos para sobrepor as luzes. Onde elas se encontram, as cores se somam.';
  }
});

function reiniciar() {
  const { modo } = estado.ler();
  estado.reiniciar();
  estado.mudar({ modo });
  trilha.reiniciar();
  if (modo === 'desafio') trilha.abrir();
  novaPrevisao();
}
novaPrevisao();
