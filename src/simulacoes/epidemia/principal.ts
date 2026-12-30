/** Epidemia (Ensino Médio): contágio em um grupo, vacinação e modelo SIR. */
import { botao } from '../../base/controles';
import { svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { grafico, letra, numero as num, placa } from '../laboratorio';
import { nota, previsao } from '../mat8/ui';
import { contar, DIAS, estado, onde, protecao, simular, sir, TOTAL } from './calculos';
import './estilo.css';

type Cena = 'grupo' | 'modelo';
type Tela = Cena | 'desafio';
const inicial = () => ({ contagio: 0.6, doente: 10, vacina: 0, casa: 0, semente: 1, r0: 3, dura: 10, vac: 0 });
let e = inicial();
let grupo = simular(e);
let linha = resumo();
let aba: Tela = 'grupo';
let bancada: Cena = 'grupo';
const cenaAtual = (): Cena => (aba === 'desafio' ? bancada : aba);
function resumo(): Array<ReturnType<typeof contar>> { return Array.from({ length: DIAS + 1 }, (_, t) => contar(grupo, t)); }
const CORES: Record<ReturnType<typeof estado>, string> = { saudavel: '#4dabf7', doente: '#e03131', curada: '#868e96', vacinada: '#2f9e44' };
const NOMES = { saudavel: 'saudáveis', doente: 'doentes', curada: 'curados', vacinada: 'vacinados' };
const relogio = { duracao: DIAS, porSegundo: 4, passo: 1 };
const palco = montarPalco<Tela>(document.body, {
  pagina: 'epidemia.html',
  titulo: 'Epidemia e vacinação',
  descricao: 'Pessoas andando em uma praça; algumas estão doentes e passam a doença',
  roteiro: {
    objetivo: 'Investigar como contágio, tempo de doença, distanciamento e vacinação mudam a curva de uma epidemia e entender a proteção coletiva.',
    perguntas: ['Por que o número de doentes cai mesmo antes de todos pegarem?', 'Quem não pode se vacinar fica protegido? Como?', 'O que significa "achatar a curva"?', 'Por que doenças muito contagiosas pedem cobertura vacinal maior?'],
    atividade: 'A turma simula com papéis: cada estudante cumprimenta três colegas e, no fim, revela-se quem era o primeiro "doente". Depois, os grupos testam coberturas de vacinação e anotam o pico de doentes. É um modelo para entender ideias, com uma doença inventada, vacina que protege 100% e sem mortes; não serve para prever uma epidemia real.',
  },
  abas: [
    { id: 'grupo', rotulo: 'Na praça', relogio, mostrar: [['curva', 'Curva da epidemia']] },
    { id: 'modelo', rotulo: 'Modelo SIR', mostrar: [['protecao', 'Proteção coletiva'], ['limite', 'Limite dos hospitais']] },
    { id: 'desafio', rotulo: 'Desafio', relogio, mostrar: [['curva', 'Curva da epidemia'], ['protecao', 'Proteção coletiva'], ['limite', 'Limite dos hospitais']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; refazer(inicial()); if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => { bancada = 'grupo'; refazer(inicial()); palco.marcar('curva'); [p1, p2].forEach((p) => p.reiniciar()); trilha.reiniciar(); if (aba === 'desafio') trilha.abrir(); },
});
const r = palco.relogio;
function refazer(parte: Partial<typeof e>) { Object.assign(e, parte); grupo = simular(e); linha = resumo(); r.voltar(); r.tocar(); palco.atualizar(); }
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const fundo = svg('g');
palco.mundo.append(fundo);
function controles(c: Cena) {
  const a = deslizante('Facilidade de contágio', { min: 0.1, max: 1, passo: 0.1 }, (v) => `${num(v * 100, 0)}%`, (v) => refazer({ contagio: v }));
  const d = deslizante('Dias doente', { min: 4, max: 20 }, (v) => `${v} dias`, (v) => refazer({ doente: v }));
  const v = deslizante('Vacinados', { min: 0, max: 0.9, passo: 0.1 }, (x) => `${num(x * 100, 0)}%`, (x) => refazer({ vacina: x }));
  const k = deslizante('Ficam em casa', { min: 0, max: 0.9, passo: 0.1 }, (x) => `${num(x * 100, 0)}%`, (x) => refazer({ casa: x }));
  const outro = botao('Outro grupo', () => refazer({ semente: e.semente + 1 }), 'opcional');
  const r0 = deslizante('R₀: contágios por doente', { min: 0.5, max: 12, passo: 0.5 }, (x) => num(x, 1), (x) => mudar({ r0: x }));
  const du = deslizante('Dias doente', { min: 4, max: 20 }, (x) => `${x} dias`, (x) => mudar({ dura: x }));
  const va = deslizante('Vacinados', { min: 0, max: 0.95, passo: 0.05 }, (x) => `${num(x * 100, 0)}%`, (x) => mudar({ vac: x }));
  return { nos: (c === 'grupo' ? [a.caixa, d.caixa, v.caixa, k.caixa, outro] : [r0.caixa, du.caixa, va.caixa]) as HTMLElement[], atualizar() { a.definir(e.contagio); d.definir(e.doente); v.definir(e.vacina); k.definir(e.casa); r0.definir(e.r0); du.definir(e.dura); va.definir(e.vac); } };
}
const cs = [controles('grupo'), controles('modelo'), controles('grupo'), controles('modelo')];
palco.painel('grupo').append(...cs[0].nos);
palco.painel('modelo').append(...cs[1].nos, nota('R₀ é quantas pessoas cada doente contagia quando ninguém está imune. No sarampo, passa de 12; na gripe, fica perto de 1,3.'));
const p1 = previsao({ pergunta: 'Com 70% das pessoas vacinadas, os 30% que não se vacinaram…', opcoes: ['adoecem todos', 'ficam quase todos protegidos', 'adoecem mais rápido'], certa: 1, explicacao: 'O doente quase só encontra gente imune, e a transmissão para. É a proteção coletiva.' }, () => refazer({ vacina: 0.7 }), 'Vacinar 70%');
const p2 = previsao({ pergunta: 'Uma doença tem R₀ = 4. Que parte da população precisa estar imune para os casos só caírem?', opcoes: ['25%', '50%', '75%'], certa: 2, explicacao: '1 − 1 ÷ 4 = 75%. Assim, cada doente contagia em média menos de uma pessoa.' }, () => { mudar({ r0: 4, vac: 0.75 }); palco.marcar('protecao'); }, 'Ver no modelo');
palco.rodape('grupo').append(p1.caixa);
palco.rodape('modelo').append(p2.caixa);
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; refazer({ ...inicial(), ...parte }); };
const pegaram = () => grupo.filter((p) => p.pegou < Infinity).length;
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Só com vacinação, faça menos de 20 pessoas adoecerem.', explicacao: 'Com cobertura alta, a corrente de contágio se quebra logo no começo.', conferir: () => e.vacina > 0 && e.casa === 0 && e.contagio === 0.6 && e.doente === 10 && pegaram() < 20, preparar: em('grupo') },
  { enunciado: 'Uma doença tem R₀ = 5. Ajuste a menor vacinação que impede os casos de crescer.', explicacao: '1 − 1 ÷ 5 = 80%.', conferir: () => e.r0 === 5 && Math.abs(e.vac - 0.8) < 0.001, preparar: em('modelo', { r0: 5 }) },
  { enunciado: 'No modelo com R₀ = 3, deixe o pico de doentes abaixo do limite dos hospitais (10%), com a menor vacinação que der.', explicacao: 'Com 35% de vacinados o pico já fica abaixo de 10%. "Achatar a curva" evita a falta de leitos.', conferir: () => e.r0 === 3 && pico() < 0.1 && picoCom(e.vac - 0.05) >= 0.1, preparar: () => { em('modelo', { r0: 3 })(); palco.marcar('limite'); } },
  { enunciado: 'Se R₀ for menor que 1, a doença…', opcoes: ['se espalha devagar', 'some sozinha', 'fica para sempre'], certa: 1, explicacao: 'Cada doente contagia menos de uma pessoa: os casos só diminuem.', preparar: em('modelo', { r0: 0.5 }) },
  { enunciado: 'Sem vacina, reduza os contágios fazendo pelo menos 80% das pessoas ficarem em casa.', explicacao: 'Menos encontros, menos contágios. A curva fica mais baixa.', conferir: () => e.vacina === 0 && e.casa >= 0.79, preparar: em('grupo') },
]));
function picoCom(v: number) { return Math.max(...sir(e.r0, e.dura, Math.max(0, v)).map((d) => d.i)); }
const pico = () => picoCom(e.vac);
palco.painel('desafio').append(trilha.caixa, ...cs[2].nos, ...cs[3].nos);

