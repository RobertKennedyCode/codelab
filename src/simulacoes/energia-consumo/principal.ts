/** Energia e consumo (8º ano): gasto da casa, transformações de energia e usinas. */
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, escrito, preverObservarExplicar, trilhaDeDesafios, type Pergunta } from '../../base/interacao';
import { montarPalco, secao, type Quadro } from '../../base/palco/palco';
import { numero } from '../../base/palco/medidas';
import { embaralhar } from '../../base/sorteio';
import { misturar } from '../desafios';
import { acertos, APARELHOS, CAIXAS, casaInicial, consumoDe, DIAS, ITENS, maiorGasto, potenciaDe, TARIFA, total, TRANSFORMACOES, USINAS, type Casa, type Transformacao, type Usina } from './calculos';
import { cenaCaixas, cenaCasa, cenaUsina, colunaX, POSICOES } from './desenho';
import './estilo.css';

type Id = 'casa' | 'classificar' | 'usinas' | 'desafio';
let abaAtual: Id = 'casa';
let casa: Casa = casaInicial();
let escolhido = 'chuveiro';
let usina: Usina = 'hidreletrica';
/** Quanto da fonte (água, vento, Sol, calor) está disponível, de 0 a 1. */
let forca = 1;
/** Cada item: coluna escolhida ou ainda na prateleira. */
let onde: Record<string, Transformacao | null> = {};
let ordem: string[] = [];
let conferido = false;

const mes = { duracao: DIAS, porSegundo: 3, passo: 1 };
const segundos = { duracao: 600, porSegundo: 1, passo: 0.25 };
const opcoesCasa: Array<[string, string]> = [['potencia', 'Potência'], ['consumo', 'Consumo no mês'], ['transformacao', 'Transformação']];

