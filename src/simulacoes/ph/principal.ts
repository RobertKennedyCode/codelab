/** pH (Ensino Médio): medir substâncias, diluir um ácido e acompanhar uma neutralização. */
import { botao } from '../../base/controles';
import { svg } from '../../base/dom';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { bancadaDeMadeira, frasco, letra, livros, parede, placa, tubos } from '../laboratorio';
import { limitar, lista, num, previsao } from '../mat8/ui';
import { classificar, corDoIndicador, hidrogenio, ph, SUBSTANCIAS, titular } from './calculos';
import './estilo.css';

type Cena = 'medir' | 'diluir' | 'neutralizar';
type Tela = Cena | 'desafio';
const LONGE = { x: 600, y: 340 };
const inicial = () => ({ qual: 'limao', sonda: { ...LONGE }, diluicoes: 0, base: 0 });
let e = inicial();
let aba: Tela = 'medir';
let bancada: Cena = 'medir';
const INICIO = 0.01; // mol/L de ácido na aba Diluir
const MAX = 9;

const ind: [string, string] = ['indicador', 'Indicador colorido'];
const ions: [string, string] = ['ions', 'H⁺ e OH⁻'];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'ph.html',
  titulo: 'pH, diluição e neutralização',
  descricao: 'Laboratório com béquer, sonda de pH, escala colorida e bureta',
  roteiro: {
    objetivo: 'Relacionar o pH à concentração de íons H⁺, prever o efeito da diluição e interpretar a curva de uma titulação de ácido forte com base forte.',
    perguntas: ['O que significa dizer que a escala de pH é logarítmica?', 'Diluindo muito um ácido, ele pode virar base?', 'Por que o pH muda tão depressa perto do ponto de equivalência?', 'Por que nem toda solução neutra em outra temperatura tem pH 7?'],
    atividade: 'Os grupos ordenam as substâncias pelo pH antes de medir e depois conferem. Em seguida, completam uma tabela concentração × pH para cinco diluições e desenham a curva da titulação no caderno antes de ver a da tela. Se houver laboratório, repitam com extrato de repolho roxo, usando só vinagre, bicarbonato e água, com óculos e supervisão. Os valores de pH das substâncias são típicos e aproximados. Os cálculos valem para ácido e base fortes, a 25 °C, em soluções ideais; suco de limão e vinagre são ácidos fracos. O número de íons no desenho é só comparativo. Nunca misture água sanitária com ácidos: libera gás tóxico.',
  },
  abas: [
    { id: 'medir', rotulo: 'Medir', mostrar: [ind, ions] },
    { id: 'diluir', rotulo: 'Diluir', mostrar: [['valor', 'Valor do pH'], ind, ions] },
    { id: 'neutralizar', rotulo: 'Neutralizar', mostrar: [['valor', 'Valor do pH'], ind, ['curva', 'Curva de titulação']] },
    { id: 'desafio', rotulo: 'Desafio', mostrar: [['valor', 'Valor do pH'], ind, ions, ['curva', 'Curva de titulação']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'medir';
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const fundo = svg('g');
const sonda = svg('g');
sonda.innerHTML = '<rect x="-13" y="-120" width="26" height="70" rx="8" fill="#2b3fb8" stroke="#14182b" stroke-width="3"/><rect x="-7" y="-52" width="14" height="44" fill="#e9ecef" stroke="#14182b" stroke-width="3"/><circle r="10" fill="#ffd43b" stroke="#14182b" stroke-width="3"/><rect class="pega" x="-30" y="-125" width="60" height="145"/>';
const fio = svg('path', { fill: 'none', stroke: '#14182b', 'stroke-width': 5 });
palco.mundo.append(fundo, fio, sonda);
const moverSonda = (x: number, y: number) => mudar({ sonda: { x: limitar(x, 180, 660), y: limitar(y, 130, 430) } });
const rotularSonda = arrastavel(palco.cena, sonda, { rotulo: 'Sonda', aoArrastar: (p) => moverSonda(p.x, p.y), aoMover: (dx, dy) => moverSonda(e.sonda.x + dx * 30, e.sonda.y + dy * 30) });

/* ---------- Béquer ---------- */
const B = { x: 280, l: 220, base: 470, topo: 230 };
const mergulhada = () => e.sonda.x > B.x && e.sonda.x < B.x + B.l && e.sonda.y > 300;
function bequer(nivel: number, cor: string) {
  const y = B.base - nivel;
  return `<rect x="${B.x}" y="${y}" width="${B.l}" height="${nivel}" fill="${cor}"/><ellipse cx="${B.x + B.l / 2}" cy="${y}" rx="${B.l / 2}" ry="9" fill="#fff" opacity=".35"/><path d="M${B.x - 12} ${B.topo}l12 10V${B.base}h${B.l}V${B.topo}" fill="none" stroke="#5c7c99" stroke-width="6" stroke-linejoin="round"/><path d="${[60, 110, 160].map((d) => `M${B.x + 4} ${B.base - d}h26`).join('')}" stroke="#5c7c99" stroke-width="3"/>`;
}
/** Íons comparados: cada unidade de pH a partir de 7 acrescenta bolinhas de um lado. */
function bolinhas(v: number, nivel: number) {
  const [nh, noh] = [Math.round(limitar(4 + (7 - v) * 3.4, 0, 26)), Math.round(limitar(4 + (v - 7) * 3.4, 0, 26))];
  return Array.from({ length: nh + noh }, (_, i) => {
    const h = i < nh;
    const x = B.x + 24 + ((i * 67) % (B.l - 48));
    const y = B.base - 20 - ((i * 41) % Math.max(20, nivel - 40));
    return `<circle cx="${x}" cy="${y}" r="${h ? 9 : 12}" fill="${h ? '#c92a2a' : '#1864ab'}" stroke="#fff" stroke-width="2"/><path d="M${x - 4} ${y}h8${h ? `M${x} ${y - 4}v8` : ''}" stroke="#fff" stroke-width="2.5"/>`;
  }).join('');
}
/** Escala vertical de 0 a 14, com o ponteiro quando o valor é conhecido. */
function escala(v: number | null) {
  const [x, y, h] = [760, 60, 27];
  return placa(714, 22, 146, 440) + letra('pH', x + 20, 50, 22) + Array.from({ length: 15 }, (_, i) => `<rect x="${x}" y="${y + i * h}" width="40" height="${h}" fill="${corDoIndicador(i)}"/>${letra(String(i), x + 62, y + i * h + 20, 19)}`).join('')
    + (v === null ? '' : `<path d="M${x - 4} ${(y + (v + 0.5) * h).toFixed(1)}l-26-13v26z" fill="#14182b" stroke="#fff" stroke-width="2"/>`);
}
const visor = (t: string) => `<rect x="560" y="60" width="130" height="78" rx="12" fill="#343a40" stroke="#14182b" stroke-width="4"/><rect x="574" y="74" width="102" height="50" rx="6" fill="#0b1f17"/>${letra(t, 625, 109, 28, '#8ce99a')}`;
const lab = () => parede() + bancadaDeMadeira(472) + tubos(20, 474) + frasco(905, 474, '#b197fc') + livros(985, 474);

function curva(vb: number) {
  const [x0, y0, l, a] = [160, 60, 380, 130];
  const px = (v: number) => x0 + 40 + (v / 100) * (l - 60);
  const py = (v: number) => y0 + a - 12 - (v / 14) * (a - 24);
  const pts = Array.from({ length: Math.round(vb * 2) + 1 }, (_, i) => `${px(i / 2).toFixed(1)},${py(titular(0.1, 50, 0.1, i / 2)).toFixed(1)}`).join(' ');
  return placa(x0, y0 - 40, l, a + 70) + `<path d="M${x0 + 40} ${py(14)}V${py(0)}H${px(100)}" fill="none" stroke="#14182b" stroke-width="3"/><path d="M${x0 + 40} ${py(7)}H${px(100)}" stroke="#868e96" stroke-width="2" stroke-dasharray="6 6"/>${letra('7', x0 + 24, py(7) + 7, 19)}${letra('14', x0 + 22, py(14) + 7, 19)}${letra('mL de base', px(50), y0 + a + 14, 19)}<polyline points="${pts}" fill="none" stroke="#c92a2a" stroke-width="5"/><circle cx="${px(vb)}" cy="${py(titular(0.1, 50, 0.1, vb))}" r="8" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>`;
}
const bureta = (vb: number) => `<path d="M560 472V40H400" fill="none" stroke="#495057" stroke-width="10"/><rect x="520" y="464" width="80" height="10" rx="4" fill="#495057"/>` + `<rect x="376" y="${-30 + vb * 1.5}" width="28" height="${200 - vb * 1.5}" fill="#74c0fc"/><path d="M374-60V170l12 20h8l12-20V-60" fill="none" stroke="#5c7c99" stroke-width="5"/><path d="M368 178h44" stroke="#c92a2a" stroke-width="9" stroke-linecap="round"/>`;

/* ---------- Controles ---------- */
const itens = SUBSTANCIAS.map((s) => [s.id, s.nome] as [string, string]);
const pegar = (qual: string) => mudar({ qual, sonda: { ...LONGE } });
const [m1, m2] = [lista('Substância', itens, pegar), lista('Substância', itens, pegar)];
const mergulhar = () => botao('Mergulhar a sonda', () => moverSonda(390, 400), 'opcional');
palco.painel('medir').append(m1.caixa, mergulhar());
const ctrlDil = () => {
  const agua = botao('Diluir 10 vezes', () => mudar({ diluicoes: Math.min(MAX, e.diluicoes + 1) }));
  const zerar = botao('Começar de novo', () => mudar({ diluicoes: 0 }), 'opcional');
  return { nos: [agua, zerar], atualizar() { agua.disabled = e.diluicoes >= MAX; zerar.disabled = !e.diluicoes; } };
};
const ctrlBase = () => {
  const d = deslizante('Base adicionada', { min: 0, max: 100 }, (v) => `${v} mL`, (base) => mudar({ base }));
  return { nos: [d.caixa], atualizar: () => d.definir(e.base) };
};
const [d1, d2, n1, n2] = [ctrlDil(), ctrlDil(), ctrlBase(), ctrlBase()];
palco.painel('diluir').append(...d1.nos);
palco.painel('neutralizar').append(...n1.nos);
const previsoes = [
  previsao({ pergunta: 'O café tem pH 5 e o suco de limão, cerca de 2,3. A concentração de H⁺ no limão é…', opcoes: ['cerca de 2 vezes maior', 'cerca de 500 vezes maior', 'menor'], certa: 1, explicacao: 'Cada unidade de pH vale 10 vezes. A diferença é 2,7, e 10 elevado a 2,7 é cerca de 500.' }, () => { e.qual = 'limao'; palco.marcar('indicador'); moverSonda(390, 400); }),
  previsao({ pergunta: 'Um ácido de pH 5 é diluído 10 000 vezes. O pH final fica…', opcoes: ['9', 'perto de 7, mas abaixo', 'exatamente 5'], certa: 1, explicacao: 'O H⁺ do ácido quase some, mas a própria água fornece 10⁻⁷ mol/L. Diluir aproxima de 7 e nunca transforma ácido em base.' }, () => { e.diluicoes = 7; palco.marcar('valor'); }, 'Diluir e observar'),
  previsao({ pergunta: 'Em 50 mL de ácido 0,1 mol/L, pingamos base 0,1 mol/L. Como o pH muda?', opcoes: ['Sobe sempre no mesmo ritmo', 'Quase não muda, dá um salto perto de 50 mL e volta a mudar pouco', 'Desce até 0'], certa: 1, explicacao: 'Perto da equivalência resta muito pouco H⁺, e cada gota muda a concentração dezenas de vezes: o pH salta.' }, () => { e.base = 100; palco.marcar('curva'); palco.marcar('valor'); }, 'Adicionar e observar'),
];
(['medir', 'diluir', 'neutralizar'] as const).forEach((id, i) => palco.rodape(id).append(previsoes[i].caixa));

const em = (c: Cena, f: () => void) => () => { bancada = c; f(); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Encontre uma substância básica e mergulhe a sonda nela.', explicacao: 'pH acima de 7: água do mar, leite de magnésia ou água sanitária.', conferir: () => mergulhada() && SUBSTANCIAS.find((s) => s.id === e.qual)!.ph > 7.05, preparar: em('medir', () => { e.qual = 'limao'; e.sonda = { ...LONGE }; }) },
  { enunciado: 'O ácido tem 0,01 mol/L (pH 2). Dilua até o pH 5.', explicacao: 'De 2 para 5 são 3 unidades: diluir 10 × 10 × 10 = 1000 vezes.', conferir: () => e.diluicoes === 3, preparar: em('diluir', () => { e.diluicoes = 0; }) },
  { enunciado: 'Neutralize o ácido: chegue a pH 7.', explicacao: 'Ácido e base na mesma concentração e proporção 1 : 1: volumes iguais, 50 mL.', conferir: () => e.base === 50, preparar: em('neutralizar', () => { e.base = 0; }) },
  { enunciado: 'Uma solução tem [H⁺] = 10⁻⁴ mol/L. O pH é…', opcoes: ['4', '10', '0,0001'], certa: 0, explicacao: 'pH = −log[H⁺] = 4.', preparar: em('medir', () => {}) },
  { enunciado: 'O pH da chuva caiu de 6 para 4. A concentração de H⁺ ficou…', opcoes: ['2 vezes maior', '20 vezes maior', '100 vezes maior'], certa: 2, explicacao: 'Duas unidades: 10 × 10 = 100.', preparar: em('medir', () => {}) },
]));
const mergulharDes = mergulhar();
palco.painel('desafio').append(trilha.caixa, m2.caixa, mergulharDes, ...d2.nos, ...n2.nos);

const potencia = (v: number) => { const k = Math.floor(Math.log10(v) + 1e-9); return `${num(v / 10 ** k, 1)} × 10${[...String(k)].map((c) => (c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)])).join('')}`; };
function desenhar({ aba: tela, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena: Cena = tela === 'desafio' ? bancada : tela;
  const cor = (v: number, propria: string) => (mostrar.has('indicador') ? corDoIndicador(v) : propria);
  const medir = cena === 'medir';
  let s = lab();
  if (medir) {
    const q = SUBSTANCIAS.find((x) => x.id === e.qual)!;
    const lido = mergulhada();
    s += bequer(170, cor(q.ph, q.cor)) + (mostrar.has('ions') ? bolinhas(q.ph, 170) : '') + visor(lido ? num(q.ph, 1) : '– –') + escala(lido ? q.ph : null)
      + placa(240, 500, 300, 82) + letra(q.nome, 390, 534, 25) + letra(lido ? `solução ${classificar(q.ph)}` : 'mergulhe a sonda para medir', 390, 566, 20, '#364fc7');
    sonda.setAttribute('transform', `translate(${e.sonda.x} ${e.sonda.y})`);
    fio.setAttribute('d', `M${e.sonda.x} ${e.sonda.y - 118}C${e.sonda.x} ${e.sonda.y - 190} 625 210 625 138`);
    rotularSonda(`Sonda ${lido ? `na solução: pH ${num(q.ph, 1)}` : 'fora da solução'}. Setas movem.`);
  } else if (cena === 'diluir') {
    const c = INICIO / 10 ** e.diluicoes;
    const v = ph(c);
    s += bequer(170, cor(v, '#d9efff')) + (mostrar.has('ions') ? bolinhas(v, 170) : '') + visor(mostrar.has('valor') ? num(v, 2) : '?') + escala(mostrar.has('valor') ? v : null)
      + placa(170, 60, 340, 118) + letra(e.diluicoes ? `diluído ${(10 ** e.diluicoes).toLocaleString('pt-BR')} vezes` : 'ainda sem diluir', 340, 94, 22) + letra(`ácido: ${potencia(c)} mol/L`, 340, 128, 20) + letra(mostrar.has('valor') ? `H⁺ total: ${potencia(hidrogenio(c))} mol/L` : 'H⁺ total: ?', 340, 160, 20, '#c92a2a')
      + placa(220, 500, 340, 82) + letra('ácido clorídrico em água', 390, 534, 22) + letra(e.diluicoes > 4 ? 'a água também fornece H⁺: 10⁻⁷' : 'no começo: 0,01 mol/L', 390, 566, 20, '#364fc7');
  } else {
    const v = titular(0.1, 50, 0.1, e.base);
    const nivel = 80 + e.base * 1.1;
    s += (mostrar.has('curva') ? '' : bureta(e.base)) + bequer(nivel, cor(v, '#d9efff')) + (mostrar.has('curva') ? curva(e.base) : '') + visor(mostrar.has('valor') ? num(v, 2) : '?') + escala(mostrar.has('valor') ? v : null)
      + placa(190, 500, 400, 82) + letra(`50 mL de ácido + ${e.base} mL de base`, 390, 534, 21) + letra(e.base < 50 ? 'sobra ácido' : e.base > 50 ? 'sobra base' : 'ponto de equivalência', 390, 566, 20, '#364fc7');
  }
  fundo.innerHTML = s;
  for (const p of [sonda, fio]) p.setAttribute('display', medir ? 'inline' : 'none');
  for (const m of [m1, m2]) m.definir(e.qual);
  for (const c of [d1, d2, n1, n2]) c.atualizar();
  m2.caixa.hidden = mergulharDes.hidden = bancada !== 'medir';
  d2.nos.forEach((n) => (n.hidden = bancada !== 'diluir'));
  n2.nos.forEach((n) => (n.hidden = bancada !== 'neutralizar'));
}
palco.iniciar();
