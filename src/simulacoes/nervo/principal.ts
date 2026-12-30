/** Impulso nervoso (Ensino Médio): potencial de ação, condução com mielina e sinapse. */
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { lista, num, previsao } from '../mat8/ui';
import { disparos, fase, JANELA, LIMIAR, potencial, REPOUSO, tempoDe, VELOCIDADE } from './calculos';
import './estilo.css';

type Cena = 'acao' | 'conducao' | 'sinapse';
type Tela = Cena | 'desafio';
type Mielina = 'mielina' | 'danificada';
type Caso = 'normal' | 'bloqueio' | 'recaptacao';
const inicial = () => ({ est: 10, m: 1, mielina: 'mielina' as Mielina, caso: 'normal' as Caso });
let e = inicial();
let aba: Tela = 'acao';
let bancada: Cena = 'acao';
const relAcao = { duracao: JANELA, porSegundo: 2.5, passo: 0.5 };
const relCond = { duracao: 500, porSegundo: 60, passo: 5 };
const relSin = { duracao: 10, porSegundo: 1, passo: 0.5 };
const palco = montarPalco<Tela>(document.body, {
  pagina: 'impulso-nervoso.html',
  titulo: 'Impulso nervoso',
  descricao: 'Membrana do neurônio com canais, fibras nervosas e sinapse',
  roteiro: {
    objetivo: 'Explicar como o neurônio gera, conduz e transmite o impulso nervoso e relacionar alterações nesses passos a doenças e medicamentos.',
    perguntas: ['Por que um estímulo fraco não produz resposta nenhuma?', 'Se o pico é sempre igual, como percebemos que uma dor é mais forte?', 'O que a mielina muda na condução?', 'Por que a informação passa em um só sentido na sinapse?'],
    atividade: 'De mãos dadas em roda, a turma passa um aperto de mão adiante e cronometra a volta. Divide o comprimento somado dos braços pelo tempo, estima a velocidade e compara com a da simulação. Depois os grupos explicam, com um esquema, o que muda na esclerose múltipla e na ação de um anestésico. Os valores são típicos de livro e variam entre neurônios. Os canais, íons e vesículas estão fora de escala, e a sinapse aparece muito mais lenta do que é. A velocidade da mielina danificada é só ilustrativa.',
  },
  abas: [
    { id: 'acao', rotulo: 'Potencial de ação', relogio: relAcao, mostrar: [['limiar', 'Limiar'], ['fase', 'Nome da fase'], ['ions', 'Legenda dos íons']], cronometro: (t) => `${t.toFixed(1).replace('.', ',')} ms` },
    { id: 'conducao', rotulo: 'Condução', relogio: relCond, mostrar: [['tempos', 'Tempo de chegada'], ['velocidade', 'Velocidade']], cronometro: (t) => `${t.toFixed(0)} ms` },
    { id: 'sinapse', rotulo: 'Sinapse', relogio: relSin, mostrar: [['nomes', 'Nomes das partes']] },
    { id: 'desafio', rotulo: 'Desafio', relogio: relAcao, mostrar: [['limiar', 'Limiar'], ['fase', 'Nome da fase'], ['tempos', 'Tempo de chegada']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'acao';
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const r = palco.relogio;
const correr = (parte: Partial<typeof e> = {}, fim = r.duracao) => { Object.assign(e, parte); r.voltar(); if (semMovimento()) r.irPara(fim); else r.tocar(); };
const fundo = svg('g');
palco.mundo.append(fundo);
const base = '<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e6f0f7"/>';
const FASE = { 'repouso': 'repouso: −70 mV', 'estímulo': 'estímulo: a membrana reage', 'despolarização': 'despolarização: Na⁺ entra', 'repolarização': 'repolarização: K⁺ sai', 'hiperpolarização': 'hiperpolarização: passou do repouso' };

function cenaAcao(t: number, ver: ReadonlySet<string>) {
  const f = fase(t, e.est);
  const [na, k] = [f === 'despolarização', f === 'repolarização'];
  const yM = 150; // centro da membrana
  const lipidio = (x: number) => `<circle cx="${x}" cy="${yM - 28}" r="8" fill="#f4a259" stroke="#9c5a1a" stroke-width="1.500"/><circle cx="${x}" cy="${yM + 28}" r="8" fill="#f4a259" stroke="#9c5a1a" stroke-width="1.500"/><path d="M${x - 3} ${yM - 20}v18m6-18v18M${x - 3} ${yM + 20}v-18m6 18v-18" stroke="#c98a45" stroke-width="2"/>`;
  const canais: Array<[number, boolean, string, string]> = [[330, na, '#e03131', 'Na⁺'], [500, k, '#5f3dc4', 'K⁺'], [670, na, '#e03131', 'Na⁺']];
  let s = base + `<rect x="-2000" y="${yM}" width="5000" height="116" fill="#fdebd3"/>`;
  for (let i = -30; i < 90; i++) { const x = i * 17 + 8; if (!canais.some(([c]) => Math.abs(c - x) < 32)) s += lipidio(x); }
  s += canais.map(([x, aberto, cor, nome]) => { const a = aberto ? 13 : 1; return `<path d="M${x - a} ${yM - 38}v76h-${20 - a / 2}q-10-38 0-76zM${x + a} ${yM - 38}v76h${20 - a / 2}q10-38 0-76z" fill="${cor}" stroke="#14182b" stroke-width="3"/>${letra(`canal de ${nome}`, x, yM + 62, 19, cor)}`; }).join('');
  const ion = (x: number, y: number, cor: string) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="${cor}" stroke="#fff" stroke-width="2"/>`;
  for (let i = 0; i < 26; i++) s += ion(150 + ((i * 113) % 700) + 4 * Math.sin(t * 2 + i), 60 + ((i * 29) % 38), i % 6 ? '#e03131' : '#7048e8');
  for (let i = 0; i < 22; i++) s += ion(240 + ((i * 131) % 610) + 4 * Math.sin(t * 2 + i), 226 + ((i * 17) % 28), i % 6 ? '#7048e8' : '#e03131');
  if (na) for (const x of [330, 670]) for (let i = 0; i < 4; i++) s += ion(x, yM - 62 + ((t * 5 + i / 4) % 1) * 118, '#e03131');
  if (k) for (let i = 0; i < 4; i++) s += ion(500, yM + 56 - ((t * 3 + i / 4) % 1) * 118, '#7048e8');
  s += letra('fora da célula', 142, 38, 20, '#495057', 'start') + letra('dentro', 142, 258, 20, '#495057', 'start');
  if (ver.has('ions')) s += placa(566, 8, 304, 40) + `<circle cx="596" cy="28" r="9" fill="#e03131"/><circle cx="736" cy="28" r="9" fill="#7048e8"/>${letra('sódio Na⁺', 656, 35, 19)}${letra('potássio K⁺', 804, 35, 19)}`;
  const [x0, y0, l, h] = [225, 540, 620, 220];
  const p = (tt: number, v: number) => `${(x0 + (tt / JANELA) * l).toFixed(1)},${(y0 - ((v + 90) / 140) * h).toFixed(1)}`;
  const Y = (v: number) => Number(p(0, v).split(',')[1]);
  s += placa(130, 276, 740, 312) + `<path d="M${x0} ${y0 - h}V${y0}H${x0 + l}" fill="none" stroke="#14182b" stroke-width="3"/>${[-70, 0, 35].map((v) => `<path d="M${x0} ${Y(v)}h${l}" stroke="#e1e6ef" stroke-width="2"/>${letra(String(v).replace('-', '−'), x0 - 10, Y(v) + 7, 19, '#495057', 'end')}`).join('')}${letra('mV', 158, 312, 19, '#495057')}${[0, 5, 10, 15, 20].map((v) => letra(String(v), x0 + (v / JANELA) * l, y0 + 25, 19, '#495057')).join('')}${letra('ms', x0 + l - 40, y0 + 26, 19, '#495057')}`;
  if (ver.has('limiar')) s += `<path d="M${x0} ${Y(LIMIAR)}h${l}" stroke="#e8590c" stroke-width="3" stroke-dasharray="8 6"/>${letra('- - limiar −55 mV', x0 + l + 8, 308, 19, '#a33407', 'end')}`;
  const v = potencial(t, e.est);
  const [px, py] = p(t, v).split(',');
  s += `<polyline points="${Array.from({ length: Math.floor(t * 20) + 1 }, (_, i) => p(i / 20, potencial(i / 20, e.est))).join(' ')}" fill="none" stroke="#c92a2a" stroke-width="5" stroke-linejoin="round"/><circle cx="${px}" cy="${py}" r="9" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>`;
  return s + letra(ver.has('fase') ? FASE[f] : `${num(v, 0).replace('-', '−')} mV`, 445, 308, 21, '#364fc7');
}
function cenaConducao(t: number, ver: ReadonlySet<string>) {
  const [x0, l] = [270, 540];
  const vs = { com: VELOCIDADE[e.mielina], sem: VELOCIDADE.sem };
  const fibra = (y: number, v: number, comMielina: boolean) => {
    const f = Math.min(1, t / tempoDe(e.m, v));
    const x = x0 + f * l;
    const nos = 9;
    let g = `<path d="M${x0 - 20} ${y - 13}H${x0 + l}v26H${x0 - 20}z" fill="#ffe8cc" stroke="#9c5a1a" stroke-width="3"/>`;
    if (comMielina) for (let i = 0; i < nos; i++) { const a = x0 + (i * l) / nos + 6; const ruim = e.mielina === 'danificada' && i % 3 !== 0; g += `<rect x="${a}" y="${y - 27}" width="${l / nos - 12}" height="54" rx="14" fill="${ruim ? '#e9ecef' : '#ffd8a8'}" stroke="${ruim ? '#adb5bd' : '#9c5a1a'}" stroke-width="3" ${ruim ? 'stroke-dasharray="6 5"' : ''}/>`; }
    // Com mielina, o sinal salta de nó em nó.
    const xs = comMielina && e.mielina === 'mielina' ? x0 + (Math.floor(f * nos) * l) / nos : x;
    if (t > 0) g += `<path d="M${xs} ${y - 44}l-10 26h11l-6 24 21-32h-12l7-18z" fill="#ffd43b" stroke="#7a5b00" stroke-width="3" stroke-linejoin="round"/>`;
    g += `<path d="M${x0 - 20} ${y}l-28-40-10 26-34-8 18 24-26 18 34 2 2 30 22-20z" fill="#ffc078" stroke="#9c5a1a" stroke-width="3" stroke-linejoin="round"/><circle cx="${x0 - 56}" cy="${y}" r="11" fill="#7048e8"/><circle cx="${x0 + l + 22}" cy="${y}" r="22" fill="${f >= 1 && t > 0 ? '#ff8787' : '#ced4da'}" stroke="#14182b" stroke-width="3"/>`;
    return g;
  };
  const info = (y: number, nome: string, v: number) => placa(140, y, 720, 52) + letra(`${nome}${ver.has('velocidade') ? ` · ${v} m/s` : ''}${ver.has('tempos') ? ` · chega em ${num(tempoDe(e.m, v), 0)} ms` : t >= tempoDe(e.m, v) ? ' · chegou!' : ''}`, 500, y + 34, 22);
  return base + placa(200, 20, 600, 50) + letra(`caminho de ${num(e.m, 1)} m, como do pé até a medula`, 500, 53, 22) + info(100, e.mielina === 'mielina' ? 'com mielina' : 'mielina danificada', vs.com) + fibra(222, vs.com, true) + info(326, 'sem mielina', vs.sem) + fibra(448, vs.sem, false) + placa(220, 526, 560, 52) + letra(`${num(t, 0)} ms`, 500, 561, 26, '#364fc7');
}
const PASSOS = ['O impulso chega ao fim do axônio.', 'As vesículas se abrem e soltam o neurotransmissor.', 'O neurotransmissor atravessa a fenda e chega aos receptores.', 'Os canais se abrem e o neurônio seguinte recebe o sinal.', 'O neurotransmissor é recolhido pela primeira célula.'];
const TEXTO = (t: number) => (t === 0 ? 'Aperte “Enviar o impulso”.' : e.caso === 'bloqueio' && t >= 6 && t < 8 ? 'Os receptores estão ocupados: o sinal não passa.' : e.caso === 'recaptacao' && t >= 8 ? 'Sem recolher, ele fica mais tempo na fenda e age mais.' : PASSOS[Math.min(4, Math.floor(t / 2))]);
function cenaSinapse(t: number, ver: ReadonlySet<string>) {
  const [yA, yB] = [262, 392]; // bordas da fenda
  let s = base + `<path d="M430-300V60Q430 110 330 130T300 200Q300 ${yA} 380 ${yA}H620Q700 ${yA} 700 200T670 130Q570 110 570 60V-300z" fill="#ffd8a8" stroke="#9c5a1a" stroke-width="5"/><path d="M-200 ${yB + 40}Q260 ${yB} 380 ${yB}H620Q740 ${yB} 1200 ${yB + 40}V1200H-200z" fill="#c3e6cb" stroke="#2b8a3e" stroke-width="5"/>`;
  if (t > 0 && t < 2) s += `<path d="M500 ${-10 + t * 90}l-14 34h15l-8 32 28-42h-16l9-24z" fill="#ffd43b" stroke="#7a5b00" stroke-width="3" stroke-linejoin="round"/>`;
  const fusao = Math.max(0, Math.min(1, (t - 2) / 2));
  s += [340, 420, 500, 580, 660].map((x, i) => { const y = 190 + (i % 2) * 18 + fusao * (i % 2 ? 26 : 44); return `<circle cx="${x}" cy="${Math.min(yA - 24, y)}" r="23" fill="#fff" stroke="#1864ab" stroke-width="4" opacity="${1 - fusao * 0.75}"/>`; }).join('');
  const receptores = [360, 430, 500, 570, 640];
  const aberto = e.caso !== 'bloqueio' && t >= 6 && (t < 8.6 || e.caso === 'recaptacao');
  s += receptores.map((x) => { const a = aberto ? 9 : 1; return `<path d="M${x - a} ${yB - 16}v44h-13v-44q0-8-8-10h12zM${x + a} ${yB - 16}v44h13v-44q0-8 8-10h-12z" fill="#2b8a3e" stroke="#14182b" stroke-width="2.500"/>${e.caso === 'bloqueio' ? `<rect x="${x - 13}" y="${yB - 36}" width="26" height="16" rx="4" fill="#343a40" stroke="#14182b" stroke-width="2"/>` : ''}`; }).join('');
  // Neurotransmissor: sai da vesícula, cruza a fenda e, no fim, volta.
  for (let i = 0; i < 25; i++) {
    const [xv, xr] = [340 + (i % 5) * 80, receptores[i % 5]];
    const k = Math.floor(i / 5);
    const [ini, meio] = [{ x: xv - 12 + (k % 3) * 11, y: Math.min(yA - 24, 190 + ((i % 5) % 2) * 18 + fusao * ((i % 5) % 2 ? 26 : 44)) - 8 + Math.floor(k / 3) * 13 }, { x: xr - 20 + k * 10, y: yB - (e.caso === 'bloqueio' ? 52 : 30) - (k % 2) * 15 }];
    const ida = Math.max(0, Math.min(1, (t - 3.2 - k * 0.15) / 2.2));
    const volta = e.caso === 'recaptacao' ? 0 : Math.max(0, Math.min(1, (t - 8 - k * 0.1) / 1.5));
    const f = ida * (1 - volta);
    s += `<circle cx="${(ini.x + (meio.x - ini.x) * f + 3 * Math.sin(t * 3 + i)).toFixed(1)}" cy="${(ini.y + (meio.y - ini.y) * f).toFixed(1)}" r="6" fill="#e8590c" stroke="#fff" stroke-width="1.500"/>`;
  }
  if (aberto && t > 6.3) s += `<path d="M500 ${yB + 40 + ((t - 6.3) % 1) * 30}l-14 34h15l-8 32 28-42h-16l9-24z" fill="#ffd43b" stroke="#7a5b00" stroke-width="3" stroke-linejoin="round"/>`;
  if (ver.has('nomes')) s += [[212, 180, 'vesículas', 316, 196], [212, 330, 'fenda sináptica', 330, 326], [212, 470, 'receptores', 350, 410]].map(([x, y, n, a, b]) => `<path d="M${x} ${Number(y) - 7}L${a} ${b}" stroke="#495057" stroke-width="3"/>${placa(Number(x) - 72, Number(y) - 26, 158, 38)}${letra(String(n), Number(x) + 7, Number(y), 19)}`).join('') + placa(674, 40, 186, 38) + letra('neurônio 1', 767, 66, 20) + placa(674, 470, 186, 38) + letra('neurônio 2', 767, 496, 20);
  return s + placa(140, 526, 720, 56) + letra(TEXTO(t), 500, 562, 21, '#364fc7');
}

/* ---------- Controles ---------- */
const ctrlAcao = () => {
  const x = deslizante('Força do estímulo', { min: 0, max: 30 }, (v) => `+${v} mV`, (est) => correr({ est }));
  return { nos: [x.caixa, botao('Estimular', () => correr())], atualizar: () => x.definir(e.est) };
};
const ctrlCond = () => {
  const m = lista('Fibra de cima', [['mielina', 'Mielina inteira'], ['danificada', 'Mielina danificada']] as Array<[Mielina, string]>, (mielina) => correr({ mielina }));
  const x = deslizante('Comprimento', { min: 0.2, max: 1, passo: 0.1 }, (v) => `${num(v, 1)} m`, (v) => correr({ m: v }));
  return { nos: [m.caixa, x.caixa, botao('Enviar o impulso', () => correr())], atualizar() { m.definir(e.mielina); x.definir(e.m); } };
};
const casos: Array<[Caso, string]> = [['normal', 'Normal'], ['bloqueio', 'Receptores bloqueados'], ['recaptacao', 'Sem recolhimento']];
const situacao = lista('Situação', casos, (caso) => correr({ caso }));
const [a1, a2, c1, c2] = [ctrlAcao(), ctrlAcao(), ctrlCond(), ctrlCond()];
palco.painel('acao').append(...a1.nos);
palco.painel('conducao').append(...c1.nos);
palco.painel('sinapse').append(situacao.caixa, botao('Enviar o impulso', () => correr()), el('p', { class: 'explicacao' }, 'Alguns venenos e relaxantes musculares bloqueiam receptores. Alguns antidepressivos reduzem o recolhimento.'));
const previsoes = [
  previsao({ pergunta: 'Um estímulo que passa do limiar fica duas vezes mais forte. O pico do potencial de ação…', opcoes: ['dobra de altura', 'fica igual, mas os impulsos ficam mais frequentes', 'diminui'], certa: 1, explicacao: 'É a lei do tudo ou nada: ou dispara por inteiro, ou não dispara. A força do estímulo aparece no número de impulsos.' }, () => { palco.marcar('limiar'); correr({ est: 30 }); }, 'Estimular com +30 mV'),
  previsao({ pergunta: 'Por que o impulso é mais rápido na fibra com mielina?', opcoes: ['Porque a mielina conduz como um metal', 'Porque o sinal salta de um nó ao outro', 'Porque a fibra é mais curta'], certa: 1, explicacao: 'A mielina isola a fibra. O potencial de ação só se refaz nos nós sem mielina, e o sinal avança em saltos.' }, () => { palco.marcar('tempos'); correr({ mielina: 'mielina', m: 1 }); }),
  previsao({ pergunta: 'Uma substância ocupa os receptores sem ativá-los. O que acontece?', opcoes: ['O sinal não passa ao neurônio 2', 'O sinal fica mais forte', 'O neurônio 1 não dispara'], certa: 0, explicacao: 'O neurotransmissor é liberado, mas não encontra lugar para se ligar. É assim que o curare paralisa os músculos.' }, () => correr({ caso: 'bloqueio' }, 7)),
];
(['acao', 'conducao', 'sinapse'] as const).forEach((id, i) => palco.rodape(id).append(previsoes[i].caixa));
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; r.pausar(); r.configurar(c === 'acao' ? relAcao : c === 'conducao' ? relCond : relSin); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Ache o menor estímulo que dispara o neurônio.', explicacao: 'De −70 a −55 mV são 15 mV: é o que falta para o limiar.', conferir: () => e.est === LIMIAR - REPOUSO, preparar: em('acao', { est: 5 }) },
  { enunciado: 'Faça o neurônio disparar mais de uma vez em 20 ms.', explicacao: 'Estímulos mais fortes, a partir de +20 mV aqui, geram vários impulsos iguais.', conferir: () => disparos(e.est).length > 1, preparar: em('acao', { est: 15 }) },
  { enunciado: 'Ajuste o comprimento para que a fibra sem mielina leve 250 ms.', explicacao: '2 m/s × 0,25 s = 0,5 m.', conferir: () => Math.abs(tempoDe(e.m, VELOCIDADE.sem) - 250) < 1, preparar: em('conducao') },
  { enunciado: 'Na despolarização, que íon entra na célula?', opcoes: ['Sódio (Na⁺)', 'Potássio (K⁺)', 'Cloro (Cl⁻)'], certa: 0, explicacao: 'Os canais de sódio se abrem, e as cargas positivas entram. Depois sai o potássio, e a membrana volta ao repouso.', preparar: em('acao', { est: 15 }) },
  { enunciado: 'Na esclerose múltipla, a mielina é atacada. O impulso…', opcoes: ['fica mais rápido', 'fica mais lento ou falha', 'não muda'], certa: 1, explicacao: 'Sem o isolamento, o sinal perde os saltos e pode até parar no caminho.', preparar: em('conducao', { mielina: 'danificada' }) },
]));
palco.painel('desafio').append(trilha.caixa, ...a2.nos, ...c2.nos);

function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena: Cena = tela === 'desafio' ? bancada : tela;
  fundo.innerHTML = cena === 'acao' ? cenaAcao(Math.min(JANELA, tempo), mostrar) : cena === 'conducao' ? cenaConducao(tempo, mostrar) : cenaSinapse(tempo, mostrar);
  for (const c of [a1, a2, c1, c2]) c.atualizar();
  situacao.definir(e.caso);
  a2.nos.forEach((n) => (n.hidden = bancada !== 'acao'));
  c2.nos.forEach((n) => (n.hidden = bancada !== 'conducao'));
}
palco.iniciar();
