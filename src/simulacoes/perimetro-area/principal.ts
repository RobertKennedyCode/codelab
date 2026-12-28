/** Perímetro e área do quadrado (6º ano): jardim, gráficos, ampliar e reduzir, desafios. */
import { animador } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { area, efeito, LADO_MAXIMO, limitarLado, perimetro, tabela } from './calculos';
import { cenaComparar, cenaGraficos, cenaJardim, DEFS, ORIGEM, UNIDADE } from './desenho';
import './estilo.css';

type Id = 'quadrado' | 'graficos' | 'comparar' | 'desafio';
type Fator = '2' | '3' | '0.5';
const inicio = () => ({ lado: 3, base: 2, fator: '2' as Fator });
let e = inicio();
let aba: Id = 'quadrado';

const abas: Aba<Id>[] = [
  { id: 'quadrado', rotulo: 'Jardim', mostrar: [['medidas', 'Perímetro e área'], ['numeros', 'Contar canteiros']] },
  // Nesta aba o tempo faz o lado crescer 1 m por segundo, de 1 m a 10 m.
  { id: 'graficos', rotulo: 'Gráficos', relogio: { duracao: LADO_MAXIMO - 1, porSegundo: 1, passo: 1 }, mostrar: [['valores', 'Valores nos pontos'], ['linhas', 'Ligar os pontos'], ['razoes', 'Razões na tabela']] },
  { id: 'comparar', rotulo: 'Dobrar', mostrar: [['copias', 'Cópias do menor'], ['medidas', 'Perímetro e área']] },
  { id: 'desafio', rotulo: 'Desafio', mostrar: [['numeros', 'Contar canteiros']] },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'perimetro-area.html',
  titulo: 'Perímetro e área do quadrado',
  descricao: 'Jardim quadrado com canteiros e cerca',
  roteiro: {
    objetivo: 'Comparar como o perímetro e a área de um quadrado mudam quando o lado é ampliado ou reduzido, e concluir que só o perímetro é proporcional ao lado.',
    perguntas: [
      'O que é contado pela cerca? E pelos canteiros? Por que as unidades são diferentes (m e m²)?',
      'Quando o lado dobra, o que acontece com o perímetro? E com a área?',
      'Na tabela, qual razão se mantém constante: perímetro ÷ lado ou área ÷ lado?',
      'Por que um gráfico é uma reta e o outro é uma curva?',
    ],
    atividade: 'Em papel quadriculado, cada grupo desenha quadrados de lados 1 a 6, completa a tabela lado–perímetro–área, faz os dois gráficos e escreve com as próprias palavras qual grandeza é proporcional ao lado. Depois confere na simulação.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    parar();
    aba = nova;
    if (nova === 'graficos') e.lado = 1;
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    parar();
    e = inicio();
    if (aba === 'graficos') e.lado = 1;
    novaPrevisao();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const anima = animador(() => palco.atualizar());
let acao: 'cercar' | 'plantar' | null = null;
function parar() { acao = null; anima.parar(); }
function trabalhar(tipo: 'cercar' | 'plantar') { parar(); acao = tipo; anima.tocar(Math.min(9000, 900 + (tipo === 'cercar' ? perimetro(e.lado) * 330 : area(e.lado) * 210)), () => { acao = null; palco.marcar('medidas'); }); }

const defs = svg('defs');
defs.innerHTML = DEFS;
cena.prepend(defs);

/** Na aba dos gráficos o lado é o próprio relógio. */
function mudarLado(l: number) {
  const lado = limitarLado(l);
  parar();
  if (aba === 'graficos') relogio.irPara(lado - 1);
  else {
    e.lado = lado;
    palco.atualizar();
  }
}

const canto = svg('g', { class: 'alca' },
  svg('circle', { r: 34, class: 'foco' }),
  svg('circle', { r: 22, fill: '#2b3fb8', stroke: '#fff', 'stroke-width': 4 }),
  svg('path', { d: 'M-9 9L9-9M9 0V-9H0M-9 0V9H0', fill: 'none', stroke: '#fff', 'stroke-width': 3 }));
const rotularCanto = arrastavel(cena, canto, {
  rotulo: 'Canto do jardim',
  aoArrastar: (p) => mudarLado(Math.max(p.x - ORIGEM.x, ORIGEM.y - p.y) / UNIDADE),
  aoMover: (dx, dy) => mudarLado(e.lado + dx - dy),
});
const desenhoMundo = svg('g');
mundo.append(desenhoMundo, canto);

/* ---------- Painéis ---------- */
const lado1 = deslizante('Lado do quadrado', { min: 1, max: LADO_MAXIMO }, (v) => `${v} m`, mudarLado);
const lado2 = deslizante('Lado do quadrado', { min: 1, max: LADO_MAXIMO }, (v) => `${v} m`, mudarLado);
palco.painel('quadrado').append(lado1.caixa, el('div', { class: 'botoes' }, botao('Contornar com a cerca', () => trabalhar('cercar')), botao('Plantar os canteiros', () => trabalhar('plantar'))), el('p', { class: 'explicacao' }, 'Arraste o canto do jardim (ou use as setas). A cerca contorna: é o perímetro. Os canteiros cobrem: é a área. Cada canteiro tem 1 m².'));

const corpo = el('tbody');
const razoes = [el('th', { scope: 'col' }, 'P ÷ l'), el('th', { scope: 'col' }, 'A ÷ l')];
const quadro = el('table', { class: 'tabela' },
  el('caption', {}, 'Tabela'),
  el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'lado (m)'), el('th', { scope: 'col' }, 'P (m)'), el('th', { scope: 'col' }, 'A (m²)'), ...razoes)),
  corpo);
