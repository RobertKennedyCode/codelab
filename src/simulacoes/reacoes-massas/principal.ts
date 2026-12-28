/** Massas nas reações (9º ano): balança aberta ou fechada e proporções definidas. */
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { br, DURACAO, ensaio, ENSAIOS, leitura, reagir, sintese, SINTESES, type Ensaio, type Sintese } from './calculos';
import { balanca, BOCA, camara, rolha, txt } from './desenho';
import './estilo.css';

type Tela = 'balanca' | 'proporcao' | 'desafio';
const FORA = { x: 270, y: 170 };

let aba: Tela = 'balanca';
let qual: Ensaio['id'] = 'vinagre';
let tampa = { ...FORA };
let iniciado = false;
let reacao: Sintese['id'] = 'agua';
let massaA = 1;
let massaB = 16;

const relogio = { duracao: DURACAO, porSegundo: 1, passo: 1 };
const palco = montarPalco<Tela>(document.body, {
  pagina: 'reacoes-massas.html',
  titulo: 'Massas nas reações',
  descricao: 'Balança com um frasco de reação e câmara com moléculas',
  roteiro: {
    objetivo: 'Comparar as massas de reagentes e produtos, verificando a conservação da massa e as proporções definidas.',
    perguntas: [
      'A balança do frasco aberto mostrou menos massa. A matéria sumiu?',
      'Por que a palha de aço fica mais pesada ao queimar, se o papel parece ficar mais leve?',
      'Se dobrarmos só o hidrogênio, a quantidade de água dobra?',
      'Como prever quanto de produto se forma a partir da proporção entre as massas?',
    ],
    atividade: 'Em grupos, completem uma tabela com massas de hidrogênio, oxigênio, água formada e sobra para cinco ajustes, e descubram a proporção. Com um adulto, pesem vinagre e bicarbonato em um copo aberto, antes e depois. Não fechem frascos de vidro com reações que soltam gás: podem estourar. Os valores são idealizados (reação completa, sem gás dissolvido nem empuxo do ar); cada figura de molécula representa uma quantidade enorme delas.',
  },
  abas: [
    { id: 'balanca', rotulo: 'Balança', relogio, mostrar: [['contas', 'Massas usadas']] },
    { id: 'proporcao', rotulo: 'Proporção', relogio, mostrar: [['grafico', 'Gráfico'], ['contas', 'Sobras e razão']] },
    { id: 'desafio', rotulo: 'Desafio', relogio, mostrar: [['contas', 'Sobras e razão']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    aba = nova;
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    qual = 'vinagre';
    reacao = 'agua';
    massaA = 1;
    massaB = 16;
    limpar();
    previsao();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { mundo } = palco;
const r = palco.relogio;

function limpar() {
  tampa = { ...FORA };
  iniciado = false;
  r.voltar();
}
function comecar() {
  if (aba === 'balanca') iniciado = true;
  r.voltar();
  if (semMovimento()) r.irPara(DURACAO);
  else r.tocar();
}

/* ---------- Tampa arrastável ---------- */
const fundo = svg('g');
const peca = svg('g');
peca.innerHTML = rolha();
mundo.append(fundo, peca);
const fechado = () => tampa.x === BOCA.x && tampa.y === BOCA.y;
function moverTampa(x: number, y: number) {
  const perto = Math.hypot(x - BOCA.x, y - BOCA.y) < 70;
  tampa = perto ? { ...BOCA } : { x: Math.min(820, Math.max(180, x)), y: Math.min(440, Math.max(60, y)) };
  palco.atualizar();
}
const rotular = arrastavel(palco.cena, peca, {
  rotulo: 'Rolha',
  aoArrastar: (p) => moverTampa(p.x, p.y),
  // Pelas setas, a rolha salta entre a mesa e a boca do frasco.
  aoMover: (dx, dy) => { if (dx > 0 || dy > 0) moverTampa(BOCA.x, BOCA.y); else moverTampa(FORA.x, FORA.y); },
});

/* ---------- Balança ---------- */
const menu = escolha<Ensaio['id']>('Experiência', 'ensaio', ENSAIOS.map((e) => [e.id, e.nome]), (id) => {
  qual = id;
  limpar();
  previsao();
});
const botaoFrasco = el('button', { type: 'button' }, 'Fechar o frasco');
botaoFrasco.addEventListener('click', () => (fechado() ? moverTampa(FORA.x, FORA.y) : moverTampa(BOCA.x, BOCA.y)));
const botaoReagir = el('button', { type: 'button' }, 'Reagir');
botaoReagir.addEventListener('click', comecar);
const nota = el('p', { class: 'medida', 'aria-live': 'polite' });
palco.painel('balanca').append(menu.grupo, botaoFrasco, botaoReagir, nota);

const poe = preverObservarExplicar('Reagir e observar', comecar);
function previsao() {
  const e = ensaio(qual);
  poe.definir({
    pergunta: `${e.nome}, com o frasco aberto: o que a balança vai mostrar depois?`,
    opcoes: ['A mesma massa', 'Uma massa menor', 'Uma massa maior'],
    certa: e.troca === 0 ? 0 : e.troca < 0 ? 1 : 2,
    explicacao: `${e.observado} ${e.troca < 0 ? 'No frasco aberto o gás escapa e deixa de ser pesado.' : e.troca > 0 ? 'No frasco aberto, o oxigênio do ar entra e passa a fazer parte do sólido.' : 'Como nada sai nem entra, a balança não muda.'} Com o frasco fechado, a massa não muda em nenhum caso (lei de Lavoisier). Para esta experiência aberta, deixe a rolha fora.`,
  });
}
palco.rodape('balanca').append(secao('Investigar: prever e observar', false, poe.caixa));

/* ---------- Proporção ---------- */
function controles(tela: 'proporcao' | 'desafio') {
  const escolher = escolha<Sintese['id']>('Produto', `sintese-${tela}`, SINTESES.map((s) => [s.id, s.nome]), (id) => {
    ajustar(id, sintese(id).a.max / 4, sintese(id).b.max / 2);
  });
  let a = novoDeslizante('A');
  let b = novoDeslizante('B');
  const caixaA = el('div', {}, a.caixa);
  const caixaB = el('div', {}, b.caixa);
  let feito: Sintese['id'] = reacao;
  function novoDeslizante(qualDeles: 'A' | 'B') {
    const s = sintese(reacao);
    const x = qualDeles === 'A' ? s.a : s.b;
    return deslizante(`Massa de ${x.nome}`, { min: 0, max: x.max, passo: x.passo }, (v) => `${br(v, 1)} g`, (v) => (qualDeles === 'A' ? ajustar(reacao, v, massaB) : ajustar(reacao, massaA, v)));
  }
  const juntar = el('button', { type: 'button' }, 'Reagir');
  juntar.addEventListener('click', comecar);
  const texto = el('p', { class: 'medida', 'aria-live': 'polite' });
  return {
    nos: [escolher.grupo, caixaA, caixaB, juntar, texto],
    atualizar(t: string) {
      if (feito !== reacao) {
        feito = reacao;
        a = novoDeslizante('A');
        b = novoDeslizante('B');
        caixaA.replaceChildren(a.caixa);
        caixaB.replaceChildren(b.caixa);
      }
      escolher.marcar(reacao);
      a.definir(massaA);
      b.definir(massaB);
      if (texto.textContent !== t) texto.textContent = t;
    },
  };
}
function ajustar(id: Sintese['id'], a: number, b: number) {
  reacao = id;
  massaA = a;
  massaB = b;
  r.voltar();
}
const prop = controles('proporcao');
const des = controles('desafio');
palco.painel('proporcao').append(...prop.nos);

/* ---------- Desafios ---------- */
const preparar = (id: Sintese['id'], a = 0, b = 0) => () => ajustar(id, a, b);
const pronta = () => r.tempo >= DURACAO;
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Produza exatamente 18 g de água sem sobrar reagente. Reaja e confira.', explicacao: '2 g de hidrogênio com 16 g de oxigênio: proporção 1 : 8.', conferir: () => pronta() && reacao === 'agua' && massaA === 2 && massaB === 16, preparar: preparar('agua') },
  { enunciado: 'Ajuste para sobrar 1 g de hidrogênio depois da reação. Reaja e confira.', explicacao: 'A sobra não participa: cada 1 g de hidrogênio só se combina com 8 g de oxigênio.', conferir: () => pronta() && reacao === 'agua' && massaB > 0 && Math.abs(reagir(sintese('agua'), massaA, massaB).sobraA - 1) < 0.01, preparar: preparar('agua') },
  { enunciado: '3 g de carbono reagem com 8 g de oxigênio. Qual a massa de gás carbônico?', opcoes: ['8 g', '11 g', '24 g'], certa: 1, explicacao: 'A massa se conserva: 3 + 8 = 11 g.', preparar: preparar('carbono', 3, 8) },
  { enunciado: '24 g de magnésio usam 16 g de oxigênio. Quanto oxigênio usam 12 g de magnésio?', opcoes: ['4 g', '8 g', '16 g'], certa: 1, explicacao: 'A proporção se mantém (3 : 2): metade do magnésio pede metade do oxigênio.', preparar: preparar('magnesio', 12, 16) },
  { enunciado: 'Uma vela queima dentro de um pote fechado sobre a balança. O que a balança mostra?', opcoes: ['A massa diminui', 'A massa não muda', 'A massa aumenta'], certa: 1, explicacao: 'Cera e oxigênio viram gases que continuam dentro do pote.', preparar: preparar('carbono', 3, 8) },
]));
palco.painel('desafio').append(trilha.caixa, ...des.nos);

/* ---------- Desenho ---------- */
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const p = tempo / DURACAO;
  // Tocar o tempo também dá início à experiência.
  if (tela === 'balanca' && r.tocando) iniciado = true;
  const pintura = '<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7f0fb"/>';
  peca.setAttribute('display', tela === 'balanca' ? 'inline' : 'none');
  if (tela === 'balanca') {
    const e = ensaio(qual);
    const feito = iniciado ? p : 0;
    const valor = leitura(e, fechado(), feito);
    fundo.innerHTML = pintura + balanca(e, fechado(), iniciado, feito, tempo, valor)
      + txt(fechado() ? 'Frasco fechado' : 'Frasco aberto', 700, 220)
      + (mostrar.has('contas') ? txt(e.contas, 500, 40) + txt(`antes: ${br(e.antes)} g`, 250, 520) + (feito >= 1 ? txt(`depois: ${br(valor)} g`, 750, 520) : '') : '');
    peca.setAttribute('transform', `translate(${tampa.x} ${tampa.y})`);
    rotular(`Rolha, ${fechado() ? 'na boca do frasco' : 'fora do frasco'}. Seta para a direita ou para baixo fecha; esquerda ou cima abre.`);
    menu.marcar(qual);
    botaoFrasco.textContent = fechado() ? 'Abrir o frasco' : 'Fechar o frasco';
    // Depois de começar, abrir ou fechar mudaria o que já aconteceu.
    botaoFrasco.disabled = iniciado;
    peca.style.pointerEvents = iniciado ? 'none' : '';
    botaoReagir.disabled = iniciado && p < 1;
    botaoReagir.textContent = iniciado && p >= 1 ? 'Repetir' : 'Reagir';
    const t = !iniciado ? `Vamos juntar ${e.leva}.` : p < 1 ? 'Reagindo…' : e.observado;
    if (nota.textContent !== t) nota.textContent = t;
    return;
  }
  const s = sintese(reacao);
  const res = reagir(s, massaA, massaB);
  fundo.innerHTML = pintura + camara(s, massaA, massaB, p, tempo, mostrar.has('grafico'))
    + (mostrar.has('contas') ? txt(`razão em massa ${s.razao}`, 330, 420) + (p >= 1 ? txt(`sobra: ${br(res.sobraA, 1)} g e ${br(res.sobraB, 1)} g`, 650, 420) : '') : '');
  const t = tempo === 0 || !res.produto ? 'Escolha as massas e aperte Reagir.' : p < 1 ? 'Reagindo…' : `Formou ${br(res.produto, 1)} g de ${s.produto}.`;
  prop.atualizar(t);
  des.atualizar(t);
}

previsao();
palco.iniciar();
r.pausar();
