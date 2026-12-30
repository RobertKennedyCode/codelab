/** Som e efeito Doppler (Ensino Médio): ondas sonoras, fonte em movimento e nível sonoro. */
import { botao } from '../../base/controles';
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { limitar, lista, num, previsao } from '../mat8/ui';
import { sorteio } from '../genes/calculos';
import { dentroDoCone, deslocamento, doppler, exposicao, lambda, nivel, pressao, V_SOM } from './calculos';
import './estilo.css';

type Cena = 'onda' | 'doppler' | 'nivel';
type Tela = Cena | 'desafio';
const FONTES = { conversa: ['Conversa', 60], liquidificador: ['Liquidificador', 88], caixa: ['Caixa de som', 105], britadeira: ['Britadeira', 112] } as const;
type Fonte = keyof typeof FONTES;
const inicial = () => ({ f: 440, amp: 0.6, vf: 34, sirene: 700, fonte: 'caixa' as Fonte, d: 2 });
let e = inicial();
let aba: Tela = 'onda';
let bancada: Cena = 'onda';
const relOnda = { duracao: 1e6, porSegundo: 1, passo: 0.1 };
const relDop = { duracao: 8, porSegundo: 1, passo: 0.5 };
const palco = montarPalco<Tela>(document.body, {
  pagina: 'som.html',
  titulo: 'Som e efeito Doppler',
  descricao: 'Partículas do ar em vibração, ambulância com ondas em volta e medidor de decibéis',
  roteiro: {
    objetivo: 'Descrever o som como onda de pressão, explicar o efeito Doppler e avaliar os riscos do ruído pelo nível em decibéis.',
    perguntas: ['As partículas do ar viajam junto com o som?', 'O que muda para quem está dentro da ambulância?', 'Por que se ouve o estrondo só depois que o avião supersônico passa?', 'Se 60 dB viram 70 dB, quantas vezes a intensidade aumentou?'],
    atividade: 'A turma grava com o celular uma buzina ou um tom tocado por alguém que passa correndo ou de bicicleta em local seguro, longe do trânsito, e compara o agudo da chegada com o grave da partida. Depois usa um aplicativo de decibéis para mapear o ruído da escola e propõe melhorias. O som viaja a 340 m/s, e as ondas aparecem muito mais lentas do que são. O Doppler vale para quem está na linha do movimento. Os níveis das fontes são aproximados, medidos a 1 m, em lugar aberto e sem ecos. Os limites de tempo são os da NR-15 para o trabalho; o ideal para lazer é bem menos.',
  },
  abas: [
    { id: 'onda', rotulo: 'Onda sonora', relogio: relOnda, mostrar: [['pressao', 'Gráfico da pressão'], ['uma', 'Seguir uma partícula'], ['dados', 'Comprimento de onda']] },
    { id: 'doppler', rotulo: 'Efeito Doppler', relogio: relDop, mostrar: [['ouvida', 'Frequência ouvida'], ['conta', 'Cálculo']] },
    { id: 'nivel', rotulo: 'Decibéis', relogio: relOnda, mostrar: [['limite', 'Tempo seguro'], ['grafico', 'Gráfico da distância']] },
    { id: 'desafio', rotulo: 'Desafio', relogio: relOnda, mostrar: [['dados', 'Comprimento de onda'], ['ouvida', 'Frequência ouvida'], ['limite', 'Tempo seguro']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); if (!semMovimento()) palco.relogio.tocar(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'onda';
    palco.marcar('pressao');
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
    if (!semMovimento()) palco.relogio.tocar();
  },
});
const r = palco.relogio;
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const passar = (parte: Partial<typeof e> = {}) => { Object.assign(e, parte); r.voltar(); if (semMovimento()) r.irPara(3); else r.tocar(); };

/* ---------- Tons, baixinhos, só quando a pessoa pede ---------- */
let audio: AudioContext | undefined;
/** Toca as frequências em sequência; a passagem de uma para outra é gradual. */
function tocar(fs: number[]) {
  audio ??= new AudioContext();
  const [o, g] = [audio.createOscillator(), audio.createGain()];
  const t0 = audio.currentTime + 0.03;
  const fim = t0 + fs.length * 0.9;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(0.08, t0 + 0.08);
  g.gain.setValueAtTime(0.08, fim - 0.1);
  g.gain.linearRampToValueAtTime(0, fim);
  fs.forEach((f, i) => { o.frequency.setValueAtTime(f, t0 + i * 0.9 + (i ? 0.12 : 0)); if (i + 1 < fs.length) o.frequency.setValueAtTime(f, t0 + (i + 1) * 0.9 - 0.12); });
  o.connect(g).connect(audio.destination);
  o.start(t0);
  o.stop(fim);
}

const fundo = svg('g');
const pessoa = svg('g', {}, svg('circle', { r: 30, class: 'pega' }));
palco.mundo.append(fundo, pessoa);
const PX = (d: number) => 230 + (Math.log2(d) / 5) * 600; // 1 a 32 m
const andar = (d: number) => mudar({ d: limitar(Math.round(d), 1, 32) });
const rotular = arrastavel(palco.cena, pessoa, { rotulo: 'Ouvinte', aoArrastar: (p) => andar(2 ** (((p.x - 230) / 600) * 5)), aoMover: (dx, dy) => andar(e.d + dx - dy) });
const acaso = sorteio(5);
const AR = Array.from({ length: 560 }, () => [acaso(), acaso()]);
const base = '<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3ecf7"/>';
const orelha = (x: number, y: number, cor: string) => `<g transform="translate(${x} ${y})"><path d="M-26 62q0-34 26-34t26 34z" fill="${cor}" stroke="#14182b" stroke-width="3"/><circle r="25" fill="#e8b48a" stroke="#14182b" stroke-width="3"/><path d="M-25-4Q-22-28 0-28T25-4Q12-16-25-4z" fill="#3b2415"/><circle cx="-8" cy="3" r="2.500"/><circle cx="8" cy="3" r="2.500"/><path d="M-7 12q7 6 14 0" fill="none" stroke="#14182b" stroke-width="2.500"/></g>`;

function cenaOnda(t: number, ver: ReadonlySet<string>) {
  const [x0, x1, y0, h] = [230, 860, 70, 210];
  // λ na tela proporcional ao λ real: 440 Hz ocupam 190 px.
  const L = (190 * 440) / e.f;
  const k = (2 * Math.PI) / L;
  const w = 2 * Math.PI * 0.7 * (e.f / 440);
  const A = Math.min(13, L * 0.155) * e.amp;
  const desvio = (x: number) => A * deslocamento(k * (x - x0) - w * t);
  let s = base + `<rect x="${x0 - 8}" y="${y0 - 10}" width="${x1 - x0 + 12}" height="${h + 20}" rx="8" fill="#fff" stroke="#495057" stroke-width="4"/>`;
  for (const [ax, ay] of AR) { const x = x0 + ax * (x1 - x0 - 14) + 4; const y = y0 + ay * h; s += `<circle cx="${(x + desvio(x)).toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#1864ab"/>`; }
  if (ver.has('uma')) { const x = 560; s += `<path d="M${x - A} ${y0 + 106}h${2 * A}" stroke="#c92a2a" stroke-width="4"/><circle cx="${x + desvio(x)}" cy="${y0 + 106}" r="10" fill="#e03131" stroke="#fff" stroke-width="3"/>`; }
  const m = desvio(x0);
  s += `<rect x="146" y="${y0 + 14}" width="52" height="${h - 28}" rx="8" fill="#495057" stroke="#14182b" stroke-width="4"/><path d="M${198 + m} ${y0 + 62}v${h - 124}l${20} 34v${-(h - 56)}z" fill="#adb5bd" stroke="#14182b" stroke-width="4" stroke-linejoin="round"/>`;
  if (ver.has('pressao')) {
    const yb = 400;
    s += placa(140, 308, 724, 186) + `<path d="M${x0} ${yb}H${x1 - 6}" stroke="#868e96" stroke-width="3" stroke-dasharray="7 6"/><polyline points="${Array.from({ length: 316 }, (_, i) => x0 + i * 1.97).map((x) => `${x.toFixed(1)},${(yb - 62 * e.amp * pressao(k * (x - x0) - w * t)).toFixed(1)}`).join(' ')}" fill="none" stroke="#c92a2a" stroke-width="5"/>${letra('mais', 186, 348, 19)}${letra('pressão', 186, 406, 20)}${letra('menos', 186, 468, 19)}`;
  }
  return s + placa(140, 510, 724, 62) + letra(ver.has('dados') ? `λ = v ÷ f = 340 ÷ ${e.f} = ${num(lambda(e.f), 2)} m` : `${e.f} Hz: ${e.f < 300 ? 'som grave' : e.f > 900 ? 'som agudo' : 'som médio'}, ${e.amp < 0.4 ? 'fraco' : e.amp > 0.7 ? 'forte' : 'nem fraco nem forte'}`, 502, 549, 24, '#364fc7');
}
const C = 100; // velocidade do som na tela, em pixels por segundo
function cenaDoppler(t: number, ver: ReadonlySet<string>) {
  const M = e.vf / V_SOM;
  const y = 300;
  const xDe = (tt: number) => 500 + M * C * (tt - 4);
  const x = xDe(t);
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3ecf7"/><rect x="-2000" y="342" width="5000" height="70" fill="#868e96"/><path d="M-2000 378H3000" stroke="#fff" stroke-width="5" stroke-dasharray="34 26"/>`;
  for (let te = -6; te <= t; te += 0.4) { const raio = (t - te) * C; if (raio < 900) s += `<circle cx="${xDe(te).toFixed(1)}" cy="${y}" r="${raio.toFixed(1)}" fill="none" stroke="#c92a2a" stroke-width="3" opacity="${Math.max(0.12, 0.75 - raio / 900)}"/>`; }
  const supersonico = M > 1;
  if (supersonico) { const a = Math.asin(1 / M); s += `<path d="M${x} ${y}l${-900 * Math.cos(a)} ${-900 * Math.sin(a)}M${x} ${y}l${-900 * Math.cos(a)} ${900 * Math.sin(a)}" stroke="#5f3dc4" stroke-width="5"/>`; }
  s += supersonico || M === 1 ? `<path d="M${x + 62} ${y}l-34-12h-60l-22-26h-14l8 26-12 12 12 12h88z" fill="#ced4da" stroke="#14182b" stroke-width="4" stroke-linejoin="round"/>` : `<g transform="translate(${x} ${y})"><path d="M-58-22h78l26 24h14v34H-58z" fill="#fff" stroke="#14182b" stroke-width="4" stroke-linejoin="round"/><path d="M22-14l16 16H22z" fill="#a5d8ff" stroke="#14182b" stroke-width="2"/><path d="M-24-12v24m-12-12h24" stroke="#e03131" stroke-width="8"/><rect x="-10" y="-34" width="22" height="12" rx="3" fill="${Math.floor(t * 4) % 2 ? '#e03131' : '#1c7ed6'}" stroke="#14182b" stroke-width="2"/><circle cx="-34" cy="38" r="12" fill="#343a40" stroke="#14182b" stroke-width="3"/><circle cx="34" cy="38" r="12" fill="#343a40" stroke="#14182b" stroke-width="3"/></g>`;
  s += orelha(190, 200, '#2b8a3e') + orelha(810, 200, '#e8590c');
  // Vale a posição: quem tem a fonte vindo ouve mais agudo.
  for (const [px, cor] of [[190, '#2b8a3e'], [810, '#a33407']] as const) {
    const vindo = px > x;
    const f = dentroDoCone(M, x - px, 100) ? doppler(e.sirene, e.vf, vindo ? 1 : -1) : Infinity;
    const texto = !Number.isFinite(f) ? 'ainda não ouve nada' : M === 0 ? 'fonte parada' : vindo ? 'aproxima: mais agudo' : 'afasta: mais grave';
    s += placa(px - (px < 500 ? 50 : 200), 88, 250, ver.has('ouvida') ? 72 : 44) + letra(texto, px + (px < 500 ? 75 : -75), 118, 20, cor) + (ver.has('ouvida') ? letra(Number.isFinite(f) ? `${num(f, 0)} Hz` : '—', px + (px < 500 ? 75 : -75), 147, 22) : '');
  }
  s += placa(140, 440, 720, 52) + letra(`fonte: ${e.sirene} Hz a ${num(e.vf * 3.6, 0)} km/h${supersonico ? ', mais rápida que o som' : M === 1 ? ', na velocidade do som' : ''}`, 500, 474, 22);
  if (ver.has('conta')) s += placa(140, 506, 720, 74) + letra("f' = f · 340 ÷ (340 − v) na aproximação", 500, 537, 20, '#364fc7') + letra("f' = f · 340 ÷ (340 + v) no afastamento", 500, 565, 20, '#364fc7');
  return s;
}
const horas = (h: number) => (h === 0 ? 'não ficar sem protetor' : h === Infinity ? 'abaixo do limite de 85 dB' : h >= 1 ? `até ${num(h, 1)} h por dia` : `até ${num(h * 60, 0)} min por dia`);
function cenaNivel(t: number, ver: ReadonlySet<string>) {
  const [nome, l1] = FONTES[e.fonte];
  const L = nivel(l1, e.d);
  const cor = L >= 85 ? '#c92a2a' : L >= 70 ? '#b35c00' : '#2b8a3e';
  const y = 380;
  let s = base + `<rect x="-2000" y="442" width="5000" height="2000" fill="#b9c6d8"/>`;
  for (let i = 0; i < 9; i++) { const raio = ((t * 90 + i * 80) % 720) + 20; s += `<path d="M${180 + raio * 0.8} ${y - raio * 0.6}A${raio} ${raio} 0 0 1 ${180 + raio * 0.8} ${Math.min(442, y + raio * 0.6)}" fill="none" stroke="#364fc7" stroke-width="${Math.max(1, 7 - raio / 110)}" opacity="${Math.max(0.1, 0.9 - raio / 720)}"/>`; }
  s += `<rect x="142" y="${y - 58}" width="62" height="120" rx="8" fill="#343a40" stroke="#14182b" stroke-width="4"/><circle cx="173" cy="${y - 24}" r="13" fill="#adb5bd"/><circle cx="173" cy="${y + 24}" r="${22 + Math.sin(t * 18) * 1.5}" fill="#adb5bd" stroke="#14182b" stroke-width="3"/>${letra(nome, 142, y + 96, 21, '#14182b', 'start')}`;
  s += orelha(PX(e.d), y, '#1864ab') + letra(`${e.d} m`, PX(e.d), y + 96, 22) + `<path d="M${PX(1)} ${y + 116}H${PX(32)}" stroke="#495057" stroke-width="3"/>${[1, 2, 4, 8, 16, 32].map((d) => `<path d="M${PX(d)} ${y + 110}v12" stroke="#495057" stroke-width="3"/>${letra(String(d), PX(d), y + 143, 19, '#495057')}`).join('')}`;
  s += placa(140, 24, 300, ver.has('limite') ? 122 : 86) + letra(`${num(L, 0)} dB`, 290, 82, 48, cor) + (ver.has('limite') ? letra(horas(exposicao(L)), 290, 126, 20) : '');
  if (ver.has('grafico')) {
    const [x0, yb, l, h] = [560, 250, 286, 190];
    const p = (d: number) => `${(x0 + ((d - 1) / 31) * l).toFixed(1)},${(yb - ((nivel(l1, d) - 20) / 100) * h).toFixed(1)}`;
    s += placa(480, 24, 380, 286) + `<path d="M${x0} ${yb - h}V${yb}H${x0 + l}" fill="none" stroke="#14182b" stroke-width="3"/><path d="M${x0} ${yb - 0.65 * h}h${l}" stroke="#c92a2a" stroke-width="2.500" stroke-dasharray="8 6"/>${letra('85 dB', x0 - 8, yb - 0.65 * h + 7, 19, '#c92a2a', 'end')}<polyline points="${Array.from({ length: 94 }, (_, i) => p(1 + i / 3)).join(' ')}" fill="none" stroke="#364fc7" stroke-width="5"/><circle cx="${p(e.d).split(',')[0]}" cy="${p(e.d).split(',')[1]}" r="9" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>${letra('1', x0, yb + 24, 19)}${letra('32', x0 + l - 8, yb + 24, 19)}${letra('distância (m)', x0 + l / 2, yb + 46, 19, '#495057')}`;
  }
  return s;
}

/* ---------- Controles ---------- */
const ctrlOnda = () => {
  const f = deslizante('Frequência', { min: 110, max: 1760, passo: 10 }, (v) => `${v} Hz`, (v) => mudar({ f: v }));
  const a = deslizante('Amplitude', { min: 0.2, max: 1, passo: 0.1 }, (v) => `${num(v * 100, 0)}%`, (amp) => mudar({ amp }));
  return { nos: [f.caixa, a.caixa], atualizar() { f.definir(e.f); a.definir(e.amp); } };
};
const ctrlDop = () => {
  const v = deslizante('Velocidade da fonte', { min: 0, max: 510, passo: 17 }, (x) => `${x} m/s`, (vf) => passar({ vf }));
  const f = deslizante('Frequência da fonte', { min: 400, max: 1000, passo: 50 }, (x) => `${x} Hz`, (sirene) => mudar({ sirene }));
  return { nos: [v.caixa, f.caixa], atualizar() { v.definir(e.vf); f.definir(e.sirene); } };
};
const ctrlNiv = () => {
  const f = lista('Fonte do som', (Object.keys(FONTES) as Fonte[]).map((k) => [k, FONTES[k][0]] as [Fonte, string]), (fonte) => mudar({ fonte }));
  const d = deslizante('Distância', { min: 1, max: 32 }, (x) => `${x} m`, andar);
  return { nos: [f.caixa, d.caixa], atualizar() { f.definir(e.fonte); d.definir(e.d); } };
};
const [o1, o2, d1, d2, n1, n2] = [ctrlOnda(), ctrlOnda(), ctrlDop(), ctrlDop(), ctrlNiv(), ctrlNiv()];
palco.painel('onda').append(...o1.nos, botao('Ouvir este tom', () => tocar([e.f])));
palco.painel('doppler').append(...d1.nos, botao('Passar de novo', () => passar(), 'opcional'), botao('Ouvir a passagem', () => tocar([Math.min(4000, doppler(e.sirene, Math.min(e.vf, 270), 1)), doppler(e.sirene, e.vf, -1)])));
palco.painel('nivel').append(...n1.nos);
const previsoes = [
  previsao({ pergunta: 'Quando o som passa, o que faz cada partícula do ar?', opcoes: ['Viaja da caixa até o ouvido', 'Vai e volta em torno do mesmo lugar', 'Sobe e desce'], certa: 1, explicacao: 'O que viaja é a região comprimida. A partícula vibra na mesma direção em que o som anda: é uma onda longitudinal.' }, () => { mudar({ f: 300, amp: 1 }); palco.marcar('uma'); }),
  previsao({ pergunta: 'A ambulância passa por você. O que acontece com o tom da sirene?', opcoes: ['Fica mais agudo ao passar', 'Fica mais grave ao passar', 'Não muda'], certa: 1, explicacao: 'Na chegada, as ondas ficam espremidas e o som é mais agudo. Na partida, ficam espaçadas e ele cai para o grave. A sirene em si não mudou.' }, () => { palco.marcar('ouvida'); passar({ vf: 68, sirene: 700 }); }),
  previsao({ pergunta: 'Você dobra a distância até a caixa de som. O nível em decibéis…', opcoes: ['cai à metade', 'cai cerca de 6 dB', 'não muda'], certa: 1, explicacao: 'A energia se espalha por uma área quatro vezes maior: a intensidade cai a um quarto, o que dá 6 dB a menos.' }, () => { mudar({ fonte: 'caixa', d: 4 }); palco.marcar('grafico'); }),
];
(['onda', 'doppler', 'nivel'] as const).forEach((id, i) => palco.rodape(id).append(previsoes[i].caixa));
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; r.pausar(); r.configurar(c === 'doppler' ? relDop : relOnda); if (!semMovimento()) r.tocar(); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Ajuste a frequência para que o comprimento de onda seja de 1 m.', explicacao: 'f = v ÷ λ = 340 ÷ 1 = 340 Hz.', conferir: () => e.f === 340, preparar: em('onda') },
  { enunciado: 'Com a fonte em 700 Hz, faça quem está à frente ouvir mais de 1 000 Hz, sem passar da velocidade do som.', explicacao: 'É preciso v > 102 m/s: com 119 m/s, f\' = 700 · 340 ÷ 221 ≈ 1 077 Hz.', conferir: () => e.sirene === 700 && e.vf < V_SOM && doppler(700, e.vf, 1) > 1000, preparar: em('doppler') },
  { enunciado: 'Ache a menor distância da britadeira em que o ruído fica abaixo de 85 dB.', explicacao: 'A 1 m são 112 dB. A 23 m ela perde 27,2 dB e chega a 84,8 dB.', conferir: () => e.fonte === 'britadeira' && e.d === 23, preparar: em('nivel', { fonte: 'britadeira', d: 1 }) },
  { enunciado: 'De 60 dB para 80 dB, a intensidade do som aumenta…', opcoes: ['20 vezes', '100 vezes', '2 vezes'], certa: 1, explicacao: 'Cada 10 dB multiplicam a intensidade por 10. Com 20 dB, 10 × 10 = 100.', preparar: em('nivel', { fonte: 'conversa', d: 1 }) },
  { enunciado: 'O morcego se orienta com sons acima de 20 000 Hz, que são…', opcoes: ['infrassons', 'ultrassons', 'ecos'], certa: 1, explicacao: 'O ouvido humano vai de cerca de 20 a 20 000 Hz. Acima disso, é ultrassom.', preparar: em('onda', { f: 1760 }) },
]));
palco.painel('desafio').append(trilha.caixa, ...o2.nos, ...d2.nos, ...n2.nos);

function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena: Cena = tela === 'desafio' ? bancada : tela;
  fundo.innerHTML = cena === 'onda' ? cenaOnda(tempo, mostrar) : cena === 'doppler' ? cenaDoppler(tempo, mostrar) : cenaNivel(tempo, mostrar);
  pessoa.setAttribute('display', cena === 'nivel' ? 'inline' : 'none');
  pessoa.setAttribute('transform', `translate(${PX(e.d)} 380)`);
  rotular(`Ouvinte a ${e.d} metros. Setas mudam.`);
  for (const c of [o1, o2, d1, d2, n1, n2]) c.atualizar();
  ([[o2, 'onda'], [d2, 'doppler'], [n2, 'nivel']] as const).forEach(([c, id]) => c.nos.forEach((n) => (n.hidden = bancada !== id)));
}
palco.marcar('pressao');
palco.iniciar();
if (!semMovimento()) r.tocar();