const palco = montarPalco<Id>(document.body, {
  pagina: 'energia-consumo.html',
  titulo: 'Energia e consumo',
  descricao: 'Casa com aparelhos elétricos e medidor de energia, caixas de transformações de energia e usinas',
  roteiro: {
    objetivo: 'Calcular o consumo de aparelhos a partir da potência e do tempo de uso, classificar transformações de energia e comparar usinas e seus impactos.',
    perguntas: [
      'Por que um aparelho ligado pouco tempo pode gastar mais que um ligado o dia todo?',
      'Que mudanças na casa reduzem o consumo sem abrir mão do que é necessário?',
      'Uma fonte renovável não tem impacto nenhum? Dê exemplos.',
      'De onde vem a energia elétrica da sua cidade e por onde ela passa até chegar à escola?',
    ],
    atividade: 'Cada estudante anota a potência escrita na etiqueta de três aparelhos (com um adulto, sem mexer em fios ou tomadas) e o tempo de uso diário. A turma calcula o consumo mensal, compara com uma conta de luz e propõe ações coletivas para a escola. Os valores da simulação são exemplos: a geladeira usa uma potência média, porque o motor liga e desliga.',
  },
  abas: [
    { id: 'casa', rotulo: 'Em casa', relogio: mes, mostrar: opcoesCasa },
    { id: 'classificar', rotulo: 'Energia' },
    { id: 'usinas', rotulo: 'Usinas', relogio: segundos, mostrar: [['caminho', 'Caminho até casa'], ['energias', 'Transformações']] },
    { id: 'desafio', rotulo: 'Desafio', relogio: mes, mostrar: opcoesCasa },
  ],
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    abaAtual = aba;
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    casa = casaInicial();
    escolhido = 'chuveiro';
    usina = 'hidreletrica';
    forca = 1;
    baguncar();
    novasPrevisoes();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;

/* ---------- Camadas: fundo, aparelhos clicáveis e cartões arrastáveis ---------- */
const fundo = svg('g');
const alvos = svg('g');
const cartoes = svg('g');
mundo.append(fundo, alvos, cartoes);

const botoesAparelho = APARELHOS.map((a) => {
  const p = POSICOES[a.id];
  const g = svg('g', { class: 'aparelho', tabindex: 0, role: 'button', transform: `translate(${p.x} ${p.y})` }, svg('rect', { x: -68, y: -74, width: 136, height: 166, rx: 16 }));
  const escolher = () => {
    escolhido = a.id;
    palco.atualizar();
  };
  g.addEventListener('click', escolher);
  g.addEventListener('keydown', (e) => {
    const k = (e as KeyboardEvent).key;
    if (k !== 'Enter' && k !== ' ') return;
    e.preventDefault();
    escolher();
  });
  alvos.append(g);
  return { a, g };
});

/* ---------- Cartões ---------- */
const colunaDe = (id: string) => (onde[id] ? CAIXAS.indexOf(onde[id]!) : -1);
function lugar(id: string): [number, number] {
  const coluna = colunaDe(id);
  if (coluna >= 0) {
    const antes = ordem.filter((o) => colunaDe(o) === coluna).indexOf(id);
    return [colunaX(coluna), 320 + Math.min(antes, 4) * 46];
  }
  const i = ordem.indexOf(id);
  return [233 + (i % 4) * 178, 95 + Math.floor(i / 4) * 80];
}
let arrastando: { id: string; x: number; y: number } | null = null;
const pecas = ITENS.map((item) => {
  const g = svg('g', { class: 'cartao' }, svg('rect', { x: -78, y: -22, width: 156, height: 44, rx: 10 }), escrito(item.nome, 0, 7));
  const soltar = () => {
    if (!arrastando) return;
    const { x, y } = arrastando;
    arrastando = null;
    const i = [0, 1, 2, 3].find((c) => Math.abs(x - colunaX(c)) < 89);
    onde[item.id] = y > 235 && i !== undefined ? CAIXAS[i] : null;
    palco.atualizar();
  };
  const rotular = arrastavel(cena, g, {
    rotulo: item.nome,
    aoPegar: () => {
      const [x, y] = lugar(item.id);
      arrastando = { id: item.id, x, y };
      conferido = false;
    },
    aoArrastar: (p) => {
      arrastando = { id: item.id, x: p.x, y: p.y };
      palco.atualizar();
    },
    // Setas: esquerda e direita percorrem prateleira e caixas; para cima devolve.
    aoMover: (dx, dy) => {
      conferido = false;
      const atual = colunaDe(item.id);
      const nova = dy < 0 ? -1 : Math.min(3, Math.max(-1, atual + (dx || dy)));
      onde[item.id] = nova < 0 ? null : CAIXAS[nova];
      palco.atualizar();
    },
  });
  g.addEventListener('pointerup', soltar);
  g.addEventListener('pointercancel', soltar);
  cartoes.append(g);
  return { item, g, rotular };
});
function baguncar() {
  onde = Object.fromEntries(ITENS.map((i) => [i.id, null]));
  ordem = embaralhar(ITENS.map((i) => i.id));
  conferido = false;
}
baguncar();

/* ---------- Painel: casa ---------- */
const quem = escolha<string>('Aparelho', 'escolha-aparelho', APARELHOS.map((a) => [a.id, a.nome]), (v) => {
  escolhido = v;
  palco.atualizar();
});
const horas = deslizante('Horas de uso por dia', { min: 0, max: 24, passo: 0.25 }, (v) => `${numero(v, 2)} h`, (v) => {
  const a = APARELHOS.find((x) => x.id === escolhido)!;
  casa[escolhido].horas = Math.min(v, a.maxHoras);
  palco.atualizar();
});
const entradaHoras = horas.caixa.querySelector('input')!;
const caixaEconomica = el('input', { type: 'checkbox' });
const rotuloEconomico = el('span', {});
const economico = el('label', { class: 'opcao economico' }, caixaEconomica, rotuloEconomico);
caixaEconomica.addEventListener('change', () => {
  casa[escolhido].economico = caixaEconomica.checked;
  palco.atualizar();
});
const ficha = el('p', { class: 'observacao', 'aria-live': 'polite' });
const conta = el('p', { class: 'medida', 'aria-live': 'polite' });
palco.painel('casa').append(quem.grupo, ficha, horas.caixa, economico, conta,
  el('p', { class: 'explicacao' }, 'Energia (kWh) = potência (kW) × horas por dia × dias. 1 kW = 1000 W. Toque ▶ para passar um mês.'));

const linhasDeGasto = APARELHOS.map((x) => {
  const barra = el('i', {});
  const valor = el('b', {});
  return { barra, valor, linha: el('p', { class: 'gasto' }, el('span', {}, x.nome), valor, el('span', { class: 'trilho' }, barra)) };
});
const barras = el('div', { class: 'gastos' }, el('p', { class: 'medida' }, 'Quem gastou mais até agora?'), ...linhasDeGasto.map((x) => x.linha));
conta.after(barras);

const poeCasa = preverObservarExplicar('▶ Passar o mês', () => {
  casa = casaInicial();
  relogio.voltar();
  if (semMovimento()) relogio.irPara(DIAS);
  else relogio.tocar();
});
const P_CASA: Pergunta = {
  pergunta: 'Num mês, quem gasta mais: o chuveiro (30 min por dia) ou a geladeira (ligada o dia todo)?',
  opcoes: ['O chuveiro', 'A geladeira', 'Gastam o mesmo'],
  certa: 0,
  explicacao: 'O chuveiro tem potência muito alta: 5500 W × 0,5 h × 30 = 82,5 kWh. A geladeira antiga, com média de 70 W, gasta 70 × 24 × 30 ÷ 1000 = 50,4 kWh. Potência e tempo contam juntos.',
};
palco.rodape('casa').append(secao('Investigar: prever e observar', false, poeCasa.caixa));

/* ---------- Painel: transformações ---------- */
const notas = el('div', { 'aria-live': 'polite' });
const conferir = el('button', { type: 'button' }, '✔ Conferir as caixas');
conferir.addEventListener('click', () => {
  conferido = true;
  palco.atualizar();
});
palco.painel('classificar').append(
  el('p', { class: 'observacao' }, 'Arraste os cartões ou use as setas: esquerda e direita mudam de caixa, para cima devolve.'),
  el('p', { class: 'explicacao' }, 'Quase todo aparelho produz mais de um tipo de energia. Escolha a transformação principal, a que dá utilidade ao aparelho.'),
  conferir, notas);

/* ---------- Painel: usinas ---------- */
const tipo = escolha<Usina>('Usina', 'usina', (Object.keys(USINAS) as Usina[]).map((u) => [u, USINAS[u].nome]), (v) => {
  usina = v;
  palco.atualizar();
});
const textoUsina = el('div', { 'aria-live': 'polite' });
const NOMES_FORCA: Record<Usina, string> = { hidreletrica: 'Água passando', termeletrica: 'Combustível queimado', eolica: 'Força do vento', solar: 'Luz do Sol', nuclear: 'Calor do reator' };
const ctrlForca = deslizante('Força da fonte', { min: 0, max: 100, passo: 5 }, (v) => `${v}%`, (v) => { forca = v / 100; palco.atualizar(); });
palco.painel('usinas').append(tipo.grupo, ctrlForca.caixa, textoUsina);
const poeUsina = preverObservarExplicar('▶ Ver a eólica', () => {
  usina = 'eolica';
  forca = 1;
  relogio.voltar();
  if (!semMovimento()) relogio.tocar();
  palco.atualizar();
});
const P_USINA: Pergunta = {
  pergunta: 'O que a turbina eólica e a turbina de uma hidrelétrica têm em comum?',
  opcoes: ['Giram um gerador que produz eletricidade', 'Queimam um combustível', 'Funcionam com a luz do Sol direto nos painéis'],
  certa: 0,
  explicacao: 'Nas duas, um movimento (do vento ou da água) gira uma turbina ligada a um gerador. Termelétricas e nucleares também giram geradores, usando vapor ou gases quentes.',
};
palco.rodape('usinas').append(secao('Investigar: prever e observar', false, poeUsina.caixa));
function novasPrevisoes() {
  poeCasa.definir(P_CASA);
  poeUsina.definir(P_USINA);
}

/* ---------- Desafios ---------- */
const prepararCasa = () => {
  casa = casaInicial();
  escolhido = 'chuveiro';
  relogio.voltar();
  palco.atualizar();
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Reduza o consumo do mês para menos de 150 kWh sem desligar a geladeira (ela precisa ficar 24 h).', explicacao: 'Dá para fazer com escolhas eficientes: LED, chuveiro no verão, geladeira eficiente e menos tempo de uso.', conferir: () => casa.geladeira.horas === 24 && total(casa) < 150, preparar: prepararCasa },
  { enunciado: 'Toque no aparelho que mais gasta energia nesta casa.', explicacao: 'O chuveiro: potência muito alta.', conferir: () => escolhido === maiorGasto(casa).id, preparar: () => { prepararCasa(); escolhido = 'tv'; palco.atualizar(); } },
  { enunciado: 'Um ferro de 1200 W fica ligado 2 horas. Quantos kWh ele gasta?', opcoes: ['2,4 kWh', '600 kWh', '2400 kWh'], certa: 0, explicacao: '1200 W = 1,2 kW; 1,2 × 2 = 2,4 kWh.', preparar: prepararCasa },
  { enunciado: 'Qual destas fontes é não renovável?', opcoes: ['Gás natural', 'Vento', 'Luz do Sol'], certa: 0, explicacao: 'O gás natural se formou ao longo de milhões de anos e se esgota.' },
  { enunciado: 'Qual ação coletiva reduz o consumo da escola?', opcoes: ['Trocar lâmpadas por LED e apagar as de salas vazias', 'Deixar o ar-condicionado ligado com as janelas abertas', 'Ligar todos os aparelhos ao mesmo tempo'], certa: 0, explicacao: 'Equipamento eficiente e hábito responsável somam.' },
]));
const resumoDesafio = el('p', { class: 'medida', 'aria-live': 'polite' });
const painelDesafio = el('div', { class: 'tela-painel' });
palco.painel('desafio').append(trilha.caixa, resumoDesafio, painelDesafio);

