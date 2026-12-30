/** Resistores e potência (Ensino Médio): lei de Ohm, associações e chuveiro elétrico. */
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, parede, placa } from '../laboratorio';
import { lista, num, previsao } from '../mat8/ui';
import { associar, chuveiro, corrente, type Ligacao, type Material } from './calculos';
import './estilo.css';

type Cena = 'ohm' | 'associar' | 'chuveiro';
type Tela = Cena | 'desafio';
const inicial = () => ({ u: 6, material: 'resistor' as Material, r: 10, tipo: 'serie' as Ligacao, fonte: 12, rs: [10, 20, 30], rede: 220, rc: 11 });
let e = inicial();
let aba: Tela = 'ohm';
let bancada: Cena = 'ohm';
const DISJUNTOR = 40;
const rel = { duracao: 1e6, porSegundo: 1, passo: 0.5 };
const palco = montarPalco<Tela>(document.body, {
  pagina: 'resistores.html',
  titulo: 'Resistores e potência',
  descricao: 'Circuito com medidores, associação de três resistores e chuveiro elétrico',
  roteiro: {
    objetivo: 'Aplicar a lei de Ohm, comparar associações em série, em paralelo e mistas e calcular a potência de aparelhos do dia a dia.',
    perguntas: ['O que o gráfico V × i mostra sobre a resistência?', 'Por que as tomadas de casa são ligadas em paralelo?', 'Para o chuveiro esquentar mais, a resistência deve aumentar ou diminuir?', 'Por que não se deve trocar o disjuntor por um maior sem trocar a fiação?'],
    atividade: 'Cada grupo coleta cinco pares de tensão e corrente na aba Lei de Ohm, faz o gráfico no caderno e calcula a inclinação. Depois resolve uma associação mista à mão e confere na tela. Para fechar, lê a etiqueta de um aparelho e calcula a corrente. Os fios e a fonte são ideais, sem resistência interna. A curva da lâmpada é um exemplo de componente não ôhmico, e não de um modelo real. As bolinhas mostram o sentido convencional da corrente. A turma não deve abrir nem ligar nada na rede elétrica: o risco é de morte.',
  },
  abas: [
    { id: 'ohm', rotulo: 'Lei de Ohm', relogio: rel, mostrar: [['grafico', 'Gráfico V × i'], ['resistencia', 'Resistência']] },
    { id: 'associar', rotulo: 'Associações', relogio: rel, mostrar: [['correntes', 'Tensão e corrente'], ['potencias', 'Potência'], ['equivalente', 'Resistência equivalente']] },
    { id: 'chuveiro', rotulo: 'Chuveiro', relogio: rel, mostrar: [['conta', 'Cálculo da potência'], ['corrente', 'Corrente e disjuntor']] },
    { id: 'desafio', rotulo: 'Desafio', relogio: rel, mostrar: [['correntes', 'Tensão e corrente'], ['equivalente', 'Resistência equivalente'], ['conta', 'Cálculo da potência']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); if (!semMovimento()) palco.relogio.tocar(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'ohm';
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
    if (!semMovimento()) palco.relogio.tocar();
  },
});
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const fundo = svg('g');
palco.mundo.append(fundo);

type P = [number, number];
/** Cargas andando em um caminho; a distância percorrida cresce com a corrente. */
function cargas(pts: P[], i: number, t: number) {
  const trechos = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]));
  const total = trechos.reduce((a, b) => a + b, 0);
  const n = Math.max(1, Math.round(total / 42));
  return Array.from({ length: n }, (_, k) => {
    let d = (((k * total) / n + t * i * 90) % total + total) % total;
    let j = 0;
    while (j < trechos.length - 1 && d > trechos[j]) d -= trechos[j++];
    const f = d / trechos[j];
    return `<circle cx="${(pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f).toFixed(1)}" cy="${(pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f).toFixed(1)}" r="6" fill="#ffd43b" stroke="#7a5b00" stroke-width="1.5"/>`;
  }).join('');
}
const fio = (...caminhos: P[][]) => `<path d="${caminhos.map((c) => `M${c.map((p) => p.join(' ')).join('L')}`).join('')}" fill="none" stroke="#343a40" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`;
const fonteDe = (x: number, y: number, u: number) => `<rect x="${x - 38}" y="${y - 56}" width="76" height="112" rx="8" fill="#364fc7" stroke="#14182b" stroke-width="4"/>${letra('+', x, y - 28, 28, '#fff')}${letra(`${num(u, 1)} V`, x, y + 9, 22, '#fff')}${letra('−', x, y + 45, 28, '#fff')}`;
/** Resistor deitado, centrado em (x, y), que fica avermelhado com a potência. */
const resistor = (x: number, y: number, nome: string, calor: number) => `<rect x="${x - 52}" y="${y - 21}" width="104" height="42" rx="10" fill="#ff6b3d" opacity="${Math.min(0.8, calor)}" stroke="#ff6b3d" stroke-width="16"/><rect x="${x - 52}" y="${y - 21}" width="104" height="42" rx="10" fill="#f3d9b1" stroke="#7a4a21" stroke-width="4"/>${letra(nome, x, y + 7, 21)}`;
const medidor = (x: number, y: number, l: string, v: string, cor: string) => `<circle cx="${x}" cy="${y}" r="42" fill="#fff" stroke="${cor}" stroke-width="6"/>${letra(l, x, y - 10, 21, cor)}${letra(v, x, y + 18, 20)}`;

