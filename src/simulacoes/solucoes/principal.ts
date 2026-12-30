/** Soluções (Ensino Médio): concentração, diluição e curva de solubilidade. */
import { svg } from '../../base/dom';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { bancadaDeMadeira, letra, parede, placa } from '../laboratorio';
import { limitar, lista, num, previsao } from '../mat8/ui';
import { CURVAS, diluir, preparar, solubilidade, SOLUTOS, soluto, type Curva } from './calculos';
import './estilo.css';

type Cena = 'preparar' | 'diluir' | 'curva';
type Tela = Cena | 'desafio';
const inicial = () => ({ s: 'cobre', g: 20, ml: 250, c1: 1, v1: 50, v2: 250, curva: 'kno3' as Curva, t: 20, m: 60 });
let e = inicial();
let aba: Tela = 'preparar';
let bancada: Cena = 'preparar';
const palco = montarPalco<Tela>(document.body, {
  pagina: 'solucoes.html',
  titulo: 'Soluções e concentração',
  descricao: 'Béquer com soluto, balões de diluição e gráfico de solubilidade',
  roteiro: {
    objetivo: 'Calcular concentrações em g/L e mol/L, prever o resultado de uma diluição e interpretar a curva de solubilidade.',
    perguntas: ['Por que a cor para de mudar quando há sólido no fundo?', 'Ao diluir, o que muda e o que continua igual?', 'Dá para recuperar o sólido dissolvido só esfriando a solução?', 'O que significa “soro fisiológico a 0,9%”?'],
    atividade: 'Com água, suco em pó, uma balança de cozinha e copos medidores, os grupos preparam três concentrações, ordenam pela cor e diluem a mais forte até igualar a mais fraca. Ninguém bebe o que foi feito no laboratório. Para simplificar, o volume da solução é o mesmo do líquido, e a solubilidade é dada por 100 mL a 20 °C, com valores arredondados. O açúcar e o sal formam soluções sem cor; a leve tonalidade do desenho serve só para enxergar. O sulfato de cobre e o permanganato são tóxicos e só devem ser usados pelo professor.',
  },
  abas: [
    { id: 'preparar', rotulo: 'Preparar', mostrar: [['gl', 'Concentração em g/L'], ['mol', 'Concentração em mol/L'], ['limite', 'Máximo que dissolve']] },
    { id: 'diluir', rotulo: 'Diluir', mostrar: [['final', 'Concentração final'], ['particulas', 'Partículas do soluto']] },
    { id: 'curva', rotulo: 'Solubilidade', mostrar: [['fundo', 'Quanto fica no fundo'], ['regioes', 'Regiões do gráfico']] },
    { id: 'desafio', rotulo: 'Desafio', mostrar: [['gl', 'Concentração em g/L'], ['mol', 'Concentração em mol/L'], ['fundo', 'Quanto fica no fundo']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'preparar';
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const fundo = svg('g');
const ponto = svg('g', {}, svg('circle', { r: 13, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('circle', { class: 'pega', r: 30 }));
palco.mundo.append(fundo, ponto);
const Q = { x: 215, y: 470, l: 360, a: 390, max: 180 };
const mudarPonto = (t: number, m: number) => mudar({ t: limitar(Math.round(t), 0, 80), m: limitar(Math.round(m / 5) * 5, 0, 170) });
const rotular = arrastavel(palco.cena, ponto, { rotulo: 'Ponto do gráfico', aoArrastar: (p) => mudarPonto(((p.x - Q.x) / Q.l) * 80, ((Q.y - p.y) / Q.a) * Q.max), aoMover: (dx, dy) => mudarPonto(e.t + dx * 2, e.m - dy * 5) });

/** Grãos empilhados no fundo de um recipiente. */
const graos = (cx: number, base: number, largura: number, n: number, cor: string) => Array.from({ length: n }, (_, i) => { const porFila = Math.floor(largura / 13); const f = Math.floor(i / porFila); return `<rect x="${(cx - largura / 2 + (i % porFila) * 13 + (f % 2) * 6).toFixed(1)}" y="${base - 11 - f * 10}" width="11" height="11" rx="2" fill="${cor}" stroke="#495057" stroke-width="1.500"/>`; }).join('');
function cenaPreparar(ver: ReadonlySet<string>) {
  const s = soluto(e.s);
  const p = preparar(s, e.g, e.ml);
  const h = (e.ml / 1000) * 300;
  const [x, l, base] = [190, 250, 470];
  const forca = Math.min(1, (p.dissolvido / e.ml) * 100 / (s.id === 'kmno4' ? 1.5 : s.sol));
  const saturada = p.fundo > 1e-9;
  let g = parede() + bancadaDeMadeira(478) + `<rect x="${x + 4}" y="${base - h}" width="${l - 8}" height="${h}" fill="#e7f5ff"/><rect x="${x + 4}" y="${base - h}" width="${l - 8}" height="${h}" fill="${s.cor}" opacity="${(0.12 + forca * 0.85) * (p.dissolvido ? 1 : 0)}"/>${saturada ? graos(x + l / 2, base, l - 30, Math.min(90, Math.ceil(p.fundo * 1.2)), s.solido) : ''}<path d="M${x} 140V${base}h${l}V140" fill="none" stroke="#5c7c99" stroke-width="7" stroke-linejoin="round"/>`;
  g += [200, 400, 600, 800, 1000].map((v) => `<path d="M${x + 4} ${base - (v / 1000) * 300}h28" stroke="#495057" stroke-width="3"/>${letra(String(v), x - 10, base - (v / 1000) * 300 + 7, 19, '#495057', 'end')}`).join('') + letra('mL', x - 26, 140, 19, '#495057');
  g += placa(140, 24, 720, 56) + letra(`${s.nome} (${s.formula}): ${e.g} g em ${e.ml} mL`, 500, 60, 23);
  const linhas: Array<[string, string]> = [[saturada ? 'saturada, com sólido no fundo' : p.dissolvido === 0 ? 'só água' : 'tudo dissolvido', saturada ? '#a33407' : '#2b8a3e']];
  if (ver.has('gl')) linhas.push([`C = ${num(p.dissolvido, 1)} g ÷ ${num(e.ml / 1000, 2)} L = ${num(p.comum, 1)} g/L`, '#364fc7']);
  if (ver.has('mol')) linhas.push([`${num(p.molar, 2)} mol/L (M = ${num(s.massa, 1)} g/mol)`, '#5f3dc4']);
  if (ver.has('limite')) linhas.push([`dissolve até ${num(p.maximo, 1)} g · sobram ${num(p.fundo, 1)} g`, '#14182b']);
  return g + placa(466, 160, 394, 30 + linhas.length * 42) + linhas.map(([t, c], i) => letra(t, 663, 202 + i * 42, 20, c)).join('');
}
const balao = (x: number, nivel: number, forca: number) => { const y = 440 - nivel * 200; const meia = (v: number) => (v < 300 ? 18 : 18 + 77 * Math.min(1, (v - 300) / 90)); const pts = Array.from({ length: 41 }, (_, i) => y + ((440 - y) * i) / 40); return `<path d="M${pts.map((v) => `${x - meia(v) + 4} ${v}`).join('L')}L${[...pts].reverse().map((v) => `${x + meia(v) - 4} ${v}`).join('L')}z" fill="#e7f5ff"/><path d="M${pts.map((v) => `${x - meia(v) + 4} ${v}`).join('L')}L${[...pts].reverse().map((v) => `${x + meia(v) - 4} ${v}`).join('L')}z" fill="#1c7ed6" opacity="${0.06 + 0.9 * forca}"/><path d="M${x - 18} 130V300L${x - 95} 390V444h190V390L${x + 18} 300V130" fill="none" stroke="#5c7c99" stroke-width="6" stroke-linejoin="round"/>`; };
function cenaDiluir(ver: ReadonlySet<string>) {
  const c2 = diluir(e.c1, e.v1, e.v2);
  const n = e.c1 * e.v1;
  // Cada bolinha representa 5 milimols de soluto.
  const bolas = (x: number, k: number, y0: number, y1: number) => Array.from({ length: k }, (_, i) => `<circle cx="${(x - 78 + ((i * 0.618) % 1) * 156).toFixed(1)}" cy="${(y0 + ((i * 0.7549) % 1) * (y1 - y0)).toFixed(1)}" r="6" fill="#ffd43b" stroke="#14182b" stroke-width="2"/>`).join('');
  const k = Math.max(1, Math.round(n / 5));
  const altura = Math.max(10, (e.v1 / 100) * 150);
  let s = `${parede()}${bancadaDeMadeira(445)}<g transform="translate(35 0)">`;
  s += `<rect x="184" y="${441 - altura}" width="172" height="${altura}" fill="#e7f5ff"/><rect x="184" y="${441 - altura}" width="172" height="${altura}" fill="#1c7ed6" opacity="${0.06 + 0.9 * Math.min(1, e.c1 / 2)}"/>${ver.has('particulas') ? bolas(270, k, 441 - altura + 6, 432) : ''}<path d="M180 230V445h180V230" fill="none" stroke="#5c7c99" stroke-width="7" stroke-linejoin="round"/>`;
  s += `<path d="M400 340h70m-20-18l20 18-20 18" fill="none" stroke="#2b8a3e" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>${letra(`+ ${e.v2 - e.v1} mL`, 435, 300, 21, '#2b8a3e')}${letra('de água', 435, 392, 20, '#2b8a3e')}`;
  s += balao(660, Math.max(0.12, e.v2 / 500), Math.min(1, c2 / 2)) + (ver.has('particulas') ? bolas(660, k, Math.max(396, 440 - (e.v2 / 500) * 200), 434) : '');
  s += placa(140, 460, 260, 84) + letra(`${e.v1} mL`, 270, 492, 22) + letra(`${num(e.c1, 1)} mol/L`, 270, 526, 23, '#364fc7') + placa(530, 460, 260, 84) + letra(`${e.v2} mL`, 660, 492, 22) + letra(ver.has('final') ? `${num(c2, 3)} mol/L` : '? mol/L', 660, 526, 23, '#364fc7');
  return s + '</g>' + placa(140, 24, 720, 56) + letra(ver.has('final') ? `C₁V₁ = C₂V₂: ${num(e.c1, 1)} · ${e.v1} = ${num(c2, 3)} · ${e.v2}` : 'A água entra; o soluto é o mesmo.', 500, 59, 23);
}
const px = (t: number, m: number): [number, number] => [Q.x + (t / 80) * Q.l, Q.y - (m / Q.max) * Q.a];
function cenaCurva(ver: ReadonlySet<string>) {
  const lim = solubilidade(e.curva, e.t);
  const sobra = Math.max(0, e.m - lim);
  const linha = (c: Curva) => CURVAS[c].valores.map((v, i) => px(i * 10, v).map((k) => k.toFixed(1)).join()).join(' ');
  let s = parede() + placa(130, 14, 480, 572);
  if (ver.has('regioes')) s += `<path d="M${Q.x} ${Q.y - Q.a}L${linha(e.curva).split(' ').join('L')}L${Q.x + Q.l} ${Q.y - Q.a}z" fill="#ffe3e3"/><path d="M${Q.x} ${Q.y}L${linha(e.curva).split(' ').join('L')}L${Q.x + Q.l} ${Q.y}z" fill="#e3fafc"/>`;
  s += `${[0, 40, 80, 120, 160].map((v) => `<path d="M${Q.x} ${px(0, v)[1]}h${Q.l}" stroke="#dee2e6" stroke-width="2"/>${letra(String(v), Q.x - 10, px(0, v)[1] + 7, 19, '#495057', 'end')}`).join('')}${[0, 20, 40, 60, 80].map((v) => letra(String(v), px(v, 0)[0], Q.y + 27, 19, '#495057')).join('')}<path d="M${Q.x} ${Q.y - Q.a}V${Q.y}H${Q.x + Q.l}" fill="none" stroke="#14182b" stroke-width="3"/>${letra('temperatura (°C)', Q.x + Q.l / 2, Q.y + 58, 20, '#495057')}${letra('g de sal em 100 g de água', 146, 52, 20, '#495057', 'start')}`;
  for (const c of Object.keys(CURVAS) as Curva[]) s += `<polyline points="${linha(c)}" fill="none" stroke="${c === 'kno3' ? '#c92a2a' : '#1864ab'}" stroke-width="${c === e.curva ? 7 : 3.5}" ${c === 'nacl' ? 'stroke-dasharray="12 6"' : ''}/>`;
  if (ver.has('regioes')) s += letra('sobra sólido', Q.x + 100, 150, 20, '#a33407') + letra('tudo dissolvido', Q.x + 262, 452, 20, '#0b7285');
  s += letra(`— ${CURVAS.kno3.formula}`, 250, 566, 20, '#c92a2a') + letra(`- - ${CURVAS.nacl.formula}`, 420, 566, 20, '#1864ab');
  const base = 420;
  s += `<rect x="664" y="230" width="162" height="${base - 230}" fill="#d0ebff"/>${sobra > 0.01 ? graos(745, base, 140, Math.min(110, Math.ceil(sobra * 0.8)), '#ffffff') : ''}<path d="M660 180V${base}h170V180" fill="none" stroke="#5c7c99" stroke-width="7" stroke-linejoin="round"/><rect x="852" y="150" width="14" height="230" rx="7" fill="#fff" stroke="#495057" stroke-width="3"/><rect x="856" y="${374 - e.t * 2.6}" width="6" height="${e.t * 2.6 + 4}" fill="#e03131"/><circle cx="859" cy="386" r="13" fill="#e03131" stroke="#495057" stroke-width="3"/>`;
  s += placa(630, 14, 240, 104) + letra(CURVAS[e.curva].formula, 750, 54, 24) + letra(`${e.m} g a ${e.t} °C`, 750, 94, 23, '#364fc7');
  return s + placa(630, 460, 240, 126) + letra(sobra > 0.01 ? 'sobra sólido' : 'tudo dissolvido', 750, 498, 22, sobra > 0.01 ? '#a33407' : '#2b8a3e') + letra(`cabem ${num(lim, 1)} g`, 750, 532, 21) + letra(ver.has('fundo') ? `no fundo: ${num(sobra, 1)} g` : 'no fundo: ?', 750, 566, 21);
}

/* ---------- Controles ---------- */
const ctrlPrep = () => {
  const s = lista('Soluto', SOLUTOS.map((x) => [x.id, x.nome] as [string, string]), (id) => mudar({ s: id }));
  const g = deslizante('Massa de soluto', { min: 0, max: 100 }, (v) => `${v} g`, (v) => mudar({ g: v }));
  const v = deslizante('Volume da solução', { min: 100, max: 1000, passo: 50 }, (x) => `${x} mL`, (ml) => mudar({ ml }));
  return { nos: [s.caixa, g.caixa, v.caixa], atualizar() { s.definir(e.s); g.definir(e.g); v.definir(e.ml); } };
};
const ctrlDil = () => {
  const c = deslizante('Concentração inicial', { min: 0.5, max: 2, passo: 0.5 }, (v) => `${num(v, 1)} mol/L`, (c1) => mudar({ c1 }));
  const a = deslizante('Volume retirado', { min: 10, max: 100, passo: 10 }, (v) => `${v} mL`, (v1) => mudar({ v1 }));
  const b = deslizante('Volume final', { min: 100, max: 500, passo: 50 }, (v) => `${v} mL`, (v2) => mudar({ v2 }));
  return { nos: [c.caixa, a.caixa, b.caixa], atualizar() { c.definir(e.c1); a.definir(e.v1); b.definir(e.v2); } };
};
const ctrlCurva = () => {
  const s = lista('Sal', (Object.keys(CURVAS) as Curva[]).map((k) => [k, CURVAS[k].nome] as [Curva, string]), (curva) => mudar({ curva }));
  const t = deslizante('Temperatura', { min: 0, max: 80 }, (v) => `${v} °C`, (v) => mudarPonto(v, e.m));
  const m = deslizante('Massa em 100 g de água', { min: 0, max: 170, passo: 5 }, (v) => `${v} g`, (v) => mudarPonto(e.t, v));
  return { nos: [s.caixa, t.caixa, m.caixa], atualizar() { s.definir(e.curva); t.definir(e.t); m.definir(e.m); } };
};
const [p1, p2, d1, d2, c1, c2] = [ctrlPrep(), ctrlPrep(), ctrlDil(), ctrlDil(), ctrlCurva(), ctrlCurva()];
palco.painel('preparar').append(...p1.nos);
palco.painel('diluir').append(...d1.nos);
palco.painel('curva').append(...c1.nos);
const previsoes = [
  previsao({ pergunta: 'A solução já tem sólido no fundo. Você põe mais 10 g de soluto. A concentração…', opcoes: ['aumenta', 'não muda', 'diminui'], certa: 1, explicacao: 'A solução está saturada: a água já dissolveu tudo o que podia a essa temperatura, e os 10 g vão para o fundo.' }, () => { mudar({ s: 'cobre', g: 100, ml: 200 }); palco.marcar('gl'); palco.marcar('limite'); }),
  previsao({ pergunta: 'Você completa 50 mL de uma solução 1 mol/L até 250 mL com água. A nova concentração é…', opcoes: ['0,2 mol/L', '0,5 mol/L', '5 mol/L'], certa: 0, explicacao: 'O volume ficou 5 vezes maior e o soluto é o mesmo: a concentração fica 5 vezes menor.' }, () => { mudar({ c1: 1, v1: 50, v2: 250 }); palco.marcar('final'); palco.marcar('particulas'); }),
  previsao({ pergunta: 'A 60 °C, 100 g de KNO₃ se dissolvem em 100 g de água. O que acontece ao esfriar até 20 °C?', opcoes: ['Nada', 'Parte do sal vira sólido', 'A água evapora'], certa: 1, explicacao: 'A 20 °C só cabem 31,6 g: os outros 68,4 g formam cristais no fundo. É assim que se purifica um sal por cristalização.' }, () => { mudar({ curva: 'kno3', t: 20, m: 100 }); palco.marcar('fundo'); palco.marcar('regioes'); }),
];
(['preparar', 'diluir', 'curva'] as const).forEach((id, i) => palco.rodape(id).append(previsoes[i].caixa));
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; palco.atualizar(); };
const conc = () => preparar(soluto(e.s), e.g, e.ml);
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Prepare soro fisiológico: sal de cozinha a 9 g/L.', explicacao: '9 g em 1 L: é o mesmo que 0,9 g em 100 mL, ou 0,9%.', conferir: () => e.s === 'sal' && Math.abs(conc().comum - 9) < 0.01, preparar: em('preparar', { s: 'sal', g: 20, ml: 500 }) },
  { enunciado: 'Prepare uma solução saturada de permanganato, com sólido no fundo.', explicacao: 'Só cabem 6,4 g em cada 100 mL. Passando disso, sobra sólido.', conferir: () => e.s === 'kmno4' && conc().fundo > 0, preparar: em('preparar', { s: 'kmno4', g: 5, ml: 500 }) },
  { enunciado: 'A partir da solução de 2 mol/L, faça 500 mL a 0,2 mol/L.', explicacao: 'V₁ = 0,2 · 500 ÷ 2 = 50 mL.', conferir: () => e.c1 === 2 && e.v2 === 500 && e.v1 === 50, preparar: em('diluir', { c1: 2, v1: 20, v2: 200 }) },
  { enunciado: 'Com 110 g de KNO₃ em 100 g de água, ache a menor temperatura que dissolve tudo.', explicacao: 'Pela curva, 110 g correspondem a 60 °C.', conferir: () => e.curva === 'kno3' && e.m === 110 && e.t === 60, preparar: em('curva', { m: 110, t: 20 }) },
  { enunciado: 'Ao diluir uma solução, a quantidade de soluto…', opcoes: ['diminui', 'aumenta', 'fica igual'], certa: 2, explicacao: 'Só entra água. O que diminui é a concentração.', preparar: em('diluir') },
]));
palco.painel('desafio').append(trilha.caixa, ...p2.nos, ...d2.nos, ...c2.nos);

function desenhar({ aba: tela, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena: Cena = tela === 'desafio' ? bancada : tela;
  fundo.innerHTML = cena === 'preparar' ? cenaPreparar(mostrar) : cena === 'diluir' ? cenaDiluir(mostrar) : cenaCurva(mostrar);
  ponto.setAttribute('display', cena === 'curva' ? 'inline' : 'none');
  ponto.setAttribute('transform', `translate(${px(e.t, e.m).join(' ')})`);
  rotular(`${e.m} gramas a ${e.t} graus. Setas movem.`);
  for (const c of [p1, p2, d1, d2, c1, c2]) c.atualizar();
  ([[p2, 'preparar'], [d2, 'diluir'], [c2, 'curva']] as const).forEach(([c, id]) => c.nos.forEach((n) => (n.hidden = bancada !== id)));
}
palco.iniciar();
