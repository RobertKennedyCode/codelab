/** Cargas e campo elétrico (Ensino Médio): campo, linhas, potencial e lei de Coulomb. */
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa, seta } from '../laboratorio';
import { limitar, nota, num as numero, previsao } from '../mat8/ui';
import { campo, coulomb, linhas, type Carga } from './calculos';
import './estilo.css';

/** Número com o sinal de menos tipográfico e sem "−0". */
const num = (v: number, casas = 2) => { const t = numero(v, casas); return /^-0(,0*)?$/.test(t) ? t.slice(1) : t.replace('-', '−'); };

type Cena = 'campo' | 'forca';
type Tela = Cena | 'desafio';
const MAX = 5;
const dipolo = (): Carga[] => [{ x: 2.4, y: 2.8, q: 1 }, { x: 4.8, y: 2.8, q: -1 }];
const inicial = () => ({ cargas: dipolo(), sensor: { x: 3.6, y: 1.4 }, q1: 2, q2: -3, r: 0.4 });
let e = inicial();
let aba: Tela = 'campo';
let bancada: Cena = 'campo';
const cenaAtual = (): Cena => (aba === 'desafio' ? bancada : aba);
/** Área útil: 7,2 m por 5 m, com 100 unidades por metro. */
const X = (x: number) => 140 + x * 100;
const Y = (y: number) => 556 - y * 100;
const verC: Array<[string, string]> = [['setas', 'Setas do campo'], ['linhas', 'Linhas de campo'], ['cores', 'Potencial em cores'], ['sensor', 'Sensor']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'campo-eletrico.html',
  titulo: 'Cargas e campo elétrico',
  descricao: 'Cargas positivas e negativas que podem ser arrastadas, com o campo em volta',
  roteiro: {
    objetivo: 'Descrever o campo elétrico de cargas pontuais por setas e linhas, somar campos e relacionar força, carga e distância.',
    perguntas: ['Para onde aponta o campo perto de uma carga positiva? E de uma negativa?', 'Existe algum ponto entre duas cargas iguais em que o campo é zero?', 'Onde as linhas estão mais juntas, o campo é mais forte ou mais fraco?', 'Dobrar a distância divide a força por quanto?'],
    atividade: 'Cada grupo monta uma configuração (duas iguais, duas opostas, quatro em quadrado), desenha no caderno as linhas que espera ver e só então liga "Linhas de campo". Depois usa o sensor em três distâncias de uma carga isolada e confere se E · r² é constante. As cargas são pontuais, estão no vácuo e o desenho é um corte plano.',
  },
  abas: [
    { id: 'campo', rotulo: 'Campo', mostrar: verC },
    { id: 'forca', rotulo: 'Força', mostrar: [['conta', 'Conta da força']] },
    { id: 'desafio', rotulo: 'Desafio', mostrar: [...verC, ['conta', 'Conta da força']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; e = inicial(); if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => { e = inicial(); bancada = 'campo'; palco.marcar('setas'); [p1, p2].forEach((p) => p.reiniciar()); trilha.reiniciar(); if (aba === 'desafio') trilha.abrir(); },
});
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const grade = (v: number) => Math.round(v * 10) / 10;
const dentro = (x: number, y: number) => ({ x: limitar(grade(x), 0.2, 7), y: limitar(grade(y), 0.2, 4.7) });

const fundo = svg('g');
palco.mundo.append(fundo);
const alcas = Array.from({ length: MAX }, (_, i) => {
  const g = svg('g', {}, svg('circle', { class: 'corpo', r: 23, stroke: '#14182b', 'stroke-width': 4 }), svg('path', { class: 'sinal', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round' }), svg('circle', { class: 'pega', r: 32 }));
  const por = (x: number, y: number) => { if (e.cargas[i]) mudar({ cargas: e.cargas.map((c, j) => (j === i ? { ...c, ...dentro(x, y) } : c)) }); };
  const rotular = arrastavel(palco.cena, g, { rotulo: `Carga ${i + 1}`, aoArrastar: (p) => por((p.x - 140) / 100, (556 - p.y) / 100), aoMover: (dx, dy) => por(e.cargas[i].x + dx * 0.1, e.cargas[i].y - dy * 0.1) });
  // Tocar duas vezes ou apertar Delete tira a carga.
  const tirar = () => mudar({ cargas: e.cargas.filter((_, j) => j !== i) });
  g.addEventListener('dblclick', tirar);
  g.addEventListener('keydown', (ev) => { if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); tirar(); } });
  palco.mundo.append(g);
  return { g, rotular };
});
const sensor = svg('g', {}, svg('circle', { r: 15, fill: '#fff3bf', stroke: '#14182b', 'stroke-width': 4 }), svg('path', { d: 'M-7 0H7M0 -7V7', stroke: '#14182b', 'stroke-width': 3 }), svg('circle', { class: 'pega', r: 30 }));
const rotularSensor = arrastavel(palco.cena, sensor, { rotulo: 'Sensor', aoArrastar: (p) => mudar({ sensor: dentro((p.x - 140) / 100, (556 - p.y) / 100) }), aoMover: (dx, dy) => mudar({ sensor: dentro(e.sensor.x + dx * 0.1, e.sensor.y - dy * 0.1) }) });
palco.mundo.append(sensor);

const contagem = nota('');
const contagemD = nota('');
/** Põe a carga nova longe das outras. */
function nova(q: number) {
  if (e.cargas.length >= MAX) return;
  const vagas = [[1.2, 1.2], [6, 1.2], [1.2, 4.2], [6, 4.2], [3.6, 2.8], [3.6, 4.4]].map(([x, y]) => ({ x, y, d: Math.min(9, ...e.cargas.map((c) => Math.hypot(c.x - x, c.y - y))) })).sort((a, b) => b.d - a.d);
  mudar({ cargas: [...e.cargas, { x: vagas[0].x, y: vagas[0].y, q }] });
}
const botoes = () => el('div', { class: 'pilha' }, botao('+ Carga positiva', () => nova(1)), botao('− Carga negativa', () => nova(-1)), botao('Tirar a última', () => mudar({ cargas: e.cargas.slice(0, -1) }), 'opcional'), botao('Limpar', () => mudar({ cargas: [] }), 'opcional'));
const cForca = [0, 1].map(() => {
  const q1 = deslizante('Carga A', { min: -5, max: 5 }, (v) => `${num(v)} µC`, (v) => mudar({ q1: v }));
  const q2 = deslizante('Carga B', { min: -5, max: 5 }, (v) => `${num(v)} µC`, (v) => mudar({ q2: v }));
  const r = deslizante('Distância', { min: 0.1, max: 0.8, passo: 0.05 }, (v) => `${num(v * 100)} cm`, (v) => mudar({ r: v }));
  return { nos: [q1.caixa, q2.caixa, r.caixa], atualizar() { q1.definir(e.q1); q2.definir(e.q2); r.definir(e.r); } };
});
palco.painel('campo').append(botoes(), contagem);
palco.painel('forca').append(...cForca[0].nos);
const p1 = previsao({ pergunta: 'Duas cargas positivas iguais estão lado a lado. No ponto bem no meio delas, o campo elétrico é…', opcoes: ['zero', 'o dobro do de uma só', 'igual ao de uma só'], certa: 0, explicacao: 'Os dois campos têm a mesma intensidade e sentidos opostos: a soma é zero. Mas o potencial ali não é zero.' }, () => { mudar({ cargas: [{ x: 2.4, y: 2.8, q: 1 }, { x: 4.8, y: 2.8, q: 1 }], sensor: { x: 3.6, y: 2.8 } }); palco.marcar('sensor'); }, 'Medir no meio');
const p2 = previsao({ pergunta: 'A distância entre as cargas passa de 40 cm para 20 cm. A força fica…', opcoes: ['2 vezes maior', '4 vezes maior', '2 vezes menor'], certa: 1, explicacao: 'A força depende do quadrado da distância: metade da distância, 4 vezes a força.' }, () => { mudar({ r: 0.2 }); palco.marcar('conta'); }, 'Aproximar');
palco.rodape('campo').append(p1.caixa);
palco.rodape('forca').append(p2.caixa);

const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; if (c === 'campo') palco.marcar('sensor'); palco.atualizar(); };
const noSensor = () => campo(e.cargas, e.sensor.x, e.sensor.y);
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Há duas cargas positivas iguais. Leve o sensor a um ponto em que o campo seja zero.', explicacao: 'No meio do segmento entre elas, os dois campos se anulam.', conferir: () => e.cargas.length === 2 && e.cargas.every((c) => c.q > 0) && noSensor().e < 0.05, preparar: em('campo', { cargas: [{ x: 1.8, y: 2, q: 1 }, { x: 5, y: 3.6, q: 1 }], sensor: { x: 6, y: 1 } }) },
  { enunciado: 'Com uma carga positiva e uma negativa, leve o sensor a um ponto de potencial zero.', explicacao: 'Todos os pontos à mesma distância das duas cargas têm potencial zero.', conferir: () => e.cargas.length === 2 && e.cargas[0].q + e.cargas[1].q === 0 && Math.abs(noSensor().v) < 0.05, preparar: em('campo', { sensor: { x: 1, y: 1 } }) },
  { enunciado: 'As cargas A (+2 µC) e B (−3 µC) estão a 40 cm. Faça a força entre elas ficar 4 vezes maior, mudando só a distância.', explicacao: 'Metade da distância: 20 cm.', conferir: () => e.q1 === 2 && e.q2 === -3 && Math.abs(e.r - 0.2) < 0.001, preparar: em('forca') },
  { enunciado: 'Duas linhas de campo podem se cruzar?', opcoes: ['Sim, no meio de duas cargas', 'Não', 'Só com cargas negativas'], certa: 1, explicacao: 'Em cada ponto o campo tem uma direção só. Se duas linhas se cruzassem, haveria duas.', preparar: em('campo') },
  { enunciado: 'Faça as cargas se repelirem com força maior que 1 N.', explicacao: 'Cargas de mesmo sinal se repelem. Quanto maiores as cargas e menor a distância, maior a força.', conferir: () => e.q1 * e.q2 > 0 && coulomb(e.q1, e.q2, e.r) > 1, preparar: em('forca') },
]));
const botoesD = botoes();
palco.painel('desafio').append(trilha.caixa, botoesD, contagemD, ...cForca[1].nos);