const boneco = (x: number, y: number, cor: string, parada: boolean) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${parada ? '<path d="M-13-3L0-15L13-3V12H-13z" fill="#fff" stroke="#868e96" stroke-width="2"/>' : ''}<circle cy="-7" r="5" fill="${cor}" stroke="#14182b" stroke-width="1.500"/><path d="M-7 9Q-7-2 0-2Q7-2 7 9z" fill="${cor}" stroke="#14182b" stroke-width="1.500"/></g>`;
function cenaGrupo(t: number, ver: ReadonlySet<string>) {
  const curva = ver.has('curva');
  const [x0, y0, l, h] = [140, 116, 720, curva ? 270 : 456];
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3ecf7"/><rect x="${x0}" y="${y0}" width="${l}" height="${h}" rx="12" fill="#d8f0cf" stroke="#5c940d" stroke-width="4"/>`;
  const ordem = grupo.map((p) => ({ p, q: onde(p, t), s: estado(p, t) })).sort((a, b) => Number(a.s === 'doente') - Number(b.s === 'doente'));
  for (const { p, q, s: est } of ordem) {
    const [x, y] = [x0 + 18 + q.x * (l - 36), y0 + 22 + q.y * (h - 38)];
    if (est === 'doente' && t - p.pegou < 1.2 && t > 0) s += `<circle cx="${x}" cy="${y}" r="${12 + (t - p.pegou) * 14}" fill="none" stroke="#e03131" stroke-width="4" opacity="${1 - (t - p.pegou) / 1.2}"/>`;
    s += boneco(x, y, CORES[est], p.vx === 0 && p.vy === 0);
  }
  const n = contar(grupo, t);
  s += placa(140, 14, 720, 48) + letra(`Dia ${num(t, 0)}: ${n.doente} doentes · ${grupo.filter((p) => p.pegou <= t).length} de ${TOTAL} já pegaram`, 500, 46, 22, '#a51111');
  s += (Object.keys(CORES) as Array<keyof typeof CORES>).map((k, i) => `<rect x="${152 + i * 180}" y="78" width="20" height="20" rx="5" fill="${CORES[k]}" stroke="#14182b" stroke-width="2"/>${letra(`${NOMES[k]}: ${n[k]}`, 180 + i * 180, 95, 19, '#14182b', 'start')}`).join('');
  if (curva) {
    const g = grafico(140, 396, 720, 190, { x: [0, DIAS], y: [0, TOTAL], nomeX: 'dias', nomeY: 'pessoas', marcasX: [0, 30, 60, 90].map((v) => [v, String(v)]), marcasY: [0, 75, 150].map((v) => [v, String(v)]) });
    const ate = linha.slice(0, Math.floor(t) + 1);
    s += g.quadro + (['saudavel', 'curada', 'doente'] as const).map((k) => g.linha(ate.map((d, i) => [i, d[k]] as const), CORES[k], k === 'doente' ? 6 : 4)).join('');
  }
  return s;
}
function cenaModelo(ver: ReadonlySet<string>) {
  const dados = sir(e.r0, e.dura, e.vac);
  const g = grafico(140, 76, 720, ver.has('protecao') ? 390 : 500, { x: [0, 180], y: [0, 1], nomeX: 'dias', nomeY: 'parte da população', marcasX: [0, 60, 120, 180].map((v) => [v, String(v)]), marcasY: [0, 0.25, 0.5, 0.75, 1].map((v) => [v, `${v * 100}%`]) });
  const p = pico();
  const dia = dados.findIndex((d) => d.i === p);
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3ecf7"/>` + g.quadro;
  if (ver.has('limite')) s += g.linha([[0, 0.1], [180, 0.1]], '#e8590c', 4, 'stroke-dasharray="10 7"') + letra('limite dos hospitais: 10%', g.X(178), g.Y(0.1) - 8, 18, '#a33407', 'end');
  s += g.linha(dados.map((d, i) => [i, d.s] as const), CORES.saudavel, 5) + g.linha(dados.map((d, i) => [i, d.r] as const), CORES.curada, 5) + g.linha(dados.map((d, i) => [i, d.i] as const), CORES.doente, 7) + `<circle cx="${g.X(dia)}" cy="${g.Y(p)}" r="8" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>`;
  s += [['ainda podem pegar', CORES.saudavel], ['doentes', CORES.doente], ['imunes', CORES.curada]].map(([n, c], i) => `<rect x="${360 + [0, 200, 318][i]}" y="86" width="18" height="18" rx="4" fill="${c}"/>${letra(n, 384 + [0, 200, 318][i], 102, 18, '#14182b', 'start')}`).join('');
  s += placa(140, 14, 720, 48) + letra(p > 0.0011 ? `Pico: ${num(p * 100, 1)}% doentes ao mesmo tempo, no dia ${dia}` : 'Os casos só diminuem: não há epidemia', 500, 46, 22, p > 0.0011 ? '#a51111' : '#1b6b2c');
  if (ver.has('protecao')) { const q = protecao(e.r0); s += placa(140, 476, 720, 108) + letra(q ? `imunes necessários: 1 − 1 ÷ ${num(e.r0, 1)} = ${num(q * 100, 0)}%` : 'Com R₀ até 1, a doença some sozinha', 500, 510, 21) + `<rect x="180" y="526" width="640" height="26" fill="#e9ecef" stroke="#14182b" stroke-width="3"/><rect x="180" y="526" width="${640 * e.vac}" height="26" fill="${CORES.vacinada}"/>${q ? `<path d="M${180 + 640 * q} 518v42" stroke="#c92a2a" stroke-width="6"/>` : ''}${letra(`vacinados: ${num(e.vac * 100, 0)}%`, 500, 577, 18, '#1b6b2c')}`; }
  return s;
}
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  fundo.innerHTML = cenaAtual() === 'grupo' ? cenaGrupo(tempo, mostrar) : cenaModelo(mostrar);
  cs.forEach((x) => x.atualizar());
  cs[2].nos.forEach((n) => (n.hidden = bancada !== 'grupo'));
  cs[3].nos.forEach((n) => (n.hidden = bancada !== 'modelo'));
}
palco.marcar('curva');
palco.iniciar();