function cenaOhm(t: number, ver: ReadonlySet<string>) {
  const i = corrente(e.material, e.u, e.r);
  const volta: P[] = [[190, 290], [190, 150], [460, 150], [460, 430], [190, 430], [190, 290]];
  let s = parede() + fio(volta) + fio([[270, 430], [270, 520], [400, 520], [400, 430]]) + (i > 0 ? cargas(volta, i, t) : '') + fonteDe(190, 290, e.u) + medidor(325, 150, 'A', `${num(i, 2)} A`, '#c92a2a');
  s += e.material === 'resistor' ? resistor(335, 430, `${e.r} Ω`, (e.u * i) / 25) : `<circle cx="335" cy="425" r="${44 + e.u * 3}" fill="#ffd43b" opacity="${e.u / 20}"/><circle cx="335" cy="425" r="34" fill="#fffbe6" stroke="#495057" stroke-width="4"/><path d="M305 430l14-18 10 18 10-18 10 18 16-18" fill="none" stroke="${e.u > 2 ? '#e8590c' : '#868e96'}" stroke-width="4"/>`;
  s += medidor(335, 520, 'V', `${num(e.u, 1)} V`, '#1864ab');
  // Sem o gráfico e sem a conta, o circuito fica no meio da cena.
  if (!ver.has('grafico') && !ver.has('resistencia')) return `${parede()}<g transform="translate(175 0)">${s.slice(parede().length)}</g>`;
  if (ver.has('grafico')) {
    const [x0, y0, l, h] = [590, 420, 240, 310];
    const maior = e.material === 'resistor' ? Math.max(1.6, corrente('resistor', 12, e.r) * 1.05) : 1.6;
    const p = (u: number): P => [x0 + (u / 12) * l, y0 - (corrente(e.material, u, e.r) / maior) * h];
    const [px, py] = p(e.u);
    s += placa(512, 66, 348, 420) + `<path d="M${x0} ${y0 - h}V${y0}H${x0 + l}" fill="none" stroke="#14182b" stroke-width="3"/><polyline points="${Array.from({ length: 61 }, (_, k) => p(k / 5).map((v) => v.toFixed(1)).join()).join(' ')}" fill="none" stroke="#c92a2a" stroke-width="5"/><path d="M${x0} ${py}H${px}V${y0}" fill="none" stroke="#868e96" stroke-width="2.5" stroke-dasharray="6 6"/><circle cx="${px}" cy="${py}" r="10" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>${[0, 4, 8, 12].map((u) => letra(String(u), x0 + (u / 12) * l, y0 + 25, 19, '#495057')).join('')}${letra('tensão (V)', x0 + l / 2, y0 + 50, 20, '#495057')}${letra('corrente (A)', x0 + 45, 94, 20, '#495057')}${[0.5, 1].map((f) => letra(num(maior * f, 1), x0 - 9, y0 - h * f + 7, 19, '#495057', 'end')).join('')}`;
  }
  return s + (ver.has('resistencia') ? placa(512, 510, 348, 62) + letra(e.u > 0 ? `R = V ÷ i = ${num(e.u / i, 1)} Ω` : 'Aumente a tensão para medir.', 689, 549, 23, '#a33407') : '');
}
const CAMINHOS: Record<Ligacao, { geral: P[]; ramos: P[]; fios: P[][] }> = {
  serie: { geral: [[200, 300], [200, 130], [800, 130], [800, 420], [200, 420], [200, 300]], ramos: [[370, 130], [630, 130], [500, 420]], fios: [] },
  paralelo: { geral: [[200, 300], [200, 80], [800, 80]], ramos: [[570, 145], [570, 280], [570, 415]], fios: [145, 280, 415].map((y): P[] => [[400, y], [800, y]]) },
  mista: { geral: [], ramos: [[380, 130], [630, 230], [630, 400]], fios: [] },
};
function cenaAssociar(t: number, ver: ReadonlySet<string>) {
  const c = associar(e.tipo, e.rs, e.fonte);
  const [a, b, d] = c.ramos.map((x) => x.i);
  // Cada malha: caminho completo por um ramo, com a corrente daquele ramo.
  const rotas: Array<[P[], number]> = e.tipo === 'serie' ? [[CAMINHOS.serie.geral, c.total]]
    : e.tipo === 'paralelo' ? ([[145, a], [280, b], [415, d]] as const).map(([y, i]): [P[], number] => [[[400, y], [760, y]], i]).concat([[[[200, 300], [200, 80], [400, 80], [400, 415]], c.total], [[[760, 145], [760, 518], [200, 518], [200, 300]], c.total]])
      : [[[[470, 230], [790, 230], [790, 315]], b], [[[470, 400], [790, 400], [790, 315]], d], [[[200, 300], [200, 130], [470, 130], [470, 230]], c.total], [[[790, 315], [850, 315], [850, 490], [200, 490], [200, 300]], c.total], [[[470, 230], [470, 400]], d]];
  const pos = CAMINHOS[e.tipo].ramos;
  let s = parede() + fio(...rotas.map(([p]) => p)) + rotas.map(([p, i]) => cargas(p, i, t)).join('') + fonteDe(200, 300, e.fonte);
  s += pos.map(([x, y], k) => {
    const r = c.ramos[k];
    const linhas = [...(ver.has('correntes') ? [`${num(r.u, 1)} V · ${num(r.i, 2)} A`] : []), ...(ver.has('potencias') ? [`${num(r.p, 1)} W`] : [])];
    return resistor(x, y, `${r.r} Ω`, r.p / 18) + (linhas.length ? placa(x - 98, y + 27, 196, linhas.length * 25 + 9) + linhas.map((l, j) => letra(l, x, y + 51 + j * 25, 20, j || !ver.has('correntes') ? '#a33407' : '#1864ab')).join('') : '') + letra(`R${k + 1}`, x, y - 30, 20);
  }).join('');
  return s + (ver.has('equivalente') ? placa(230, 540, 540, 50) + letra(`R equivalente = ${num(c.req, 1)} Ω · corrente total ${num(c.total, 2)} A`, 500, 573, 22, '#364fc7') : '');
}
function cenaChuveiro(t: number, ver: ReadonlySet<string>) {
  const { p, i } = chuveiro(e.rede, e.rc);
  const caiu = i > DISJUNTOR;
  const calor = caiu ? 0 : Math.min(1, p / 7500);
  const agua = calor > 0.65 ? '#ffa8a8' : calor > 0.3 ? '#a5d8ff' : '#4dabf7';
  const espiras = Math.round(4 + e.rc * 0.5);
  const gotas = Array.from({ length: 60 }, (_, k) => { const f = (t * 1.3 + k * 0.618) % 1; const x = 215 + ((k * 37) % 190); return `<path d="M${x} ${205 + f * 330}v16" stroke="${agua}" stroke-width="4" stroke-linecap="round"/>`; }).join('');
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#dff1f3"/><path d="${Array.from({ length: 26 }, (_, k) => `M${-500 + k * 80} -500V1200`).join('')}${Array.from({ length: 22 }, (_, k) => `M-900 ${-480 + k * 80}H1900`).join('')}" stroke="#c0dfe3" stroke-width="3"/><rect x="-2000" y="548" width="5000" height="2000" fill="#9db8bd"/>${gotas}<path d="M310-600V70" stroke="#adb5bd" stroke-width="22"/><path d="M225 70h170l32 116H193z" fill="#fff" stroke="#495057" stroke-width="5" stroke-linejoin="round"/><path d="M193 186h234v16H193z" fill="#ced4da" stroke="#495057" stroke-width="4"/>`;
  const L = 150;
  s += `<path d="M${310 - L / 2} 132${Array.from({ length: espiras }, (_, k) => `l${L / espiras / 4} -17l${L / espiras / 2} 34l${L / espiras / 4} -17`).join('')}" fill="none" stroke="${calor > 0.65 ? '#e03131' : calor > 0.3 ? '#e8590c' : '#868e96'}" stroke-width="4" stroke-linejoin="round"/>`;
  if (calor > 0.5) s += [235, 310, 385].map((x) => `<path d="M${x} 500q-14-20 0-40t0-40" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>`).join('');
  s += placa(480, 40, 380, 118) + letra(caiu ? 'Disjuntor desarmado' : calor > 0.65 ? 'Água quente' : calor > 0.3 ? 'Água morna' : 'Água quase fria', 670, 84, 24) + letra(`${caiu ? 'precisaria de ' : ''}${num(p, 0)} W`, 670, 130, caiu ? 24 : 32, '#a33407');
  if (ver.has('conta')) s += placa(480, 176, 380, 108) + letra('P = V² ÷ R', 670, 214, 24) + letra(`${e.rede}² ÷ ${num(e.rc)} = ${num(p, 0)} W`, 670, 254, 23, '#364fc7');
  if (ver.has('corrente')) s += placa(480, 302, 380, 226) + letra(`${caiu ? 'pediria' : 'i = V ÷ R ='} ${num(i, 1)} A`, 670, 342, 23, '#364fc7') + `<rect x="620" y="362" width="100" height="112" rx="8" fill="#e9ecef" stroke="#495057" stroke-width="4"/><rect x="648" y="${caiu ? 418 : 380}" width="44" height="40" rx="5" fill="${caiu ? '#c92a2a' : '#2b8a3e'}" stroke="#14182b" stroke-width="3"/>${letra(`disjuntor de ${DISJUNTOR} A: ${caiu ? 'desligado' : 'ligado'}`, 670, 510, 21)}`;
  return s;
}

