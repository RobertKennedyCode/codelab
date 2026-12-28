/** Números reais (9º ano): irracionais na reta, aproximações, potências e notação científica. */
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { alca, limitar, num, pintar, previsao } from '../mat9/comum';
import { CASAS_MAXIMAS, dica, EXPOENTE, notacao, NUMEROS, OBJETOS, proximoAlgarismo, sobrescrito, valorDe, type IdNumero, type IdSegmento } from './calculos';
import { cenaMedir, cenaNotacao, cenaPotencias, cenaZoom, REGUA, xDoExpoente } from './desenho';
import './estilo.css';

type Id = 'medir' | 'aproximar' | 'potencias' | 'notacao' | 'desafio';
const inicio = () => ({ seg: 'r2' as IdSegmento, numero: 'r2' as IdNumero, casas: 0, aviso: '', base: 2, expoente: 1, objeto: 2, m: 1, e: 0, resultado: '' });
let s = inicio();
let aba: Id = 'medir';
let cenaDesafio: 'medir' | 'aproximar' | 'potencias' | 'notacao' = 'medir';

const GIRO = { duracao: 1, porSegundo: 0.35, passo: 0.2 };
const abas: Aba<Id>[] = [
  { id: 'medir', rotulo: 'Medir', relogio: GIRO, mostrar: [['nome', 'Nome do ponto'], ['pitagoras', 'Conta da diagonal'], ['valor', 'Casas decimais']] },
  { id: 'aproximar', rotulo: 'Aproximar', mostrar: [['ponto', 'Onde está o número']] },
  { id: 'potencias', rotulo: 'Potências', mostrar: [['valores', 'Valores'], ['conta', 'Conta']] },
  { id: 'notacao', rotulo: 'Notação', mostrar: [['decimal', 'Escrita decimal'], ['escala', 'Objetos na régua']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'numeros-reais.html',
  titulo: 'Números reais',
  descricao: 'Prancheta com a reta numérica, ampliações, potências e uma régua de tamanhos',
  roteiro: {
    objetivo: 'Reconhecer que há comprimentos que nenhuma fração mede, localizar irracionais na reta por aproximações, calcular potências com expoentes negativos e fracionários e usar notação científica.',
    perguntas: [
      'A diagonal de um quadrado de lado 1 pode ser medida exatamente com uma régua dividida em décimos? E em milésimos?',
      'Por que 1,333… é racional e √2 não é, se os dois têm casas decimais sem fim?',
      'Se cada passo para a direita multiplica por 2, o que cada passo para a esquerda faz? Quanto vale 2⁰?',
      'Qual é maior: 3 × 10⁻⁵ ou 8 × 10⁻⁶? Como comparar sem escrever todos os zeros?',
    ],
    atividade: 'Cada grupo mede com barbante a volta e o diâmetro de três objetos redondos, divide uma medida pela outra e compara com π. Depois escreve em notação científica cinco medidas pesquisadas, da menor para a maior.',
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
    cenaDesafio = 'medir';
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;
const fundoCena = svg('g');
const marcador = alca(cena, 'Marcador na régua de tamanhos', (p) => porNaRegua(EXPOENTE.min + ((p.x - REGUA.x0) / (REGUA.x1 - REGUA.x0)) * (EXPOENTE.max - EXPOENTE.min)), (dx, dy) => porNaRegua(Math.log10(valorDe(s.m, s.e)) + dx * 0.05 - dy));
mundo.append(fundoCena, marcador.g);

function porNaRegua(log: number) {
  const n = notacao(10 ** limitar(log, EXPOENTE.min, EXPOENTE.max));
  const m = Math.round(n.m * 10) / 10;
  [s.m, s.e] = m >= 10 ? [1, n.e + 1] : [m, n.e];
  s.resultado = '';
  palco.atualizar();
}

/* ---------- Medir ---------- */
const segmentos = escolha<IdSegmento>('Comprimento', 'grade segmentos', [['r2', 'Quadrado 1×1'], ['r5', 'Retângulo 1×2'], ['r10', 'Retângulo 1×3'], ['r13', 'Retângulo 2×3'], ['pi', 'Volta da roda']], (v) => {
  s.seg = v;
  relogio.voltar();
});
const girar = () => {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(1);
  else relogio.tocar();
};
const p1 = previsao({
  pergunta: 'Girando a diagonal do quadrado de lado 1 até a reta, onde a ponta vai parar?',
  opcoes: ['Exatamente em 1,5', 'Entre 1,4 e 1,5', 'Exatamente em 2'],
  certa: 1,
  explicacao: 'A diagonal d obedece a d² = 1² + 1² = 2. Como 1,4² = 1,96 e 1,5² = 2,25, d fica entre 1,4 e 1,5. Nenhuma fração ao quadrado dá exatamente 2.',
}, () => { s.seg = 'r2'; girar(); }, 'Girar e observar');
palco.painel('medir').append(segmentos.grupo, botao('Levar à reta', girar, 'observar'));
palco.rodape('medir').append(p1.secao, el('p', { class: 'explicacao' }, 'O compasso gira o comprimento até a reta sem mudar o tamanho dele.'));

/* ---------- Aproximar ---------- */
const numeros = escolha<IdNumero>('Número', 'grade numeros-zoom', (Object.keys(NUMEROS) as IdNumero[]).map((k) => [k, NUMEROS[k].nome]), (v) => {
  s.numero = v;
  s.casas = 0;
  s.aviso = '';
  palco.atualizar();
});
const avisoZoom = el('p', { class: 'explicacao', role: 'status' });
function tentar(d: number) {
  if (s.casas >= CASAS_MAXIMAS) return;
  if (d === proximoAlgarismo(s.numero, s.casas)) {
    s.casas++;
    const fim = s.casas === CASAS_MAXIMAS;
    s.aviso = !fim ? 'Isso! Veja o trecho ampliado e escolha o próximo.'
      : NUMEROS[s.numero].irracional ? 'Quatro casas e ainda não terminou: é irracional, as casas seguem sem fim e sem repetição.'
      : 'É racional: as casas terminam ou repetem um mesmo bloco para sempre.';
  } else s.aviso = dica(s.numero, s.casas, d);
  palco.atualizar();
}
const teclas = el('div', { class: 'numeros', role: 'group', 'aria-label': 'Escolher o trecho pelo algarismo' },
  ...Array.from({ length: 10 }, (_, d) => botao(String(d), () => tentar(d), 'opcional')));
fundoCena.addEventListener('click', (e) => {
  const d = (e.target as SVGElement).dataset.d;
  if (d && (aba === 'aproximar' || aba === 'desafio')) tentar(Number(d));
});
const p2 = previsao({
  pergunta: 'Se continuarmos ampliando a reta, alguma marca vai cair exatamente sobre √2?',
  opcoes: ['Sim, na milésima ampliação', 'Não, em nenhuma', 'Sim, se a régua for muito boa'],
  certa: 1,
  explicacao: 'Cada marca é uma fração com denominador 10, 100, 1 000… e nenhuma fração ao quadrado dá 2. Ampliar só aperta o intervalo em volta de √2.',
}, () => { s.numero = 'r2'; s.casas = 3; s.aviso = 'Três ampliações: √2 continua entre duas marcas.'; palco.atualizar(); });
palco.painel('aproximar').append(numeros.grupo, el('p', { class: 'explicacao' }, 'Em qual dos dez trechos o número está? Toque no trecho ou no algarismo.'), teclas, botao('Recomeçar a aproximação', () => { s.casas = 0; s.aviso = ''; palco.atualizar(); }, 'opcional'), avisoZoom);
palco.rodape('aproximar').append(p2.secao);

/* ---------- Potências ---------- */
const bases = escolha<string>('Base', 'grade bases', [['2', 'Base 2'], ['3', 'Base 3'], ['4', 'Base 4'], ['9', 'Base 9']], (v) => {
  s.base = Number(v);
  palco.atualizar();
});
const ctrlExp = deslizante('Expoente', { min: -3, max: 3, passo: 0.5 }, (v) => (Number.isInteger(v) ? num(v) : `${num(v * 2)}/2`), (v) => { s.expoente = v; palco.atualizar(); });
const p3 = previsao({
  pergunta: 'Quanto vale 2⁻³?',
  opcoes: ['−8', '1/8', '−6'],
  certa: 1,
  explicacao: 'Cada passo para a esquerda divide por 2: 2¹ = 2, 2⁰ = 1, 2⁻¹ = 1/2, 2⁻² = 1/4, 2⁻³ = 1/8. Expoente negativo não deixa o número negativo.',
}, () => {
  s.base = 2;
  s.expoente = -3;
  document.querySelectorAll<HTMLInputElement>('.tela-mostrar input').forEach((c) => !c.checked && c.click());
  palco.atualizar();
});
palco.painel('potencias').append(bases.grupo, ctrlExp.caixa);
palco.rodape('potencias').append(p3.secao);

/* ---------- Notação ---------- */
const seletor = el('select', { id: 'objeto', 'aria-label': 'Objeto a medir' }, ...OBJETOS.map((o, i) => el('option', { value: String(i) }, o.nome)));
seletor.addEventListener('change', () => { s.objeto = Number(seletor.value); s.resultado = ''; palco.atualizar(); });
const ctrlM = deslizante('Número de 1 a 9,9', { min: 1, max: 9.9, passo: 0.1 }, (v) => num(v, 1), (v) => { s.m = v; s.resultado = ''; palco.atualizar(); });
const ctrlE = deslizante('Expoente do 10', EXPOENTE, (v) => `10${sobrescrito(v)}`, (v) => { s.e = v; s.resultado = ''; palco.atualizar(); });
const acertouNotacao = () => s.m === OBJETOS[s.objeto].m && s.e === OBJETOS[s.objeto].e;
const retornoNotacao = el('p', { class: 'explicacao', role: 'status' });
const p4 = previsao({
  pergunta: 'Qual é a notação científica de 0,00045?',
  opcoes: ['4,5 × 10⁻⁴', '4,5 × 10⁴', '4,5 × 10⁻³'],
  certa: 0,
  explicacao: 'A vírgula anda 4 casas até ficar depois do 4. Como o número é menor que 1, o expoente é negativo: 0,00045 = 4,5 ÷ 10 000 = 4,5 × 10⁻⁴.',
}, () => { s.m = 4.5; s.e = -4; palco.atualizar(); });
palco.painel('notacao').append(seletor, ctrlM.caixa, ctrlE.caixa, botao('Conferir', () => {
  const o = OBJETOS[s.objeto];
  s.resultado = acertouNotacao() ? `Certo: ${num(o.m, 1)} × 10${sobrescrito(o.e)} m.`
    : s.e !== o.e ? `O expoente ainda não bate: seu número é ${s.e > o.e ? 'grande' : 'pequeno'} demais. Conte as casas da vírgula.`
    : 'O expoente está certo. Confira o número que vem antes do × 10.';
  palco.atualizar();
}, 'observar'), retornoNotacao);
palco.rodape('notacao').append(p4.secao);

/* ---------- Desafios ---------- */
const cenaDe = (c: typeof cenaDesafio, preparar: () => void = () => {}) => () => {
  cenaDesafio = c;
  relogio.voltar();
  preparar();
  palco.atualizar();
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'escolha um comprimento que fique entre 3 e 3,5 na reta, mas que não seja π.', explicacao: '√10 ≈ 3,16, pois 3² = 9 e 3,2² = 10,24. É o retângulo 1 × 3.', conferir: () => s.seg === 'r10', preparar: cenaDe('medir', () => (s.seg = 'r2')) },
  { enunciado: 'aproxime √3 até duas casas decimais, tocando nos trechos.', explicacao: '1,73² = 2,9929 e 1,74² = 3,0276: √3 está entre 1,73 e 1,74.', conferir: () => s.numero === 'r3' && s.casas >= 2, preparar: cenaDe('aproximar', () => { s.numero = 'r3'; s.casas = 0; }) },
  { enunciado: 'qual destes é irracional?', opcoes: ['0,333…', '√16', '√8'], certa: 2, explicacao: '0,333… = 1/3 e √16 = 4 são racionais. 8 não é quadrado de nenhuma fração.', preparar: cenaDe('medir') },
  { enunciado: 'quanto vale 9 elevado a 1/2?', opcoes: ['4,5', '3', '81'], certa: 1, explicacao: 'Expoente 1/2 é a raiz quadrada: √9 = 3.', preparar: cenaDe('potencias', () => { s.base = 9; s.expoente = 0.5; }) },
  { enunciado: 'escreva em notação científica a espessura do fio de cabelo mostrada na tela.', explicacao: '0,00008 m = 8 × 10⁻⁵ m.', conferir: () => s.objeto === 3 && acertouNotacao(), preparar: cenaDe('notacao', () => { s.objeto = 3; s.m = 1; s.e = 0; }) },
  { enunciado: 'a distância Terra–Sol é 1,5 × 10¹¹ m e a luz anda 3 × 10⁸ m por segundo. Quantos segundos a luz leva?', opcoes: ['5 × 10²', '4,5 × 10¹⁹', '5 × 10³'], certa: 0, explicacao: '(1,5 ÷ 3) × 10¹¹⁻⁸ = 0,5 × 10³ = 5 × 10² s, pouco mais de 8 minutos.', preparar: cenaDe('notacao', () => (s.objeto = 8)) },
]));
const previsoes = [p1, p2, p3, p4];
const extras = el('div', { class: 'tela-painel' });
palco.painel('desafio').append(trilha.caixa, extras);

/* ---------- Desenho ---------- */
// No desafio, os controles da cena pedida descem para junto do enunciado.
const CONTROLES = { medir: [segmentos.grupo], aproximar: [teclas, avisoZoom], potencias: [], notacao: [ctrlM.caixa, ctrlE.caixa] };
const casaOriginal = new Map<Element, { pai: Node; antes: Node | null }>();
for (const lista of Object.values(CONTROLES)) for (const c of lista) casaOriginal.set(c, { pai: c.parentNode!, antes: c.nextSibling });
function posicionarControles() {
  const querem = aba === 'desafio' ? CONTROLES[cenaDesafio] : [];
  for (const [c, casa] of [...casaOriginal].reverse()) if (!querem.includes(c as never) && c.parentNode === extras) casa.pai.insertBefore(c, casa.antes);
  for (const c of querem) if (c.parentNode !== extras) extras.append(c);
}

function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  aba = atual;
  const tela = atual === 'desafio' ? cenaDesafio : atual;
  const ver = atual === 'desafio' ? new Set<string>() : mostrar;
  pintar(fundoCena, tela === 'medir' ? cenaMedir(s.seg, atual === 'desafio' ? 1 : tempo, ver)
    : tela === 'aproximar' ? cenaZoom(s.numero, s.casas, ver)
    : tela === 'potencias' ? cenaPotencias(s.base, s.expoente, ver)
    : cenaNotacao(s.objeto, s.m, s.e, ver));
  marcador.visivel(tela === 'notacao');
  marcador.em(xDoExpoente(s.e + Math.log10(s.m)), REGUA.y, `Marcador na régua: ${num(s.m, 1)} vezes 10 elevado a ${s.e}`);
  posicionarControles();
  segmentos.marcar(s.seg);
  numeros.marcar(s.numero);
  bases.marcar(String(s.base));
  ctrlExp.definir(s.expoente);
  ctrlM.definir(s.m);
  ctrlE.definir(s.e);
  seletor.value = String(s.objeto);
  if (avisoZoom.textContent !== s.aviso) avisoZoom.textContent = s.aviso;
  if (retornoNotacao.textContent !== s.resultado) retornoNotacao.textContent = s.resultado;
}

palco.iniciar();
relogio.pausar();