palco.painel('graficos').append(lado2.caixa, el('p', { class: 'observacao' }, 'Toque ▶ para o lado crescer. Atenção: as duas escalas verticais são diferentes.'));
palco.rodape('graficos').append(quadro);

const FATORES: Record<Fator, string> = { '2': 'dobrar o lado', '3': 'triplicar o lado', '0.5': 'reduzir o lado à metade' };
const fatores = escolha<Fator>('O que fazer com o lado', 'grade fator', [['2', 'Dobrar'], ['3', 'Triplicar'], ['0.5', 'Metade']], (f) => {
  e.fator = f;
  // Para a metade dar um número inteiro de metros, o lado precisa ser par.
  if (f === '0.5') e.base = Math.max(2, e.base + (e.base % 2));
  else e.base = Math.min(4, e.base);
  novaPrevisao();
  palco.atualizar();
});
const ctrlBase = deslizante('Lado antes', { min: 1, max: 10 }, (v) => `${v} m`, (v) => {
  const metade = e.fator === '0.5';
  e.base = metade ? Math.max(2, v - (v % 2)) : Math.min(4, v);
  palco.atualizar();
});
const conta = el('p', { class: 'explicacao', 'aria-live': 'polite' });
const poe = preverObservarExplicar('▶ Observar', () => {
  marcar('Cópias do menor');
  marcar('Perímetro e área');
  anima.tocar(e.fator === '3' ? 4200 : 2400);
});
/** Liga uma caixa do painel "Mostrar", se ainda estiver desligada. */
function marcar(rotulo: string) {
  for (const l of document.querySelectorAll<HTMLLabelElement>('.tela-mostrar label'))
    if (l.textContent === rotulo && !l.querySelector('input')!.checked) l.querySelector('input')!.click();
}
function novaPrevisao() {
  const k = Number(e.fator);
  const { area: a } = efeito(k);
  poe.definir({
    pergunta: `Se eu ${FATORES[e.fator]}, o que acontece com a área?`,
    opcoes: k === 2 ? ['dobra', 'fica 4 vezes maior', 'não muda'] : k === 3 ? ['triplica', 'fica 9 vezes maior', 'fica 6 vezes maior'] : ['cai à metade', 'cai à quarta parte', 'não muda'],
    certa: 1,
    explicacao: k < 1
      ? `O perímetro cai à metade, mas a área fica ${a === 0.25 ? 'igual à quarta parte' : a}: cabem 4 quadrados novos dentro do antigo.`
      : `O perímetro fica ${k} vezes maior, mas a área fica ${a} vezes maior: cabem ${a} quadrados antigos dentro do novo.`,
  });
}
palco.painel('comparar').append(fatores.grupo, ctrlBase.caixa);
palco.rodape('comparar').append(secao('Investigar: prever e observar', true, poe.caixa), conta);

