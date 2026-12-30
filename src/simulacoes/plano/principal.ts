/** Leis de Newton no plano inclinado (Ensino Médio): forças, atrito e aceleração. */
import { botao } from '../../base/controles';
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { limitar, num, previsao } from '../mat8/ui';
import { CINETICO, forcas, RAMPA, tempoAte } from './calculos';
import './estilo.css';

type Cena = 'soltar' | 'puxar';
type Tela = Cena | 'desafio';
const inicial = () => ({ m: 5, ang: 20, mu: 0.3, f: 30 });
let e = inicial();
let aba: Tela = 'soltar';
let bancada: Cena = 'soltar';
const cenaAtual = (): Cena => (aba === 'desafio' ? bancada : aba);
/** Na aba Soltar não há força puxando. */
const caso = () => ({ ...e, f: cenaAtual() === 'puxar' ? e.f : 0 });
const S0 = { soltar: 4.4, puxar: 2.5 };
const rel = { duracao: 3, porSegundo: 1, passo: 0.25 };
const ver: Array<[string, string]> = [['forcas', 'Forças'], ['componentes', 'Componentes do peso'], ['valores', 'Valores'], ['grafico', 'Gráfico v × t']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'plano-inclinado.html',
  titulo: 'Leis de Newton no plano inclinado',
  descricao: 'Bloco sobre uma rampa com ângulo, massa e atrito ajustáveis',
  roteiro: {
    objetivo: 'Identificar as forças sobre um corpo em plano inclinado, decompor o peso e usar as leis de Newton para prever repouso, movimento e aceleração.',
    perguntas: ['Por que a normal é menor que o peso na rampa?', 'O atrito estático tem sempre o mesmo valor?', 'Sem atrito, um bloco mais pesado desce mais depressa?', 'Se o bloco sobe com velocidade constante, qual é a força resultante?'],
    atividade: 'Cada grupo procura, para três coeficientes de atrito, o menor ângulo em que o bloco escorrega e compara com a relação tg θ = μ. Depois desenha o diagrama de forças no caderno e calcula a aceleração para um caso, conferindo na tela. Se houver material, repete com um livro, uma tábua e um transferidor. O bloco é tratado como um ponto, g vale 9,8 m/s², a resistência do ar é desprezada e o atrito cinético foi fixado em 75% do estático máximo.',
  },
  abas: [
    { id: 'soltar', rotulo: 'Soltar', relogio: rel, mostrar: ver },
    { id: 'puxar', rotulo: 'Puxar', relogio: rel, mostrar: ver },
    { id: 'desafio', rotulo: 'Desafio', relogio: rel, mostrar: ver },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; recomecar(); if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'soltar';
    recomecar();
    palco.marcar('forcas');
    [p1, p2].forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const r = palco.relogio;
/** Volta o bloco ao ponto de partida e ajusta a duração ao novo caso. */
function recomecar() {
  const x = forcas(caso());
  const d = cenaAtual() === 'soltar' ? 4 : 2;
  const t = Math.min(6, tempoAte(d, x.aceleracao));
  Object.assign(rel, { duracao: x.parado ? 2 : t, porSegundo: x.parado ? 1 : Math.max(0.35, t / 3.5), passo: (x.parado ? 2 : t) / 8 });
  r.pausar();
  r.configurar(rel);
}
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); recomecar(); };
function soltar() {
  r.voltar();
  if (semMovimento()) r.irPara(rel.duracao);
  else r.tocar();
}
const fundo = svg('g');
const topo = svg('g', {}, svg('circle', { r: 17, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('path', { d: 'M0-10l6 8h-12zM0 10l6-8h-12z', fill: '#14182b' }), svg('circle', { class: 'pega', r: 32 }));
palco.mundo.append(fundo, topo);
const PE = { x: 190, y: 490 };
const K = 118;
const inclinar = (a: number) => mudar({ ang: limitar(Math.round(a), 0, 50) });
const rotular = arrastavel(palco.cena, topo, {
  rotulo: 'Ponta da rampa',
  aoArrastar: (p) => inclinar((Math.atan2(PE.y - p.y, p.x - PE.x) * 180) / Math.PI),
  aoMover: (dx, dy) => inclinar(e.ang - dy + dx),
});

function controles(puxa: boolean) {
  const ang = deslizante('Ângulo da rampa', { min: 0, max: 50 }, (v) => `${v}°`, (a) => mudar({ ang: a }));
  const mu = deslizante('Atrito estático (μ)', { min: 0, max: 1, passo: 0.05 }, (v) => num(v, 2), (v) => mudar({ mu: v }));
  const m = deslizante('Massa', { min: 1, max: 10 }, (v) => `${v} kg`, (v) => mudar({ m: v }));
  const f = deslizante('Força puxando', { min: 0, max: 120, passo: 5 }, (v) => `${v} N`, (v) => mudar({ f: v }));
  const ir = botao(puxa ? 'Puxar' : 'Soltar', soltar);
  return { forca: f.caixa, ir, nos: [ang.caixa, mu.caixa, m.caixa, f.caixa, ir], atualizar() { ang.definir(e.ang); mu.definir(e.mu); m.definir(e.m); f.definir(e.f); } };
}
const [c1, c2, c3] = [controles(false), controles(true), controles(false)];
c1.forca.hidden = true;
palco.painel('soltar').append(...c1.nos);
palco.painel('puxar').append(...c2.nos);
const p1 = previsao({ pergunta: 'Numa rampa sem atrito, um bloco de 10 kg e outro de 1 kg são soltos. Qual tem maior aceleração?', opcoes: ['O de 10 kg', 'O de 1 kg', 'As duas são iguais'], certa: 2, explicacao: 'A força que puxa rampa abaixo é proporcional à massa, e a inércia também. A massa se cancela: a = g·sen θ.' }, () => { mudar({ m: 10, mu: 0, ang: 30 }); palco.marcar('valores'); palco.marcar('forcas'); soltar(); }, 'Soltar o de 10 kg');
const p2 = previsao({ pergunta: 'O bloco está parado na rampa e você puxa para cima cada vez mais forte. O que o atrito faz primeiro?', opcoes: ['Fica sempre igual', 'Diminui, some e muda de sentido', 'Só aumenta'], certa: 1, explicacao: 'Parado, o atrito vale só o necessário para equilibrar. Quando a força iguala a componente do peso, ele é zero; acima disso, aponta para baixo da rampa.' }, () => { mudar({ m: 5, ang: 25, mu: 0.6, f: 35 }); palco.marcar('valores'); palco.marcar('forcas'); }, 'Puxar com 35 N');
palco.rodape('soltar').append(p1.caixa);
palco.rodape('puxar').append(p2.caixa);

const em = (c: Cena, parte: Partial<typeof e>) => () => { bancada = c; e = { ...inicial(), ...parte }; recomecar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Com μ = 0,30, ache o maior ângulo inteiro em que o bloco ainda fica parado.', explicacao: 'tg θ = 0,30 dá 16,7°: a 16° ele fica, a 17° escorrega.', conferir: () => e.mu === 0.3 && e.ang === 16, preparar: em('soltar', { ang: 5 }) },
  { enunciado: 'Faça o bloco descer com aceleração entre 3 e 4 m/s².', explicacao: 'Há várias soluções. Sem atrito, 20° dão 3,4 m/s².', conferir: () => { const a = -forcas(caso()).aceleracao; return a >= 3 && a <= 4; }, preparar: em('soltar', { ang: 10 }) },
  { enunciado: 'Puxe o bloco de 5 kg de modo que o atrito seja quase zero (menos de 3 N), com a rampa a 30°.', explicacao: 'A componente do peso é 5 · 9,8 · sen 30° = 24,5 N. Com 25 N, o atrito é só 0,5 N.', conferir: () => { const x = forcas(caso()); return e.ang === 30 && e.m === 5 && e.mu > 0 && x.parado && Math.abs(x.atrito) < 3; }, preparar: em('puxar', { ang: 30, f: 0, mu: 0.4 }) },
  { enunciado: 'Um bloco sobe a rampa com velocidade constante. A força resultante é…', opcoes: ['para cima da rampa', 'zero', 'igual ao peso'], certa: 1, explicacao: 'Velocidade constante significa aceleração zero: pela 1ª lei, a resultante é nula.', preparar: em('puxar', {}) },
  { enunciado: 'Quando o ângulo da rampa aumenta, a força normal…', opcoes: ['aumenta', 'diminui', 'não muda'], certa: 1, explicacao: 'N = m·g·cos θ, e o cosseno diminui quando o ângulo cresce.', preparar: em('soltar', {}) },
]));
palco.painel('desafio').append(trilha.caixa, ...c3.nos);

