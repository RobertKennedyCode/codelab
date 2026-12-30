/** Fotossíntese e respiração (Ensino Médio): fatores limitantes e saldo ao longo do dia. */
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { bancadaDeMadeira, letra, parede, placa } from '../laboratorio';
import { lista, num, previsao } from '../mat8/ui';
import { AR, fotossintese, limitante, luzDoDia, respiracao, saldo, saldoDoDia, type Condicoes } from './calculos';
import './estilo.css';

type Cena = 'fatores' | 'dia';
type Tela = Cena | 'desafio';
type Fator = keyof Condicoes;
const inicial = () => ({ luz: 40, co2: AR, t: 25, eixo: 'luz' as Fator, sol: 100, td: 25 });
let e = inicial();
let aba: Tela = 'fatores';
let bancada: Cena = 'fatores';
const relBolhas = { duracao: 1e6, porSegundo: 1, passo: 0.5 };
const relDia = { duracao: 24, porSegundo: 2.4, passo: 1 };
const hora = (h: number) => `${Math.floor(h % 24)}h`;
const palco = montarPalco<Tela>(document.body, {
  pagina: 'fotossintese.html',
  titulo: 'Fotossíntese e respiração',
  descricao: 'Planta aquática que solta bolhas e planta em um dia de 24 horas',
  roteiro: {
    objetivo: 'Analisar como luz, gás carbônico e temperatura limitam a fotossíntese e comparar fotossíntese e respiração da planta ao longo do dia.',
    perguntas: ['Por que aumentar só a luz deixa de fazer efeito a partir de certo ponto?', 'A planta respira de dia, de noite ou o tempo todo?', 'O que é o ponto de compensação?', 'Por que se ilumina e se põe CO₂ em algumas estufas?'],
    atividade: 'Com elódea em um copo com água e uma pitada de bicarbonato, os grupos aproximam e afastam uma lâmpada de LED e contam as bolhas por minuto. Fazem o gráfico e comparam com a simulação. Depois discutem o que aconteceria com a planta em um quarto escuro. As taxas são relativas: 100 é a melhor condição da simulação, e não um valor medido. As curvas têm a forma típica de muitas plantas, mas cada espécie tem as suas. A respiração foi suposta igual de dia e de noite, e a temperatura, constante nas 24 horas.',
  },
  abas: [
    { id: 'fatores', rotulo: 'Fatores', relogio: relBolhas, mostrar: [['taxa', 'Taxa da fotossíntese'], ['grafico', 'Gráfico'], ['limitante', 'Fator limitante']] },
    { id: 'dia', rotulo: 'Dia e noite', relogio: relDia, mostrar: [['gases', 'Troca de gases'], ['compensacao', 'Pontos de compensação'], ['saldo', 'Saldo do dia']], cronometro: hora },
    { id: 'desafio', rotulo: 'Desafio', relogio: relBolhas, mostrar: [['taxa', 'Taxa da fotossíntese'], ['limitante', 'Fator limitante'], ['saldo', 'Saldo do dia']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); if (!semMovimento()) palco.relogio.tocar(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'fatores';
    palco.marcar('grafico');
    [p1, p2].forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
    if (!semMovimento()) palco.relogio.tocar();
  },
});
const r = palco.relogio;
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const correrDia = (parte: Partial<typeof e> = {}) => { Object.assign(e, parte); r.voltar(); if (semMovimento()) r.irPara(24); else r.tocar(); };
const fundo = svg('g');
palco.mundo.append(fundo);
const EIXOS: Record<Fator, { nome: string; max: number; min: number; un: string }> = { luz: { nome: 'luz (%)', min: 0, max: 100, un: '%' }, co2: { nome: 'CO₂ no ar (%)', min: 0, max: 0.12, un: '%' }, t: { nome: 'temperatura (°C)', min: 0, max: 45, un: '°C' } };
const LIMITA: Record<Fator, string> = { luz: 'a luz', co2: 'o gás carbônico', t: 'a temperatura' };

function cenaFatores(t: number, ver: ReadonlySet<string>) {
  const f = fotossintese(e);
  let s = parede() + bancadaDeMadeira(505);
  // Lâmpada e feixe
  s += `<path d="M262 74L150 190V500H400V190z" fill="#ffe066" opacity="${(e.luz / 100) * 0.5}"/><path d="M214 74q0-46 48-46t48 46z" fill="#495057" stroke="#14182b" stroke-width="4"/><circle cx="262" cy="78" r="17" fill="${e.luz > 3 ? '#ffe066' : '#adb5bd'}" stroke="#14182b" stroke-width="3"/>`;
  s += `<rect x="154" y="190" width="242" height="308" fill="#a5d8ff" opacity=".55"/>`;
  const ramo = (x: number, h: number, k: number) => { const pts = Array.from({ length: 9 }, (_, i) => [x + Math.sin(i * 0.7 + t * 0.8 + k) * i * 1.6, 494 - (i * h) / 8]); return `<path d="M${pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="#2b8a3e" stroke-width="6" stroke-linecap="round"/>${pts.slice(1).map(([a, b]) => `<path d="M${a.toFixed(1)} ${b.toFixed(1)}q-17-15-31-6q12 13 31 6q17-15 31-6q-12 13-31 6" fill="#51cf66" stroke="#2b8a3e" stroke-width="2"/>`).join('')}`; };
  s += ramo(215, 200, 0) + ramo(275, 240, 2) + ramo(335, 185, 4);
  const n = Math.round(f * 0.42);
  s += Array.from({ length: n }, (_, i) => { const q = (t * (0.25 + (i % 4) * 0.05) + i * 0.618) % 1; const x = [215, 275, 335][i % 3] + ((i * 29) % 44) - 22 + 5 * Math.sin(t * 4 + i); return `<circle cx="${x.toFixed(1)}" cy="${(440 - q * 242).toFixed(1)}" r="${4 + (i % 3) * 1.5}" fill="#fff" fill-opacity=".85" stroke="#4dabf7" stroke-width="2"/>`; }).join('');
  s += `<path d="M150 160V502h250V160" fill="none" stroke="#5c7c99" stroke-width="7" stroke-linejoin="round"/>` + placa(140, 518, 270, 58) + letra(ver.has('taxa') ? `taxa: ${num(f, 0)}` : f < 1 ? 'nenhuma bolha de O₂' : 'bolhas de O₂', 275, 555, 23, '#1b6b2c');
  if (ver.has('grafico')) {
    const E = EIXOS[e.eixo];
    const [x0, y0, l, h] = [520, 420, 320, 300];
    const p = (v: number, q: number) => `${(x0 + ((v - E.min) / (E.max - E.min)) * l).toFixed(1)},${(y0 - (q / 105) * h).toFixed(1)}`;
    const [px, py] = p(e[e.eixo], f).split(',');
    s += placa(440, 60, 420, 434) + `<path d="M${x0} ${y0 - h}V${y0}H${x0 + l}" fill="none" stroke="#14182b" stroke-width="3"/>${[0, 50, 100].map((v) => letra(String(v), x0 - 9, Number(p(0, v).split(',')[1]) + 7, 19, '#495057', 'end')).join('')}${[0, 0.5, 1].map((q) => letra(num(E.min + q * (E.max - E.min), 2), x0 + l * q, y0 + 26, 19, '#495057')).join('')}${letra(E.nome, x0 + l / 2, y0 + 56, 20, '#495057')}${letra('taxa da fotossíntese', x0 + 90, 94, 20, '#495057')}<polyline points="${Array.from({ length: 101 }, (_, i) => { const v = E.min + ((E.max - E.min) * i) / 100; return p(v, fotossintese({ ...e, [e.eixo]: v })); }).join(' ')}" fill="none" stroke="#2b8a3e" stroke-width="6"/><path d="M${px} ${y0}V${py}" stroke="#868e96" stroke-width="3" stroke-dasharray="6 6"/><circle cx="${px}" cy="${py}" r="11" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>`;
  }
  return s + (ver.has('limitante') ? placa(440, 518, 420, 58) + letra(`o que mais limita agora: ${LIMITA[limitante(e)]}`, 652, 554, 20, '#a33407') : '');
}
function cenaDia(t: number, ver: ReadonlySet<string>) {
  const h = Math.min(24, t);
  const luz = luzDoDia(h, 1);
  const P = fotossintese({ luz: luz * e.sol, co2: AR, t: e.td });
  const R = respiracao(e.td);
  const claro = Math.min(1, luz * 2.2);
  const mix = (a: number[], b: number[]) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * claro)).join()})`;
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${mix([22, 30, 62], [170, 217, 247])}"/>`;
  if (claro < 0.6) s += Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 197) % 1300 - 150}" cy="${(i * 53) % 190}" r="1.800" fill="#fff" opacity="${1 - claro / 0.6}"/>`).join('');
  const ang = (Math.PI * (h - 6)) / 12;
  if (luz > 0) s += `<circle cx="${500 - 330 * Math.cos(ang)}" cy="${230 - 165 * Math.sin(ang)}" r="32" fill="#ffd43b" stroke="#f08c00" stroke-width="4"/>`;
  else s += `<path d="M800 60a30 30 0 1 0 26 44a24 24 0 1 1-26-44z" fill="#f1f3f5"/>`;
  s += `<rect x="-2000" y="258" width="5000" height="2000" fill="${mix([46, 66, 44], [141, 190, 108])}"/>`;
  // Planta
  s += `<path d="M500 262V120" stroke="#2b8a3e" stroke-width="9" stroke-linecap="round"/>${[[250, 1], [222, -1], [194, 1], [166, -1], [140, 1]].map(([y, d]) => `<path d="M500 ${y}q${d * 30}-46 ${d * 82}-34q${-d * 22} 42 ${-d * 82} 34z" fill="#51cf66" stroke="#2b8a3e" stroke-width="3"/>`).join('')}<path d="M462 258h76l-10 34h-56z" fill="#c2693a" stroke="#14182b" stroke-width="3"/>`;
  if (ver.has('gases')) {
    const seta = (x: number, y: number, dx: number, q: number, cor: string) => { const w = 3 + q * 0.13; return q < 0.5 ? '' : `<path d="M${x} ${y}h${dx}m${-Math.sign(dx) * 15}-13l${Math.sign(dx) * 15} 13l${-Math.sign(dx) * 15} 13" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`; };
    const s2 = P - R;
    const [ent, sai] = s2 > 0 ? ['CO₂', 'O₂'] : ['O₂', 'CO₂'];
    s += seta(250, 180, 120, Math.abs(s2), '#e8590c') + seta(630, 180, 120, Math.abs(s2), '#1864ab') + placa(130, 157, 100, 44) + letra(ent, 180, 187, 22, '#a33407') + placa(770, 157, 100, 44) + letra(sai, 820, 187, 22, '#1864ab');
  }
  const [x0, y0, l, a] = [215, 520, 630, 180];
  const pico = 75;
  const p = (hh: number, v: number) => `${(x0 + (hh / 24) * l).toFixed(1)},${(y0 - (Math.min(pico, v) / pico) * a).toFixed(1)}`;
  const pt = (hh: number) => fotossintese({ luz: luzDoDia(hh, e.sol), co2: AR, t: e.td });
  const N = Math.max(1, Math.round(h * 5));
  s += placa(130, 304, 740, 284) + `<path d="M${x0} ${y0 - a}V${y0}H${x0 + l}" fill="none" stroke="#14182b" stroke-width="3"/>${[0, 6, 12, 18, 24].map((v) => letra(`${v}h`, x0 + (v / 24) * l, y0 + 25, 19, '#495057')).join('')}${letra('taxa', 170, 350, 19, '#495057')}`;
  s += `<path d="M${p(0, R).replace(',', ' ')}H${x0 + (h / 24) * l}" stroke="#c92a2a" stroke-width="5" stroke-dasharray="12 6"/><polyline points="${Array.from({ length: N + 1 }, (_, i) => p((h * i) / N, pt((h * i) / N))).join(' ')}" fill="none" stroke="#2b8a3e" stroke-width="6"/>`;
  if (ver.has('compensacao')) for (let i = 1; i < 240; i++) { const [u, w] = [saldo((i - 1) / 10, e.sol, e.td), saldo(i / 10, e.sol, e.td)]; if (u < 0 !== w < 0 && i / 10 <= h) s += `<circle cx="${p(i / 10, R).split(',')[0]}" cy="${p(0, R).split(',')[1]}" r="9" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>`; }
  s += letra('— fotossíntese', 335, 572, 20, '#2b8a3e') + letra('- - respiração', 520, 572, 20, '#c92a2a');
  if (ver.has('saldo')) { const d = saldoDoDia(e.sol, e.td); s += letra(d > 0 ? 'no dia: ganha matéria' : 'no dia: perde matéria', 730, 572, 20, d > 0 ? '#1b6b2c' : '#a33407'); }
  return s + placa(130, 12, 100, 44) + letra(hora(h), 180, 43, 24);
}

