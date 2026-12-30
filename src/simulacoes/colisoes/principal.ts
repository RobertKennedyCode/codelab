/** Colisões (Ensino Médio): quantidade de movimento, energia e coeficiente de restituição. */
import { botao } from '../../base/controles';
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa, seta } from '../laboratorio';
import { limitar, num as numero, previsao } from '../mat8/ui';
import { choque, cinetica, depois, explosao, largura, NOME } from './calculos';
import './estilo.css';

/** Número com o sinal de menos tipográfico e sem "−0". */
const num = (v: number, casas = 2) => { const t = numero(v, casas); return /^-0(,0*)?$/.test(t) ? t.slice(1) : t.replace('-', '−'); };

type Cena = 'bater' | 'separar';
type Tela = Cena | 'desafio';
const inicial = () => ({ m1: 2, v1: 3, m2: 2, v2: -1, e: 1, energia: 20 });
let e = inicial();
let aba: Tela = 'bater';
let bancada: Cena = 'bater';
const cenaAtual = (): Cena => (aba === 'desafio' ? bancada : aba);
/** Posições de saída, em metros; a pista mostra de 0 a 9 m. */
const [A0, B0] = [2, 6.6];
const relogio = { duracao: 6, porSegundo: 0.8, passo: 0.2 };
const ver: Array<[string, string]> = [['vetores', 'Velocidades'], ['quantidade', 'Quantidade de movimento'], ['energia', 'Energia cinética'], ['cm', 'Centro de massa']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'colisoes.html',
  titulo: 'Colisões',
  descricao: 'Dois carrinhos em um trilho sem atrito, antes e depois do choque',
  roteiro: {
    objetivo: 'Verificar que a quantidade de movimento total se conserva em qualquer colisão e que a energia cinética só se conserva na colisão elástica.',
    perguntas: ['Um carrinho parado pode ter mais quantidade de movimento que um em movimento?', 'Se os dois ficam grudados, para onde foi a energia cinética?', 'Por que o canhão recua quando atira?', 'Por que o airbag protege, se a quantidade de movimento trocada é a mesma?'],
    atividade: 'Cada grupo preenche uma tabela com massa, velocidade, quantidade de movimento e energia antes e depois de três choques: elástico, parcialmente elástico e com os carrinhos grudados. Depois calcula quanto da energia cinética virou som, calor e deformação. O trilho não tem atrito e o choque é instantâneo.',
  },
  abas: [
    { id: 'bater', rotulo: 'Bater', relogio, mostrar: ver },
    { id: 'separar', rotulo: 'Separar', relogio, mostrar: ver },
    { id: 'desafio', rotulo: 'Desafio', relogio, mostrar: ver },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; e = inicial(); r.voltar(); r.pausar(); if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => { e = inicial(); bancada = 'bater'; palco.marcar('vetores'); [p1, p2].forEach((p) => p.reiniciar()); trilha.reiniciar(); if (aba === 'desafio') trilha.abrir(); },
});
const r = palco.relogio;
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); r.pausar(); r.voltar(); palco.atualizar(); };
const soltar = () => { r.voltar(); if (semMovimento()) r.irPara(relogio.duracao); else r.tocar(); };
const K = 80;
const X = (x: number) => 140 + x * K;
const TRILHO = 300;
const fundo = svg('g');
palco.mundo.append(fundo);
const alcas = ([['v1', 'Velocidade do carrinho A', A0], ['v2', 'Velocidade do carrinho B', B0]] as const).map(([k, rotulo, x0]) => {
  const g = svg('g', {}, svg('circle', { r: 12, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('circle', { class: 'pega', r: 28 }));
  const por = (v: number) => mudar({ [k]: limitar(Math.round(v * 2) / 2, -4, 4) });
  const rotular = arrastavel(palco.cena, g, { rotulo, aoArrastar: (p) => por((p.x - X(x0)) / 34), aoMover: (dx, dy) => por(e[k] + (dx - dy) * 0.5) });
  palco.mundo.append(g);
  return { g, k, x0, rotulo, rotular };
});

function controles(c: Cena) {
  const m1 = deslizante('Massa de A', { min: 0.5, max: 6, passo: 0.5 }, (v) => `${num(v, 1)} kg`, (v) => mudar({ m1: v }));
  const m2 = deslizante('Massa de B', { min: 0.5, max: 6, passo: 0.5 }, (v) => `${num(v, 1)} kg`, (v) => mudar({ m2: v }));
  const v1 = deslizante('Velocidade de A', { min: -4, max: 4, passo: 0.5 }, (v) => `${num(v, 1)} m/s`, (v) => mudar({ v1: v }));
  const v2 = deslizante('Velocidade de B', { min: -4, max: 4, passo: 0.5 }, (v) => `${num(v, 1)} m/s`, (v) => mudar({ v2: v }));
  const el = deslizante('Elasticidade do choque', { min: 0, max: 1, passo: 0.1 }, (v) => (v === 1 ? 'elástico' : v === 0 ? 'grudam' : num(v, 1)), (v) => mudar({ e: v }));
  const en = deslizante('Energia da mola', { min: 5, max: 60, passo: 5 }, (v) => `${v} J`, (v) => mudar({ energia: v }));
  return { nos: c === 'bater' ? [m1.caixa, v1.caixa, m2.caixa, v2.caixa, el.caixa, botao('Soltar os carrinhos', soltar)] : [m1.caixa, m2.caixa, en.caixa, botao('Soltar a mola', soltar)], atualizar() { m1.definir(e.m1); m2.definir(e.m2); v1.definir(e.v1); v2.definir(e.v2); el.definir(e.e); en.definir(e.energia); } };
}
const cs = [controles('bater'), controles('separar'), controles('bater'), controles('separar')];
palco.painel('bater').append(...cs[0].nos);
palco.painel('separar').append(...cs[1].nos);
const p1 = previsao({ pergunta: 'Um carrinho a 3 m/s bate em outro igual, parado, num choque elástico. Depois…', opcoes: ['os dois andam a 1,5 m/s', 'o primeiro para e o segundo anda a 3 m/s', 'o primeiro volta a 3 m/s'], certa: 1, explicacao: 'Com massas iguais e choque elástico, eles trocam as velocidades. É o que acontece em bolas de bilhar de frente.' }, () => { mudar({ m1: 2, m2: 2, v1: 3, v2: 0, e: 1 }); soltar(); }, 'Soltar os carrinhos');
const p2 = previsao({ pergunta: 'Uma mola separa A, de 1 kg, e B, de 4 kg. Quem sai mais rápido?', opcoes: ['A', 'B', 'Saem com a mesma velocidade'], certa: 0, explicacao: 'A quantidade de movimento total continua zero: 1 · v₁ = 4 · v₂. A sai 4 vezes mais rápido.' }, () => { mudar({ m1: 1, m2: 4, energia: 10 }); palco.marcar('quantidade'); soltar(); }, 'Soltar a mola');
palco.rodape('bater').append(p1.caixa);
palco.rodape('separar').append(p2.caixa);

const em = (c: Cena, parte: Partial<typeof e>) => () => { bancada = c; e = { ...inicial(), ...parte }; r.pausar(); r.voltar(); palco.atualizar(); };
const saida = () => depois(e.m1, e.v1, e.m2, e.v2, e.e);
const bate = () => { const t = choque(A0, B0, e.m1, e.v1, e.m2, e.v2); return t !== null && t < 6; };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Com B parado e choque elástico, faça A parar completamente depois da batida.', explicacao: 'Isso só acontece quando as massas são iguais.', conferir: () => bate() && e.v2 === 0 && e.e === 1 && Math.abs(saida()[0]) < 1e-6 && e.v1 > 0, preparar: em('bater', { m1: 4, m2: 2, v1: 3, v2: 0 }) },
  { enunciado: 'Os carrinhos vão grudar. Ajuste para os dois ficarem parados depois do choque.', explicacao: 'As quantidades de movimento precisam ser opostas: m₁v₁ = −m₂v₂.', conferir: () => bate() && e.e === 0 && Math.abs(e.m1 * e.v1 + e.m2 * e.v2) < 1e-6, preparar: em('bater', { m1: 3, v1: 2, m2: 1, v2: -1, e: 0 }) },
  { enunciado: 'Faça A bater e voltar para trás em um choque elástico, com B parado no começo.', explicacao: 'Quando A é mais leve que B, ele volta.', conferir: () => bate() && e.e === 1 && e.v2 === 0 && e.v1 > 0 && saida()[0] < -0.01, preparar: em('bater', { m1: 4, m2: 2, v1: 2, v2: 0 }) },
  { enunciado: 'Em que choque se perde mais energia cinética?', opcoes: ['No elástico', 'Quando os corpos grudam', 'É igual em todos'], certa: 1, explicacao: 'Na colisão perfeitamente inelástica, a perda é a maior possível. A quantidade de movimento se conserva do mesmo jeito.', preparar: em('bater', { e: 0 }) },
  { enunciado: 'Na separação, faça A sair com o triplo da velocidade de B.', explicacao: 'Para as quantidades de movimento se anularem, B precisa ter o triplo da massa de A.', conferir: () => Math.abs(e.m2 / e.m1 - 3) < 1e-6, preparar: em('separar', { m1: 2, m2: 2 }) },
]));
palco.painel('desafio').append(trilha.caixa, ...cs[2].nos, ...cs[3].nos);