const seta = (x: number, y: number, dx: number, dy: number, cor: string, nome: string, desvio = 0, ancora = '') => {
  const c = Math.hypot(dx, dy);
  if (c < 4) return '';
  const a = Math.atan2(dy, dx);
  const [fx, fy] = [x + dx, y + dy];
  return `<path d="M${x} ${y}L${fx} ${fy}M${fx} ${fy}l${-14 * Math.cos(a - 0.45)} ${-14 * Math.sin(a - 0.45)}M${fx} ${fy}l${-14 * Math.cos(a + 0.45)} ${-14 * Math.sin(a + 0.45)}" stroke="${cor}" stroke-width="6" stroke-linecap="round" fill="none"/><text x="${fx + 14 * Math.cos(a) - desvio * Math.sin(a) + (ancora === 'end' ? -12 : ancora === 'start' ? 12 : 0)}" y="${fy + (ancora ? 4 : 20 * Math.sin(a) + 7) + desvio * Math.cos(a)}" text-anchor="${ancora || (Math.cos(a) < -0.3 ? 'end' : Math.cos(a) > 0.3 ? 'start' : 'middle')}" fill="${cor}" stroke="#fff" stroke-width="6" paint-order="stroke" stroke-linejoin="round" style="font-size:21px">${nome}</text>`;
};
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena = cenaAtual();
  const x = forcas(caso());
  const a = (e.ang * Math.PI) / 180;
  const [ux, uy] = [Math.cos(a), -Math.sin(a)]; // rampa acima
  const [nx, ny] = [-Math.sin(a), -Math.cos(a)]; // para fora da rampa
  const s = S0[cena] + (x.aceleracao * tempo * tempo) / 2;
  const v = x.aceleracao * tempo;
  const lado = 46 + e.m * 3;
  const [px, py] = [PE.x + ux * s * K, PE.y + uy * s * K];
  const [cx, cy] = [px + nx * (lado / 2 + 6), py + ny * (lado / 2 + 6)];
  const ponta = [PE.x + ux * RAMPA * K, PE.y + uy * RAMPA * K];
  // As setas guardam a proporção entre si; a escala acompanha a maior força.
  const F = 118 / Math.max(x.peso, caso().f);
  let g = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3ecf7"/><rect x="-2000" y="${PE.y}" width="5000" height="2000" fill="#b9c6d8"/><path d="M-2000 ${PE.y}H3000" stroke="#7f93ad" stroke-width="6"/>
    <path d="M${PE.x} ${PE.y}L${ponta[0]} ${ponta[1]}V${PE.y}z" fill="#d9a066" stroke="#7a4a21" stroke-width="5" stroke-linejoin="round"/>${e.mu > 0 ? `<path d="${Array.from({ length: Math.round(12 + e.mu * 40) }, (_, i, l = Math.round(12 + e.mu * 40)) => { const q = (RAMPA * K * (i + 0.5)) / l; return `M${PE.x + ux * q} ${PE.y + uy * q}l${-nx * 9 + ux * 4} ${-ny * 9 + uy * 4}`; }).join('')}" stroke="#7a4a21" stroke-width="3"/>` : ''}
    ${e.ang >= 5 ? `<path d="M${PE.x + 80} ${PE.y}A80 80 0 0 0 ${PE.x + 80 * ux} ${PE.y + 80 * uy}" fill="none" stroke="#14182b" stroke-width="3"/>` : ''}${letra(`${e.ang}°`, PE.x + 112, PE.y - (e.ang > 16 ? 14 : e.ang * 1.9 + 14), 22)}
    <g transform="translate(${cx} ${cy}) rotate(${-e.ang})"><rect x="${-lado / 2}" y="${-lado / 2}" width="${lado}" height="${lado}" rx="6" fill="#4dabf7" stroke="#14182b" stroke-width="4"/>${letra(`${e.m} kg`, 0, 7, 20)}${cena === 'puxar' && e.f ? `<path d="M${lado / 2} 0h34" stroke="#7a4a21" stroke-width="6"/>` : ''}</g>`;
  if (mostrar.has('componentes')) g += seta(cx, cy, -ux * x.px * F, -uy * x.px * F, '#e8590c', 'Px', -20) + seta(cx, cy, -nx * x.normal * F, -ny * x.normal * F, '#e8590c', 'Py', 0, 'start');
  if (mostrar.has('forcas')) g += seta(cx, cy, 0, x.peso * F, '#c92a2a', 'Peso', 0, 'end') + seta(cx, cy, nx * x.normal * F, ny * x.normal * F, '#1864ab', 'Normal', 0, 'start') + seta(cx, cy, ux * x.atrito * F, uy * x.atrito * F, '#5f3dc4', 'Atrito', x.atrito < 0 ? 20 : -20) + (cena === 'puxar' ? seta(cx + ux * 30, cy + uy * 30, ux * e.f * F, uy * e.f * F, '#2b8a3e', 'Força', 14) : '');
  // Quadro: a situação em cima e, se a turma pedir, os valores com a cor de cada seta.
  const N = (f: number) => `${num(Math.abs(f), 1)} N`;
  const linhas: Array<[string, string, string]> = [
    ...(mostrar.has('forcas') ? [['Peso', N(x.peso), '#c92a2a'], ['Normal', N(x.normal), '#1864ab'], ['Atrito', N(x.atrito), '#5f3dc4'], [x.parado ? 'Atrito máximo' : 'Cinético', x.parado ? N(x.maximo) : `${num(CINETICO * 100, 0)}% do máx.`, '#5f3dc4'], ...(cena === 'puxar' ? [['Força', N(e.f), '#2b8a3e']] : [])] : []),
    ...(mostrar.has('componentes') ? [['Px (paralela)', N(x.px), '#a8480f'], ['Py (perpend.)', N(x.normal), '#a8480f']] : []),
  ].map((l) => l as [string, string, string]);
  const comValores = mostrar.has('valores') && linhas.length > 0;
  g += placa(140, 20, 270, 76 + (comValores ? linhas.length * 26 + 14 : 0)) + letra(x.parado ? 'O bloco fica parado' : x.aceleracao > 0 ? 'O bloco sobe a rampa' : 'O bloco desce a rampa', 275, 52, 23) + letra(mostrar.has('valores') ? `aceleração: ${num(Math.abs(x.aceleracao), 2)} m/s²` : 'aceleração: ?', 275, 82, 20, '#364fc7');
  if (comValores) g += '<path d="M156 96H394" stroke="#ced4da" stroke-width="2"/>' + linhas.map(([nome, v, cor], i) => letra(nome, 156, 122 + i * 26, 19, cor, 'start') + letra(v, 394, 122 + i * 26, 19, cor, 'end')).join('');
  if (mostrar.has('grafico')) {
    const [x0, y0, l, h] = [140, 514, 150, 54];
    const vm = Math.max(1, Math.abs(x.aceleracao) * rel.duracao);
    g += placa(x0, y0 - 12, 280, 82) + `<path d="M${x0 + 24} ${y0}V${y0 + h}H${x0 + l}" fill="none" stroke="#14182b" stroke-width="3"/><path d="M${x0 + 24} ${y0 + h}L${x0 + 24 + (tempo / rel.duracao) * (l - 40)} ${y0 + h - (Math.abs(v) / vm) * (h - 14)}" stroke="#c92a2a" stroke-width="5"/>${letra(`v = ${num(Math.abs(v), 1)} m/s · t = ${num(tempo, 1)} s`, x0 + 212, y0 + 14, 19).replace(' · ', `</text>${letra('v × t', x0 + 212, y0 + 60, 19, '#495057')}<text x="${x0 + 212}" y="${y0 + 37}" text-anchor="middle" style="font-size:19px">`)}`;
  }
  fundo.innerHTML = g;
  topo.setAttribute('transform', `translate(${ponta[0]} ${ponta[1]})`);
  rotular(`Ponta da rampa: ${e.ang} graus. Setas mudam o ângulo.`);
  for (const c of [c1, c2, c3]) c.atualizar();
  c3.forca.hidden = bancada !== 'puxar';
  c3.ir.textContent = bancada === 'puxar' ? 'Puxar' : 'Soltar';
}
palco.marcar('forcas');
palco.iniciar();
r.pausar();
