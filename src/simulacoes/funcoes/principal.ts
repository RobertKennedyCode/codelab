/** Funções (9º ano): máquina de entrada e saída, tabela, fórmula, gráfico e teste da reta vertical. */
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { alca, limitar, num, pintar, previsao } from '../mat9/comum';
import { JANELA, REGRAS, RELACOES, valor, type Familia, type IdRelacao } from './calculos';
import { cenaGrafico, cenaMaquina, cenaTeste, PLANO, X, Y } from './desenho';

type Id = 'maquina' | 'grafico' | 'teste' | 'desafio';
const inicio = () => ({ regra: 0, x: 3, na: null as number | null, historico: [] as Array<[number, number]>, familia: 'afim' as Familia, a: 2, b: 1, px: 1, relacao: 'reta' as IdRelacao, corte: -3 });
let s = inicio();
let aba: Id = 'maquina';

const abas: Aba<Id>[] = [
  { id: 'maquina', rotulo: 'Máquina', relogio: { duracao: 1, porSegundo: 0.6, passo: 0.25 }, mostrar: [['regra', 'Regra']] },
  { id: 'grafico', rotulo: 'Gráfico', mostrar: [['pontos', 'Pontos da tabela'], ['curva', 'Curva'], ['formula', 'Fórmula'], ['tabela', 'Tabela']] },
  { id: 'teste', rotulo: 'É função?', mostrar: [['pontos', 'Pontos cortados'], ['contagem', 'Contagem'], ['veredito', 'Resposta']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'funcoes.html',
  titulo: 'Funções',
  descricao: 'Máquina de funções e plano cartesiano com gráfico',
  roteiro: {
    objetivo: 'Entender função como dependência em que cada entrada tem uma única saída e passar da tabela à fórmula e ao gráfico, e de volta.',
    perguntas: [
      'Com quantas entradas dá para descobrir a regra da máquina? Uma basta?',
      'A máquina pode devolver dois resultados diferentes para o mesmo número? E o mesmo resultado para dois números?',
      'No gráfico de y = ax + b, o que muda quando só b muda? E quando só a muda?',
      'Por que uma circunferência não é o gráfico de uma função?',
    ],
    atividade: 'Em duplas: um inventa uma regra em segredo e responde só com o valor de saída; o outro propõe entradas, monta a tabela e tenta escrever a fórmula. Depois a dupla marca os pontos em papel quadriculado.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    aba = nova;
    relogio.pausar();
    s.na = null;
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
const moverPonto = (x: number) => { s.px = limitar(Math.round(x * 2) / 2, -JANELA.x, JANELA.x); palco.atualizar(); };
const moverCorte = (x: number) => { s.corte = limitar(Math.round(x * 2) / 2, -JANELA.x, JANELA.x); palco.atualizar(); };
const ponto = alca(cena, 'Ponto sobre o gráfico', (p) => moverPonto((p.x - PLANO.cx) / PLANO.ux), (dx, dy) => moverPonto(s.px + (dx - dy) * 0.5), '#d0bfff');
const reta = alca(cena, 'Reta vertical', (p) => moverCorte((p.x - PLANO.cx) / PLANO.ux), (dx) => moverCorte(s.corte + dx * 0.5), '#d0bfff');
mundo.append(cenaG, ponto.g, reta.g);

/* ---------- Máquina ---------- */
const ctrlX = deslizante('Número de entrada (x)', { min: -5, max: 10 }, (v) => num(v), (v) => { s.x = v; palco.atualizar(); });
function processar() {
  const par: [number, number] = [s.x, REGRAS[s.regra].f(s.x)];
  s.na = s.x;
  if (!s.historico.some(([x]) => x === par[0])) s.historico = [...s.historico, par].slice(-8);
  relogio.voltar();
  if (semMovimento()) relogio.irPara(1);
  else relogio.tocar();
}
const novaRegra = () => {
  s.regra = (s.regra + 1 + Math.floor(Math.random() * (REGRAS.length - 1))) % REGRAS.length;
  s.historico = [];
  s.na = null;
  relogio.voltar();
};
const p1 = previsao({
  pergunta: 'A máquina recebeu 3 e devolveu um número. Se receber 3 de novo, o que acontece?',
  opcoes: ['Devolve o mesmo número', 'Devolve um número diferente', 'Depende de quantas vezes já foi usada'],
  certa: 0,
  explicacao: 'Numa função, a saída depende só da entrada: cada x tem um único y. Por isso a tabela não precisa repetir o 3.',
}, () => { s.x = 3; processar(); }, 'Colocar o 3 e observar');
palco.painel('maquina').append(ctrlX.caixa, botao('Colocar na máquina', processar, 'observar'), botao('Trocar a regra', novaRegra, 'opcional'));
palco.rodape('maquina').append(p1.secao);

/* ---------- Gráfico ---------- */
const familias = escolha<Familia>('Tipo', 'grade familia', [['afim', 'y = ax + b'], ['quadrado', 'y = ax² + b'], ['constante', 'y = b']], (v) => { s.familia = v; palco.atualizar(); });
const ctrlA = deslizante('a', { min: -3, max: 3, passo: 0.5 }, (v) => num(v), (v) => { s.a = v; palco.atualizar(); });
const ctrlB = deslizante('b', { min: -8, max: 8 }, (v) => num(v), (v) => { s.b = v; palco.atualizar(); });
const corpo = el('tbody');
const tabela = el('table', { class: 'tabela' }, el('caption', {}, 'Tabela'), el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'x'), el('th', { scope: 'col' }, 'y'))), corpo);
const p2 = previsao({
  pergunta: 'Em que ponto o gráfico de y = 2x − 3 corta o eixo y (o vertical)?',
  opcoes: ['(0, −3)', '(−3, 0)', '(0, 2)'],
  certa: 0,
  explicacao: 'No eixo y tem-se x = 0, e aí y = 2·0 − 3 = −3. O número b é a altura em que a reta cruza o eixo vertical; a diz quanto y sobe a cada passo de x.',
}, () => {
  Object.assign(s, { familia: 'afim', a: 2, b: -3, px: 0 });
  document.querySelectorAll<HTMLInputElement>('.tela-mostrar input').forEach((c) => !c.checked && c.click());
  palco.atualizar();
});
palco.painel('grafico').append(familias.grupo, ctrlA.caixa, ctrlB.caixa);
palco.rodape('grafico').append(tabela, p2.secao, el('p', { class: 'explicacao' }, 'Arraste o ponto roxo e veja o y que corresponde a cada x.'));

/* ---------- É função? ---------- */
const relacoes = escolha<IdRelacao>('Desenho', 'grade relacao', (Object.keys(RELACOES) as IdRelacao[]).map((k) => [k, RELACOES[k].nome]), (v) => { s.relacao = v; palco.atualizar(); });
const motivo = el('p', { class: 'explicacao', role: 'status' });
const p3 = previsao({
  pergunta: 'Uma circunferência é o gráfico de uma função de x?',
  opcoes: ['Sim, pois tem uma equação', 'Não, há x com dois valores de y', 'Sim, pois é uma linha sem falhas'],
  certa: 1,
  explicacao: 'Uma reta vertical corta a circunferência em dois pontos: o mesmo x teria dois valores de y, e uma função só permite um.',
}, () => { s.relacao = 'circulo'; s.corte = 3; document.querySelectorAll<HTMLInputElement>('.tela-mostrar input').forEach((c) => !c.checked && c.click()); palco.atualizar(); });
palco.painel('teste').append(relacoes.grupo, el('p', { class: 'explicacao' }, 'Arraste a reta roxa. Se ela cortar o desenho em mais de um ponto, não é função.'));
palco.rodape('teste').append(motivo, p3.secao);
const previsoes = [p1, p2, p3];

/* ---------- Desafios ---------- */
const emGrafico = () => { Object.assign(s, { familia: 'afim', a: 1, b: 0, px: 1 }); palco.atualizar(); };
const passa = (pontos: Array<[number, number]>) => pontos.every(([x, y]) => valor(s.familia, s.a, s.b, x) === y);
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'faça o gráfico passar por (0, −1) e (3, 5).', explicacao: 'b = −1 (valor em x = 0). De x = 0 a 3, y sobe 6: a = 6 ÷ 3 = 2.', conferir: () => passa([[0, -1], [3, 5]]), preparar: emGrafico },
  { enunciado: 'faça uma reta que desça e passe por (4, 0) e (0, 4).', explicacao: 'y = −x + 4: a cada passo em x, y desce 1.', conferir: () => passa([[4, 0], [0, 4]]), preparar: emGrafico },
  { enunciado: 'com y = ax² + b, faça a curva cruzar o eixo x em −2 e em 2, abrindo para cima.', explicacao: 'Com a = 1 e b = −4: (±2)² − 4 = 0.', conferir: () => s.familia === 'quadrado' && s.a > 0 && passa([[2, 0], [-2, 0]]), preparar: emGrafico },
  { enunciado: 'a tabela x: 1, 2, 3 e y: 4, 7, 10 vem de qual regra?', opcoes: ['y = x + 3', 'y = 3x + 1', 'y = 4x'], certa: 1, explicacao: 'y aumenta 3 a cada passo, e 3·1 + 1 = 4.', preparar: emGrafico },
  { enunciado: 'um táxi cobra R$ 5 fixos mais R$ 3 por quilômetro. Quanto custa uma corrida de 7 km?', opcoes: ['R$ 22', 'R$ 26', 'R$ 56'], certa: 1, explicacao: 'P(x) = 3x + 5, então P(7) = 26.', preparar: emGrafico },
  { enunciado: 'numa função, dois valores diferentes de x podem ter o mesmo y?', opcoes: ['Sim', 'Não'], certa: 0, explicacao: 'Em y = x², tanto 2 quanto −2 dão 4. O que não pode é um x com dois valores de y.', preparar: emGrafico },
]));
const extras = el('div', { class: 'tela-painel' });
palco.painel('desafio').append(trilha.caixa, extras);