/* ---------- Controles ---------- */
const ctrlF = () => {
  const l = deslizante('Luz', { min: 0, max: 100, passo: 5 }, (v) => `${v}%`, (luz) => mudar({ luz }));
  const c = deslizante('Gás carbônico no ar', { min: 0, max: 0.12, passo: 0.01 }, (v) => `${num(v, 2)}%`, (co2) => mudar({ co2 }));
  const t = deslizante('Temperatura', { min: 5, max: 45 }, (v) => `${v} °C`, (v) => mudar({ t: v }));
  return { nos: [l.caixa, c.caixa, t.caixa], atualizar() { l.definir(e.luz); c.definir(e.co2); t.definir(e.t); } };
};
const ctrlD = () => {
  const s = deslizante('Luz ao meio-dia', { min: 5, max: 100, passo: 5 }, (v) => `${v}%`, (sol) => mudar({ sol }));
  const t = deslizante('Temperatura', { min: 10, max: 40 }, (v) => `${v} °C`, (td) => mudar({ td }));
  return { nos: [s.caixa, t.caixa], atualizar() { s.definir(e.sol); t.definir(e.td); } };
};
const eixo = lista('Gráfico em função de', [['luz', 'Luz'], ['co2', 'Gás carbônico'], ['t', 'Temperatura']] as Array<[Fator, string]>, (v) => mudar({ eixo: v }));
const [f1, f2, d1, d2] = [ctrlF(), ctrlF(), ctrlD(), ctrlD()];
palco.painel('fatores').append(...f1.nos, eixo.caixa);
palco.painel('dia').append(...d1.nos);
const p1 = previsao({ pergunta: 'A luz já está forte. Você a aumenta ainda mais. A fotossíntese…', opcoes: ['dobra', 'quase não muda', 'para'], certa: 1, explicacao: 'Com muita luz, outro fator passa a limitar, como o gás carbônico ou a temperatura. A curva fica quase plana.' }, () => { mudar({ luz: 90, co2: AR, t: 25, eixo: 'luz' }); palco.marcar('grafico'); palco.marcar('limitante'); });
const p2 = previsao({ pergunta: 'Quando a planta respira?', opcoes: ['Só à noite', 'Só de dia', 'O dia inteiro'], certa: 2, explicacao: 'A respiração nunca para. De dia, a fotossíntese costuma ser maior e esconde a respiração; à noite, só ela aparece.' }, () => { palco.marcar('gases'); palco.marcar('compensacao'); correrDia({ sol: 100, td: 25 }); });
palco.rodape('fatores').append(p1.caixa);
palco.rodape('dia').append(p2.caixa);
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; r.pausar(); r.configurar(c === 'fatores' ? relBolhas : relDia); if (c === 'dia') r.irPara(24); else if (!semMovimento()) r.tocar(); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Leve a taxa de fotossíntese a mais de 90.', explicacao: 'É preciso melhorar os três fatores: muita luz, mais CO₂ e temperatura perto de 30 °C.', conferir: () => fotossintese(e) > 90, preparar: em('fatores') },
  { enunciado: 'Deixe a planta sem fotossíntese por causa da temperatura, com luz e CO₂ de sobra.', explicacao: 'A 45 °C, as enzimas do modelo deixam de funcionar.', conferir: () => e.luz >= 50 && e.co2 >= 0.04 && fotossintese(e) < 1, preparar: em('fatores', { luz: 80, co2: 0.08 }) },
  { enunciado: 'Ajuste a luz para que a planta perca matéria ao longo do dia, a 25 °C.', explicacao: 'Em sombra forte, a fotossíntese do dia não paga a respiração de 24 horas.', conferir: () => e.td === 25 && saldoDoDia(e.sol, 25) < 0, preparar: em('dia', { sol: 60 }) },
  { enunciado: 'No ponto de compensação…', opcoes: ['a planta não respira', 'fotossíntese e respiração se igualam', 'a fotossíntese é máxima'], certa: 1, explicacao: 'O gás que uma produz é o que a outra consome: a troca com o ar é zero.', preparar: em('dia') },
  { enunciado: 'O oxigênio liberado na fotossíntese vem…', opcoes: ['do gás carbônico', 'da água', 'da glicose'], certa: 1, explicacao: 'Na etapa da luz, a molécula de água é quebrada e libera O₂.', preparar: em('fatores') },
]));
palco.painel('desafio').append(trilha.caixa, ...f2.nos, ...d2.nos);

function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena: Cena = tela === 'desafio' ? bancada : tela;
  fundo.innerHTML = cena === 'fatores' ? cenaFatores(tempo, mostrar) : cenaDia(tempo, mostrar);
  for (const c of [f1, f2, d1, d2]) c.atualizar();
  eixo.definir(e.eixo);
  f2.nos.forEach((n) => (n.hidden = bancada !== 'fatores'));
  d2.nos.forEach((n) => (n.hidden = bancada !== 'dia'));
}
palco.marcar('grafico');
palco.iniciar();
if (!semMovimento()) r.tocar();
