/** Equilíbrio químico (Ensino Médio): N₂O₄ ⇌ 2 NO₂ e princípio de Le Chatelier. */
import { botao } from '../../base/controles';
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { bancadaDeMadeira, letra, parede, placa } from '../laboratorio';
import { lista, num, previsao } from '../mat8/ui';
import { evoluir, K, MUDANCAS, PARTIDA, PASSO, perturbar, Q, sentido, T0, velocidades, type Mistura, type Mudanca } from './calculos';
import './estilo.css';

type Cena = 'alcancar' | 'mudar';
type Tela = Cena | 'desafio';
const inicial = () => ({ a: 0.05, b: 0, t: 25, mudanca: 'aquecer' as Mudanca });
let e = inicial();
let aba: Tela = 'alcancar';
let bancada: Cena = 'alcancar';
const DUR = 15;
const VIRA = 4; // instante da mudança
const rel = { duracao: DUR, porSegundo: 2, passo: 1 };
let curva: Mistura[] = [];
const calcular = () => {
  if ((aba === 'desafio' ? bancada : aba) === 'alcancar') curva = evoluir({ a: e.a, b: e.b }, K(e.t), DUR);
  else { const p = perturbar(e.mudanca); curva = [...Array.from({ length: VIRA / PASSO }, () => PARTIDA), ...evoluir(p.mistura, K(p.t), DUR - VIRA)]; }
};
calcular();
const palco = montarPalco<Tela>(document.body, {
  pagina: 'equilibrio-quimico.html',
  titulo: 'Equilíbrio químico',
  descricao: 'Cilindro com gases que se transformam um no outro e gráfico das concentrações',
  roteiro: {
    objetivo: 'Reconhecer o equilíbrio químico como um estado dinâmico, calcular a constante de equilíbrio e prever o efeito de mudanças pelo princípio de Le Chatelier.',
    perguntas: ['No equilíbrio, a reação parou?', 'As concentrações dos dois gases ficam iguais?', 'O que muda a constante K: a concentração, a pressão ou a temperatura?', 'Ao comprimir o gás, por que a cor escurece e depois clareia um pouco?'],
    atividade: 'Dois grupos trocam feijões entre dois copos: um passa sempre metade dos seus, o outro passa sempre um quarto. Depois de várias rodadas, contam os feijões e percebem que as quantidades param de mudar, embora a troca continue. Em seguida, preveem o efeito das seis mudanças e conferem na simulação. O NO₂ é um gás tóxico: não se faz essa experiência em sala. A constante usada é de cerca de 0,0046 mol/L a 25 °C, com a reação direta absorvendo calor. A rapidez da reação foi inventada para caber na aula, e na vida real ela é muito mais rápida.',
  },
  abas: [
    { id: 'alcancar', rotulo: 'Chegar ao equilíbrio', relogio: rel, mostrar: [['constante', 'Q e K'], ['rapidez', 'Velocidades'], ['valores', 'Concentrações']] },
    { id: 'mudar', rotulo: 'Perturbar', relogio: rel, mostrar: [['constante', 'Q e K'], ['resposta', 'Resposta do sistema'], ['valores', 'Concentrações']] },
    { id: 'desafio', rotulo: 'Desafio', relogio: rel, mostrar: [['constante', 'Q e K'], ['valores', 'Concentrações']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; calcular(); if (nova === 'desafio') trilha.abrir(); if (!semMovimento()) palco.relogio.tocar(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'alcancar';
    calcular();
    [p1, p2].forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const r = palco.relogio;
const correr = (parte: Partial<typeof e> = {}) => { Object.assign(e, parte); calcular(); r.voltar(); if (semMovimento()) r.irPara(DUR); else r.tocar(); };
const fundo = svg('g');
palco.mundo.append(fundo);
const dobrar = (v: number, l: number) => { const m = ((v % (2 * l)) + 2 * l) % (2 * l); return m > l ? 2 * l - m : m; };
const agora = (t: number) => curva[Math.min(curva.length - 1, Math.round(t / PASSO))];
const estado = (t: number, c: Cena) => (c === 'alcancar' ? { t: e.t, volume: 1 } : t < VIRA ? { t: T0, volume: 1 } : perturbar(e.mudanca));

function cenaGas(t: number, c: Cena, ver: ReadonlySet<string>) {
  const m = agora(t);
  const { t: temp, volume } = estado(t, c);
  const [x0, l, base] = [160, 230, 470];
  const alto = 175 * volume;
  const cor = Math.min(0.92, m.b * 9);
  let s = parede() + bancadaDeMadeira(505);
  s += `<rect x="${x0}" y="${base - alto}" width="${l}" height="${alto}" fill="#fffaf2"/><rect x="${x0}" y="${base - alto}" width="${l}" height="${alto}" fill="#a8480f" opacity="${cor}"/>`;
  const v = 1 + temp / 60;
  const mol = (i: number, dupla: boolean) => {
    const x = x0 + 24 + dobrar(i * 83 + t * v * (26 + (i % 5) * 9) * (i % 2 ? 1 : -1), l - 48);
    const y = base - alto + 18 + dobrar(i * 59 + t * v * (22 + (i % 7) * 7) * (i % 3 ? 1 : -1), Math.max(8, alto - 38));
    const no2 = (dx: number) => `<circle cx="${dx - 8}" cy="5" r="6" fill="#e03131" stroke="#14182b" stroke-width="1.500"/><circle cx="${dx + 8}" cy="5" r="6" fill="#e03131" stroke="#14182b" stroke-width="1.500"/><circle cx="${dx}" r="7" fill="#1c7ed6" stroke="#14182b" stroke-width="1.500"/>`;
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(i * 47 + t * 20) % 360})">${dupla ? `<g transform="rotate(90 -7 0)">${no2(-7)}</g><g transform="rotate(-90 7 0)">${no2(7)}</g>` : no2(0)}</g>`;
  };
  const [na, nb] = [m.a, m.b].map((k) => Math.round(k * volume * 500));
  s += Array.from({ length: na }, (_, i) => mol(i * 2 + 1, true)).join('') + Array.from({ length: nb }, (_, i) => mol(i * 2 + 2, false)).join('');
  const topo = base - alto;
  s += `<path d="M${x0} 96V${base}h${l}V96" fill="none" stroke="#5c7c99" stroke-width="8" stroke-linejoin="round"/><rect x="${x0 + 4}" y="${topo - 20}" width="${l - 8}" height="20" fill="#868e96" stroke="#14182b" stroke-width="3"/><path d="M${x0 + l / 2} ${topo - 20}V${Math.min(70, topo - 60)}" stroke="#868e96" stroke-width="14"/>`;
  s += `<path d="M${x0 + 40} 505q${l / 2 - 40}-28 ${l - 80} 0z" fill="${temp > 45 ? '#ff922b' : temp < 12 ? '#a5d8ff' : '#ced4da'}" stroke="#495057" stroke-width="2"/>` + placa(160, 528, 230, 54) + letra(`${temp} °C`, 275, 563, 24, temp > 45 ? '#c92a2a' : '#364fc7');
  return s;
}
function grafico(t: number, c: Cena, ver: ReadonlySet<string>) {
  const [x0, y0, l, h] = [510, 382, 330, 258];
  const topo = Math.max(0.05, ...curva.map((q) => Math.max(q.a, q.b))) * 1.12;
  const p = (tt: number, v: number) => `${(x0 + (tt / DUR) * l).toFixed(1)},${(y0 - (v / topo) * h).toFixed(1)}`;
  const n = Math.min(curva.length - 1, Math.round(t / PASSO));
  const linha = (q: 'a' | 'b') => curva.slice(0, n + 1).map((k, i) => p(i * PASSO, k[q])).join(' ');
  const m = agora(t);
  let s = placa(430, 76, 430, 372) + `<path d="M${x0} ${y0 - h}V${y0}H${x0 + l}" fill="none" stroke="#14182b" stroke-width="3"/>${[0, 0.5, 1].map((f) => letra(num(topo * f, 2), x0 - 8, y0 - h * f + 7, 18, '#495057', 'end')).join('')}${letra('concentração (mol/L)', x0 + 100, 103, 19, '#495057')}${letra('tempo →', x0 + l - 40, y0 + 25, 19, '#495057')}`;
  if (c === 'mudar') s += `<path d="M${p(VIRA, 0).replace(',', ' ')}V${y0 - h}" stroke="#5f3dc4" stroke-width="3" stroke-dasharray="7 6"/>`;
  s += `<polyline points="${linha('a')}" fill="none" stroke="#1864ab" stroke-width="5" stroke-dasharray="13 6"/><polyline points="${linha('b')}" fill="none" stroke="#a8480f" stroke-width="5"/>`;
  s += letra(ver.has('valores') ? `- - N₂O₄: ${num(m.a, 3)}` : '- - N₂O₄', 545, 437, 20, '#1864ab') + letra(ver.has('valores') ? `— NO₂: ${num(m.b, 3)}` : '— NO₂', 745, 437, 20, '#a8480f');
  return s;
}
function desenharCena(t: number, c: Cena, ver: ReadonlySet<string>) {
  const m = agora(t);
  const k = K(estado(t, c).t);
  const v = velocidades(m, k);
  const maior = Math.max(...curva.map((q) => Math.max(...Object.values(velocidades(q, k)))), 1e-9);
  const pronto = Math.abs(v.direta - v.inversa) < 0.015 * Math.max(v.direta, v.inversa, 1e-9);
  let s = cenaGas(t, c, ver) + grafico(t, c, ver) + placa(430, 14, 430, 50) + letra('N₂O₄ (sem cor) ⇌ 2 NO₂ (castanho)', 645, 47, 21);
  const linhas: Array<[string, string]> = [];
  if (ver.has('constante')) linhas.push([`Q = [NO₂]² ÷ [N₂O₄] = ${Number.isFinite(Q(m)) ? num(Q(m), 4) : 'muito grande'} · K = ${num(k, 4)}`, '#364fc7']);
  if (c === 'mudar' && ver.has('resposta')) linhas.push([t < VIRA ? 'em equilíbrio, antes da mudança' : pronto ? 'novo equilíbrio' : sentido(e.mudanca) === 'direita' ? 'forma mais NO₂ (para a direita)' : 'forma mais N₂O₄ (para a esquerda)', '#a33407']);
  if (!linhas.length || (c === 'alcancar' && linhas.length < 2 && !ver.has('rapidez'))) linhas.push([c === 'mudar' ? (t < VIRA ? 'em equilíbrio' : MUDANCAS[e.mudanca]) : pronto ? 'equilíbrio: as duas no mesmo ritmo' : 'as quantidades ainda mudam', '#14182b']);
  const y = ver.has('rapidez') && c === 'alcancar' ? 456 : 470;
  if (ver.has('rapidez') && c === 'alcancar') s += placa(430, 456, 430, linhas.length ? 126 : 84) + ([['direta →', v.direta, '#1864ab'], ['← inversa', v.inversa, '#a8480f']] as const).map(([n, q, cor], i) => `${letra(n, 545, 486 + i * 32, 20, cor, 'end')}<rect x="558" y="${469 + i * 32}" width="${Math.max(2, (q / maior) * 280)}" height="20" fill="${cor}"/>`).join('') + (linhas[0] ? letra(linhas[0][0], 647, 566, 18, linhas[0][1]) : '');
  else s += placa(430, y, 430, linhas.length * 36 + 14) + linhas.map(([q, cor], i) => letra(q, 645, y + 32 + i * 36, 18, cor)).join('');
  return s;
}

/* ---------- Controles ---------- */
const ctrlA = () => {
  const a = deslizante('N₂O₄ no começo', { min: 0, max: 0.1, passo: 0.01 }, (v) => `${num(v, 2)} mol/L`, (v) => correr(v === 0 && e.b === 0 ? { a: 0.01 } : { a: v }));
  const b = deslizante('NO₂ no começo', { min: 0, max: 0.1, passo: 0.01 }, (v) => `${num(v, 2)} mol/L`, (v) => correr(v === 0 && e.a === 0 ? { b: 0.01 } : { b: v }));
  const t = deslizante('Temperatura', { min: 0, max: 80, passo: 5 }, (v) => `${v} °C`, (v) => correr({ t: v }));
  return { nos: [a.caixa, b.caixa, t.caixa], atualizar() { a.definir(e.a); b.definir(e.b); t.definir(e.t); } };
};
const ctrlM = () => { const m = lista('Mudança', Object.entries(MUDANCAS) as Array<[Mudanca, string]>, (mudanca) => correr({ mudanca })); return { nos: [m.caixa], atualizar: () => m.definir(e.mudanca) }; };
const [a1, a2, m1, m2] = [ctrlA(), ctrlA(), ctrlM(), ctrlM()];
palco.painel('alcancar').append(...a1.nos, botao('Começar de novo', () => correr(), 'opcional'));
palco.painel('mudar').append(...m1.nos, botao('Aplicar a mudança', () => correr()));
const p1 = previsao({ pergunta: 'Quando o equilíbrio é alcançado, o que acontece com as moléculas?', opcoes: ['A reação para', 'As duas reações continuam, na mesma velocidade', 'Todo o N₂O₄ vira NO₂'], certa: 1, explicacao: 'O equilíbrio é dinâmico: a cada instante, formam-se tantas moléculas quantas se desfazem. Por isso as quantidades param de mudar, sem precisar ser iguais.' }, () => { palco.marcar('rapidez'); correr({ a: 0.05, b: 0, t: 25 }); });
const p2 = previsao({ pergunta: 'O gás é comprimido à metade do volume. O equilíbrio se desloca para o lado…', opcoes: ['do NO₂ (2 moléculas)', 'do N₂O₄ (1 molécula)', 'de nenhum'], certa: 1, explicacao: 'O sistema reage ao aumento de pressão formando menos moléculas. A cor escurece na hora, pela compressão, e depois clareia só em parte.' }, () => { palco.marcar('resposta'); correr({ mudanca: 'comprimir' }); });
palco.rodape('alcancar').append(p1.caixa);
palco.rodape('mudar').append(p2.caixa);
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; calcular(); r.configurar(rel); correr(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Escolha as quantidades iniciais para que a reação comece formando N₂O₄.', explicacao: 'É preciso começar com Q maior que K, por exemplo só com NO₂.', conferir: () => Q({ a: e.a, b: e.b }) > K(e.t), preparar: em('alcancar') },
  { enunciado: 'Ajuste a temperatura para que K passe de 0,1 mol/L.', explicacao: 'A reação direta absorve calor: K cresce com a temperatura e passa de 0,1 a partir de 75 °C no controle.', conferir: () => K(e.t) > 0.1, preparar: em('alcancar') },
  { enunciado: 'Escolha uma mudança que torne o gás mais claro no fim, sem mexer na temperatura nem no volume.', explicacao: 'Retirar NO₂: o sistema repõe uma parte, mas não tudo.', conferir: () => e.mudanca === 'tirar', preparar: em('mudar') },
  { enunciado: 'Um catalisador é colocado no sistema em equilíbrio. O que acontece com K?', opcoes: ['Aumenta', 'Diminui', 'Não muda'], certa: 2, explicacao: 'O catalisador acelera as duas reações por igual: o equilíbrio chega antes, mas é o mesmo.', preparar: em('alcancar') },
  { enunciado: 'Na produção da amônia, N₂ + 3 H₂ ⇌ 2 NH₃, a alta pressão favorece…', opcoes: ['os reagentes', 'a amônia', 'nenhum dos dois'], certa: 1, explicacao: 'São 4 moléculas de um lado e 2 do outro. A pressão desloca para o lado com menos moléculas de gás.', preparar: em('mudar', { mudanca: 'comprimir' }) },
]));
palco.painel('desafio').append(trilha.caixa, ...a2.nos, ...m2.nos);

function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  if (aba !== tela) { aba = tela; calcular(); }
  fundo.innerHTML = desenharCena(Math.min(DUR, tempo), tela === 'desafio' ? bancada : tela, mostrar);
  for (const c of [a1, a2, m1, m2]) c.atualizar();
  a2.nos.forEach((n) => (n.hidden = bancada !== 'alcancar'));
  m2.nos.forEach((n) => (n.hidden = bancada !== 'mudar'));
}
palco.iniciar();
if (!semMovimento()) r.tocar();