/* ---------- Desafios ---------- */
const preparar = (lado: number) => () => {
  parar();
  e.lado = lado;
  palco.atualizar();
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Faça um jardim que precise de 24 m de cerca.', explicacao: '4 × 6 m = 24 m: o lado é 6 m.', conferir: () => perimetro(e.lado) === 24, preparar: preparar(2) },
  { enunciado: 'Faça um jardim com 49 canteiros de 1 m².', explicacao: '7 × 7 = 49: o lado é 7 m, e a cerca mede 28 m.', conferir: () => area(e.lado) === 49, preparar: preparar(2) },
  { enunciado: 'Este jardim tem lado 3 m. Se o lado triplicar, quantos canteiros terá?', opcoes: ['27', '81', '18'], certa: 1, explicacao: 'O lado vai para 9 m: 9 × 9 = 81, que é 9 vezes os 9 canteiros de antes.', preparar: preparar(3) },
  { enunciado: 'Em qual lado o número do perímetro (em m) é igual ao número da área (em m²)? Ajuste o jardim.', explicacao: 'Com lado 4 m: perímetro 16 m e área 16 m². Os números coincidem, mas metro e metro quadrado são grandezas diferentes.', conferir: () => perimetro(e.lado) === area(e.lado), preparar: preparar(1) },
  { enunciado: 'Qual grandeza é proporcional ao lado do quadrado?', opcoes: ['A área', 'O perímetro', 'As duas'], certa: 1, explicacao: 'O perímetro é sempre 4 vezes o lado. Já a área dividida pelo lado muda de um quadrado para outro.', preparar: preparar(5) },
]));
palco.painel('desafio').append(trilha.caixa);
palco.rodape('desafio').append(el('p', { class: 'observacao' }, 'Arraste o canto do jardim ou use as setas do teclado.'));

/* ---------- Desenho ---------- */
function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  aba = atual;
  if (atual === 'graficos') e.lado = limitarLado(1 + Math.floor(tempo + 1e-6));
  desenhoMundo.innerHTML = atual === 'graficos' ? cenaGraficos(e.lado, mostrar)
    : atual === 'comparar' ? cenaComparar(e.base, Number(e.fator), mostrar, poe.observado, anima.f)
    : cenaJardim(e.lado, mostrar, acao ? { tipo: acao, f: anima.f } : undefined);

  const temCanto = atual === 'quadrado' || atual === 'desafio';
  canto.setAttribute('display', temCanto && !acao ? 'inline' : 'none');
  canto.setAttribute('transform', `translate(${ORIGEM.x + e.lado * UNIDADE} ${ORIGEM.y - e.lado * UNIDADE})`);
  rotularCanto(`Canto do jardim: arraste ou use as setas. Lado ${e.lado} metros.`);

  lado1.definir(e.lado);
  lado2.definir(e.lado);
  // Para a metade, só lados pares; para dobrar e triplicar, o maior precisa caber na tela.
  const metade = e.fator === '0.5';
  Object.assign(ctrlBase.caixa.querySelector('input')!, { min: metade ? '2' : '1', max: metade ? '10' : '4', step: metade ? '2' : '1' });
  ctrlBase.definir(e.base);
  fatores.marcar(e.fator);
  const comRazao = mostrar.has('razoes');
  razoes.forEach((th) => (th.hidden = !comRazao));
  corpo.replaceChildren(...tabela(e.lado).map((l) => el('tr', {},
    ...[l.lado, l.perimetro, l.area, ...(comRazao ? [l.perimetroPorLado, l.areaPorLado] : [])].map((v) => el('td', {}, String(v))))));
  const novo = e.base * Number(e.fator);
  const frase = poe.observado
    ? `Perímetro: ${perimetro(e.base)} m → ${perimetro(novo)} m. Área: ${area(e.base)} m² → ${area(novo)} m².`
    : 'Faça a previsão e observe.';
  if (conta.textContent !== frase) conta.textContent = frase;
}

novaPrevisao();
palco.iniciar();