/** Cor do potencial: vermelho para positivo e azul para negativo. */
const corDe = (v: number) => { const f = Math.min(1, Math.abs(v) / 14) ** 0.6; const [r, g, b] = v > 0 ? [250, 82, 82] : [51, 124, 232]; return `rgb(${[r, g, b].map((c) => Math.round(255 + (c - 255) * f)).join(',')})`; };
function cenaCampo(ver: ReadonlySet<string>) {
  let s = '<rect x="-2000" y="-2000" width="5000" height="5000" fill="#f8f9ff"/>';
  const c = e.cargas;
  if (ver.has('cores')) for (let i = -4; i < 40; i++) for (let j = -2; j < 25; j++) { const [x, y] = [i * 0.24 - 0.4 + 0.12, j * 0.24 + 0.12]; s += `<rect x="${X(x) - 12.5}" y="${Y(y) - 12.5}" width="25" height="25" fill="${corDe(campo(c, x, y).v)}"/>`; }
  if (ver.has('linhas')) s += linhas(c, { x0: -2.5, x1: 9.7, y0: -1, y1: 6 }).map((l) => {
    const d = l.filter((_, i) => i % 3 === 0 || i === l.length - 1).map((p) => `${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`).join('L');
    // Uma ponta de seta no caminho, no sentido do campo.
    const k = Math.min(l.length - 2, Math.max(1, Math.round(Math.min(l.length * 0.45, 45))));
    if (l.length < 6) return '';
    const f = campo(c, l[k].x, l[k].y);
    const g = (Math.atan2(-f.ey, f.ex) * 180) / Math.PI;
    return `<path d="M${d}" fill="none" stroke="#5f3dc4" stroke-width="2.5" opacity=".8"/><path d="M-8-7L8 0L-8 7z" fill="#5f3dc4" transform="translate(${X(l[k].x)} ${Y(l[k].y)}) rotate(${g})"/>`;
  }).join('');
  if (ver.has('setas') && c.length) for (let i = -3; i < 17; i++) for (let j = 0; j < 10; j++) {
    const [x, y] = [i * 0.6 - 0.0, j * 0.52 + 0.2];
    if (c.some((q) => Math.hypot(q.x - x, q.y - y) < 0.32)) continue;
    const f = campo(c, x, y);
    const g = (Math.atan2(-f.ey, f.ex) * 180) / Math.PI;
    s += `<path d="M-15 0H11M11 0l-9-6M11 0l-9 6" fill="none" stroke="#364fc7" stroke-width="3.500" stroke-linecap="round" opacity="${Math.min(1, 0.12 + f.e / 7).toFixed(2)}" transform="translate(${X(x)} ${Y(y)}) rotate(${g.toFixed(0)})"/>`;
  }
  if (ver.has('sensor')) {
    const f = noSensor();
    const k = Math.min(110, 18 + f.e * 7) / (f.e || 1);
    s += f.e > 0.05 ? seta(X(e.sensor.x), Y(e.sensor.y), f.ex * k, -f.ey * k, '#c92a2a', 'E', 7) : '';
    const ex = X(e.sensor.x) > 640 ? X(e.sensor.x) - 206 : X(e.sensor.x) + 26;
    const ey = limitar(Y(e.sensor.y) + 24, 80, 520);
    s += placa(ex, ey, 180, 62) + letra(`E = ${num(f.e, 1)} N/C`, ex + 90, ey + 26, 19, '#a51111') + letra(`V = ${num(f.v, 1)} V`, ex + 90, ey + 51, 19, '#364fc7');
  }
  s += placa(140, 14, 720, 46) + letra(c.length ? [[1, 'positiva'], [-1, 'negativa']].map(([q, t]) => { const n = c.filter((k) => k.q === q).length; return `${n} ${t}${n === 1 ? '' : 's'}`; }).join(' e ') + ', de 1 nC cada' : 'Ponha uma carga na cena', 500, 45, 21, '#364fc7');
  return s;
}
function cenaForca(ver: ReadonlySet<string>) {
  const { q1, q2, r } = e;
  const F = coulomb(q1, q2, r);
  const meio = (r * 700) / 2;
  const [xa, xb] = [500 - meio, 500 + meio];
  const y = 250;
  const sinal = Math.sign(q1 * q2);
  const c = F ? 26 + 34 * Math.log10(1 + F * 6) : 0;
  const bola = (x: number, q: number, n: string) => `<circle cx="${x}" cy="${y}" r="${20 + Math.abs(q) * 2.5}" fill="${q > 0 ? '#e03131' : q < 0 ? '#1c7ed6' : '#adb5bd'}" stroke="#14182b" stroke-width="4"/>${letra(q > 0 ? '+' : q < 0 ? '−' : '0', x, y + 10, 32, '#fff')}${letra(`${n}: ${num(q)} µC`, x, y + 62, 20)}`;
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#f8f9ff"/><path d="M${xa} ${y + 96}H${xb}M${xa} ${y + 86}v20M${xb} ${y + 86}v20" stroke="#495057" stroke-width="4"/>${letra(`${num(r * 100)} cm`, 500, y + 128, 21)}`;
  // As forças têm o mesmo tamanho nas duas cargas, sempre.
  s += seta(xa, y - 52, -sinal * c, 0, '#7048e8', 'F', 8) + seta(xb, y - 52, sinal * c, 0, '#7048e8', 'F', 8) + bola(xa, q1, 'A') + bola(xb, q2, 'B');
  s += placa(140, 14, 720, 48) + letra(!sinal ? 'Sem carga em um dos corpos, não há força' : sinal > 0 ? 'Sinais iguais: as cargas se repelem' : 'Sinais opostos: as cargas se atraem', 500, 46, 22, '#364fc7');
  s += placa(140, 420, 720, ver.has('conta') ? 150 : 62) + letra(`F = ${num(F, 2)} N em cada carga`, 500, 460, 25, '#5f3dc4');
  if (ver.has('conta')) s += letra('F = k · |q₁| · |q₂| ÷ d²', 500, 504, 22) + letra(`= 8,99 · 10⁹ · ${num(Math.abs(q1))} · 10⁻⁶ · ${num(Math.abs(q2))} · 10⁻⁶ ÷ ${num(r, 2)}²`, 500, 544, 20, '#495057');
  return s;
}
function desenhar({ aba: tela, mostrar }: Quadro<Tela>) {
  aba = tela;
  const qual = cenaAtual();
  fundo.innerHTML = qual === 'campo' ? cenaCampo(mostrar) : cenaForca(mostrar);
  alcas.forEach(({ g, rotular }, i) => {
    const c = e.cargas[i];
    g.setAttribute('display', c && qual === 'campo' ? 'inline' : 'none');
    if (!c) return;
    g.setAttribute('transform', `translate(${X(c.x)} ${Y(c.y)})`);
    g.querySelector('.corpo')!.setAttribute('fill', c.q > 0 ? '#e03131' : '#1c7ed6');
    g.querySelector('.sinal')!.setAttribute('d', c.q > 0 ? 'M-10 0H10M0 -10V10' : 'M-10 0H10');
    rotular(`Carga ${c.q > 0 ? 'positiva' : 'negativa'} ${i + 1}. Setas movem; Delete tira.`);
  });
  sensor.setAttribute('display', qual === 'campo' && mostrar.has('sensor') ? 'inline' : 'none');
  sensor.setAttribute('transform', `translate(${X(e.sensor.x)} ${Y(e.sensor.y)})`);
  rotularSensor(`Sensor. Campo de ${num(noSensor().e, 1)} newtons por coulomb. Setas movem.`);
  contagem.textContent = contagemD.textContent = e.cargas.length >= MAX ? `Limite de ${MAX} cargas. Toque duas vezes em uma para tirar.` : 'Arraste as cargas. Toque duas vezes em uma para tirar.';
  cForca.forEach((c) => c.atualizar());
  for (const n of [botoesD, contagemD]) n.hidden = bancada !== 'campo';
  cForca[1].nos.forEach((n) => (n.hidden = bancada !== 'forca'));
}
palco.marcar('setas');
palco.iniciar();
