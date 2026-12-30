/** Estequiometria (Ensino Médio): receita, moléculas e massas, com reagente limitante. */
import { botao, escolha } from '../../base/controles';
import { svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { bancadaDeMadeira, letra, parede, placa } from '../laboratorio';
import { num, previsao } from '../mat8/ui';
import { ATOMOS, equacao, FORMULA, REACOES, reagir, reagirMassas, type Especie, type Reacao } from './calculos';
import './estilo.css';

type Cena = 'receita' | 'moleculas' | 'massas';
type Tela = Cena | 'desafio';
const inicial = () => ({ reacao: REACOES[0], paes: 6, queijos: 5, q: [6, 5] as [number, number], g: [10, 40] as [number, number], pronto: false });
let e = inicial();
let aba: Tela = 'receita';
let bancada: Cena = 'receita';
const lim: [string, string] = ['limitante', 'Reagente limitante'];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'estequiometria.html',
  titulo: 'Estequiometria e reagente limitante',
  descricao: 'Sanduíches, moléculas e balança antes e depois da reação',
  roteiro: {
    objetivo: 'Usar a proporção da equação balanceada para prever quanto produto se forma, qual reagente limita a reação e quanto sobra do outro.',
    perguntas: ['Por que nem sempre o reagente em menor quantidade é o limitante?', 'O que os números na frente das fórmulas contam: moléculas ou gramas?', 'Se um reagente sobra, a massa total muda?', 'Por que a indústria costuma usar um dos reagentes em excesso?'],
    atividade: 'A turma começa com a receita de sanduíches e escreve a “equação” dela. Depois prevê produtos e sobras para três misturas de moléculas e confere. Na aba Massas, cada grupo converte gramas em mols, resolve no caderno e compara com a tela. As massas molares foram arredondadas (H = 1, C = 12, N = 14, O = 16 g/mol) e a reação é considerada completa: a síntese real da amônia não consome todo o reagente. O desenho não mostra as condições da reação, como faísca, pressão ou catalisador.',
  },
  abas: [
    { id: 'receita', rotulo: 'Receita', mostrar: [lim] },
    { id: 'moleculas', rotulo: 'Moléculas', mostrar: [lim, ['atomos', 'Contar átomos']] },
    { id: 'massas', rotulo: 'Massas', mostrar: [lim, ['total', 'Massa total']] },
    { id: 'desafio', rotulo: 'Desafio', mostrar: [lim] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; e.pronto = false; if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'receita';
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, { pronto: false }, parte); palco.atualizar(); };
const fundo = svg('g');
palco.mundo.append(fundo);

/* ---------- Desenhos ---------- */
const COR = { H: ['#ffffff', 9], O: ['#e03131', 13], N: ['#1c7ed6', 13], C: ['#343a40', 14] } as const;
const FORMAS: Record<Especie, Array<[keyof typeof COR, number, number]>> = {
  H2: [['H', -8, 0], ['H', 8, 0]], O2: [['O', -11, 0], ['O', 11, 0]], N2: [['N', -11, 0], ['N', 11, 0]], H2O: [['H', -13, 9], ['H', 13, 9], ['O', 0, -2]],
  NH3: [['H', -15, 8], ['H', 15, 8], ['N', 0, -3], ['H', 0, 14]], CH4: [['H', -14, -10], ['H', 14, -10], ['H', -14, 12], ['H', 14, 12], ['C', 0, 0]], CO2: [['O', -21, 0], ['O', 21, 0], ['C', 0, 0]],
};
const molecula = (s: Especie, x: number, y: number) => `<g transform="translate(${x} ${y})">${FORMAS[s].map(([a, dx, dy]) => `<circle cx="${dx}" cy="${dy}" r="${COR[a][1]}" fill="${COR[a][0]}" stroke="#14182b" stroke-width="2"/>`).join('')}</g>`;
const pao = (x: number, y: number) => `<path d="M${x - 30} ${y + 8}q-6-26 30-26t30 26z" fill="#e0a95f" stroke="#7a4a21" stroke-width="3"/>`;
const queijo = (x: number, y: number) => `<path d="M${x - 30} ${y - 5}h60v10h-60z" fill="#ffd43b" stroke="#b08900" stroke-width="3"/><circle cx="${x - 12}" cy="${y}" r="3" fill="#b08900"/><circle cx="${x + 10}" cy="${y + 1}" r="3" fill="#b08900"/>`;
const sanduiche = (x: number, y: number) => pao(x, y - 6) + queijo(x, y + 8) + `<path d="M${x - 30} ${y + 14}h60q2 14-10 14h-40q-12 0-10-14z" fill="#e0a95f" stroke="#7a4a21" stroke-width="3"/>`;
const menor = (peca: (x: number, y: number) => string) => (x: number, y: number) => `<g transform="translate(${x} ${y}) scale(.84)">${peca(0, 0)}</g>`;
/** Peças arrumadas em uma caixa com título. */
function bandeja(x: number, y: number, l: number, a: number, titulo: string, n: number, peca: (x: number, y: number) => string, cols: number, destaque = false) {
  const dx = l / cols;
  return `<rect x="${x}" y="${y}" width="${l}" height="${a}" rx="12" fill="${destaque ? '#fff3bf' : '#ffffff'}" stroke="${destaque ? '#e8590c' : '#868e96'}" stroke-width="${destaque ? 5 : 3}"/>${letra(titulo, x + l / 2, y - 10, 21)}` + Array.from({ length: n }, (_, i) => peca(x + dx * (0.5 + (i % cols)), y + 34 + Math.floor(i / cols) * 48)).join('');
}
const lab = () => parede() + bancadaDeMadeira(505);
const seta = (acao: boolean) => `<path d="M468 270h52m-18-18l20 18-20 18" fill="none" stroke="${acao ? '#2b8a3e' : '#868e96'}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;

function cenaPecas(titulo: string, nomes: [string, string], q: [number, number], res: { vezes: number; sobras: [number, number]; limitante: number }, produtos: Array<[string, number, (x: number, y: number) => string]>, pecas: [(x: number, y: number) => string, (x: number, y: number) => string], ver: ReadonlySet<string>) {
  const mostra = e.pronto ? res.sobras : q;
  const marca = (i: number) => e.pronto && ver.has('limitante') && res.limitante === i;
  const alturaP = produtos.length > 1 ? 160 : 366;
  return lab() + placa(200, 14, 600, 50) + letra(titulo, 500, 49, 26)
    + [0, 1].map((i) => bandeja(140, 108 + i * 206, 310, 160, `${nomes[i]}: ${mostra[i]}${e.pronto && mostra[i] ? ' sobrando' : ''}`, mostra[i], pecas[i], 5, marca(i))).join('') + seta(e.pronto)
    + produtos.map(([nome, n, peca], i) => bandeja(545, 108 + i * 206, 315, alturaP, `${nome}: ${e.pronto ? n : '?'}`, e.pronto ? n : 0, peca, 5)).join('')
    + placa(200, 518, 600, 66) + letra(!e.pronto ? 'Faça a previsão e depois reaja.' : res.vezes === 0 ? 'Falta material: nada se formou.' : ver.has('limitante') ? (res.limitante < 0 ? 'Proporção exata: nada sobra.' : `${nomes[res.limitante]} é o limitante: acabou primeiro.`) : `A ${titulo.includes('pães') ? 'receita foi feita' : 'reação aconteceu'} ${res.vezes} ${res.vezes > 1 ? 'vezes' : 'vez'}.`, 500, 558, 22, '#364fc7');
}
function cenaMoleculas(ver: ReadonlySet<string>) {
  const r = e.reacao;
  const res = reagir(r, e.q, true);
  const p = r.reagentes.map(([, s]) => (x: number, y: number) => molecula(s, x, y)) as [typeof pao, typeof pao];
  let g = cenaPecas(equacao(r), r.reagentes.map(([, s]) => FORMULA[s]) as [string, string], e.q, res, r.produtos.map(([, s], i) => [FORMULA[s], res.produtos[i], (x, y) => molecula(s, x, y)]), p, ver);
  if (ver.has('atomos')) {
    const conta = (a: 'H' | 'O' | 'N' | 'C') => r.reagentes.reduce((t, [, s], i) => t + e.q[i] * (ATOMOS[s][a] ?? 0), 0);
    const lista = (['C', 'N', 'H', 'O'] as const).filter((a) => conta(a)).map((a) => `${conta(a)} de ${a}`).join(' · ');
    g += placa(300, 480, 400, 32) + letra(`átomos, antes e depois: ${lista}`, 500, 503, 18);
  }
  return g;
}
function cenaMassas(ver: ReadonlySet<string>) {
  const r = e.reacao;
  const res = reagirMassas(r, e.g);
  const linhas: Array<[string, number, string]> = e.pronto
    ? [...r.reagentes.map(([, s], i) => [`${FORMULA[s]} que sobrou`, res.sobras[i], ['#4dabf7', '#ffa94d'][i]] as [string, number, string]), ...r.produtos.map(([, s], i) => [FORMULA[s], res.produtos[i], ['#69db7c', '#b197fc'][i]] as [string, number, string])]
    : r.reagentes.map(([, s], i) => [FORMULA[s], e.g[i], ['#4dabf7', '#ffa94d'][i]] as [string, number, string]);
  const total = e.g[0] + e.g[1];
  let y = 440;
  const pilha = linhas.filter(([, v]) => v > 0.005).map(([, v, cor]) => { const h = (v / 160) * 300; y -= h; return `<rect x="215" y="${y}" width="150" height="${h}" fill="${cor}" stroke="#14182b" stroke-width="2"/>`; }).join('');
  return lab() + placa(170, 14, 690, 50) + letra(equacao(r), 515, 49, 26)
    + `<path d="M205 120V442h170V120" fill="none" stroke="#5c7c99" stroke-width="6"/>${pilha}<rect x="170" y="446" width="240" height="60" rx="8" fill="#495057" stroke="#14182b" stroke-width="3"/><rect x="215" y="458" width="150" height="36" rx="6" fill="#0b1f17"/>${letra(ver.has('total') ? `${num(total, 1)} g` : '? g', 290, 484, 24, '#8ce99a')}`
    + placa(470, 100, 390, 330) + letra(e.pronto ? 'depois da reação' : 'antes da reação', 665, 138, 23) + linhas.map(([nome, v, cor], i) => `<rect x="492" y="${162 + i * 48}" width="26" height="26" rx="5" fill="${cor}" stroke="#14182b" stroke-width="2"/><text x="532" y="${183 + i * 48}" style="font-size:21px" fill="#14182b">${nome}</text>${letra(`${num(v, 1)} g`, 842, 183 + i * 48, 22, '#364fc7', 'end')}`).join('')
    + (ver.has('limitante') && e.pronto ? letra(res.limitante < 0 ? 'proporção exata' : `limitante: ${FORMULA[r.reagentes[res.limitante][1]]}`, 665, 408, 21, '#a33407') : '')
    + placa(170, 522, 690, 60) + letra(e.pronto ? 'A massa total é a mesma antes e depois.' : 'A proporção da equação é em mols, não em gramas.', 515, 559, 21, '#364fc7');
}

/* ---------- Controles ---------- */
const reagirJa = (texto: string) => botao(texto, () => { e.pronto = !e.pronto; palco.atualizar(); });
const ctrlReceita = () => {
  const p = deslizante('Fatias de pão', { min: 0, max: 14 }, String, (paes) => mudar({ paes }));
  const q = deslizante('Fatias de queijo', { min: 0, max: 12 }, String, (queijos) => mudar({ queijos }));
  const b = reagirJa('');
  return { nos: [p.caixa, q.caixa, b], atualizar() { p.definir(e.paes); q.definir(e.queijos); b.textContent = e.pronto ? 'Desmontar' : 'Montar sanduíches'; } };
};
const ctrlReacao = (nome: string, massas: boolean) => {
  const menu = escolha<Reacao['id']>('Reação', `reacao-${nome}`, REACOES.map((r) => [r.id, r.nome]), (id) => mudar({ reacao: REACOES.find((r) => r.id === id)! }));
  const d = [0, 1].map((i) => deslizante(' ', massas ? { min: 0, max: 80, passo: 2 } : { min: 0, max: 12 }, (v) => (massas ? `${v} g` : String(v)), (v) => mudar(massas ? { g: e.g.map((x, j) => (j === i ? v : x)) as [number, number] } : { q: e.q.map((x, j) => (j === i ? v : x)) as [number, number] })));
  const b = reagirJa('');
  return { nos: [menu.grupo, ...d.map((x) => x.caixa), b], atualizar() {
    menu.marcar(e.reacao.id);
    d.forEach((x, i) => { x.definir((massas ? e.g : e.q)[i]); const nomeR = `${massas ? 'Massa de' : 'Moléculas de'} ${FORMULA[e.reacao.reagentes[i][1]]}`; const l = x.caixa.querySelector('label')!; if (l.textContent !== nomeR) l.textContent = nomeR; });
    b.textContent = e.pronto ? 'Voltar ao início' : 'Reagir';
  } };
};
const [r1, r2, m1, m2, g1, g2] = [ctrlReceita(), ctrlReceita(), ctrlReacao('mol', false), ctrlReacao('mol-d', false), ctrlReacao('massa', true), ctrlReacao('massa-d', true)];
palco.painel('receita').append(...r1.nos);
palco.painel('moleculas').append(...m1.nos);
palco.painel('massas').append(...g1.nos);
const previsoes = [
  previsao({ pergunta: 'Cada sanduíche leva 2 pães e 1 queijo. Com 8 pães e 6 queijos, quantos sanduíches saem?', opcoes: ['4', '6', '7'], certa: 0, explicacao: '8 pães dão 4 sanduíches e 6 queijos dariam 6. O pão acaba primeiro: é o limitante, mesmo havendo mais pães do que queijos.' }, () => { mudar({ paes: 8, queijos: 6, pronto: true }); palco.marcar('limitante'); }, 'Montar e observar'),
  previsao({ pergunta: 'Para formar NH₃, há 4 moléculas de N₂ e 6 de H₂. Qual acaba primeiro?', opcoes: ['N₂, porque há menos', 'H₂', 'Os dois juntos'], certa: 1, explicacao: 'Cada N₂ pede 3 H₂. Com 6 H₂ só 2 N₂ reagem, e sobram 2 N₂.' }, () => { mudar({ reacao: REACOES[1], q: [4, 6], pronto: true }); palco.marcar('limitante'); }, 'Reagir e observar'),
  previsao({ pergunta: 'Para formar água, juntam-se 10 g de H₂ e 40 g de O₂. Qual é o limitante?', opcoes: ['H₂, tem menos massa', 'O₂', 'Nenhum'], certa: 1, explicacao: '10 g de H₂ são 5 mol; 40 g de O₂ são 1,25 mol, que pedem só 2,5 mol de H₂. O oxigênio acaba primeiro.' }, () => { mudar({ reacao: REACOES[0], g: [10, 40], pronto: true }); palco.marcar('limitante'); palco.marcar('total'); }, 'Reagir e observar'),
];
(['receita', 'moleculas', 'massas'] as const).forEach((id, i) => palco.rodape(id).append(previsoes[i].caixa));

const em = (c: Cena, f: (x: ReturnType<typeof inicial>) => void) => () => { bancada = c; e = inicial(); f(e); palco.atualizar(); };
const exata = () => reagir(e.reacao, e.q, true);
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Escolha os ingredientes para montar 5 sanduíches sem sobrar nada.', explicacao: '10 pães e 5 queijos: proporção 2 para 1.', conferir: () => e.paes === 10 && e.queijos === 5, preparar: em('receita', () => {}) },
  { enunciado: 'Forme 6 moléculas de NH₃ sem sobrar reagente.', explicacao: '3 N₂ e 9 H₂: a equação N₂ + 3 H₂ → 2 NH₃ acontece 3 vezes.', conferir: () => e.reacao.id === 'amonia' && exata().vezes === 3 && exata().sobras.every((s) => s === 0), preparar: em('moleculas', (x) => { x.reacao = REACOES[1]; x.q = [1, 1]; }) },
  { enunciado: 'Na queima do metano, use 16 g de CH₄ e a massa de O₂ que reage exatamente com ele.', explicacao: '16 g são 1 mol de CH₄, que pede 2 mol de O₂: 64 g.', conferir: () => e.reacao.id === 'metano' && e.g[0] === 16 && e.g[1] === 64, preparar: em('massas', (x) => { x.reacao = REACOES[2]; x.g = [16, 16]; }) },
  { enunciado: 'Em 2 H₂ + O₂ → 2 H₂O, 4 g de H₂ reagem com 32 g de O₂. Quanta água se forma?', opcoes: ['32 g', '36 g', '18 g'], certa: 1, explicacao: 'A massa se conserva: 4 + 32 = 36 g, que são 2 mol de água.', preparar: em('massas', (x) => { x.g = [4, 32]; }) },
  { enunciado: 'O reagente limitante é aquele que…', opcoes: ['tem a menor massa', 'acaba primeiro', 'tem o menor coeficiente'], certa: 1, explicacao: 'O que importa é a quantidade dividida pelo coeficiente, em mols.', preparar: em('moleculas', () => {}) },
]));
palco.painel('desafio').append(trilha.caixa, ...r2.nos, ...m2.nos, ...g2.nos);
const SANDUICHE = { id: 's', nome: '', reagentes: [[2, 'H2'], [1, 'O2']], produtos: [[1, 'H2O']] } as Reacao;

function desenhar({ aba: tela, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena: Cena = tela === 'desafio' ? bancada : tela;
  if (cena === 'receita') {
    const res = reagir(SANDUICHE, [e.paes, e.queijos], true);
    fundo.innerHTML = cenaPecas('2 pães + 1 queijo → 1 sanduíche', ['Pão', 'Queijo'], [e.paes, e.queijos], res, [['Sanduíches', res.produtos[0], (x, y) => menor(sanduiche)(x, y + 6)]], [menor(pao), menor(queijo)], mostrar);
  } else fundo.innerHTML = cena === 'moleculas' ? cenaMoleculas(mostrar) : cenaMassas(mostrar);
  for (const c of [r1, r2, m1, m2, g1, g2]) c.atualizar();
  ([[r2, 'receita'], [m2, 'moleculas'], [g2, 'massas']] as const).forEach(([c, id]) => c.nos.forEach((n) => (n.hidden = bancada !== id)));
}
palco.iniciar();