/* ---------- Desenho ---------- */
function desenhar({ aba, tempo, mostrar, tocando }: Quadro<Id>) {
  abaAtual = aba;
  // Os controles do aparelho acompanham a aba: servem à casa e ao desafio.
  const destino = aba === 'desafio' ? painelDesafio : palco.painel('casa');
  if (quem.grupo.parentElement !== destino) {
    if (aba === 'desafio') destino.append(quem.grupo, horas.caixa, economico);
    else if (aba === 'casa') {
      destino.prepend(quem.grupo);
      ficha.after(horas.caixa, economico);
    }
  }
  const naCasa = aba === 'casa' || aba === 'desafio';
  alvos.setAttribute('display', naCasa ? 'inline' : 'none');
  cartoes.setAttribute('display', aba === 'classificar' ? 'inline' : 'none');
  fundo.innerHTML = naCasa ? cenaCasa(casa, tempo, escolhido, mostrar)
    : aba === 'usinas' ? cenaUsina(usina, tempo, mostrar, forca)
      : cenaCaixas();

  const a = APARELHOS.find((x) => x.id === escolhido)!;
  const j = casa[escolhido];
  for (const { a: outro, g } of botoesAparelho) {
    g.setAttribute('aria-label', `${outro.nome}, ligado ${numero(casa[outro.id].horas, 2)} horas por dia`);
    g.setAttribute('aria-pressed', String(outro.id === escolhido));
  }
  quem.marcar(escolhido);
  entradaHoras.max = String(a.maxHoras);
  horas.definir(j.horas);
  economico.hidden = !a.economica;
  if (a.economica) rotuloEconomico.textContent = `${a.economica.rotulo} (em vez de ${a.economica.padrao.toLowerCase()})`;
  caixaEconomica.checked = j.economico;
  ficha.textContent = `${a.nome}: ${numero(potenciaDe(a, j) / a.quantidade)} W${a.quantidade > 1 ? ` cada, ${a.quantidade} unidades` : ''}`;
  const kwh = total(casa, tempo);
  conta.textContent = tempo > 0
    ? `Dia ${Math.floor(tempo)}: ${numero(kwh, 1)} kWh, cerca de R$ ${(kwh * TARIFA).toFixed(2).replace('.', ',')}${mostrar.has('consumo') ? ` · este aparelho: ${numero(consumoDe(a, casa, tempo), 1)} kWh` : ''}`
    : tocando ? '' : `Tarifa de exemplo: R$ ${TARIFA.toFixed(2).replace('.', ',')} por kWh.`;
  resumoDesafio.textContent = `Consumo de um mês com estes ajustes: ${numero(total(casa), 1)} kWh`;

  for (const { item, g, rotular } of pecas) {
    const [x, y] = arrastando?.id === item.id ? [arrastando.x, arrastando.y] : lugar(item.id);
    g.setAttribute('transform', `translate(${x} ${y})`);
    g.classList.toggle('certo', conferido && onde[item.id] === item.caixa);
    g.classList.toggle('errado', conferido && onde[item.id] !== null && onde[item.id] !== item.caixa);
    const marca = conferido && onde[item.id] ? (onde[item.id] === item.caixa ? '✔ ' : '✘ ') : '';
    g.querySelector('text')!.textContent = marca + item.nome;
    rotular(`${item.nome}: ${onde[item.id] ? TRANSFORMACOES[onde[item.id]!] : 'na prateleira'}. Setas movem.`);
  }
  notas.replaceChildren(...(conferido
    ? [el('p', { class: 'medida' }, `${acertos(onde)} de ${ITENS.length} no lugar certo.`), ...ITENS.filter((i) => onde[i.id] === i.caixa).map((i) => el('p', { class: 'observacao' }, i.nota))]
    : []));

  tipo.marcar(usina);
  ctrlForca.caixa.querySelector('label')!.textContent = NOMES_FORCA[usina];
  ctrlForca.definir(Math.round(forca * 100));
  // Barras: quanto cada aparelho já gastou até o dia mostrado.
  const gastos = APARELHOS.map((x) => consumoDe(x, casa, tempo));
  const maior = Math.max(...gastos);
  barras.hidden = !maior;
  APARELHOS.forEach((x, i) => {
    linhasDeGasto[i].barra.style.width = `${maior ? Math.max(1, (gastos[i] / Math.max(...APARELHOS.map((y) => consumoDe(y, casa)))) * 100) : 0}%`;
    linhasDeGasto[i].valor.textContent = `${numero(gastos[i], 1)} kWh`;
    linhasDeGasto[i].linha.classList.toggle('escolhida', x.id === escolhido);
  });
  const u = USINAS[usina];
  if (textoUsina.dataset.usina !== usina) {
    textoUsina.dataset.usina = usina;
    textoUsina.replaceChildren(
      el('p', { class: 'medida' }, `${u.renovavel ? 'Renovável' : 'Não renovável'} · usa ${u.fonte}`),
      el('p', { class: 'explicacao' }, u.passos),
      el('p', { class: 'explicacao' }, u.impactos),
    );
  }
}

novasPrevisoes();
palco.iniciar();
relogio.pausar();