const CORES = ['#1c7ed6', '#e8590c'];
const carrinho = (x: number, m: number, i: number, amassado: boolean) => {
  const l = largura(m) * K;
  const h = 34 + m * 7;
  return `<g transform="translate(${X(x)} ${TRILHO})"><rect x="${-l / 2}" y="${-h - 12}" width="${l}" height="${h}" rx="8" fill="${CORES[i]}" stroke="#14182b" stroke-width="4"/>${amassado ? `<path d="M${i ? -l / 2 : l / 2} ${-h * 0.8}l${i ? 9 : -9} ${h * 0.2}l${i ? -9 : 9} ${h * 0.2}l${i ? 9 : -9} ${h * 0.2}" fill="none" stroke="#14182b" stroke-width="4"/>` : ''}<circle cx="${-l / 3.4}" cy="-7" r="8" fill="#14182b"/><circle cx="${l / 3.4}" cy="-7" r="8" fill="#14182b"/>${letra('AB'[i], 0, -h / 2 - 12, 22, '#fff')}${letra(`${num(m, 1)} kg`, 0, -h / 2 + 8, 16, '#fff')}</g>`;
};
function desenhar({ aba: tela, tempo: t, mostrar }: Quadro<Tela>) {
  aba = tela;
  const qual = cenaAtual();
  const { m1, m2 } = e;
  let v: [number, number] = [e.v1, e.v2];
  let x: [number, number] = [A0 + e.v1 * t, B0 + e.v2 * t];
  let bateu = false;
  const antes: [number, number] = qual === 'bater' ? [e.v1, e.v2] : [0, 0];
  let final: [number, number] = antes;
  if (qual === 'bater') {
    const tc = choque(A0, B0, m1, e.v1, m2, e.v2);
    if (tc !== null) {
      final = saida();
      if (t >= tc) { bateu = true; v = final; x = [A0 + e.v1 * tc + v[0] * (t - tc), B0 + e.v2 * tc + v[1] * (t - tc)]; }
    }
  } else {
    final = explosao(m1, m2, e.energia);
    const meio = 4.5;
    const [xa, xb] = [meio - largura(m1) / 2 - 0.12, meio + largura(m2) / 2 + 0.12];
    bateu = t > 0;
    v = bateu ? final : [0, 0];
    x = [xa + v[0] * t, xb + v[1] * t];
  }
  const Q = [m1 * v[0], m2 * v[1]];
  const total = Q[0] + Q[1];
  const Ka = cinetica(m1, antes[0]) + cinetica(m2, antes[1]);
  const Kd = cinetica(m1, final[0]) + cinetica(m2, final[1]);
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3ecf7"/><rect x="-2000" y="${TRILHO}" width="5000" height="14" fill="#868e96"/><rect x="-2000" y="${TRILHO + 14}" width="5000" height="2000" fill="#cfd8e6"/>${Array.from({ length: 10 }, (_, i) => `<path d="M${X(i)} ${TRILHO + 14}v12" stroke="#495057" stroke-width="3"/>${letra(String(i), X(i), TRILHO + 46, 18, '#495057')}`).join('')}${letra('posição (m)', 500, TRILHO + 70, 17, '#495057')}`;
  s += carrinho(x[0], m1, 0, bateu && e.e < 0.5 && qual === 'bater') + carrinho(x[1], m2, 1, bateu && e.e < 0.5 && qual === 'bater');
  if (qual === 'separar' && !bateu) s += `<path d="M${X(4.5) - 10} ${TRILHO - 34}l4-9 6 18 6-18 4 9" fill="none" stroke="#c92a2a" stroke-width="4" stroke-linejoin="round"/>`;
  if (mostrar.has('vetores')) s += [0, 1].map((i) => seta(X(x[i]), TRILHO - 78 - [m1, m2][i] * 7, v[i] * 34, 0, CORES[i], `${t === 0 && qual === 'bater' ? (v[i] < 0 ? '' : '\u00a0\u00a0\u00a0') : ''}${num(v[i], 1)} m/s${t === 0 && qual === 'bater' && v[i] < 0 ? '\u00a0\u00a0\u00a0' : ''}`)).join('');
  if (mostrar.has('cm')) { const c = (m1 * x[0] + m2 * x[1]) / (m1 + m2); s += `<path d="M${X(c)} ${TRILHO - 4}l-10 20h20z" fill="#7048e8" stroke="#fff" stroke-width="2"/>${letra('centro de massa', limitar(X(c), 215, 785), TRILHO + 98, 17, '#5f3dc4')}`; }
  s += placa(140, 14, 720, 48) + letra(qual === 'bater' ? (choque(A0, B0, m1, e.v1, m2, e.v2) === null ? 'Assim eles não se encontram: mude as velocidades.' : bateu ? `Colisão ${NOME(e.e)}` : 'Antes do choque') : bateu ? 'A mola empurrou os dois, com forças iguais e opostas' : 'Parados, com a mola presa entre eles', 500, 46, 22, '#364fc7');
  let yb = 418;
  if (mostrar.has('quantidade')) {
    // Barras com sinal: para a direita é positivo.
    const esc = 210 / Math.max(6, ...[m1 * antes[0], m2 * antes[1], m1 * final[0], m2 * final[1]].map(Math.abs));
    const alto = 88;
    s += placa(140, yb, 720, alto) + letra('Q = m · v', 156, yb + 28, 18, '#495057', 'start') + `<path d="M510 ${yb + 8}v${alto - 16}" stroke="#14182b" stroke-width="2"/>`
      + ([['A', Q[0], CORES[0]], ['B', Q[1], CORES[1]], ['soma', total, '#7048e8']] as const).map(([n, q, c], i) => `<rect x="${Math.min(510, 510 + q * esc)}" y="${yb + 10 + i * 24}" width="${Math.abs(q * esc)}" height="18" fill="${c}"/>${letra(n, 290, yb + 25 + i * 24, 17, c, 'end')}${letra(`${num(q, 1)} kg·m/s`, 850, yb + 25 + i * 24, 17, c, 'end')}`).join('');
    yb += alto + 8;
  }
  if (mostrar.has('energia')) {
    const alto = 68;
    const esc = 380 / Math.max(1, Ka, Kd);
    s += placa(140, yb, 720, alto) + ([['antes', Ka, true], ['depois', Kd, bateu]] as const).map(([n, q, pode], i) => `${letra(`energia ${n}`, 156, yb + 26 + i * 29, 17, '#495057', 'start')}${pode ? `<rect x="330" y="${yb + 11 + i * 29}" width="${q * esc}" height="19" fill="#2f9e44"/>` : ''}${letra(pode ? `${num(q, 1)} J` : '?', 850, yb + 26 + i * 29, 17, '#1b6b2c', 'end')}`).join('');
  }
  fundo.innerHTML = s;
  for (const { g, k, x0, rotulo, rotular } of alcas) {
    const m = k === 'v1' ? m1 : m2;
    g.setAttribute('display', qual === 'bater' && t === 0 ? 'inline' : 'none');
    g.setAttribute('transform', `translate(${X(x0) + e[k] * 34} ${TRILHO - 78 - m * 7})`);
    rotular(`${rotulo}: ${num(e[k], 1)} metros por segundo. Setas mudam.`);
  }
  cs.forEach((c) => c.atualizar());
  cs[2].nos.forEach((n) => (n.hidden = bancada !== 'bater'));
  cs[3].nos.forEach((n) => (n.hidden = bancada !== 'separar'));
}
palco.marcar('vetores');
palco.iniciar();
r.pausar();
