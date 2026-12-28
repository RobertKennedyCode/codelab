/** Corpos redondos (Ensino Médio): volumes, Cavalieri e cortes do cone. */
import { botao } from '../../base/controles';
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { bancadaDeMadeira, letra, parede, placa } from '../laboratorio';
import { limitar, num, previsao } from '../mat8/ui';
import { cilindro, cone, conica, corteCilindroSemCone, corteMeiaEsfera, esfera, GERATRIZ, noPlano, raioDoCone, secao, type P3 } from './calculos';
import './estilo.css';

type Cena = 'volumes' | 'cavalieri' | 'cortes';
type Tela = Cena | 'desafio';
const inicial = () => ({ r: 3, h: 6, y: 2, inc: 30, z0: 1.5 });
let e = inicial();
let aba: Tela = 'volumes';
let bancada: Cena = 'volumes';
const RC = 5; // raio usado em Cavalieri
const relV = { duracao: 3, porSegundo: 0.8, passo: 0.5 };
const palco = montarPalco<Tela>(document.body, {
  pagina: 'corpos-redondos.html',
  titulo: 'Cone, cilindro e esfera',
  descricao: 'Sólidos redondos que se enchem de água, cortes na mesma altura e cone cortado por um plano',
  roteiro: {
    objetivo: 'Relacionar os volumes do cone, do cilindro e da esfera, entender o princípio de Cavalieri e reconhecer as cônicas como cortes de um cone.',
    perguntas: ['Quantos cones cheios enchem o cilindro de mesma base e altura?', 'Se o raio dobra, o que acontece com o volume da esfera?', 'Por que cortes de mesma área em todas as alturas garantem volumes iguais?', 'O que diferencia a elipse, a parábola e a hipérbole no corte?'],
    atividade: 'Com cartolina, os grupos montam um cone e um cilindro de mesma base e altura, enchem o cone de arroz e despejam no cilindro até encher. Depois calculam o volume de uma bola e conferem mergulhando-a em um balde cheio e medindo a água que transborda. Para as cônicas, uma lanterna apontada para a parede em ângulos diferentes mostra as quatro curvas. O cone dos cortes tem a geratriz a 60° da base, e no desenho ele é cortado em cima e embaixo, mas continua para sempre.',
  },
  abas: [
    { id: 'volumes', rotulo: 'Volumes', relogio: relV, mostrar: [['valores', 'Volumes'], ['formulas', 'Fórmulas']] },
    { id: 'cavalieri', rotulo: 'Cavalieri', mostrar: [['areas', 'Área dos cortes'], ['conta', 'Cálculo']] },
    { id: 'cortes', rotulo: 'Cortes do cone', mostrar: [['curva', 'Curva vista de frente'], ['nome', 'Nome da curva']] },
    { id: 'desafio', rotulo: 'Desafio', relogio: relV, mostrar: [['valores', 'Volumes'], ['areas', 'Área dos cortes'], ['curva', 'Curva vista de frente']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'volumes';
    palco.marcar('curva');
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const r = palco.relogio;
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const despejar = () => { r.voltar(); if (semMovimento()) r.irPara(3); else r.tocar(); };
const cena = (): Cena => (aba === 'desafio' ? bancada : aba);
const fundo = svg('g');
const alca = svg('g', {}, svg('circle', { r: 14, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('path', { d: 'M0-9l6 7h-12zM0 9l6-7h-12z', fill: '#14182b' }), svg('circle', { class: 'pega', r: 30 }));
palco.mundo.append(fundo, alca);
const EC = { y: 420, k: 52 };
const mudarY = (y: number) => mudar({ y: limitar(Math.round(y * 2) / 2, 0, RC) });
const rotular = arrastavel(palco.cena, alca, { rotulo: 'Altura do corte', aoArrastar: (p) => mudarY((EC.y - p.y) / EC.k), aoMover: (dx, dy) => mudarY(e.y + (dx - dy) * 0.5) });
const T = 0.26; // achatamento das circunferências vistas de lado
const oval = (x: number, y: number, a: number, extra: string) => `<ellipse cx="${x}" cy="${y}" rx="${Math.max(0, a).toFixed(1)}" ry="${Math.max(0, a * T).toFixed(1)}" ${extra}/>`;
const LINHA = 'fill="none" stroke="#14182b" stroke-width="4"';

function cenaVolumes(t: number, ver: ReadonlySet<string>) {
  const k = Math.min(34, 300 / e.h, 100 / e.r);
  const [R, H] = [e.r * k, e.h * k];
  const chao = 430;
  const [xc, xk, xe] = [250, 500, 750];
  // t = quantos cones já foram despejados no cilindro.
  const n = Math.min(3, t);
  const nivel = (n / 3) * H;
  const f = n >= 3 ? 1 : 1 - (n % 1); // o que ainda há no cone, em volume
  const alt = H * Math.cbrt(f);
  let s = parede() + bancadaDeMadeira(chao + 6);
  s += (n > 0 ? `<path d="M${xc - R} ${chao - R * T - nivel}v${nivel}a${R} ${R * T} 0 0 0 ${2 * R} 0v${-nivel}z" fill="#4dabf7" opacity=".85"/>${oval(xc, chao - R * T - nivel, R, 'fill="#74c0fc" stroke="#1864ab" stroke-width="2"')}` : '') + `<path d="M${xc - R} ${chao - R * T - H}v${H}a${R} ${R * T} 0 0 0 ${2 * R} 0v${-H}" ${LINHA}/>${oval(xc, chao - R * T - H, R, LINHA)}`;
  // Cone de ponta para baixo, como um funil.
  const topo = chao - H;
  s += (f > 0 ? `<path d="M${xk - (R * alt) / H} ${chao - alt}L${xk} ${chao}L${xk + (R * alt) / H} ${chao - alt}a${(R * alt) / H} ${((R * alt) / H) * T} 0 0 1 ${(-2 * R * alt) / H} 0z" fill="#4dabf7" opacity=".85"/>${oval(xk, chao - alt, (R * alt) / H, 'fill="#74c0fc" stroke="#1864ab" stroke-width="2"')}` : '') + `<path d="M${xk - R} ${topo}L${xk} ${chao}L${xk + R} ${topo}" ${LINHA} stroke-linejoin="round"/>${oval(xk, topo, R, LINHA)}`;
  s += `<circle cx="${xe}" cy="${chao - R}" r="${R}" fill="#ffc078" stroke="#14182b" stroke-width="4"/><ellipse cx="${xe - R * 0.35}" cy="${chao - R * 1.4}" rx="${R * 0.22}" ry="${R * 0.13}" fill="#fff" opacity=".7"/>${oval(xe, chao - R, R, 'fill="none" stroke="#a5491f" stroke-width="3" stroke-dasharray="8 6"')}`;
  s += placa(150, 14, 700, 48) + letra(`raio ${e.r} · altura ${e.h}${t > 0 ? ` · ${num(n, 1)} ${n > 1 ? 'cones despejados' : 'cone despejado'}` : ''}`, 500, 46, 23);
  const info: Array<[number, string, string, number]> = [[xc, 'cilindro', 'π · r² · h', cilindro(e.r, e.h)], [xk, 'cone', 'π · r² · h ÷ 3', cone(e.r, e.h)], [xe, 'esfera', '4 · π · r³ ÷ 3', esfera(e.r)]];
  return s + info.map(([x, nome, form, v]) => { const l = [nome, ...(ver.has('formulas') ? [form] : []), ...(ver.has('valores') ? [`${num(v, 1)}`] : [])]; return placa(x - 110, 456, 220, 14 + l.length * 36) + l.map((q, i) => letra(q, x, 487 + i * 36, i ? 21 : 23, i ? '#364fc7' : '#14182b')).join(''); }).join('');
}
function cenaCavalieri(ver: ReadonlySet<string>) {
  const { y: chao, k } = EC;
  const R = RC * k * 0.62; // largura reduzida para os dois caberem
  const kx = R / RC;
  const H = RC * k;
  const [xa, xb] = [320, 690];
  const Y = chao - e.y * k;
  const c = Math.sqrt(RC * RC - e.y * e.y) * kx;
  const furo = e.y * kx;
  const AZUL = 'fill="#ffd43b" stroke="#a33407" stroke-width="3"';
  let s = parede() + placa(140, 14, 720, 48) + letra('Meia esfera e cilindro sem o cone, com r = h = 5', 500, 46, 23);
  s += `<path d="M${xa - R} ${chao}A${R} ${H} 0 0 1 ${xa + R} ${chao}" fill="#ffc078" fill-opacity=".5" stroke="#14182b" stroke-width="4"/>${oval(xa, chao, R, LINHA)}${c > 1 ? oval(xa, Y, c, AZUL) : ''}`;
  s += `<path d="M${xb - R} ${chao - H}V${chao}a${R} ${R * T} 0 0 0 ${2 * R} 0V${chao - H}" fill="#a5d8ff" fill-opacity=".5" stroke="#14182b" stroke-width="4"/>${oval(xb, chao - H, R, LINHA)}<path d="M${xb - R} ${chao - H}L${xb} ${chao}L${xb + R} ${chao - H}" fill="none" stroke="#495057" stroke-width="3" stroke-dasharray="8 6"/>`;
  // Coroa: o corte do cilindro menos o do cone.
  s += e.y < RC ? `<path fill-rule="evenodd" d="M${xb - R} ${Y}a${R} ${R * T} 0 1 0 ${2 * R} 0a${R} ${R * T} 0 1 0 ${-2 * R} 0${furo > 0.5 ? `M${xb - furo} ${Y}a${furo} ${furo * T} 0 1 0 ${2 * furo} 0a${furo} ${furo * T} 0 1 0 ${-2 * furo} 0` : ''}z" ${AZUL}/>` : `<path d="M${xb - R} ${Y}h0" ${AZUL}/>`;
  s += `<path d="M140 ${Y}H${xb + R + 10}" stroke="#7048e8" stroke-width="2.500" stroke-dasharray="6 6"/>`;
  const [A, B] = [corteMeiaEsfera(RC, e.y), corteCilindroSemCone(RC, e.y)];
  const l = (x: number, a: number, conta: string) => { const q = [ver.has('areas') ? `área: ${num(a, 1)}` : 'área: ?', ...(ver.has('conta') ? [conta] : [])]; return placa(x - 160, 490, 320, 12 + q.length * 38) + q.map((w, i) => letra(w, x, 522 + i * 37, i ? 20 : 24, i ? '#364fc7' : '#a33407')).join(''); };
  return s + l(xa, A, `π · (5² − ${num(e.y, 1)}²)`) + l(xb, B, `π · 5² − π · ${num(e.y, 1)}²`);
}
const LIM = 3;
const CORES = { 'circunferência': '#c92a2a', elipse: '#e8590c', 'parábola': '#2b8a3e', 'hipérbole': '#7048e8' };
function cenaCortes(ver: ReadonlySet<string>) {
  const [ox, oy, k] = [330, 291, 62];
  const nome = conica(e.inc);
  const p = ([x, y, z]: P3) => [ox + x * k + y * k * 0.28, oy - z * k + y * k * T];
  const raio = raioDoCone(LIM) * k;
  const t = secao(e.inc, e.z0, LIM);
  let s = '<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e8eef8"/>';
  for (const d of [-1, 1]) s += `<path d="M${ox} ${oy}L${ox - raio} ${oy - d * LIM * k}h${2 * raio}z" fill="#ffd8a8" fill-opacity=".75" stroke="#a5491f" stroke-width="3" stroke-linejoin="round"/>${oval(ox, oy - d * LIM * k, raio, 'fill="#ffe8cc" fill-opacity=".85" stroke="#a5491f" stroke-width="3"')}`;
  // Plano de corte: um retângulo inclinado.
  const g = (e.inc * Math.PI) / 180;
  const m = 2.8;
  const cantos = ([[-m, -1.3], [m, -1.3], [m, 1.3], [-m, 1.3]] as const).map(([u, v]) => p([u * Math.cos(g), v, e.z0 + u * Math.sin(g)]).map((q) => q.toFixed(1)).join(' '));
  s += `<clipPath id="cena-cone"><rect x="132" y="66" width="400" height="446"/></clipPath><g clip-path="url(#cena-cone)"><path d="M${cantos.join('L')}z" fill="#4dabf7" fill-opacity=".3" stroke="#1864ab" stroke-width="3"/></g>`;
  s += t.map((q) => `<polyline points="${q.map((w) => p(w).map((v) => v.toFixed(1)).join()).join(' ')}" fill="none" stroke="${CORES[nome]}" stroke-width="7" stroke-linejoin="round"/>`).join('');
  if (ver.has('curva')) {
    const pts = t.map((q) => q.map((w) => noPlano(w, e.inc)));
    const tudo = pts.flat();
    const [a, b] = [Math.min(...tudo.map((q) => q[0])), Math.max(...tudo.map((q) => q[0]))];
    const c = Math.max(...tudo.map((q) => Math.abs(q[1])), 0.1);
    const kk = Math.min(270 / Math.max(0.1, b - a), 130 / c, 120);
    s += placa(550, 84, 314, 320) + letra('no plano do corte', 707, 116, 20, '#495057') + pts.map((q) => `<polyline points="${q.map(([u, v]) => `${(707 + (u - (a + b) / 2) * kk).toFixed(1)},${(260 + v * kk).toFixed(1)}`).join(' ')}" fill="none" stroke="${CORES[nome]}" stroke-width="6" stroke-linejoin="round"/>`).join('');
  }
  s += placa(550, 420, 314, ver.has('nome') ? 86 : 50) + letra(`plano a ${e.inc}° · cone a ${GERATRIZ}°`, 707, 453, 21) + (ver.has('nome') ? letra(nome, 707, 490, 25, CORES[nome]) : '');
  return s + placa(150, 14, 700, 44) + letra('Mude a inclinação do plano que corta o cone', 500, 44, 22) + placa(170, 526, 660, 54) + letra(e.inc === 0 ? 'plano deitado: o corte é um círculo' : e.inc < GERATRIZ ? 'menos inclinado que o cone: curva fechada' : e.inc === GERATRIZ ? 'mesma inclinação do cone: a curva não fecha' : 'mais inclinado que o cone: corta as duas partes', 500, 560, 21, '#364fc7');
}

/* ---------- Controles ---------- */
const ctrlVol = () => { const a = deslizante('Raio', { min: 1, max: 5 }, String, (v) => mudar({ r: v })); const b = deslizante('Altura', { min: 2, max: 10 }, String, (h) => mudar({ h })); return { nos: [a.caixa, b.caixa], atualizar() { a.definir(e.r); b.definir(e.h); } }; };
const ctrlCav = () => { const a = deslizante('Altura do corte', { min: 0, max: RC, passo: 0.5 }, (v) => num(v, 1), mudarY); return { nos: [a.caixa], atualizar: () => a.definir(e.y) }; };
const ctrlCor = () => { const a = deslizante('Inclinação do plano', { min: 0, max: 85, passo: 5 }, (v) => `${v}°`, (inc) => mudar({ inc })); const b = deslizante('Altura do plano', { min: 0.5, max: 2, passo: 0.5 }, (v) => num(v, 1), (z0) => mudar({ z0 })); return { nos: [a.caixa, b.caixa], atualizar() { a.definir(e.inc); b.definir(e.z0); } }; };
const [v1, v2, c1, c2, k1, k2] = [ctrlVol(), ctrlVol(), ctrlCav(), ctrlCav(), ctrlCor(), ctrlCor()];
palco.painel('volumes').append(...v1.nos, botao('Despejar os cones', despejar));
palco.painel('cavalieri').append(...c1.nos);
palco.painel('cortes').append(...k1.nos);
const previsoes = [
  previsao({ pergunta: 'Quantos cones cheios de água enchem o cilindro de mesma base e mesma altura?', opcoes: ['2', '3', '4'], certa: 1, explicacao: 'O volume do cone é um terço do volume do cilindro, para qualquer raio e altura.' }, () => { palco.marcar('valores'); despejar(); }, 'Despejar e contar'),
  previsao({ pergunta: 'Na altura 3, que corte tem a maior área: o da meia esfera ou o do cilindro sem o cone?', opcoes: ['O da meia esfera', 'O do cilindro sem o cone', 'As áreas são iguais'], certa: 2, explicacao: 'π(25 − 9) = 25π − 9π. Como isso vale em toda altura, os volumes são iguais: πr³ − πr³/3 = 2πr³/3, meia esfera.' }, () => { mudar({ y: 3 }); palco.marcar('areas'); palco.marcar('conta'); }),
  previsao({ pergunta: 'O plano fica com a mesma inclinação da lateral do cone. A curva é…', opcoes: ['uma elipse', 'uma parábola', 'uma circunferência'], certa: 1, explicacao: 'O plano nunca encontra o outro lado do cone, e a curva fica aberta. É a forma das antenas e dos faróis.' }, () => { mudar({ inc: 60, z0: 1 }); palco.marcar('curva'); palco.marcar('nome'); }),
];
(['volumes', 'cavalieri', 'cortes'] as const).forEach((id, i) => palco.rodape(id).append(previsoes[i].caixa));
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; r.pausar(); r.irPara(0); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Ajuste o cilindro para que a esfera caiba nele encostando em cima, embaixo e dos lados.', explicacao: 'A altura precisa ser o diâmetro: h = 2r. Nesse caso, a esfera ocupa dois terços do cilindro.', conferir: () => e.h === 2 * e.r, preparar: em('volumes', { r: 4, h: 5 }) },
  { enunciado: 'Ache o corte da meia esfera com área 16π.', explicacao: '25 − y² = 16 dá y = 3.', conferir: () => e.y === 3, preparar: em('cavalieri', { y: 1 }) },
  { enunciado: 'Incline o plano para obter uma hipérbole.', explicacao: 'O plano precisa ser mais inclinado que a lateral do cone: acima de 60°.', conferir: () => conica(e.inc) === 'hipérbole', preparar: em('cortes', { inc: 20 }) },
  { enunciado: 'O raio de uma bola dobra. O volume fica…', opcoes: ['2 vezes maior', '4 vezes maior', '8 vezes maior'], certa: 2, explicacao: 'O volume depende de r³, e 2³ = 8.', preparar: em('volumes') },
  { enunciado: 'Um cone e um cilindro têm a mesma base e o mesmo volume. A altura do cone é…', opcoes: ['igual', 'o triplo', 'um terço'], certa: 1, explicacao: 'O cone tem um terço do volume, e a altura precisa compensar: três vezes maior.', preparar: em('volumes') },
]));
palco.painel('desafio').append(trilha.caixa, ...v2.nos, ...c2.nos, ...k2.nos);

function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const c = cena();
  fundo.innerHTML = c === 'volumes' ? cenaVolumes(tempo, mostrar) : c === 'cavalieri' ? cenaCavalieri(mostrar) : cenaCortes(mostrar);
  alca.setAttribute('display', c === 'cavalieri' ? 'inline' : 'none');
  alca.setAttribute('transform', `translate(505 ${EC.y - e.y * EC.k})`);
  rotular(`Corte na altura ${num(e.y, 1)}. Setas mudam.`);
  for (const x of [v1, v2, c1, c2, k1, k2]) x.atualizar();
  ([[v2, 'volumes'], [c2, 'cavalieri'], [k2, 'cortes']] as const).forEach(([x, id]) => x.nos.forEach((n) => (n.hidden = bancada !== id)));
}
palco.marcar('curva');
palco.iniciar();
r.pausar();
