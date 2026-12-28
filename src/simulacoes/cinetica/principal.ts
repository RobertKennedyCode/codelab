/** Velocidade das reações (Ensino Médio): comprimido, colisões e energia de ativação. */
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { bancadaDeMadeira, letra, livros, parede, placa, tubos } from '../laboratorio';
import { lista, num, previsao } from '../mat8/ui';
import { acima, concentracao, densidade, fator, kelvin, restante, tempoDoComprimido } from './calculos';
import './estilo.css';

type Cena = 'copos' | 'colisoes' | 'energia';
type Tela = Cena | 'desafio';
type Copo = { t: number; po: boolean };
const inicial = () => ({ copos: [{ t: 5, po: false }, { t: 60, po: false }] as [Copo, Copo], temp: 25, conc: 1, cat: false });
let e = inicial();
let aba: Tela = 'copos';
let bancada: Cena = 'copos';
const relCopos = { duracao: 150, porSegundo: 12, passo: 5 };
const relLivre = { duracao: 1e6, porSegundo: 1, passo: 0.5 };
const palco = montarPalco<Tela>(document.body, {
  pagina: 'cinetica.html',
  titulo: 'Velocidade das reações',
  descricao: 'Copos com comprimido efervescente, partículas em colisão e gráfico de energia',
  roteiro: {
    objetivo: 'Explicar pela teoria das colisões como temperatura, superfície de contato, concentração e catalisador mudam a velocidade de uma reação.',
    perguntas: ['Por que o alimento dura mais na geladeira?', 'Toda colisão entre partículas gera produto?', 'O catalisador muda a quantidade final de produto?', 'Por que a palha de aço enferruja mais depressa que um prego?'],
    atividade: 'Com comprimidos efervescentes, os grupos medem o tempo de reação em água gelada, ambiente e morna, com o comprimido inteiro e em pó, montam a tabela e comparam com a simulação. Usem água morna, nunca fervente, e não bebam as soluções. Os tempos do comprimido são aproximados e foram ajustados para a aula. A energia de ativação (50 kJ/mol, e 35 com catalisador) é um exemplo, não de uma reação específica. Nas colisões, a proporção de partículas destacadas foi ampliada para dar para ver.',
  },
  abas: [
    { id: 'copos', rotulo: 'Comprimido', relogio: relCopos, mostrar: [['tempos', 'Tempo de reação'], ['curva', 'Gráfico']], cronometro: (t) => `${t.toFixed(0)} s` },
    { id: 'colisoes', rotulo: 'Colisões', relogio: relLivre, mostrar: [['energia', 'Partículas com energia suficiente'], ['velocidade', 'Velocidade da reação']] },
    { id: 'energia', rotulo: 'Energia', mostrar: [['fracao', 'Fração que reage'], ['fria', 'Comparar com 25 °C']] },
    { id: 'desafio', rotulo: 'Desafio', relogio: relCopos, mostrar: [['tempos', 'Tempo de reação'], ['velocidade', 'Velocidade da reação'], ['fracao', 'Fração que reage']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); if (nova === 'colisoes' && !semMovimento()) palco.relogio.tocar(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'copos';
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const r = palco.relogio;
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const mudarCopo = (i: number, parte: Partial<Copo>) => { e.copos = e.copos.map((c, j) => (j === i ? { ...c, ...parte } : c)) as [Copo, Copo]; r.voltar(); };
const jogar = () => { r.voltar(); if (semMovimento()) r.irPara(15); else r.tocar(); };
const fundo = svg('g');
palco.mundo.append(fundo);

const total = (c: Copo) => tempoDoComprimido(c.t, c.po);
function copo(x: number, c: Copo, t: number, i: number, ver: ReadonlySet<string>) {
  const [l, topo, base] = [200, 190, 460];
  const T = total(c);
  const sobra = t > 0 ? restante(t, T) : 1;
  const agindo = t > 0 && sobra > 0.002;
  const cor = c.t < 15 ? '#a5d8ff' : c.t < 45 ? '#d0ebff' : '#ffe3d3';
  const meio = x + l / 2;
  const y = t > 0 ? base - 12 : 130;
  const pedra = c.po ? Array.from({ length: 30 }, (_, k) => (k / 30 < sobra ? `<circle cx="${meio - 45 + ((k * 37) % 90)}" cy="${y - ((k * 13) % (t > 0 ? 10 : 24))}" r="4.500" fill="#fff" stroke="#adb5bd" stroke-width="1.5"/>` : '')).join('') : `<ellipse cx="${meio}" cy="${y - 4}" rx="${42 * Math.sqrt(sobra)}" ry="${12 * Math.sqrt(sobra)}" fill="#fff" stroke="#868e96" stroke-width="3"/>`;
  const n = agindo ? Math.round(Math.min(46, (60 / T) * 14 * Math.sqrt(sobra) + 4)) : 0;
  const bolhas = Array.from({ length: n }, (_, k) => { const f = (t * (0.09 + (k % 5) * 0.02) + k * 0.37) % 1; return `<circle cx="${meio - 60 + ((k * 53) % 120) * (0.6 + f * 0.6) + 10 * Math.sin(k + t)}" cy="${base - 18 - f * 200}" r="${3 + (k % 4) * 1.6}" fill="#fff" fill-opacity=".8" stroke="#74c0fc" stroke-width="1.5"/>`; }).join('');
  return `<path d="M${x + 4} ${topo + 40}h${l - 8}V${base - 4}h${8 - l}z" fill="${cor}"/>${bolhas}${pedra}<path d="M${x} ${topo}V${base}h${l}V${topo}" fill="none" stroke="#5c7c99" stroke-width="7" stroke-linejoin="round"/>${c.t > 45 ? `<path d="M${meio - 30} 176q-10-14 0-28t0-28M${meio + 24} 176q-10-14 0-28t0-28" fill="none" stroke="#adb5bd" stroke-width="4" stroke-linecap="round" opacity=".7"/>` : ''}${placa(x - 25, 484, l + 50, 90)}${letra(`copo ${i + 1}: ${c.t} °C, ${c.po ? 'em pó' : 'inteiro'}`, meio, 516, 21)}${letra(ver.has('tempos') ? `acaba em ${num(T, 0)} s` : t >= T ? `acabou!` : agindo ? 'reagindo…' : 'pronto para começar', meio, 552, 20, '#364fc7')}`;
}
function cenaCopos(t: number, ver: ReadonlySet<string>) {
  let s = parede() + bancadaDeMadeira(462) + tubos(20, 464) + livros(930, 464) + copo(190, e.copos[0], t, 0, ver) + copo(610, e.copos[1], t, 1, ver) + placa(420, 14, 160, 46) + letra(`${num(t, 0)} s`, 500, 46, 26);
  if (ver.has('curva')) {
    const [x0, y0, l, h] = [420, 410, 150, 240];
    const p = (tt: number, v: number) => `${(x0 + 18 + (tt / 150) * (l - 24)).toFixed(1)},${(y0 - 26 - v * (h - 60)).toFixed(1)}`;
    s += placa(x0 - 5, y0 - h, l + 20, h + 14) + `<path d="M${x0 + 18} ${y0 - h + 14}V${y0 - 26}H${x0 + l}" fill="none" stroke="#14182b" stroke-width="3"/>${letra('gás × tempo', x0 + 85, y0 + 2, 18)}` + e.copos.map((c, i) => `<polyline points="${Array.from({ length: 41 }, (_, k) => p((t * k) / 40, 1 - restante((t * k) / 40, total(c)))).join(' ')}" fill="none" stroke="${i ? '#c92a2a' : '#1864ab'}" stroke-width="4" ${i ? '' : 'stroke-dasharray="9 5"'}/>`).join('');
  }
  return s;
}
const dobrar = (v: number, l: number) => { const m = ((v % (2 * l)) + 2 * l) % (2 * l); return m > l ? 2 * l - m : m; };
const relativa = () => kelvin(e.temp) / kelvin(25);
const LIMITE = () => (e.cat ? 2.2 : 3.4); // em unidades de RT, só para a figura
function cenaColisoes(t: number, ver: ReadonlySet<string>) {
  const n = Math.round(26 * e.conc);
  const rapidez = Math.sqrt(relativa()) ** 3;
  const bons = Math.round(n * Math.min(0.9, acima(LIMITE(), relativa()) * 2.2));
  const [x0, y0, l, a] = [160, 80, 440, 400];
  const k = concentracao(1, 0.035 * fator(e.temp, false) ** 0.8 * (e.cat ? 5 : 1) * e.conc, t);
  const bolas = Array.from({ length: n }, (_, i) => {
    const forte = (i * 7) % n < bons;
    const v = rapidez * (forte ? 1.5 : 0.75);
    const x = x0 + 18 + dobrar(i * 91 + t * v * (60 + (i % 7) * 13) * (i % 2 ? 1 : -1), l - 36);
    const y = y0 + 18 + dobrar(i * 67 + t * v * (52 + (i % 5) * 17) * (i % 3 ? 1 : -1), a - 36);
    const pronto = i / n > k;
    return `${ver.has('energia') && forte ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="19" fill="#ffd43b" opacity=".65"/>` : ''}<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11" fill="${pronto ? '#9c36b5' : i % 2 ? '#e03131' : '#1c7ed6'}" stroke="#14182b" stroke-width="2"/>${pronto ? `<circle cx="${(x + 13).toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="#9c36b5" stroke="#14182b" stroke-width="2"/>` : ''}`;
  }).join('');
  const f = fator(e.temp, e.cat) * e.conc ** 2;
  return `${parede()}<rect x="${x0}" y="${y0}" width="${l}" height="${a}" rx="10" fill="#fff" stroke="#14182b" stroke-width="6"/>${bolas}${e.cat ? `<rect x="${x0 + 3}" y="${y0 + a - 16}" width="${l - 6}" height="13" fill="#868e96"/>` : ''}${placa(630, 80, 236, 250)}${letra('o que reage', 748, 116, 22)}<circle cx="662" cy="152" r="11" fill="#1c7ed6" stroke="#14182b" stroke-width="2"/><circle cx="690" cy="152" r="11" fill="#e03131" stroke="#14182b" stroke-width="2"/>${letra('reagentes', 772, 159, 20)}<circle cx="664" cy="194" r="11" fill="#9c36b5" stroke="#14182b" stroke-width="2"/><circle cx="677" cy="194" r="9" fill="#9c36b5" stroke="#14182b" stroke-width="2"/>${letra('produto', 772, 201, 20)}${ver.has('energia') ? `<circle cx="674" cy="238" r="17" fill="#ffd43b"/>${letra('energia de sobra', 780, 245, 19)}` : ''}${letra(`${num((1 - k) * 100, 0)}% já reagiu`, 748, 302, 22, '#9c36b5')}
    ${ver.has('velocidade') ? placa(630, 350, 236, 130) + letra('velocidade', 748, 388, 21) + letra(`${f >= 10 ? num(f, 0) : num(f, 1)} ×`, 748, 428, 30, '#a33407') + letra('a de 25 °C, sem catalisador', 748, 460, 17) : ''}${placa(200, 508, 600, 66)}${letra(e.cat ? 'Com catalisador (faixa cinza), menos energia basta.' : 'Só colisões com energia suficiente formam produto.', 500, 549, 21, '#364fc7')}`;
}
function cenaEnergia(ver: ReadonlySet<string>) {
  const [x0, y0, l, h] = [190, 440, 640, 350];
  const t = relativa();
  // Eixo em unidades de RT a 25 °C; o limite do desenho é ilustrativo.
  const corte = e.cat ? 2 : 3.4;
  const px = (x: number) => x0 + (x / 9) * l;
  const py = (d: number) => y0 - (d / 0.62) * h;
  const curva = (tt: number) => Array.from({ length: 181 }, (_, i) => `${px(i / 20).toFixed(1)},${py(densidade(i / 20, tt)).toFixed(1)}`).join(' ');
  const area = `M${px(corte)} ${y0}${Array.from({ length: 81 }, (_, i) => { const x = corte + ((9 - corte) * i) / 80; return `L${px(x).toFixed(1)} ${py(densidade(x, t)).toFixed(1)}`; }).join('')}V${y0}z`;
  return `${parede()}<rect x="130" y="16" width="740" height="568" rx="12" fill="#fff" stroke="#495057" stroke-width="4"/><path d="M${x0} 60V${y0}H${x0 + l + 10}" fill="none" stroke="#14182b" stroke-width="3"/>${letra('número de partículas', x0 + 6, 50, 19, '#495057', 'start')}${letra('energia →', x0 + l - 30, y0 + 28, 20, '#495057')}<path d="${area}" fill="#ffa94d"/>${ver.has('fria') ? `<polyline points="${curva(1)}" fill="none" stroke="#1864ab" stroke-width="4" stroke-dasharray="10 7"/>` : ''}<polyline points="${curva(t)}" fill="none" stroke="#c92a2a" stroke-width="6"/><path d="M${px(corte)} 110V${y0}" stroke="#5f3dc4" stroke-width="4" stroke-dasharray="8 6"/>${letra(`energia de ativação${e.cat ? ' com catalisador' : ''}`, px(corte) + 8, 104, 19, '#5f3dc4')}${letra(`— ${e.temp} °C`, 700, 170, 21, '#c92a2a')}${ver.has('fria') ? letra('- - 25 °C', 700, 198, 21, '#1864ab') : ''}
    ${placa(180, 490, 640, 76)}${letra('área laranja: partículas com energia para reagir', 500, 522, 21)}${letra(ver.has('fracao') ? `nesta figura, ${num(acima(corte, t) * 100, 1)}% das partículas` : 'que parte delas consegue?', 500, 552, 20, '#a33407')}`;
}

/* ---------- Controles ---------- */
const ctrlCopos = () => {
  const itens = [0, 1].map((i) => ({ t: deslizante(`Copo ${i + 1}: água`, { min: 5, max: 65, passo: 5 }, (v) => `${v} °C`, (t) => mudarCopo(i, { t })), f: lista(`Copo ${i + 1}: comprimido`, [['nao', 'inteiro'], ['sim', 'em pó']] as Array<['nao' | 'sim', string]>, (v) => mudarCopo(i, { po: v === 'sim' })) }));
  return { nos: [...itens.flatMap((x) => [x.t.caixa, x.f.caixa]), botao('Jogar os dois', jogar)], atualizar: () => itens.forEach((x, i) => { x.t.definir(e.copos[i].t); x.f.definir(e.copos[i].po ? 'sim' : 'nao'); }) };
};
const ctrlReacao = (comConc: boolean) => {
  const t = deslizante('Temperatura', { min: 5, max: 85, passo: 5 }, (v) => `${v} °C`, (temp) => { mudar({ temp }); if (comConc) r.voltar(); if (comConc && !semMovimento()) r.tocar(); });
  const c = deslizante('Concentração', { min: 0.5, max: 2, passo: 0.5 }, (v) => `${num(v, 1)} ×`, (conc) => { mudar({ conc }); r.voltar(); if (!semMovimento()) r.tocar(); });
  const m = el('input', { type: 'checkbox' });
  m.addEventListener('change', () => { mudar({ cat: m.checked }); if (comConc) { r.voltar(); if (!semMovimento()) r.tocar(); } });
  const cat = el('label', { class: 'opcao' }, m, el('span', {}, 'Catalisador'));
  return { nos: [t.caixa, ...(comConc ? [c.caixa] : []), cat], atualizar() { t.definir(e.temp); c.definir(e.conc); m.checked = e.cat; } };
};
const [c1, c2, x1, x2, n1] = [ctrlCopos(), ctrlCopos(), ctrlReacao(true), ctrlReacao(false), ctrlReacao(false)];
palco.painel('copos').append(...c1.nos);
palco.painel('colisoes').append(...x1.nos);
palco.painel('energia').append(...n1.nos);
const previsoes = [
  previsao({ pergunta: 'Dois comprimidos iguais, um inteiro e um em pó, caem em água na mesma temperatura. Qual acaba antes?', opcoes: ['O inteiro', 'O que está em pó', 'Os dois juntos'], certa: 1, explicacao: 'Em pó, há muito mais superfície em contato com a água: mais colisões a cada instante. A quantidade de gás no fim é a mesma.' }, () => { e.copos = [{ t: 25, po: false }, { t: 25, po: true }]; palco.marcar('curva'); jogar(); }, 'Jogar e observar'),
  previsao({ pergunta: 'Aumentar a temperatura acelera a reação principalmente porque…', opcoes: ['as partículas ficam maiores', 'mais partículas têm energia para reagir', 'surgem mais partículas'], certa: 1, explicacao: 'As colisões ficam um pouco mais frequentes, mas o efeito maior é a fração com energia acima da de ativação, que cresce muito.' }, () => { mudar({ temp: 65 }); palco.marcar('energia'); palco.marcar('velocidade'); if (!semMovimento()) r.tocar(); }),
  previsao({ pergunta: 'O que o catalisador faz?', opcoes: ['Aumenta a energia das partículas', 'Diminui a energia necessária para reagir', 'Aumenta a quantidade de produto'], certa: 1, explicacao: 'Ele oferece outro caminho, com menor energia de ativação. A curva das partículas não muda: a linha do limite é que recua.' }, () => { mudar({ cat: true, temp: 25 }); palco.marcar('fracao'); }),
];
(['copos', 'colisoes', 'energia'] as const).forEach((id, i) => palco.rodape(id).append(previsoes[i].caixa));
const em = (c: Cena, f: (x: ReturnType<typeof inicial>) => void = () => {}) => () => { bancada = c; e = inicial(); f(e); r.pausar(); r.configurar(relCopos); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Faça o comprimido do copo 1 acabar antes do copo 2, sem mudar o copo 2.', explicacao: 'Com o copo 2 a 60 °C e inteiro, vale usar o pó no copo 1: a 40 °C ele já ganha.', conferir: () => { const [a, b] = e.copos; return b.t === 60 && !b.po && total(a) < total(b); }, preparar: em('copos', (x) => { x.copos = [{ t: 5, po: false }, { t: 60, po: false }]; }) },
  { enunciado: 'Deixe os dois copos com o mesmo tempo de reação.', explicacao: 'Mesma temperatura e mesma forma.', conferir: () => Math.abs(total(e.copos[0]) - total(e.copos[1])) < 1, preparar: em('copos') },
  { enunciado: 'Sem mudar a temperatura de 25 °C, aumente a fração de partículas que reage.', explicacao: 'O catalisador diminui a energia de ativação.', conferir: () => e.cat && e.temp === 25, preparar: em('energia') },
  { enunciado: 'Guardar o leite na geladeira ajuda porque o frio…', opcoes: ['mata todas as bactérias', 'deixa as reações mais lentas', 'retira a água'], certa: 1, explicacao: 'As reações das bactérias ficam mais lentas, e o leite demora mais para estragar.', preparar: em('copos') },
  { enunciado: 'No fim da reação, com catalisador, a quantidade de produto é…', opcoes: ['maior', 'menor', 'a mesma'], certa: 2, explicacao: 'O catalisador só muda a rapidez e não é consumido.', preparar: em('energia', (x) => { x.cat = true; }) },
]));
palco.painel('desafio').append(trilha.caixa, ...c2.nos, ...x2.nos);

function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena: Cena = tela === 'desafio' ? bancada : tela;
  fundo.innerHTML = cena === 'copos' ? cenaCopos(tempo, mostrar) : cena === 'colisoes' ? cenaColisoes(tempo, mostrar) : cenaEnergia(mostrar);
  for (const c of [c1, c2, x1, x2, n1]) c.atualizar();
  c2.nos.forEach((n) => (n.hidden = bancada !== 'copos'));
  x2.nos.forEach((n) => (n.hidden = bancada !== 'energia'));
}
palco.iniciar();
r.pausar();