const controlesGrafico = [familias.grupo, ctrlA.caixa, ctrlB.caixa];
function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  aba = atual;
  if (atual === 'desafio') { if (familias.grupo.parentNode !== extras) extras.append(...controlesGrafico); }
  else if (familias.grupo.parentNode === extras) palco.painel('grafico').append(...controlesGrafico);
  const grafico = atual === 'grafico' || atual === 'desafio';
  pintar(cenaG, atual === 'maquina' ? cenaMaquina(s.na, s.na === null ? 0 : REGRAS[s.regra].f(s.na), tempo, REGRAS[s.regra].texto, s.na !== null && tempo < 0.8 ? s.historico.filter(([x]) => x !== s.na) : s.historico, mostrar)
    : grafico ? cenaGrafico(s.familia, s.a, s.b, s.px, atual === 'desafio' ? new Set(['curva', 'formula']) : mostrar)
    : cenaTeste(s.relacao, s.corte, mostrar));
  const py = valor(s.familia, s.a, s.b, s.px);
  ponto.visivel(grafico && Math.abs(py) <= JANELA.y);
  ponto.em(X(s.px), Y(py), `Ponto do gráfico: x ${num(s.px)}, y ${num(py)}`);
  reta.visivel(atual === 'teste');
  reta.em(X(s.corte), Y(-JANELA.y), `Reta vertical em x igual a ${num(s.corte)}: ${s.relacao === 'vertical' && s.corte === 2 ? 'corta em infinitos pontos' : `cortes: ${RELACOES[s.relacao].ys(s.corte).length}`}`);
  ctrlX.definir(s.x);
  ctrlA.definir(s.a);
  ctrlB.definir(s.b);
  familias.marcar(s.familia);
  relacoes.marcar(s.relacao);
  tabela.hidden = !mostrar.has('tabela') || atual !== 'grafico';
  corpo.replaceChildren(...[-2, -1, 0, 1, 2, 3].map((x) => el('tr', {}, el('td', {}, num(x)), el('td', {}, num(valor(s.familia, s.a, s.b, x))))));
  const frase = mostrar.has('veredito') && atual === 'teste' ? RELACOES[s.relacao].motivo : '';
  motivo.hidden = !frase;
  if (motivo.textContent !== frase) motivo.textContent = frase;
}

palco.iniciar();
relogio.pausar();
