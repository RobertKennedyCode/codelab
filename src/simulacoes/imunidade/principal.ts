/** Sistema imunológico (Ensino Médio): encaixe dos anticorpos e memória. */
import { botao } from '../../base/controles';
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { lista, num, previsao } from '../mat8/ui';
import { DIA2, FIM, FORMAS, PASSO, serie, SINTOMAS, type Forma, type Preparo } from './calculos';
import './estilo.css';

type Cena = 'encaixe' | 'memoria';
type Tela = Cena | 'desafio';
const inicial = () => ({ virus: 'triangulo' as Forma, anti: 'quadrado' as Forma, preparo: 'infeccao' as Preparo });
let e = inicial();
let aba: Tela = 'encaixe';
let bancada: Cena = 'encaixe';
const relEnc = { duracao: 8, porSegundo: 1, passo: 0.5 };
const relMem = { duracao: FIM, porSegundo: 9, passo: 5 };
const SERIES = Object.fromEntries((['nada', 'infeccao', 'vacina', 'soro'] as const).map((p) => [p, serie(p)])) as Record<Preparo, ReturnType<typeof serie>>;
const palco = montarPalco<Tela>(document.body, {
  pagina: 'imunidade.html',
  titulo: 'Anticorpos e memória imunológica',
  descricao: 'Vírus e anticorpos com formas que se encaixam e gráfico da resposta do corpo ao longo dos dias',
  roteiro: {
    objetivo: 'Explicar a especificidade dos anticorpos e a memória imunológica e comparar infecção, vacina e soro.',
    perguntas: ['Por que o anticorpo contra o sarampo não protege da gripe?', 'O que muda entre o primeiro e o segundo contato com o mesmo vírus?', 'Por que uma picada de cobra é tratada com soro, e não com vacina?', 'Por que a vacina da gripe é refeita todo ano?'],
    atividade: 'Os grupos recortam em papel vírus e anticorpos com encaixes diferentes e testam as combinações. Depois leem o gráfico das quatro situações e montam uma tabela com três colunas: quando os anticorpos aparecem, quanto duram e se há memória. Para fechar, pesquisam o calendário de vacinação e o trabalho do Instituto Butantan. O modelo é qualitativo: os dias e as quantidades são ilustrativos e variam muito entre doenças. Ele mostra só anticorpos e linfócitos B; a defesa real tem outras células, como os linfócitos T e os macrófagos. Vacinas reais podem exigir mais de uma dose. A aula não substitui orientação de saúde.',
  },
  abas: [
    { id: 'encaixe', rotulo: 'Encaixe', relogio: relEnc, mostrar: [['nomes', 'Nomes das partes']] },
    { id: 'memoria', rotulo: 'Memória', relogio: relMem, mostrar: [['virus', 'Quantidade de vírus'], ['memoria', 'Células de memória'], ['comparar', 'Comparar com quem não se preparou']], cronometro: (t) => `dia ${t.toFixed(0)}` },
    { id: 'desafio', rotulo: 'Desafio', relogio: relMem, mostrar: [['virus', 'Quantidade de vírus'], ['memoria', 'Células de memória']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); if (!semMovimento()) palco.relogio.tocar(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'encaixe';
    palco.marcar('virus');
    [p1, p2].forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const r = palco.relogio;
const correr = (parte: Partial<typeof e> = {}) => { Object.assign(e, parte); r.voltar(); if (semMovimento()) r.irPara(r.duracao); else r.tocar(); };
const fundo = svg('g');
palco.mundo.append(fundo);
const base = '<rect x="-2000" y="-2000" width="5000" height="5000" fill="#fdecea"/>';
const NOME: Record<Forma, string> = { triangulo: 'triangular', quadrado: 'quadrado', circulo: 'redondo' };
const COR: Record<Forma, string> = { triangulo: '#e03131', quadrado: '#1c7ed6', circulo: '#2b8a3e' };
/** Peça do antígeno, com a base em (0,0) e a ponta para fora (para cima). */
const PECA: Record<Forma, string> = { triangulo: 'M-13 0L0-24L13 0z', quadrado: 'M-12 0V-22H12V0z', circulo: 'M-6 0V-5A12 12 0 1 1 6-5V0z' };
const N = 8;
const virus = (x: number, y: number, r0: number, f: Forma, giro: number) => `<g transform="translate(${x} ${y}) rotate(${giro})">${Array.from({ length: N }, (_, i) => `<g transform="rotate(${(i * 360) / N}) translate(0 ${-r0 + 3})"><path d="${PECA[f]}" fill="${COR[f]}" stroke="#14182b" stroke-width="3" stroke-linejoin="round"/></g>`).join('')}<circle r="${r0}" fill="#ffc9c9" stroke="#14182b" stroke-width="4"/><path d="M-${r0 * 0.45} -8q12-16 24 0t24 0M-${r0 * 0.45} 14q12-16 24 0t24 0" fill="none" stroke="#a61e4d" stroke-width="4"/></g>`;
/** Anticorpo em Y; o encaixe fica na ponta dos braços, virado para baixo. */
const anticorpo = (f: Forma, extra = '') => `<g ${extra}><path d="M0-86V-44M0-44L-20-14M0-44L20-14" stroke="#14182b" stroke-width="17" stroke-linecap="round" fill="none"/><path d="M0-86V-44M0-44L-20-14M0-44L20-14" stroke="${COR[f]}" stroke-width="10" stroke-linecap="round" fill="none"/>${[-20, 20].map((x) => `<g transform="translate(${x} 12)"><path d="M-19-26H19V2H-19z" fill="${COR[f]}" stroke="#14182b" stroke-width="3" stroke-linejoin="round"/><path d="${PECA[f]}" fill="#fdecea" stroke="#14182b" stroke-width="2.500" transform="translate(0 3)"/></g>`).join('')}</g>`;
function cenaEncaixe(t: number, ver: ReadonlySet<string>) {
  const casa = e.virus === e.anti;
  const [cx, cy, r0] = [500, 285, 70];
  let s = base + Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 173) % 1100 - 50}" cy="${(i * 97) % 600}" r="${18 + (i % 4) * 7}" fill="#f8b4b4" opacity=".28"/>`).join('');
  s += virus(cx, cy, r0, e.virus, 22.5);
  // Seis anticorpos chegam de fora, cada um mirando o espaço de uma peça.
  for (let i = 0; i < N; i += 1) {
    const a = 22.5 + (i * 360) / N;
    if (i % 4 === 2) continue; // laterais livres para as legendas
    const chega = Math.max(0, Math.min(1, (t - i * 0.25) / 2.5));
    // Sem encaixe, encosta, recua e continua batendo.
    const d = casa ? 200 - 200 * chega : chega < 1 ? 200 - 166 * chega : 34 + 40 * Math.abs(Math.sin((t - i * 0.25 - 2.5) * 1.6));
    s += `<g transform="translate(${cx} ${cy}) rotate(${a}) translate(-20 ${(-r0 - 9 - d).toFixed(1)})">${anticorpo(e.anti)}</g>`;
  }
  if (ver.has('nomes')) s += [[202, 250, 'antígeno', 412, 268], [202, 330, 'vírus', 446, 300], [798, 250, 'anticorpo', 628, 238]].map(([x, y, n, a, b]) => `<path d="M${x} ${Number(y) - 7}L${a} ${b}" stroke="#495057" stroke-width="3"/>${placa(Number(x) - 62, Number(y) - 28, 124, 40)}${letra(String(n), Number(x), Number(y), 20)}`).join('');
  return s + placa(140, 526, 720, 56) + letra(casa ? (t > 4 ? 'Encaixou: o vírus está marcado e não entra mais nas células.' : 'Os anticorpos se aproximam…') : t > 3 ? 'Não encaixa: este anticorpo não reconhece este vírus.' : 'Os anticorpos se aproximam…', 500, 562, 21, casa ? '#1b6b2c' : '#a33407');
}
const TITULO: Record<Preparo, string> = { nada: 'Primeiro contato no dia 60', infeccao: 'Infecção no dia 0 e de novo no dia 60', vacina: 'Vacina no dia 0 e vírus no dia 60', soro: 'Soro no dia 58 e vírus no dia 60' };
function cenaMemoria(t: number, ver: ReadonlySet<string>) {
  const s0 = SERIES[e.preparo];
  const i = Math.min(s0.length - 1, Math.round(t / PASSO));
  const agora = s0[i];
  const [x0, y0, l, h] = [205, 450, 640, 270];
  const X = (d: number) => x0 + (d / FIM) * l;
  // Anticorpos em escala comum; vírus na raiz quadrada, para caber o começo e o pico.
  const topoA = 40;
  const ya = (a: number) => y0 - (Math.min(topoA, a) / topoA) * h;
  const yv = (v: number) => y0 - Math.sqrt(v / 200) * h * 0.95;
  const linha = (d: ReturnType<typeof serie>, f: (q: (typeof d)[0]) => number, n: number) => Array.from({ length: Math.floor(n / 3) + 1 }, (_, k) => `${X(k * 3 * PASSO).toFixed(1)},${f(d[k * 3]).toFixed(1)}`).join(' ');
  const doente = agora.virus > SINTOMAS;
  let s = base + placa(130, 14, 740, 48) + letra(TITULO[e.preparo], 500, 46, 23) + placa(130, 76, 740, 438);
  s += `<path d="M${x0} ${y0 - h - 6}V${y0}H${x0 + l}" fill="none" stroke="#14182b" stroke-width="3"/>${[0, 15, 30, 45, 60, 75, 90].map((d) => letra(String(d), X(d), y0 + 26, 19, '#495057')).join('')}${letra('dias', X(82), y0 + 50, 19, '#495057')}`;
  const marcos: Array<[number, string]> = [[DIA2, 'vírus'], ...(e.preparo === 'infeccao' ? [[0, 'vírus'] as [number, string]] : e.preparo === 'vacina' ? [[0, 'vacina'] as [number, string]] : e.preparo === 'soro' ? [[DIA2 - 2, 'soro'] as [number, string]] : [])];
  s += marcos.map(([d, n]) => `<path d="M${X(d)} ${y0}V150" stroke="${n === 'vírus' ? '#c92a2a' : '#1864ab'}" stroke-width="3" stroke-dasharray="7 6"/>${letra(n, X(d) + (n === 'soro' ? -8 : 8), 144, 20, n === 'vírus' ? '#c92a2a' : '#1864ab', n === 'soro' ? 'end' : 'start')}`).join('');
  if (ver.has('comparar') && e.preparo !== 'nada') s += `<polyline points="${linha(SERIES.nada, (q) => ya(q.anticorpos), i)}" fill="none" stroke="#868e96" stroke-width="4" stroke-dasharray="4 7"/>`;
  if (ver.has('virus')) s += `<polyline points="${linha(s0, (q) => yv(q.virus), i)}" fill="none" stroke="#c92a2a" stroke-width="5" stroke-dasharray="12 6"/>`;
  s += `<polyline points="${linha(s0, (q) => ya(q.anticorpos), i)}" fill="none" stroke="#1864ab" stroke-width="6"/>`;
  if (ver.has('memoria')) s += `<polyline points="${linha(s0, (q) => y0 - q.memoria * h * 0.6, i)}" fill="none" stroke="#2b8a3e" stroke-width="4"/>`;
  const leg: Array<[string, string]> = [['— anticorpos', '#1864ab'], ...(ver.has('virus') ? [['- - vírus', '#c92a2a'] as [string, string]] : []), ...(ver.has('memoria') ? [['— memória', '#1b6b2c'] as [string, string]] : []), ...(ver.has('comparar') ? [['··· sem preparo', '#495057'] as [string, string]] : [])];
  s += leg.map(([n, c], k) => letra(n, 498 - (leg.length - 1) * 80 + k * 160, 106, 20, c)).join('');
  return s + placa(130, 528, 740, 54) + letra(`dia ${num(t, 0)}: ${doente ? 'com sintomas' : agora.virus > 0 ? 'vírus presente, sem sintomas' : agora.anticorpos > 1 ? 'protegido por anticorpos' : agora.memoria > 0.05 ? 'poucos anticorpos, mas com memória' : 'sem anticorpos nem memória'}`, 500, 563, 22, doente ? '#a33407' : '#1b6b2c');
}

/* ---------- Controles ---------- */
const formas = FORMAS.map((f) => [f, NOME[f][0].toUpperCase() + NOME[f].slice(1)] as [Forma, string]);
const ctrlEnc = () => { const v = lista('Antígeno do vírus', formas, (x) => correr({ virus: x })); const a = lista('Anticorpo', formas, (x) => correr({ anti: x })); return { nos: [v.caixa, a.caixa], atualizar() { v.definir(e.virus); a.definir(e.anti); } }; };
const ctrlMem = () => { const p = lista('Antes do contato', [['infeccao', 'Teve a doença'], ['vacina', 'Tomou vacina'], ['soro', 'Recebeu soro'], ['nada', 'Nada']] as Array<[Preparo, string]>, (preparo) => correr({ preparo })); return { nos: [p.caixa], atualizar: () => p.definir(e.preparo) }; };
const [e1, e2, m1, m2] = [ctrlEnc(), ctrlEnc(), ctrlMem(), ctrlMem()];
palco.painel('encaixe').append(...e1.nos, botao('Soltar os anticorpos', () => correr()));
palco.painel('memoria').append(...m1.nos, botao('Ver de novo', () => correr(), 'opcional'));
const p1 = previsao({ pergunta: 'O corpo tem anticorpos contra o antígeno quadrado. Entra um vírus de antígeno triangular. O que acontece?', opcoes: ['Os anticorpos servem do mesmo jeito', 'Eles não se encaixam', 'O vírus muda de forma'], certa: 1, explicacao: 'Cada anticorpo reconhece uma forma. Se o vírus muda o antígeno, como a gripe faz todo ano, é preciso produzir outro.' }, () => correr({ virus: 'triangulo', anti: 'quadrado' }), 'Soltar e observar');
const p2 = previsao({ pergunta: 'Quem já teve a doença encontra o vírus de novo. Os anticorpos…', opcoes: ['demoram o mesmo tempo', 'aparecem mais rápido e em maior quantidade', 'não aparecem'], certa: 1, explicacao: 'As células de memória ficaram prontas. O vírus é eliminado antes de causar sintomas. A vacina cria essa memória sem a doença.' }, () => { palco.marcar('memoria'); palco.marcar('comparar'); correr({ preparo: 'infeccao' }); });
palco.rodape('encaixe').append(p1.caixa);
palco.rodape('memoria').append(p2.caixa);
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; r.pausar(); r.configurar(c === 'encaixe' ? relEnc : relMem); correr(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Escolha o anticorpo que neutraliza o vírus de antígeno redondo.', explicacao: 'O encaixe do anticorpo tem a forma do antígeno.', conferir: () => e.virus === 'circulo' && e.anti === 'circulo', preparar: em('encaixe', { virus: 'circulo', anti: 'triangulo' }) },
  { enunciado: 'Escolha o preparo que dá memória sem ter tido a doença.', explicacao: 'A vacina leva o antígeno sem causar a doença, e o corpo aprende com ele.', conferir: () => e.preparo === 'vacina', preparar: em('memoria', { preparo: 'nada' }) },
  { enunciado: 'Escolha o preparo que protege na hora, mas não deixa memória.', explicacao: 'O soro traz anticorpos prontos, feitos por outro organismo. Eles somem com o tempo.', conferir: () => e.preparo === 'soro', preparar: em('memoria') },
  { enunciado: 'Uma pessoa foi picada por uma cobra venenosa. O tratamento é…', opcoes: ['vacina', 'soro', 'esperar a memória'], certa: 1, explicacao: 'Não há tempo para o corpo produzir anticorpos. O soro certo, dado no hospital, age logo.', preparar: em('memoria', { preparo: 'soro' }) },
  { enunciado: 'Por que a vacina da gripe é refeita todo ano?', opcoes: ['Porque o vírus muda o antígeno', 'Porque a vacina estraga', 'Porque ela só serve para idosos'], certa: 0, explicacao: 'Com o antígeno diferente, os anticorpos antigos encaixam mal.', preparar: em('encaixe') },
]));
palco.painel('desafio').append(trilha.caixa, ...e2.nos, ...m2.nos);

function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena: Cena = tela === 'desafio' ? bancada : tela;
  fundo.innerHTML = cena === 'encaixe' ? cenaEncaixe(tempo, mostrar) : cenaMemoria(Math.min(FIM, tempo), mostrar);
  for (const c of [e1, e2, m1, m2]) c.atualizar();
  e2.nos.forEach((n) => (n.hidden = bancada !== 'encaixe'));
  m2.nos.forEach((n) => (n.hidden = bancada !== 'memoria'));
}
palco.marcar('virus');
palco.iniciar();
if (!semMovimento()) r.tocar();
