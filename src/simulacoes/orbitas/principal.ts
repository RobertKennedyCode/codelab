/** Gravitação e órbitas (Ensino Médio): canhão de Newton e leis de Kepler. */
import { botao } from '../../base/controles';
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { limitar, num, previsao } from '../mat8/ui';
import { DEFS, planeta, sol } from '../sistema-solar/astros';
import { circular, escape, naElipse, periodo, R0, RAIO, simular, trajetoria, type Ponto } from './calculos';
import './estilo.css';

type Cena = 'lancar' | 'kepler';
type Tela = Cena | 'desafio';
const inicial = () => ({ v: 6, a: 1, e: 0.5 });
let e = inicial();
let aba: Tela = 'lancar';
let bancada: Cena = 'lancar';
let caminho: Ponto[] = simular(e.v);
const relLancar = { duracao: 1, porSegundo: 1, passo: 1 };
const relKepler = { duracao: 1e5, porSegundo: 0.12, passo: 1 / 12 };
/** Uma volta, ou a queda, dura poucos segundos na tela. */
function calibrar() {
  caminho = simular(e.v);
  const d = caminho.at(-1)!.t;
  Object.assign(relLancar, { duracao: trajetoria(e.v).destino === 'orbita' ? d * 20 : d, porSegundo: d / 6, passo: d / 12 });
}
calibrar();
const palco = montarPalco<Tela>(document.body, {
  pagina: 'orbitas.html',
  titulo: 'Gravitação e órbitas',
  descricao: 'Lançamento em volta da Terra e planeta em órbita elíptica do Sol',
  roteiro: {
    objetivo: 'Explicar por que um satélite não cai, relacionar velocidade e forma da órbita e aplicar as leis de Kepler.',
    perguntas: ['O satélite em órbita está livre da gravidade?', 'O que muda na órbita quando a velocidade de lançamento passa um pouco da circular?', 'Em que ponto da elipse o planeta anda mais depressa?', 'Um planeta quatro vezes mais longe demora quatro vezes mais para dar a volta?'],
    atividade: 'Os grupos preveem o destino de lançamentos a 5, 7,6, 9 e 11 km/s, conferem e calculam a velocidade circular por v = √(GM/r). Depois montam a tabela T² e a³ para três distâncias. O lançamento parte de 600 km de altitude, na horizontal, sem atrito com o ar e com a Terra esférica; foguetes reais sobem e aceleram aos poucos. O enquadramento muda com o tamanho da órbita. Os corpos estão ampliados, e as órbitas reais dos planetas são muito menos achatadas do que as do desenho.',
  },
  abas: [
    { id: 'lancar', rotulo: 'Lançar', relogio: relLancar, mostrar: [['vetores', 'Velocidade e força'], ['dados', 'Dados da órbita'], ['referencia', 'Órbita circular']] },
    { id: 'kepler', rotulo: 'Leis de Kepler', relogio: relKepler, mostrar: [['areas', 'Áreas em tempos iguais'], ['vetores', 'Velocidade'], ['periodo', 'Período']] },
    { id: 'desafio', rotulo: 'Desafio', relogio: relLancar, mostrar: [['vetores', 'Velocidade e força'], ['dados', 'Dados da órbita'], ['periodo', 'Período']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); if (nova === 'kepler' && !semMovimento()) palco.relogio.tocar(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'lancar';
    calibrar();
    [p1, p2].forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const r = palco.relogio;
const defs = svg('defs');
defs.innerHTML = DEFS;
palco.cena.prepend(defs);
const naCena = (): Cena => (aba === 'desafio' ? bancada : aba);
const mudarV = (v: number) => { e.v = limitar(Math.round(v * 10) / 10, 4, 12); calibrar(); r.pausar(); r.configurar(relLancar); };
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const lancar = () => { r.voltar(); if (semMovimento()) r.irPara(caminho.at(-1)!.t); else r.tocar(); };
const fundo = svg('g');
const alca = svg('g', {}, svg('circle', { r: 13, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('circle', { class: 'pega', r: 30 }));
palco.mundo.append(fundo, alca);
const rotular = arrastavel(palco.cena, alca, { rotulo: 'Velocidade de lançamento', aoArrastar: (p) => mudarV(4 + (C.y - 40 - p.y) / 22), aoMover: (dx, dy) => mudarV(e.v + (dx - dy) * 0.1) });

const C = { x: 610, y: 300 };
const estrelas = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#070b1f"/>${Array.from({ length: 170 }, (_, i) => `<circle cx="${(i * 197) % 1500 - 250}" cy="${(i * 113) % 800 - 100}" r="${0.7 + (i % 4) * 0.45}" fill="#fff" opacity="${0.35 + (i % 5) * 0.12}"/>`).join('')}`;
const claro = (t: string, x: number, y: number, tam: number, cor = '#fff') => letra(t, x, y, tam, cor);
const seta = (x: number, y: number, dx: number, dy: number, cor: string) => { const a = Math.atan2(dy, dx); const [fx, fy] = [x + dx, y + dy]; return `<path d="M${x} ${y}L${fx} ${fy}M${fx} ${fy}l${-12 * Math.cos(a - 0.45)} ${-12 * Math.sin(a - 0.45)}M${fx} ${fy}l${-12 * Math.cos(a + 0.45)} ${-12 * Math.sin(a + 0.45)}" stroke="${cor}" stroke-width="5" stroke-linecap="round" fill="none"/>`; };
const FRASE = { cai: 'Lento demais: volta e bate na Terra', orbita: 'Em órbita: cai sem parar em volta da Terra', escapa: 'Escapou: não volta mais' };
/** Enquadra a órbita: Terra com até 120 de raio, afastando quando preciso. */
const escalaDe = () => { const o = trajetoria(e.v); return Math.min(120 / RAIO, 420 / (Number.isFinite(o.outro) ? o.outro : 45_000), 255 / (Number.isFinite(o.outro) ? Math.sqrt(o.outro * R0) : 30_000)); };
function cenaLancar(t: number, ver: ReadonlySet<string>) {
  const k = escalaDe();
  const o = trajetoria(e.v);
  const fim = caminho.at(-1)!;
  const tt = o.destino === 'orbita' ? t % fim.t : Math.min(t, fim.t);
  const i = Math.min(caminho.length - 1, Math.round(tt / 10));
  const p = caminho[i];
  const tela = (q: Ponto) => [C.x + q.x * k, C.y - q.y * k];
  const passou = t >= fim.t && o.destino === 'orbita' ? caminho : caminho.slice(0, i + 1);
  const pts = passou.filter((_, n) => n % 4 === 0 || n === passou.length - 1).map((q) => tela(q).map((v) => v.toFixed(1)).join()).join(' ');
  const [x, y] = tela(p);
  let s = estrelas + `<circle cx="${C.x}" cy="${C.y}" r="${RAIO * k * 1.13}" fill="#4dabf7" opacity=".25"/>` + planeta({ id: 'terra', cor: '#228be6' }, C.x, C.y, RAIO * k, 200, t / 200);
  if (ver.has('referencia')) s += `<circle cx="${C.x}" cy="${C.y}" r="${R0 * k}" fill="none" stroke="#69db7c" stroke-width="2.5" stroke-dasharray="7 6"/>`;
  s += `<polyline points="${pts}" fill="none" stroke="#ffd43b" stroke-width="4"/>`;
  const caiu = o.destino === 'cai' && t >= fim.t;
  s += caiu ? `<path d="${Array.from({ length: 8 }, (_, n) => { const a = (n * Math.PI) / 4; return `M${x + 6 * Math.cos(a)} ${y + 6 * Math.sin(a)}l${13 * Math.cos(a)} ${13 * Math.sin(a)}`; }).join('')}" stroke="#ff922b" stroke-width="5" stroke-linecap="round"/>` : `<g transform="translate(${x} ${y})"><path d="M-19-5h11v10h-11zM8-5h11v10H8z" fill="#4dabf7" stroke="#fff" stroke-width="1.500"/><rect x="-8" y="-7" width="16" height="14" rx="3" fill="#dee2e6" stroke="#fff" stroke-width="1.500"/></g>`;
  if (ver.has('vetores') && !caiu) {
    const q = caminho[Math.min(caminho.length - 1, i + 1)];
    const w = caminho[Math.max(0, i - 1)];
    const [dx, dy] = [q.x - w.x, -(q.y - w.y)];
    const n = Math.hypot(dx, dy) || 1;
    const d = Math.hypot(p.x, p.y);
    s += seta(x, y, (dx / n) * p.v * 9, (dy / n) * p.v * 9, '#69db7c') + seta(x, y, (-p.x / d) * 75 * (R0 / d) ** 2 - (p.x / d) * 12, (p.y / d) * 75 * (R0 / d) ** 2 + (p.y / d) * 12, '#ff6b6b') + claro('→ velocidade', 140, 544, 20, '#69db7c').replace('"middle"', '"start"') + claro('→ força da gravidade', 140, 574, 20, '#ff8787').replace('"middle"', '"start"');
  }
  const acabou = t > 0 && (o.destino !== 'orbita' ? t >= fim.t : t > fim.t * 0.5);
  s += placa(140, 16, 720, 48).replace('#fff"', '#141b40"') + claro(t === 0 ? `Lançamento a ${num(e.v, 1)} km/s, 600 km acima do chão` : acabou ? FRASE[o.destino] : `velocidade agora: ${num(p.v, 1)} km/s`, 500, 47, 21);
  if (ver.has('dados')) s += `<rect x="140" y="80" width="300" height="104" rx="8" fill="#141b40" stroke="#4c5fd5" stroke-width="2"/>` + claro(`circular aqui: ${num(circular(R0), 2)} km/s`, 290, 110, 19) + claro(`escape daqui: ${num(escape(R0), 2)} km/s`, 290, 138, 19) + claro(o.destino === 'orbita' ? `uma volta: ${num(o.periodo / 3600, 1)} h` : 'não completa a volta', 290, 166, 19);
  return s;
}
const S = { x: 500, y: 290 };
function cenaKepler(t: number, ver: ReadonlySet<string>) {
  const T = periodo(e.a);
  const f = t / T;
  const k = 140;
  const tela = (q: { x: number; y: number }): [number, number] => [S.x + (q.x + e.a * e.e * 0.5) * k, S.y - q.y * k];
  const [sx, sy] = tela({ x: 0, y: 0 });
  const elipse = Array.from({ length: 121 }, (_, i) => tela(naElipse(e.a, e.e, i / 120)).map((v) => v.toFixed(1)).join()).join(' ');
  let s = estrelas;
  if (ver.has('areas')) s += Array.from({ length: 12 }, (_, n) => `<path d="M${sx} ${sy}${Array.from({ length: 13 }, (_, i) => `L${tela(naElipse(e.a, e.e, (n + i / 12) / 12)).map((v) => v.toFixed(1)).join(' ')}`).join('')}z" fill="${n % 2 ? '#5c7cfa' : '#ffa94d'}" opacity="${Math.floor((((f % 1) + 1) % 1) * 12) === n ? 0.95 : 0.4}"/>`).join('');
  s += `<polyline points="${elipse}" fill="none" stroke="#a5b4ff" stroke-width="3"/>` + sol(sx, sy, 22, t * 8);
  const p = naElipse(e.a, e.e, f);
  const [x, y] = tela(p);
  const q = tela(naElipse(e.a, e.e, f + 0.002));
  const n = Math.hypot(q[0] - x, q[1] - y) || 1;
  s += planeta({ id: 'netuno', cor: '#4c6ef5' }, x, y, 15, (Math.atan2(sy - y, sx - x) * 180) / Math.PI, t * 60);
  if (ver.has('vetores')) s += seta(x, y, ((q[0] - x) / n) * p.v * 48, ((q[1] - y) / n) * p.v * 48, '#69db7c');
  s += `<rect x="150" y="524" width="700" height="60" rx="8" fill="#141b40" stroke="#4c5fd5" stroke-width="2"/>` + claro(ver.has('periodo') ? `T² = a³: distância média ${num(e.a, 1)} UA, uma volta em ${num(T, 2)} ${T >= 2 ? 'anos' : 'ano'}` : `distância ao Sol agora: ${num(p.r, 2)} UA`, 500, 562, 21);
  return s + (ver.has('areas') ? claro('cada fatia: mesmo tempo e mesma área', 500, 42, 21) : '');
}

/* ---------- Controles ---------- */
const ctrlV = () => { const v = deslizante('Velocidade de lançamento', { min: 4, max: 12, passo: 0.1 }, (x) => `${num(x, 1)} km/s`, mudarV); const b = botao('Lançar', lancar); return { nos: [v.caixa, b], atualizar: () => v.definir(e.v) }; };
const ctrlK = () => { const a = deslizante('Distância média (a)', { min: 0.6, max: 1.6, passo: 0.1 }, (x) => `${num(x, 1)} UA`, (x) => mudar({ a: x })); const c = deslizante('Achatamento (excentricidade)', { min: 0, max: 0.8, passo: 0.1 }, (x) => num(x, 1), (x) => mudar({ e: x })); return { nos: [a.caixa, c.caixa], atualizar() { a.definir(e.a); c.definir(e.e); } }; };
const [v1, v2, k1, k2] = [ctrlV(), ctrlV(), ctrlK(), ctrlK()];
palco.painel('lancar').append(...v1.nos);
palco.painel('kepler').append(...k1.nos);
const p1 = previsao({ pergunta: 'Por que um satélite em órbita circular não cai na Terra?', opcoes: ['Porque lá não há gravidade', 'Ele cai o tempo todo, mas a Terra se curva sob ele', 'Porque o motor fica ligado'], certa: 1, explicacao: 'A gravidade puxa o satélite o tempo todo. Com a velocidade certa, ele avança enquanto cai e nunca encontra o chão.' }, () => { mudarV(7.6); palco.marcar('vetores'); palco.marcar('referencia'); lancar(); }, 'Lançar a 7,6 km/s');
const p2 = previsao({ pergunta: 'Numa órbita achatada, onde o planeta anda mais depressa?', opcoes: ['Perto do Sol', 'Longe do Sol', 'A velocidade é sempre igual'], certa: 0, explicacao: 'É a 2ª lei de Kepler: em tempos iguais, a linha até o Sol varre áreas iguais. Perto, a fatia é curta e larga: o planeta percorre um arco maior.' }, () => { mudar({ e: 0.6, a: 1 }); palco.marcar('areas'); palco.marcar('vetores'); if (!semMovimento()) r.tocar(); });
palco.rodape('lancar').append(p1.caixa);
palco.rodape('kepler').append(p2.caixa);
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; calibrar(); r.pausar(); r.configurar(c === 'lancar' ? relLancar : relKepler); if (c === 'kepler' && !semMovimento()) r.tocar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Coloque o satélite em órbita quase circular.', explicacao: 'A velocidade circular a 600 km de altitude é 7,56 km/s: 7,5 ou 7,6 servem.', conferir: () => Math.abs(e.v - circular(R0)) < 0.07, preparar: em('lancar', { v: 6 }) },
  { enunciado: 'Ache a menor velocidade do controle em que ele escapa da Terra.', explicacao: 'Daqui, o escape é 10,69 km/s, √2 vezes a circular: o primeiro valor é 10,7.', conferir: () => e.v === 10.7, preparar: em('lancar', { v: 8 }) },
  { enunciado: 'Ajuste a distância para o ano do planeta durar mais de 2 anos terrestres.', explicacao: 'a³ precisa passar de 4: a partir de 1,6 UA.', conferir: () => periodo(e.a) > 2, preparar: em('kepler', { a: 1 }) },
  { enunciado: 'Um planeta a 4 UA do Sol leva quanto tempo para dar uma volta?', opcoes: ['4 anos', '8 anos', '16 anos'], certa: 1, explicacao: 'T² = 4³ = 64, então T = 8 anos.', preparar: em('kepler') },
  { enunciado: 'Se a distância entre dois corpos dobra, a força gravitacional…', opcoes: ['cai à metade', 'cai a um quarto', 'dobra'], certa: 1, explicacao: 'A força é inversamente proporcional ao quadrado da distância.', preparar: em('lancar', { v: 9 }) },
]));
palco.painel('desafio').append(trilha.caixa, ...v2.nos, ...k2.nos);

function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena = naCena();
  fundo.innerHTML = cena === 'lancar' ? cenaLancar(tempo, mostrar) : cenaKepler(tempo, mostrar);
  const pronto = cena === 'lancar' && tempo === 0;
  alca.setAttribute('display', pronto ? 'inline' : 'none');
  const x = C.x + R0 * escalaDe();
  if (pronto) fundo.innerHTML += seta(x, C.y, 0, -(40 + (e.v - 4) * 22), '#69db7c');
  alca.setAttribute('transform', `translate(${x} ${C.y - 40 - (e.v - 4) * 22})`);
  rotular(`Velocidade de lançamento: ${num(e.v, 1)} quilômetros por segundo. Setas mudam.`);
  for (const c of [v1, v2, k1, k2]) c.atualizar();
  v2.nos.forEach((n) => (n.hidden = bancada !== 'lancar'));
  k2.nos.forEach((n) => (n.hidden = bancada !== 'kepler'));
}
palco.iniciar();
r.pausar();
