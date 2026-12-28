/** Indução eletromagnética (Ensino Médio): ímã e bobina, gerador e transformador. */
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { bancadaDeMadeira, letra, parede, placa } from '../laboratorio';
import { limitar, lista, num, previsao } from '../mat8/ui';
import { gerador, induzida, pico, transformar } from './calculos';
import './estilo.css';

type Cena = 'ima' | 'gerador' | 'trafo';
type Tela = Cena | 'desafio';
type Modo = 'mao' | 'vaivem' | 'parado';
const inicial = () => ({ modo: 'vaivem' as Modo, x: -2, f: 0.4, voltas: 300, polo: 1 as 1 | -1, b: 0.2, giro: 1, v1: 127, n1: 500, n2: 200, ca: true });
let e = inicial();
let aba: Tela = 'ima';
let bancada: Cena = 'ima';
const rel = { duracao: 1e6, porSegundo: 1, passo: 0.1 };
const palco = montarPalco<Tela>(document.body, {
  pagina: 'inducao.html',
  titulo: 'Indução eletromagnética',
  descricao: 'Ímã que se move perto de uma bobina, gerador e transformador',
  roteiro: {
    objetivo: 'Explicar que a variação do fluxo magnético gera tensão elétrica e aplicar essa ideia a geradores e transformadores.',
    perguntas: ['O ímã parado dentro da bobina acende a lâmpada?', 'O que muda quando o ímã entra e quando sai?', 'De onde vem a energia elétrica do gerador?', 'Por que a energia viaja pelas linhas em alta tensão?'],
    atividade: 'Com um ímã, um tubo de papelão, fio de cobre esmaltado e um LED ou multímetro, os grupos montam uma bobina de umas 300 voltas e testam rapidez e sentido. Depois registram em uma tabela o que aumenta a tensão. Ninguém liga nada na tomada: o transformador fica só na simulação. Na primeira aba, a tensão é relativa, sem unidade, e o ímã é tratado como um dipolo no eixo da bobina. No gerador, a bobina tem 100 voltas de 10 cm por 10 cm. O transformador é ideal, sem perdas; os reais perdem um pouco em calor.',
  },
  abas: [
    { id: 'ima', rotulo: 'Ímã e bobina', relogio: rel, mostrar: [['campo', 'Linhas de campo'], ['grafico', 'Gráfico da tensão']] },
    { id: 'gerador', rotulo: 'Gerador', relogio: rel, mostrar: [['grafico', 'Gráfico da tensão'], ['valores', 'Valores']] },
    { id: 'trafo', rotulo: 'Transformador', relogio: rel, mostrar: [['conta', 'Cálculo'], ['fluxo', 'Fluxo no núcleo']] },
    { id: 'desafio', rotulo: 'Desafio', relogio: rel, mostrar: [['valores', 'Valores'], ['conta', 'Cálculo']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; limparMao(); if (nova === 'desafio') trilha.abrir(); if (!semMovimento()) palco.relogio.tocar(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'ima';
    limparMao();
    palco.marcar('grafico');
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
    if (!semMovimento()) palco.relogio.tocar();
  },
});
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };

/* ---------- Movimento com a mão: a velocidade sai do próprio arraste ---------- */
let ultimo = { x: e.x, t: performance.now() };
let vMao = 0;
let parar = 0;
let traco: number[] = [];
function limparMao() { vMao = 0; traco = []; ultimo = { x: e.x, t: performance.now() }; }
function levar(x: number) {
  const agora = performance.now();
  const dt = Math.max(0.012, (agora - ultimo.t) / 1000);
  const nx = limitar(x, -3, 3);
  // Um passo isolado (tecla) conta como um movimento de 0,2 s.
  vMao = limitar((nx - ultimo.x) / (dt > 0.3 ? 0.2 : dt), -14, 14) * 0.5 + vMao * 0.5;
  ultimo = { x: nx, t: agora };
  e.x = nx;
  e.modo = 'mao';
  clearTimeout(parar);
  parar = window.setTimeout(() => { vMao = 0; palco.atualizar(); }, 160);
  palco.atualizar();
}
const S = 92; // pixels por largura de bobina
const CX = 560;
const Y = 290;
const fundo = svg('g');
const pega = svg('g', {}, svg('rect', { class: 'pega', x: -85, y: -45, width: 170, height: 90 }));
palco.mundo.append(fundo, pega);
const rotular = arrastavel(palco.cena, pega, { rotulo: 'Ímã', aoArrastar: (p) => levar((p.x - CX) / S), aoMover: (dx, dy) => levar(e.x + (dx - dy) * 0.4) });
const vai = (t: number) => { const w = 2 * Math.PI * e.f; return { x: -1.1 - 1.7 * Math.cos(w * t), v: 1.7 * w * Math.sin(w * t) }; };
const lampada = (x: number, y: number, k: number) => `<circle cx="${x}" cy="${y}" r="${30 + 34 * k}" fill="#ffd43b" opacity="${0.65 * k}"/><circle cx="${x}" cy="${y}" r="25" fill="${k > 0.05 ? '#fff3bf' : '#f1f3f5'}" stroke="#495057" stroke-width="4"/><path d="M${x - 11} ${y + 6}l6-14 5 14 5-14 6 14" fill="none" stroke="${k > 0.05 ? '#e8590c' : '#868e96'}" stroke-width="3"/><rect x="${x - 11}" y="${y + 24}" width="22" height="17" fill="#868e96" stroke="#495057" stroke-width="3"/>`;

function cenaIma(t: number, ver: ReadonlySet<string>) {
  const m = e.modo === 'vaivem' ? vai(t) : { x: e.modo === 'mao' ? ultimo.x : e.x, v: e.modo === 'mao' ? vMao : 0 };
  if (e.modo === 'vaivem') { e.x = m.x; ultimo.x = m.x; }
  const V = induzida(m.x, m.v, e.voltas, e.polo);
  if (e.modo !== 'vaivem') { traco.push(V); if (traco.length > 150) traco.shift(); }
  const X = CX + m.x * S;
  const k = Math.min(1, Math.abs(V) / 14);
  const n = Math.round(e.voltas / 50);
  const esp = Array.from({ length: n }, (_, i) => CX - 62 + (i * 124) / Math.max(1, n - 1));
  let s = parede() + bancadaDeMadeira(505);
  if (ver.has('campo')) s += [38, 78, 130].map((h) => `<path d="M${X + 78} ${Y - 8}C${X + 90 + h} ${Y - h * 1.5} ${X - 90 - h} ${Y - h * 1.5} ${X - 78} ${Y - 8}M${X + 78} ${Y + 8}C${X + 90 + h} ${Y + h * 1.5} ${X - 90 - h} ${Y + h * 1.5} ${X - 78} ${Y + 8}" fill="none" stroke="#7048e8" stroke-width="2.500" opacity=".6"/>`).join('');
  s += esp.map((x) => `<path d="M${x} ${Y - 82}a18 82 0 0 0 0 164" fill="none" stroke="#a5491f" stroke-width="7"/>`).join('');
  const [a, b] = e.polo === 1 ? [['S', '#1c7ed6'], ['N', '#e03131']] : [['N', '#e03131'], ['S', '#1c7ed6']];
  s += `<g transform="translate(${X} ${Y})"><rect x="-80" y="-34" width="80" height="68" fill="${a[1]}" stroke="#14182b" stroke-width="4"/><rect y="-34" width="80" height="68" fill="${b[1]}" stroke="#14182b" stroke-width="4"/>${letra(a[0], -40, 12, 34, '#fff')}${letra(b[0], 40, 12, 34, '#fff')}</g>`;
  s += esp.map((x) => `<path d="M${x} ${Y - 82}a18 82 0 0 1 0 164" fill="none" stroke="#e8894a" stroke-width="7"/>`).join('');
  s += `<path d="M${CX - 62} ${Y + 82}V440H700M${CX + 62} ${Y + 82}V400H760V415M745 440H700" fill="none" stroke="#343a40" stroke-width="5"/>` + lampada(760, 396, k);
  // Galvanômetro
  const ang = limitar(V / 14, -1, 1) * 60;
  s += `<rect x="150" y="392" width="190" height="104" rx="10" fill="#fff" stroke="#14182b" stroke-width="4"/><path d="M185 470a70 70 0 0 1 120 0" fill="none" stroke="#868e96" stroke-width="4"/><path d="M245 482l${(66 * Math.sin((ang * Math.PI) / 180)).toFixed(1)} ${(-66 * Math.cos((ang * Math.PI) / 180)).toFixed(1)}" stroke="#c92a2a" stroke-width="5" stroke-linecap="round"/><circle cx="245" cy="482" r="7" fill="#14182b"/>${letra('−', 172, 432, 26)}${letra('+', 318, 432, 26)}<path d="M340 450H${CX - 62}" stroke="#343a40" stroke-width="5"/>`;
  if (ver.has('grafico')) {
    const [x0, y0, l, h] = [180, 82, 650, 46];
    const pts = e.modo === 'vaivem' ? Array.from({ length: 150 }, (_, i) => t - ((149 - i) * 6) / 149).filter((q) => q >= 0).map((q, i, L) => { const w = vai(q); return [x0 + l - ((L.length - 1 - i) * l) / 149, induzida(w.x, w.v, e.voltas, e.polo)]; }) : traco.map((q, i) => [x0 + l - ((traco.length - 1 - i) * l) / 149, q]);
    s += placa(140, 16, 724, 134) + `<path d="M${x0} ${y0}h${l}" stroke="#868e96" stroke-width="3" stroke-dasharray="6 6"/><polyline points="${pts.map(([x, v]) => `${x.toFixed(1)},${(y0 - limitar(v / 24, -1, 1) * h).toFixed(1)}`).join(' ')}" fill="none" stroke="#c92a2a" stroke-width="4"/>${letra('tensão', 156, 42, 19, '#495057', 'start')}`;
  }
  return s + placa(200, 522, 600, 58) + letra(Math.abs(m.v) < 0.05 ? 'O fluxo não muda: não há tensão.' : Math.abs(V) < 0.6 ? 'O fluxo quase não muda agora.' : m.x * m.v < 0 ? 'O fluxo aumenta: tensão em um sentido.' : 'O fluxo diminui: tensão no sentido contrário.', 500, 559, 22, '#364fc7');
}
function cenaGerador(t: number, ver: ReadonlySet<string>) {
  const th = 2 * Math.PI * e.giro * t;
  const V = gerador(e.b, e.giro, t);
  const k = Math.min(1, Math.abs(V) / 5);
  const w = Math.cos(th) * 74;
  let s = parede() + bancadaDeMadeira(505);
  s += Array.from({ length: Math.round(e.b * 20) }, (_, i) => { const y = 170 + ((i + 0.5) * 210) / Math.round(e.b * 20); return `<path d="M252 ${y}H480m-12-7l12 7-12 7" fill="none" stroke="#7048e8" stroke-width="3" opacity=".6"/>`; }).join('');
  s += `<path d="M140 150h110v250H140z" fill="#e03131" stroke="#14182b" stroke-width="4"/><path d="M486 150h110v250H486z" fill="#1c7ed6" stroke="#14182b" stroke-width="4"/>${letra('N', 195, 288, 42, '#fff')}${letra('S', 541, 288, 42, '#fff')}`;
  s += `<path d="M${368 - w} ${185 + Math.sin(th) * 14}L${368 + w} ${185 - Math.sin(th) * 14}V${365 - Math.sin(th) * 14}L${368 - w} ${365 + Math.sin(th) * 14}z" fill="#ffd8a8" fill-opacity=".45" stroke="#a5491f" stroke-width="9" stroke-linejoin="round"/><path d="M368 130V430" stroke="#495057" stroke-width="6" stroke-dasharray="10 6"/><path d="M368 430v34H700V430" fill="none" stroke="#343a40" stroke-width="5"/>${lampada(700, 392, k)}`;
  if (ver.has('grafico')) {
    const [x0, y0, l, h] = [640, 210, 210, 100];
    s += placa(616, 76, 250, 262) + `<path d="M${x0} ${y0 - h}V${y0 + h}M${x0} ${y0}h${l}" stroke="#14182b" stroke-width="3"/><polyline points="${Array.from({ length: 121 }, (_, i) => `${(x0 + (i * l) / 120).toFixed(1)},${(y0 - (gerador(e.b, e.giro, t - 2 + i / 60) / 10) * h).toFixed(1)}`).join(' ')}" fill="none" stroke="#c92a2a" stroke-width="4"/><circle cx="${x0 + l}" cy="${y0 - (V / 10) * h}" r="8" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>${letra('tensão nos últimos 2 s', 741, 332, 18, '#495057')}`;
  }
  return s + placa(170, 20, 660, 50) + letra(ver.has('valores') ? `pico: 2π · f · N · B · A = ${num(pico(e.b, e.giro), 2)} V · agora: ${num(V, 1).replace('-', '−')} V` : 'A bobina gira, e o fluxo dentro dela muda sem parar.', 500, 53, 21) + placa(200, 522, 600, 58) + letra('corrente alternada: inverte a cada meia-volta', 500, 559, 21, '#364fc7');
}
function cenaTrafo(t: number, ver: ReadonlySet<string>) {
  const v2 = transformar(e.v1, e.n1, e.n2, e.ca);
  const k = Math.min(1, v2 / 220);
  let s = parede() + bancadaDeMadeira(505);
  s += `<path fill-rule="evenodd" d="M330 140h340v300H330zM395 205v170h210V205z" fill="#adb5bd" stroke="#495057" stroke-width="5"/>`;
  if (ver.has('fluxo') && e.ca) { const f = Math.sin(t * 5); const a = Math.abs(f); s += `<rect x="362" y="172" width="276" height="236" rx="10" fill="none" stroke="#7048e8" stroke-width="${2 + a * 9}" stroke-dasharray="18 12" stroke-dashoffset="${(-Math.cos(t * 5) * 60).toFixed(1)}" opacity="${0.25 + a * 0.6}"/>`; }
  const bob = (x: number, n: number, cor: string) => Array.from({ length: Math.round(n / 50) }, (_, i) => `<path d="M${x - 42} ${222 + (i * 138) / Math.max(1, Math.round(n / 50) - 1)}h84" stroke="${cor}" stroke-width="6" stroke-linecap="round"/>`).join('');
  s += bob(362, e.n1, '#c2410c') + bob(638, e.n2, '#1864ab');
  s += `<path d="M320 222H200V250M320 360H200V330M680 222H800V262M680 360H800V312" fill="none" stroke="#343a40" stroke-width="5"/><circle cx="200" cy="290" r="42" fill="#fff" stroke="#14182b" stroke-width="4"/>${e.ca ? `<path d="M178 290q11-24 22 0t22 0" fill="none" stroke="#c92a2a" stroke-width="5"/>` : `<path d="M180 282h40M180 298h40" stroke="#c92a2a" stroke-width="5"/>`}` + lampada(800, 280, k);
  s += letra(`${e.n1} voltas`, 362, 478, 21, '#a33407') + letra(`${e.n2} voltas`, 638, 478, 21, '#1864ab') + placa(140, 40, 170, 78) + letra('entrada', 225, 68, 20) + letra(`${e.v1} V`, 225, 104, 27, '#a33407') + placa(690, 40, 170, 78) + letra('saída', 775, 68, 20) + letra(`${num(v2, 0)} V`, 775, 104, 27, '#1864ab');
  const frase = !e.ca ? 'Corrente contínua: o fluxo não muda, e nada sai do outro lado.' : e.n2 > e.n1 ? 'Mais voltas na saída: a tensão aumenta.' : e.n2 < e.n1 ? 'Menos voltas na saída: a tensão diminui.' : 'Voltas iguais: tensão igual.';
  return s + placa(170, 518, 660, 64) + letra(ver.has('conta') && e.ca ? `V₂ = V₁ · N₂ ÷ N₁ = ${e.v1} · ${e.n2} ÷ ${e.n1} = ${num(v2, 1)} V` : frase, 500, 558, 22, '#364fc7');
}

/* ---------- Controles ---------- */
const ctrlIma = () => {
  const m = lista('Movimento do ímã', [['vaivem', 'Vai e volta'], ['mao', 'Com a mão'], ['parado', 'Parado dentro']] as Array<[Modo, string]>, (modo) => { limparMao(); if (modo === 'parado') e.x = 0; if (modo === 'mao') e.x = -2; ultimo.x = e.x; mudar({ modo }); });
  const f = deslizante('Rapidez', { min: 0.2, max: 1, passo: 0.1 }, (v) => `${num(v, 1)} ida e volta por s`, (v) => mudar({ f: v }));
  const n = deslizante('Voltas da bobina', { min: 100, max: 500, passo: 50 }, String, (voltas) => mudar({ voltas }));
  const p = lista('Polo que entra primeiro', [['1', 'Norte'], ['-1', 'Sul']] as Array<[string, string]>, (v) => mudar({ polo: Number(v) as 1 | -1 }));
  return { nos: [m.caixa, f.caixa, n.caixa, p.caixa], atualizar() { m.definir(e.modo); f.definir(e.f); f.caixa.querySelector('input')!.disabled = e.modo !== 'vaivem'; n.definir(e.voltas); p.definir(String(e.polo)); } };
};
const ctrlGer = () => {
  const f = deslizante('Rapidez do giro', { min: 0, max: 3, passo: 0.5 }, (v) => `${num(v, 1)} voltas/s`, (giro) => mudar({ giro }));
  const b = deslizante('Campo magnético', { min: 0.1, max: 0.5, passo: 0.1 }, (v) => `${num(v, 1)} T`, (v) => mudar({ b: v }));
  return { nos: [f.caixa, b.caixa], atualizar() { f.definir(e.giro); b.definir(e.b); } };
};
const ctrlTra = () => {
  const c = lista('Corrente na entrada', [['ca', 'Alternada'], ['cc', 'Contínua']] as Array<[string, string]>, (v) => mudar({ ca: v === 'ca' }));
  const v = lista('Tensão de entrada', [['12', '12 V'], ['127', '127 V'], ['220', '220 V']] as Array<[string, string]>, (x) => mudar({ v1: Number(x) }));
  const a = deslizante('Voltas na entrada', { min: 100, max: 1000, passo: 100 }, String, (n1) => mudar({ n1 }));
  const b = deslizante('Voltas na saída', { min: 100, max: 1000, passo: 100 }, String, (n2) => mudar({ n2 }));
  return { nos: [c.caixa, v.caixa, a.caixa, b.caixa], atualizar() { c.definir(e.ca ? 'ca' : 'cc'); v.definir(String(e.v1)); a.definir(e.n1); b.definir(e.n2); } };
};
const [i1, i2, g1, g2, t1, t2] = [ctrlIma(), ctrlIma(), ctrlGer(), ctrlGer(), ctrlTra(), ctrlTra()];
palco.painel('ima').append(...i1.nos);
palco.painel('gerador').append(...g1.nos);
palco.painel('trafo').append(...t1.nos);
const previsoes = [
  previsao({ pergunta: 'Um ímã muito forte fica parado dentro da bobina. A lâmpada…', opcoes: ['acende forte', 'fica apagada', 'pisca'], certa: 1, explicacao: 'Não basta haver campo: ele precisa mudar. Ímã parado, fluxo constante, tensão zero.' }, () => { limparMao(); e.x = 0; ultimo.x = 0; mudar({ modo: 'parado' }); palco.marcar('campo'); }),
  previsao({ pergunta: 'A bobina do gerador passa a girar duas vezes mais rápido. A tensão máxima…', opcoes: ['dobra', 'fica igual', 'cai à metade'], certa: 0, explicacao: 'O fluxo muda na metade do tempo. A tensão de pico é 2π · f · N · B · A, proporcional à rapidez.' }, () => { mudar({ giro: 2, b: 0.2 }); palco.marcar('grafico'); palco.marcar('valores'); }),
  previsao({ pergunta: 'Você liga uma pilha, de corrente contínua, na entrada do transformador. Na saída aparece…', opcoes: ['uma tensão maior', 'tensão zero', 'a mesma tensão'], certa: 1, explicacao: 'O transformador depende da variação do fluxo. Com corrente constante, o fluxo não muda.' }, () => { mudar({ ca: false, v1: 12 }); }),
];
(['ima', 'gerador', 'trafo'] as const).forEach((id, i) => palco.rodape(id).append(previsoes[i].caixa));
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; limparMao(); if (!semMovimento()) palco.relogio.tocar(); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'No vaivém, deixe a lâmpada com a maior tensão possível.', explicacao: 'Mais voltas e mais rapidez: as duas aumentam a tensão.', conferir: () => e.modo === 'vaivem' && e.voltas === 500 && e.f === 1, preparar: em('ima', { voltas: 150, f: 0.3 }) },
  { enunciado: 'Faça o gerador passar de 5 V de pico girando a no máximo 2 voltas por segundo.', explicacao: 'Com 0,4 T e 2 voltas/s, o pico é 5,03 V. Com 0,5 T também dá.', conferir: () => e.giro <= 2 && pico(e.b, e.giro) > 5, preparar: em('gerador', { b: 0.1, giro: 1 }) },
  { enunciado: 'Ajuste o transformador para baixar 220 V para 22 V.', explicacao: 'A entrada precisa ter 10 vezes mais voltas: 1000 e 100.', conferir: () => e.ca && e.v1 === 220 && Math.abs(transformar(220, e.n1, e.n2, true) - 22) < 0.1, preparar: em('trafo', { v1: 220 }) },
  { enunciado: 'As linhas de transmissão usam alta tensão porque…', opcoes: ['a corrente fica menor e o fio esquenta menos', 'a energia anda mais rápido', 'o fio não tem resistência'], certa: 0, explicacao: 'Para a mesma potência, tensão 10 vezes maior significa corrente 10 vezes menor e perda 100 vezes menor.', preparar: em('trafo') },
  { enunciado: 'Numa usina hidrelétrica, a energia elétrica vem…', opcoes: ['da água, que contém eletricidade', 'do movimento da água, que gira o gerador', 'do calor da água'], certa: 1, explicacao: 'A queda-d\'água gira a turbina, e o gerador transforma movimento em energia elétrica.', preparar: em('gerador') },
]));
palco.painel('desafio').append(trilha.caixa, ...i2.nos, ...g2.nos, ...t2.nos);

function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena: Cena = tela === 'desafio' ? bancada : tela;
  fundo.innerHTML = cena === 'ima' ? cenaIma(tempo, mostrar) : cena === 'gerador' ? cenaGerador(tempo, tela === 'desafio' ? new Set([...mostrar, 'grafico']) : mostrar) : cenaTrafo(tempo, mostrar);
  pega.setAttribute('display', cena === 'ima' ? 'inline' : 'none');
  pega.setAttribute('transform', `translate(${CX + e.x * S} ${Y})`);
  rotular('Ímã. Setas empurram o ímã para dentro e para fora da bobina.');
  for (const c of [i1, i2, g1, g2, t1, t2]) c.atualizar();
  ([[i2, 'ima'], [g2, 'gerador'], [t2, 'trafo']] as const).forEach(([c, id]) => c.nos.forEach((n) => (n.hidden = bancada !== id)));
}
palco.marcar('grafico');
palco.iniciar();
if (!semMovimento()) palco.relogio.tocar();
