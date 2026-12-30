/** Percentuais sucessivos (9º ano): etapas de preço, ordem das taxas e juros. */
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { alca, limitar, pintar, previsao, reais } from '../mat9/comum';
import { etapas, MAXIMO_DE_ETAPAS, mesesParaDobrar, sinal, TAXA, variacaoTotal } from './calculos';
import { cenaEtapas, cenaJuros, cenaOrdem, COLUNAS, escala } from './desenho';
import './estilo.css';

type Id = 'etapas' | 'ordem' | 'juros' | 'desafio';
const inicio = () => ({ preco: 200, taxas: [-20] as number[], a: -20, b: 10, capital: 1000, taxa: 5 });
let s = inicio();
let aba: Id = 'etapas';


const RELOGIO_ORDEM = { duracao: 2, porSegundo: 0.8, passo: 1 };
const abas: Aba<Id>[] = [
  { id: 'etapas', rotulo: 'Etapas', mostrar: [['valores', 'Preços'], ['fatores', 'Fatores'], ['total', 'Variação total']] },
  { id: 'ordem', rotulo: 'Ordem', relogio: RELOGIO_ORDEM, mostrar: [['valores', 'Preços'], ['fatores', 'Fatores']] },
  { id: 'juros', rotulo: 'Juros', relogio: { duracao: 24, porSegundo: 3, passo: 1 }, mostrar: [['valores', 'Valores'], ['simples', 'Juros simples']] },
  { id: 'desafio', rotulo: 'Desafio', mostrar: [['valores', 'Preços']] },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'percentuais-sucessivos.html',
  titulo: 'Percentuais sucessivos',
  descricao: 'Vitrine de loja com colunas de preço, comparação de duas lojas e gráfico de juros',
  roteiro: {
    objetivo: 'Calcular aumentos e descontos em sequência usando fatores multiplicativos e determinar a taxa única equivalente, em situações de consumo, poupança e dívida.',
    perguntas: [
      'Um preço sobe 20% e depois cai 20%. Ele volta ao que era? Por quê?',
      'Dois descontos, de 10% e de 20%, equivalem a um desconto de 30%?',
      'Faz diferença dar o desconto antes ou depois do aumento?',
      'Numa dívida de cartão a 10% ao mês, em quantos meses o valor dobra? Por que antes de 10 meses?',
    ],
    atividade: 'Os grupos trazem uma oferta real ("leve agora, pague depois", "desconto sobre desconto") e calculam, com uma calculadora ou planilha, o fator total e a taxa equivalente. Depois discutem se a propaganda deixa isso claro.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    aba = nova;
    relogio.pausar();
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    s = inicio();
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const cenaG = svg('g');

/* ---------- Puxadores das etapas ---------- */
const clicar = (t: number) => limitar(Math.round(t / TAXA.passo) * TAXA.passo, TAXA.min, TAXA.max);
function mudarTaxa(i: number, t: number) {
  if (i >= s.taxas.length) return;
  s.taxas = s.taxas.map((v, j) => (j === i ? clicar(t) : v));
  palco.atualizar();
}
const puxadores = Array.from({ length: MAXIMO_DE_ETAPAS }, (_, i) =>
  alca(cena, `Etapa ${i + 1}`, (p) => {
    const valores = etapas(s.preco, s.taxas);
    const novo = (COLUNAS.base - p.y) / escala(s.preco, valores);
    mudarTaxa(i, (novo / valores[i] - 1) * 100);
  }, (dx, dy) => mudarTaxa(i, s.taxas[i] + (dx - dy) * TAXA.passo)));
mundo.append(cenaG, ...puxadores.map((p) => p.g));

/* ---------- Etapas ---------- */
const ctrlPreco = deslizante('Preço inicial', { min: 50, max: 500, passo: 50 }, reais, (v) => { s.preco = v; palco.atualizar(); });
function acrescentar(t: number) {
  if (s.taxas.length >= MAXIMO_DE_ETAPAS) return;
  s.taxas = [...s.taxas, t];
  palco.atualizar();
}
const botoesTaxa = el('div', { class: 'numeros', role: 'group', 'aria-label': 'Acrescentar etapa' },
  ...[-20, -10, 10, 20].map((t) => botao(sinal(t), () => acrescentar(t), 'opcional')));
const desfazer = () => botao('Desfazer etapa', () => { s.taxas = s.taxas.slice(0, -1); palco.atualizar(); }, 'opcional');
const p1 = previsao({
  pergunta: 'Um tênis de R$ 200,00 sobe 20% e depois tem 20% de desconto. Quanto passa a custar?',
  opcoes: ['R$ 200,00', 'R$ 192,00', 'R$ 160,00'],
  certa: 1,
  explicacao: 'O aumento leva a 200 × 1,2 = 240. O desconto de 20% age sobre 240, não sobre 200: 240 × 0,8 = 192. No total, ×0,96, ou seja, −4%.',
}, () => {
  s.preco = 200;
  s.taxas = [20, -20];
  document.querySelectorAll<HTMLInputElement>('.tela-mostrar input').forEach((c) => !c.checked && c.click());
  palco.atualizar();
});
palco.painel('etapas').append(ctrlPreco.caixa, el('p', { class: 'explicacao' }, 'Acrescente etapas e arraste o topo de cada coluna para mudar a taxa.'), botoesTaxa, desfazer());
palco.rodape('etapas').append(p1.secao);

/* ---------- Ordem ---------- */
const ctrlA = deslizante('Primeira mudança', TAXA, sinal, (v) => { s.a = v; relogio.voltar(); });
const ctrlB = deslizante('Segunda mudança', TAXA, sinal, (v) => { s.b = v; relogio.voltar(); });
const animar = () => {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(2);
  else relogio.tocar();
};
const p2 = previsao({
  pergunta: 'A Loja A faz −20% e depois +10%. A Loja B faz +10% e depois −20%. Onde o preço final é menor?',
  opcoes: ['Na Loja A', 'Na Loja B', 'Os preços finais são iguais'],
  certa: 2,
  explicacao: 'O preço é multiplicado por 0,8 e por 1,1 nas duas lojas, e a ordem dos fatores não muda o produto: ×0,88. O que muda é o valor no meio do caminho.',
}, () => { s.a = -20; s.b = 10; animar(); });
palco.painel('ordem').append(ctrlA.caixa, ctrlB.caixa, botao('Aplicar nas duas lojas', animar, 'observar'));
palco.rodape('ordem').append(p2.secao);

/* ---------- Juros ---------- */
const ctrlCapital = deslizante('Valor inicial', { min: 100, max: 2000, passo: 100 }, reais, (v) => { s.capital = v; palco.atualizar(); });
const ctrlTaxa = deslizante('Juros por mês', { min: 1, max: 12 }, (v) => `${v}%`, (v) => { s.taxa = v; palco.atualizar(); });
const p3 = previsao({
  pergunta: 'Uma dívida cresce 10% ao mês, sempre sobre o valor do mês anterior. Quando ela dobra?',
  opcoes: ['No 8º mês', 'No 10º mês', 'No 20º mês'],
  certa: 0,
  explicacao: `A cada mês multiplica-se por 1,1, e os juros também passam a render juros. 1,1⁷ ≈ 1,95 e 1,1⁸ ≈ 2,14: dobra no ${mesesParaDobrar(10)}º mês. Com juros simples levaria 10 meses.`,
}, () => { s.taxa = 10; relogio.irPara(8); });
palco.painel('juros').append(ctrlCapital.caixa, ctrlTaxa.caixa, el('p', { class: 'explicacao' }, 'Toque ▶ e acompanhe mês a mês. Vale para dinheiro guardado e para dívida.'));
palco.rodape('juros').append(p3.secao);
const previsoes = [p1, p2, p3];

/* ---------- Desafios ---------- */
const montar = (preco: number, taxas: number[]) => () => { s.preco = preco; s.taxas = taxas; palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'com duas etapas, faça um produto de R$ 200,00 terminar em R$ 162,00.', explicacao: '10% de desconto duas vezes: 200 × 0,9 × 0,9 = 162.', conferir: () => s.taxas.length === 2 && etapas(200, s.taxas)[2] === 162, preparar: montar(200, []) },
  { enunciado: 'o preço subiu 25%. Acrescente a etapa que o faz voltar ao valor inicial.', explicacao: '1,25 × 0,8 = 1. Basta um desconto de 20%, não de 25%.', conferir: () => s.taxas.length === 2 && s.taxas[0] === 25 && variacaoTotal(s.taxas) === 0, preparar: montar(200, [25]) },
  { enunciado: 'faça dois descontos que, juntos, equivalham a 28% de desconto.', explicacao: '0,9 × 0,8 = 0,72: descontos de 10% e de 20% dão 28%, não 30%.', conferir: () => s.taxas.length === 2 && s.taxas.every((t) => t < 0) && variacaoTotal(s.taxas) === -28, preparar: montar(300, []) },
  { enunciado: 'dois aumentos de 10% equivalem a um aumento de quanto?', opcoes: ['20%', '21%', '100%'], certa: 1, explicacao: '1,1 × 1,1 = 1,21, ou seja, 21%.', preparar: montar(100, []) },
  { enunciado: 'uma população de 5 000 cresce 2% ao ano. Qual conta dá a população depois de 3 anos?', opcoes: ['5 000 × 1,06', '5 000 × 1,02³', '5 000 + 3 × 2'], certa: 1, explicacao: 'Cada ano multiplica por 1,02 o total do ano anterior.', preparar: montar(100, []) },
  { enunciado: 'com duas taxas de aumento iguais, faça o preço subir 44% no total.', explicacao: '1,2 × 1,2 = 1,44: dois aumentos de 20%.', conferir: () => s.taxas.length === 2 && s.taxas[0] === s.taxas[1] && s.taxas[0] > 0 && variacaoTotal(s.taxas) === 44, preparar: montar(100, []) },
]));
const extras = el('div', { class: 'tela-painel' });
palco.painel('desafio').append(trilha.caixa, extras);

