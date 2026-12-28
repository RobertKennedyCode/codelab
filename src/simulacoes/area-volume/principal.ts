/** Áreas e volumes (7º ano): empilhar cubos, recortar figuras e compor áreas. */
import { animador, suave } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { FIGURAS, METAS, volume, type Forma } from './calculos';
import { cenaCompor, cenaCubos, cenaRecorte } from './desenho';
import './estilo.css';

type Id = 'cubos' | 'recortar' | 'compor' | 'desafio';
const inicial = () => ({ c: 4, l: 3, a: 2, forma: 'paralelogramo' as Forma, b: 6, h: 4, t: 3, figura: 0, separa: 0, cenaDesafio: 'cubos' as 'cubos' | 'recortar' });
let e = inicial();
let aba: Id = 'cubos';

const relogioCubos = () => ({ duracao: volume(e.c, e.l, e.a), porSegundo: Math.max(1.5, volume(e.c, e.l, e.a) / 7), passo: e.c * e.l });
const abas: Aba<Id>[] = [
  { id: 'cubos', rotulo: 'Cubos', relogio: relogioCubos(), mostrar: [['medidas', 'Medidas'], ['camada', 'Uma camada'], ['volume', 'Contar cubos'], ['formula', 'Fórmula']] },
  { id: 'recortar', rotulo: 'Recortar', relogio: { duracao: 1, porSegundo: 0.4, passo: 0.25 }, mostrar: [['grade', 'Grade de 1 cm'], ['medidas', 'Medidas'], ['formula', 'Fórmula'], ['area', 'Área']] },
  { id: 'compor', rotulo: 'Compor', mostrar: [['divisao', 'Dividir a figura'], ['partes', 'Área das partes'], ['total', 'Área total']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'area-volume.html',
  titulo: 'Áreas e volumes',
  descricao: 'Caixa que se enche de cubinhos e figuras que podem ser recortadas',
  roteiro: {
    objetivo: 'Calcular o volume de blocos retangulares contando camadas de cubos e obter áreas de triângulos, quadriláteros e figuras compostas por decomposição.',
    perguntas: [
      'Como contar os cubos sem contar um por um?',
      'Por que o triângulo tem metade da área do paralelogramo de mesma base e altura?',
      'Que figura se forma com dois trapézios iguais? E qual é a base dela?',
      'Há mais de um jeito de dividir a figura em partes? A área total muda?',
    ],
    atividade: 'Cada grupo mede uma caixa (sapato, creme dental), calcula o volume em cm³ e estima quantos cubos de 1 cm caberiam. Depois desenha em papel quadriculado uma figura composta e troca com outro grupo para calcular a área.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    anima.parar();
    aba = nova;
    if (nova === 'cubos') relogio.configurar(relogioCubos());
    if (nova === 'desafio') trilha.abrir();
    else novaPrevisao();
  },
  aoReiniciar: () => {
    anima.parar();
    e = inicial();
    if (aba === 'cubos') relogio.configurar(relogioCubos());
    novaPrevisao();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { mundo, relogio } = palco;
const anima = animador(() => palco.atualizar());
let separaAntes = 0;
const fundo = svg('g');
mundo.append(fundo);

function animar() {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(relogio.duracao);
  else relogio.tocar();
}
function mudarBloco(k: 'c' | 'l' | 'a', v: number) {
  e[k] = v;
  if (aba === 'cubos') relogio.configurar(relogioCubos());
  palco.atualizar();
}
function mudarForma(k: 'b' | 'h' | 't', v: number) {
  e[k] = v;
  // A base menor precisa ser menor que a maior.
  e.t = Math.min(e.t, e.b - 1);
  if (aba === 'recortar') relogio.voltar();
  palco.atualizar();
}

/* ---------- Painéis ---------- */
const controlesBloco = () => [
  deslizante('Comprimento', { min: 1, max: 8 }, (v) => `${v} cm`, (v) => mudarBloco('c', v)),
  deslizante('Largura', { min: 1, max: 6 }, (v) => `${v} cm`, (v) => mudarBloco('l', v)),
  deslizante('Altura', { min: 1, max: 6 }, (v) => `${v} cm`, (v) => mudarBloco('a', v)),
];
const bloco = controlesBloco();
palco.painel('cubos').append(...bloco.map((c) => c.caixa), botao('Encher a caixa', animar, 'observar'));
palco.rodape('cubos').append(el('p', { class: 'explicacao' }, 'Cada cubinho tem 1 cm de aresta: ocupa 1 cm³. Numa caixa de 1000 cm³ cabe 1 litro de água.'));

const FORMAS: Array<[Forma, string]> = [['paralelogramo', 'Paralelogramo'], ['triangulo', 'Triângulo'], ['trapezio', 'Trapézio'], ['losango', 'Losango']];
const controlesForma = (nome: string) => {
  const formas = escolha<Forma>('Figura', nome, FORMAS, (v) => {
    e.forma = v;
    if (aba === 'recortar') relogio.voltar();
    palco.atualizar();
  });
  formas.grupo.classList.add('formas');
  const b = deslizante('Base (ou diagonal maior)', { min: 3, max: 8 }, (v) => `${v} cm`, (v) => mudarForma('b', v));
  const h = deslizante('Altura (ou diagonal menor)', { min: 2, max: 6 }, (v) => `${v} cm`, (v) => mudarForma('h', v));
  const t = deslizante('Base menor do trapézio', { min: 1, max: 6 }, (v) => `${v} cm`, (v) => mudarForma('t', v));
  return { formas, b, h, t, nos: [formas.grupo, b.caixa, h.caixa, t.caixa] };
};
const forma = controlesForma('forma');
palco.painel('recortar').append(...forma.nos, botao('Recortar e encaixar', animar, 'observar'));

const figuras = escolha<string>('Figura', 'figura', FIGURAS.map((f, i) => [String(i), f.nome]), (v) => { e.figura = Number(v); palco.atualizar(); });
figuras.grupo.classList.add('formas');
const separa = deslizante('Separar as partes', { min: 0, max: 10 }, (v) => (v ? 'separadas' : 'juntas'), (v) => { anima.parar(); e.separa = v / 10; palco.atualizar(); });
const separar = () => { separaAntes = e.separa; e.separa = e.separa ? 0 : 1; anima.tocar(1100); };
palco.painel('compor').append(figuras.grupo, separa.caixa, botao('Separar ou juntar', separar));

const previsoes = {
  cubos: { botao: 'Encher e observar', fazer: () => { Object.assign(e, { c: 4, l: 3, a: 2 }); relogio.configurar(relogioCubos()); animar(); }, p: { pergunta: 'Quantos cubos de 1 cm³ cabem numa caixa de 4 cm por 3 cm por 2 cm?', opcoes: ['24', '9', '12'], certa: 0, explicacao: 'O fundo recebe 4 × 3 = 12 cubos. São 2 camadas: 2 × 12 = 24 cm³.' } },
  recortar: { botao: 'Copiar e observar', fazer: () => { Object.assign(e, { forma: 'triangulo', b: 6, h: 4 }); relogio.voltar(); animar(); }, p: { pergunta: 'Um triângulo tem base 6 cm e altura 4 cm. Qual é a área?', opcoes: ['12 cm²', '24 cm²', '10 cm²'], certa: 0, explicacao: 'Com uma cópia girada, ele forma um paralelogramo de 6 × 4 = 24 cm². O triângulo é metade: 12 cm².' } },
  compor: { botao: 'Dividir e observar', fazer: () => { e.figura = 0; e.separa = 0; separar(); }, p: { pergunta: 'A “casa” é um retângulo de 6 cm × 4 cm com um telhado triangular de 3 cm de altura. Qual é a área total?', opcoes: ['33 cm²', '42 cm²', '24 cm²'], certa: 0, explicacao: 'Retângulo: 6 × 4 = 24. Telhado: 6 × 3 ÷ 2 = 9. Juntos, 33 cm².' } },
};
const poes = (Object.keys(previsoes) as Array<keyof typeof previsoes>).map((id) => {
  const c = preverObservarExplicar(previsoes[id].botao, previsoes[id].fazer);
  palco.rodape(id).prepend(secao('Prever e observar', false, c.caixa));
  return { id, c };
});
function novaPrevisao() {
  for (const { id, c } of poes) c.definir(previsoes[id].p);
}

/* ---------- Desafios ---------- */
const blocoD = controlesBloco();
const formaD = controlesForma('forma-desafio');
const caixaB = el('div', { class: 'tela-painel' }, ...blocoD.map((c) => c.caixa));
const caixaF = el('div', { class: 'tela-painel' }, ...formaD.nos);
function controlesDesafio() {
  caixaB.hidden = e.cenaDesafio !== 'cubos';
  caixaF.hidden = e.cenaDesafio !== 'recortar';
}
const preparar = (cenaDesafio: 'cubos' | 'recortar') => () => {
  Object.assign(e, { c: 2, l: 2, a: 2, forma: 'paralelogramo', b: 5, h: 3, t: 2, cenaDesafio });
  controlesDesafio();
  palco.atualizar();
};
const ajustar = (enunciado: string, c: 'cubos' | 'recortar', conferir: () => boolean, explicacao: string) => ({ enunciado, explicacao, conferir, preparar: preparar(c) });
const perguntar = (enunciado: string, opcoes: string[], explicacao: string) => ({ enunciado, opcoes, certa: 0, explicacao, preparar: preparar('cubos') });
const trilha = trilhaDeDesafios(misturar([
  ajustar('monte um bloco de 24 cm³ com 2 cm de altura.', 'cubos', () => METAS.bloco24(e.c, e.l, e.a), 'Cada camada precisa de 24 ÷ 2 = 12 cubos, como 4 × 3 ou 6 × 2.'),
  ajustar('monte um bloco de 36 cm³ com base quadrada e altura maior que o lado da base.', 'cubos', () => METAS.base(e.c, e.l, e.a), 'Base 3 × 3 = 9 cubos por camada e 4 camadas: 36 cm³.'),
  ajustar('monte um triângulo com 12 cm² de área.', 'recortar', () => METAS.triangulo12(e.forma, e.b, e.h, e.t), 'Base × altura precisa dar 24: por exemplo 6 × 4 ou 8 × 3.'),
  ajustar('monte um trapézio com 18 cm² de área.', 'recortar', () => METAS.trapezio18(e.forma, e.b, e.h, e.t), '(base maior + base menor) × altura precisa dar 36: por exemplo (6 + 3) × 4.'),
  perguntar('um aquário mede 30 cm × 20 cm × 10 cm. Quantos litros cabem nele?', ['6 litros', '60 litros', '600 litros'], 'V = 30 × 20 × 10 = 6000 cm³. Como 1000 cm³ = 1 L, são 6 L.'),
  perguntar('um losango tem diagonais de 10 cm e 6 cm. Qual é a área?', ['30 cm²', '60 cm²', '16 cm²'], 'O losango é metade do retângulo das diagonais: 10 × 6 ÷ 2 = 30.'),
  perguntar('dobrando só a altura de um bloco, o volume…', ['dobra', 'fica 4 vezes maior', 'fica 8 vezes maior'], 'Dobra o número de camadas, cada uma com os mesmos cubos.'),
]));
palco.painel('desafio').append(trilha.caixa, caixaB, caixaF);
controlesDesafio();

function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  const desafio = atual === 'desafio';
  const qual = desafio ? e.cenaDesafio : atual;
  const ver = desafio ? new Set(['medidas', 'grade']) : mostrar;
  pintar(fundo,
    qual === 'cubos' ? cenaCubos(e.c, e.l, e.a, desafio ? volume(e.c, e.l, e.a) : tempo, ver)
    : qual === 'recortar' ? cenaRecorte(e.forma, e.b, e.h, e.t, desafio ? 0 : tempo, ver)
    : cenaCompor(e.figura, anima.ativo ? separaAntes + (e.separa - separaAntes) * suave(anima.f) : e.separa, ver));
  for (const g of [bloco, blocoD]) [e.c, e.l, e.a].forEach((v, i) => g[i].definir(v));
  for (const g of [forma, formaD]) {
    g.formas.marcar(e.forma);
    g.b.definir(e.b);
    g.h.definir(e.h);
    g.t.definir(e.t);
    g.t.caixa.hidden = e.forma !== 'trapezio';
  }
  figuras.marcar(String(e.figura));
  separa.definir(Math.round(e.separa * 10));
}

novaPrevisao();
palco.iniciar();
relogio.pausar();