/* ---------- Controles ---------- */
const ctrlOhm = () => {
  const u = deslizante('Tensão', { min: 0, max: 12, passo: 0.5 }, (v) => `${num(v, 1)} V`, (v) => mudar({ u: v }));
  const m = lista('Componente', [['resistor', 'Resistor'], ['lampada', 'Lâmpada de filamento']] as Array<[Material, string]>, (material) => mudar({ material }));
  const r = deslizante('Resistência', { min: 5, max: 30, passo: 5 }, (v) => `${v} Ω`, (v) => mudar({ r: v }));
  return { nos: [u.caixa, m.caixa, r.caixa], atualizar() { u.definir(e.u); m.definir(e.material); r.definir(e.r); r.caixa.querySelector('input')!.disabled = e.material === 'lampada'; } };
};
const ctrlAssoc = () => {
  const t = lista('Ligação', [['serie', 'Em série'], ['paralelo', 'Em paralelo'], ['mista', 'Mista']] as Array<[Ligacao, string]>, (tipo) => mudar({ tipo }));
  const f = deslizante('Fonte', { min: 3, max: 24, passo: 3 }, (v) => `${v} V`, (fonte) => mudar({ fonte }));
  const rs = [0, 1, 2].map((k) => deslizante(`R${k + 1}`, { min: 10, max: 60, passo: 10 }, (v) => `${v} Ω`, (v) => mudar({ rs: e.rs.map((x, j) => (j === k ? v : x)) })));
  return { nos: [t.caixa, f.caixa, ...rs.map((r) => r.caixa)], atualizar() { t.definir(e.tipo); f.definir(e.fonte); rs.forEach((r, k) => r.definir(e.rs[k])); } };
};
const ctrlChuv = () => {
  const v = lista('Rede elétrica', [['127', '127 V'], ['220', '220 V']] as Array<[string, string]>, (x) => mudar({ rede: Number(x) }));
  const r = deslizante('Resistência do chuveiro', { min: 4, max: 24 }, (x) => `${x} Ω`, (rc) => mudar({ rc }));
  return { nos: [v.caixa, r.caixa], atualizar() { v.definir(String(e.rede)); r.definir(e.rc); } };
};
const [o1, o2, a1, a2, c1, c2] = [ctrlOhm(), ctrlOhm(), ctrlAssoc(), ctrlAssoc(), ctrlChuv(), ctrlChuv()];
palco.painel('ohm').append(...o1.nos);
palco.painel('associar').append(...a1.nos);
palco.painel('chuveiro').append(...c1.nos);
const previsoes = [
  previsao({ pergunta: 'Num resistor ôhmico, a tensão dobra. O que acontece com a corrente?', opcoes: ['Dobra', 'Cai à metade', 'Fica igual'], certa: 0, explicacao: 'i = V ÷ R. Com R constante, o gráfico é uma reta que passa pela origem. Na lâmpada de filamento isso não vale, porque ela esquenta.' }, () => { mudar({ material: 'resistor', r: 10, u: 12 }); palco.marcar('grafico'); }),
  previsao({ pergunta: 'Três resistores passam da ligação em série para a em paralelo, com a mesma fonte. A corrente total…', opcoes: ['diminui', 'aumenta', 'não muda'], certa: 1, explicacao: 'Em paralelo há mais caminhos: a resistência equivalente fica menor do que a menor delas, e a corrente total cresce.' }, () => { mudar({ tipo: 'paralelo', rs: [10, 20, 30], fonte: 12 }); palco.marcar('correntes'); palco.marcar('equivalente'); }),
  previsao({ pergunta: 'Para a água sair mais quente, a resistência do chuveiro deve ser…', opcoes: ['maior', 'menor'], certa: 1, explicacao: 'A tensão da rede é fixa. Com P = V² ÷ R, menos resistência deixa passar mais corrente e aumenta a potência.' }, () => { mudar({ rede: 220, rc: 7 }); palco.marcar('conta'); palco.marcar('corrente'); }),
];
(['ohm', 'associar', 'chuveiro'] as const).forEach((id, i) => palco.rodape(id).append(previsoes[i].caixa));
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; palco.atualizar(); };
const perto = (a: number, b: number, d = 0.01) => Math.abs(a - b) < d;
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Faça passar 0,4 A por um resistor de 20 Ω.', explicacao: 'V = R · i = 20 × 0,4 = 8 V.', conferir: () => e.material === 'resistor' && e.r === 20 && perto(e.u, 8), preparar: em('ohm', { u: 3 }) },
  { enunciado: 'Monte uma associação com resistência equivalente de exatamente 20 Ω.', explicacao: 'Uma saída: mista, com R1 = 10 e R2 = R3 = 20. Outra: três de 60 em paralelo.', conferir: () => perto(associar(e.tipo, e.rs, e.fonte).req, 20), preparar: em('associar') },
  { enunciado: 'Em 220 V, deixe o chuveiro com a maior potência possível sem desarmar o disjuntor de 40 A.', explicacao: 'Com 6 Ω, passam 36,7 A e a potência é de 8 067 W. Com 5 Ω já seriam 44 A.', conferir: () => e.rede === 220 && e.rc === 6, preparar: em('chuveiro', { rc: 15 }) },
  { enunciado: 'Numa ligação em série, uma lâmpada queima. As outras…', opcoes: ['apagam', 'brilham mais', 'continuam iguais'], certa: 0, explicacao: 'Há um só caminho: aberto em um ponto, a corrente para. Por isso as casas usam ligação em paralelo.', preparar: em('associar') },
  { enunciado: 'Um aparelho de 1 100 W é ligado em 220 V. A corrente é de…', opcoes: ['0,2 A', '5 A', '20 A'], certa: 1, explicacao: 'i = P ÷ V = 1 100 ÷ 220 = 5 A.', preparar: em('chuveiro') },
]));
palco.painel('desafio').append(trilha.caixa, ...o2.nos, ...a2.nos, ...c2.nos);

function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena: Cena = tela === 'desafio' ? bancada : tela;
  fundo.innerHTML = cena === 'ohm' ? cenaOhm(tempo, tela === 'desafio' ? new Set(['grafico']) : mostrar) : cena === 'associar' ? cenaAssociar(tempo, mostrar) : cenaChuveiro(tempo, tela === 'desafio' ? new Set([...mostrar, 'corrente']) : mostrar);
  for (const c of [o1, o2, a1, a2, c1, c2]) c.atualizar();
  ([[o2, 'ohm'], [a2, 'associar'], [c2, 'chuveiro']] as const).forEach(([c, id]) => c.nos.forEach((n) => (n.hidden = bancada !== id)));
}
palco.iniciar();
if (!semMovimento()) palco.relogio.tocar();