/* ---------- Desenho ---------- */
const casa = botoesTaxa.parentNode!;
const depois = botoesTaxa.nextSibling!;
const desfazerDesafio = desfazer();
function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  aba = atual;
  if (atual === 'desafio') { if (botoesTaxa.parentNode !== extras) extras.append(botoesTaxa, desfazerDesafio); }
  else if (botoesTaxa.parentNode !== casa) { casa.insertBefore(botoesTaxa, depois); desfazerDesafio.remove(); }
  const emEtapas = atual === 'etapas' || atual === 'desafio';
  pintar(cenaG, emEtapas ? cenaEtapas(s.preco, s.taxas, s.taxas.length, mostrar) : atual === 'ordem' ? cenaOrdem(s.preco, s.a, s.b, tempo, mostrar) : cenaJuros(s.capital, s.taxa, tempo, mostrar));
  const valores = etapas(s.preco, s.taxas);
  const k = escala(s.preco, valores);
  puxadores.forEach((p, i) => {
    const existe = emEtapas && i < s.taxas.length;
    p.visivel(existe);
    if (existe) p.em(COLUNAS.x(i + 1) + COLUNAS.largura / 2, COLUNAS.base - valores[i + 1] * k, `Etapa ${i + 1}: ${sinal(s.taxas[i])}`);
  });
  ctrlPreco.definir(s.preco);
  ctrlA.definir(s.a);
  ctrlB.definir(s.b);
  ctrlCapital.definir(s.capital);
  ctrlTaxa.definir(s.taxa);
}

palco.iniciar();
relogio.pausar();
