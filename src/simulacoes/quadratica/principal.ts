/** Função quadrática (Ensino Médio): coeficientes, vértice e problema de área máxima. */
import { svg } from '../../base/dom';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { limitar, num, previsao } from '../mat8/ui';
import { area, deCanonica, delta, raizes, vertice, y, type Quad } from './calculos';
import './estilo.css';

type Cena = 'coeficientes' | 'vertice' | 'cercado';
type Tela = Cena | 'desafio';
const inicial = () => ({ q: { a: 1, b: -2, c: -3 } as Quad, h: 1, k: -2, ac: 1, cerca: 40, x: 4 });
let e = inicial();
let aba: Tela = 'coeficientes';
let bancada: Cena = 'coeficientes';
const ver: Array<[string, string]> = [['raizes', 'Raízes'], ['vertice', 'Vértice e eixo'], ['delta', 'Delta']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'funcao-quadratica.html',
  titulo: 'Função quadrática',
  descricao: 'Parábola em um plano cartesiano e cercado retangular com área variável',
  roteiro: {
    objetivo: 'Relacionar os coeficientes ao gráfico da função quadrática, localizar raízes e vértice e usar o vértice para resolver problemas de máximo e mínimo.',
    perguntas: ['O que o sinal de a muda na parábola? E o valor de c?', 'O que o delta diz sobre o gráfico, antes de calcular as raízes?', 'Por que o vértice fica no meio das duas raízes?', 'Com a mesma cerca, por que o quadrado ganha dos outros retângulos?'],
    atividade: 'Cada grupo recebe três funções, prevê concavidade, número de raízes e vértice, esboça no caderno e confere. Depois resolve o problema do cercado para outra quantidade de cerca e justifica com o vértice. Se houver barbante, a turma monta retângulos de mesmo perímetro no pátio e compara as áreas.',
  },
  abas: [
    { id: 'coeficientes', rotulo: 'Coeficientes', mostrar: ver },
    { id: 'vertice', rotulo: 'Vértice', mostrar: [['forma', 'Forma canônica'], ['geral', 'Forma geral'], ['base', 'Comparar com y = x²']] },
    { id: 'cercado', rotulo: 'Área máxima', mostrar: [['grafico', 'Gráfico da área'], ['maximo', 'Ponto de máximo']] },
    { id: 'desafio', rotulo: 'Desafio', mostrar: [...ver, ['grafico', 'Gráfico da área']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'coeficientes';
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const fundo = svg('g');
const pega = svg('g', {}, svg('circle', { r: 14, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('circle', { class: 'pega', r: 30 }));
palco.mundo.append(fundo, pega);
const K = 46;
const O = { x: 500, y: 330 };
const tela = (x: number, v: number): [number, number] => [O.x + x * K, O.y - v * K];
const CURRAL = { x: 195, y: 470, k: 13 };
const cena = (): Cena => (aba === 'desafio' ? bancada : aba);
const moverVertice = (h: number, k: number) => mudar({ h: limitar(Math.round(h), -5, 5), k: limitar(Math.round(k), -4, 5) });
const moverLado = (x: number) => mudar({ x: limitar(Math.round(x), 1, e.cerca / 2 - 1) });
const rotular = arrastavel(palco.cena, pega, {
  rotulo: 'Ponto',
  aoArrastar: (p) => (cena() === 'vertice' ? moverVertice((p.x - O.x) / K, (O.y - p.y) / K) : moverLado((p.x - CURRAL.x) / CURRAL.k)),
  aoMover: (dx, dy) => (cena() === 'vertice' ? moverVertice(e.h + dx, e.k - dy) : moverLado(e.x + dx - dy)),
});
const m = (v: number, casas = 2) => num(v, casas).replace('-', '−');
/** Escreve o polinômio como nos livros, sem 1 nem 0 sobrando. */
function lei({ a, b, c }: Quad) {
  const termo = (v: number, x: string, primeiro = false) => (v === 0 ? '' : `${v < 0 ? (primeiro ? '−' : ' − ') : primeiro ? '' : ' + '}${Math.abs(v) === 1 && x ? '' : num(Math.abs(v), 2)}${x}`);
  return `y = ${termo(a, 'x²', true)}${termo(b, 'x')}${termo(c, '')}`;
}
const plano = () => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3ecf7"/><rect x="126" y="14" width="748" height="572" rx="12" fill="#fff" stroke="#495057" stroke-width="4"/><path d="${Array.from({ length: 16 }, (_, i) => `M${O.x + (i - 8) * K} 18V582`).filter((_, i) => Math.abs(i - 8) < 8.1 && i > 0).join('')}${Array.from({ length: 12 }, (_, i) => `M130 ${O.y + (i - 6) * K}H870`).join('')}" stroke="#e9ecef" stroke-width="2"/><path d="M130 ${O.y}H870M${O.x} 18V582" stroke="#495057" stroke-width="3"/>${[-6, -4, -2, 2, 4, 6].map((v) => letra(m(v), O.x + v * K, O.y + 24, 18, '#495057')).join('')}${[-4, -2, 2, 4].map((v) => letra(m(v), O.x - 16, O.y - v * K + 6, 18, '#495057')).join('')}`;
const curva = (q: Quad, cor: string, extra = '') => { const pts = Array.from({ length: 401 }, (_, i) => -8 + i / 25).map((x) => tela(x, y(q, x))).filter(([a, b]) => a > 130 && a < 870 && b > 18 && b < 582); return `<polyline points="${pts.map((p) => p.map((v) => v.toFixed(1)).join()).join(' ')}" fill="none" stroke="${cor}" stroke-width="6" stroke-linejoin="round" ${extra}/>`; };
const dentro = (v: number) => v > 22 && v < 578;
function cenaCoef(mo: ReadonlySet<string>) {
  const { q } = e;
  const v = vertice(q);
  const rs = raizes(q);
  const [vx, vy] = tela(v.x, v.y);
  let s = plano();
  if (mo.has('vertice') && vx > 130 && vx < 870) s += `<path d="M${vx} 18V582" stroke="#5f3dc4" stroke-width="2.5" stroke-dasharray="9 7"/>`;
  s += curva(q, '#c92a2a');
  if (mo.has('vertice') && dentro(vy) && vx > 130 && vx < 870) s += `<circle cx="${vx}" cy="${vy}" r="10" fill="#5f3dc4" stroke="#fff" stroke-width="3"/>`;
  if (mo.has('raizes')) s += rs.map((x) => tela(x, 0)).filter(([x]) => x > 130 && x < 870).map(([x, yy]) => `<circle cx="${x}" cy="${yy}" r="10" fill="#1864ab" stroke="#fff" stroke-width="3"/>`).join('');
  const textos: Array<[string, string]> = [];
  if (mo.has('delta')) { const d = delta(q); textos.push([`Δ = ${m(d)}: ${d > 1e-9 ? 'duas raízes' : d < -1e-9 ? 'nenhuma raiz real' : 'uma raiz (dupla)'}`, '#14182b']); }
  if (mo.has('raizes')) textos.push([rs.length ? `raízes: ${rs.map((x) => m(x)).join(' e ')}` : 'não corta o eixo x', '#1864ab']);
  if (mo.has('vertice')) textos.push([`vértice: (${m(v.x)}; ${m(v.y)})`, '#5f3dc4']);
  return s + placa(300, 26, 400, 46) + letra(lei(q), 500, 58, 26, '#c92a2a') + (textos.length ? placa(140, 578 - textos.length * 30 - 14, 330, textos.length * 30 + 10) + textos.map(([t, c], i) => letra(t, 305, 578 - textos.length * 30 + 12 + i * 30, 20, c)).join('') : '');
}
function cenaVertice(mo: ReadonlySet<string>) {
  const q = deCanonica(e.ac, e.h, e.k);
  const sinal = (v: number) => (v === 0 ? '' : v > 0 ? ` + ${num(v)}` : ` − ${num(-v)}`);
  const canonica = `y = ${e.ac === 1 ? '' : e.ac === -1 ? '−' : m(e.ac)}${e.h ? `(x${sinal(-e.h)})²` : 'x²'}${sinal(e.k)}`;
  return plano() + (mo.has('base') ? curva({ a: 1, b: 0, c: 0 }, '#adb5bd', 'stroke-dasharray="9 7"') : '') + curva(q, '#c92a2a') + placa(300, 26, 400, mo.has('geral') ? 80 : 46) + letra(mo.has('forma') ? canonica : `vértice em (${m(e.h)}; ${m(e.k)})`, 500, 58, 25, '#c92a2a') + (mo.has('geral') ? letra(lei(q), 500, 93, 22, '#1864ab') : '');
}
function cenaCercado(mo: ReadonlySet<string>) {
  const { cerca, x } = e;
  const l = cerca / 2 - x;
  const { x: x0, y: y0, k } = CURRAL;
  const [w, h] = [x * k, l * k];
  const A = area(cerca, x);
  const estacas = [...Array.from({ length: x + 1 }, (_, i) => [x0 + i * k, y0]), ...Array.from({ length: x + 1 }, (_, i) => [x0 + i * k, y0 - h]), ...Array.from({ length: l + 1 }, (_, i) => [x0, y0 - i * k]), ...Array.from({ length: l + 1 }, (_, i) => [x0 + w, y0 - i * k])];
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#7cc15f"/>${Array.from({ length: 70 }, (_, i) => `<path d="M${(i * 137) % 1300 - 150} ${(i * 71) % 620}l3-11 3 11 4-9 1 9z" fill="#5fa646"/>`).join('')}<rect x="${x0}" y="${y0 - h}" width="${w}" height="${h}" fill="#c9e8a8"/><path d="M${x0} ${y0}h${w}v${-h}h${-w}z" fill="none" stroke="#7a4a21" stroke-width="6"/>${estacas.map(([a, b]) => `<rect x="${a - 3}" y="${b - 11}" width="6" height="16" rx="2" fill="#a0692f" stroke="#5a3415" stroke-width="1"/>`).join('')}${letra(`${x} m`, x0 + w / 2, y0 + 34, 22)}${letra(`${l} m`, x0 - 12, y0 - h / 2 + 7, 22, '#14182b', 'end')}${w > 60 && h > 44 ? letra(`${num(A)} m²`, x0 + w / 2, y0 - h / 2 + 8, 24) : ''}${placa(200, 526, 600, 54)}${letra(`${cerca} m de cerca · área = x · (${cerca / 2} − x) = ${num(A)} m²`, 500, 561, 22, '#364fc7')}`;
  if (mo.has('grafico')) {
    const [gx, gy, gl, ga] = [560, 440, 290, 330];
    const topo = area(cerca, cerca / 4) * 1.12;
    const p = (v: number): [number, number] => [gx + (v / (cerca / 2)) * gl, gy - (area(cerca, v) / topo) * ga];
    const [px, py] = p(x);
    const [mx, my] = p(cerca / 4);
    s += placa(gx - 62, gy - ga - 44, gl + 74, ga + 88) + letra('área (m²)', gx + 30, gy - ga - 18, 19) + `<path d="M${gx} ${gy - ga}V${gy}H${gx + gl}" fill="none" stroke="#14182b" stroke-width="3"/><polyline points="${Array.from({ length: 81 }, (_, i) => p((cerca / 2) * (i / 80)).map((v) => v.toFixed(1)).join()).join(' ')}" fill="none" stroke="#c92a2a" stroke-width="5"/>${[0, 0.5, 1].map((f) => letra(num((cerca / 2) * f), gx + gl * f - (f === 1 ? 8 : 0), gy + 26, 19)).join('')}${letra(num(area(cerca, cerca / 4)), gx - 8, my + 7, 19, '#14182b', 'end')}${mo.has('maximo') ? `<path d="M${gx} ${my}H${mx}V${gy}" fill="none" stroke="#5f3dc4" stroke-width="3" stroke-dasharray="7 6"/>` : ''}<circle cx="${px}" cy="${py}" r="10" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>`;
  }
  return s;
}

/* ---------- Controles ---------- */
const naoZero = (v: number, antes: number) => (v === 0 ? (antes > 0 ? -0.5 : 0.5) : v);
const ctrlCoef = () => {
  const def = (p: Partial<Quad>) => mudar({ q: { ...e.q, ...p } });
  const a = deslizante('Coeficiente a', { min: -2, max: 2, passo: 0.5 }, (v) => m(v, 1), (v) => def({ a: naoZero(v, e.q.a) }));
  const b = deslizante('Coeficiente b', { min: -6, max: 6 }, (v) => m(v), (v) => def({ b: v }));
  const c = deslizante('Coeficiente c', { min: -5, max: 5 }, (v) => m(v), (v) => def({ c: v }));
  return { nos: [a.caixa, b.caixa, c.caixa], atualizar() { a.definir(e.q.a); b.definir(e.q.b); c.definir(e.q.c); } };
};
const ctrlVert = () => {
  const a = deslizante('Abertura (a)', { min: -2, max: 2, passo: 0.5 }, (v) => m(v, 1), (v) => mudar({ ac: naoZero(v, e.ac) }));
  const h = deslizante('Vértice: x', { min: -5, max: 5 }, (v) => m(v), (v) => moverVertice(v, e.k));
  const k = deslizante('Vértice: y', { min: -4, max: 5 }, (v) => m(v), (v) => moverVertice(e.h, v));
  return { nos: [a.caixa, h.caixa, k.caixa], atualizar() { a.definir(e.ac); h.definir(e.h); k.definir(e.k); } };
};
const ctrlCerca = () => {
  const c = deslizante('Cerca disponível', { min: 24, max: 48, passo: 4 }, (v) => `${v} m`, (cerca) => { e.cerca = cerca; moverLado(e.x); });
  const x = deslizante('Lado x', { min: 1, max: 23 }, (v) => `${v} m`, moverLado);
  return { nos: [c.caixa, x.caixa], atualizar() { c.definir(e.cerca); x.caixa.querySelector('input')!.max = String(e.cerca / 2 - 1); x.definir(e.x); } };
};
const [a1, a2, b1, b2, c1, c2] = [ctrlCoef(), ctrlCoef(), ctrlVert(), ctrlVert(), ctrlCerca(), ctrlCerca()];
palco.painel('coeficientes').append(...a1.nos);
palco.painel('vertice').append(...b1.nos);
palco.painel('cercado').append(...c1.nos);
const previsoes = [
  previsao({ pergunta: 'Em y = x² + 2x + 5, quantas vezes a parábola corta o eixo x?', opcoes: ['Nenhuma', 'Uma', 'Duas'], certa: 0, explicacao: 'Δ = 4 − 20 = −16. Com delta negativo não há raiz real: a parábola fica toda acima do eixo.' }, () => { e.q = { a: 1, b: 2, c: 5 }; palco.marcar('delta'); palco.marcar('raizes'); }),
  previsao({ pergunta: 'Onde fica o vértice de y = (x − 3)² + 1?', opcoes: ['(−3; 1)', '(3; 1)', '(1; 3)'], certa: 1, explicacao: 'O quadrado é zero quando x = 3, e aí y = 1, o menor valor possível. O sinal dentro do parêntese engana!' }, () => { Object.assign(e, { ac: 1, h: 3, k: 1 }); palco.marcar('forma'); palco.marcar('base'); }),
  previsao({ pergunta: 'Com 40 m de cerca, qual retângulo tem a maior área?', opcoes: ['5 m por 15 m', '10 m por 10 m', '2 m por 18 m'], certa: 1, explicacao: 'A área x(20 − x) é uma parábola com raízes 0 e 20: o máximo está no meio, x = 10, com 100 m².' }, () => { Object.assign(e, { cerca: 40, x: 10 }); palco.marcar('grafico'); palco.marcar('maximo'); }),
];
(['coeficientes', 'vertice', 'cercado'] as const).forEach((id, i) => palco.rodape(id).append(previsoes[i].caixa));
const em = (c: Cena, f: (x: ReturnType<typeof inicial>) => void = () => {}) => () => { bancada = c; e = inicial(); f(e); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Monte uma função com raízes 1 e 3.', explicacao: 'Por exemplo, y = x² − 4x + 3: a soma das raízes é 4 e o produto é 3.', conferir: () => { const x = raizes(e.q); return x.length === 2 && Math.abs(x[0] - 1) < 1e-6 && Math.abs(x[1] - 3) < 1e-6; }, preparar: em('coeficientes') },
  { enunciado: 'Faça a parábola tocar o eixo x em um só ponto.', explicacao: 'Isso acontece quando Δ = 0, como em y = x² − 2x + 1.', conferir: () => Math.abs(delta(e.q)) < 1e-9, preparar: em('coeficientes') },
  { enunciado: 'Leve o vértice a (−2; 4), com a concavidade para baixo.', explicacao: 'y = −(x + 2)² + 4, ou outro valor negativo de a: ali está o máximo da função.', conferir: () => e.h === -2 && e.k === 4 && e.ac < 0, preparar: em('vertice') },
  { enunciado: 'Com 32 m de cerca, monte o cercado de maior área.', explicacao: 'O lado é um quarto da cerca: 8 m por 8 m, com 64 m².', conferir: () => e.cerca === 32 && e.x === 8, preparar: em('cercado', (x) => { x.cerca = 32; x.x = 3; }) },
  { enunciado: 'O lucro é L = −x² + 10x − 9 (em mil reais). Para qual x ele é máximo?', opcoes: ['1', '5', '9'], certa: 1, explicacao: 'x do vértice: −10 ÷ (2 · −1) = 5. As raízes 1 e 9 são os pontos em que o lucro é zero.', preparar: em('coeficientes') },
]));
palco.painel('desafio').append(trilha.caixa, ...a2.nos, ...b2.nos, ...c2.nos);

function desenhar({ aba: atual, mostrar }: Quadro<Tela>) {
  aba = atual;
  const qual = cena();
  fundo.innerHTML = qual === 'coeficientes' ? cenaCoef(mostrar) : qual === 'vertice' ? cenaVertice(mostrar) : cenaCercado(mostrar);
  pega.setAttribute('display', qual === 'coeficientes' ? 'none' : 'inline');
  const [px, py] = qual === 'vertice' ? tela(e.h, e.k) : [CURRAL.x + e.x * CURRAL.k, CURRAL.y - (e.cerca / 2 - e.x) * CURRAL.k];
  pega.setAttribute('transform', `translate(${px} ${py})`);
  rotular(qual === 'vertice' ? `Vértice em ${m(e.h)}; ${m(e.k)}. Setas movem.` : `Canto do cercado: lado de ${e.x} metros. Setas mudam.`);
  for (const c of [a1, a2, b1, b2, c1, c2]) c.atualizar();
  ([[a2, 'coeficientes'], [b2, 'vertice'], [c2, 'cercado']] as const).forEach(([c, id]) => c.nos.forEach((n) => (n.hidden = bancada !== id)));
}
palco.iniciar();
