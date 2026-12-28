/** Circuitos (8º ano): série, paralelo, chave, lâmpadas e materiais condutores. */
import { animador } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { confete } from '../../base/efeitos';
import { criarEstado } from '../../base/estado';
import { arrastavel, deslizante, escrito, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { acomodar } from '../../base/layout';
import { montarSimulacao } from '../../base/simulacao';
import { analisar, correnteNoTeste, decimal, OBJETOS, type Ligacao } from './calculos';
import { criarMontagem } from './montagem';
import { amperimetroMarca, chaveControla, independentes, voltimetroNaLampada } from './rede';
import './estilo.css';

type Modo = 'livre' | 'montar' | 'testar' | 'desafio';

const estado = criarEstado({
  modo: 'livre' as Modo,
  tensao: 6,
  ligacao: 'serie' as Ligacao,
  lampadas: [true, true],
  fechado: false,
  objeto: '',
});

const { palco, controles, abas: barraAbas } = montarSimulacao(document.body, {
  pagina: 'circuitos.html',
  titulo: 'Circuitos elétricos',
  aoReiniciar: reiniciar,
  roteiro: {
    objetivo: 'Montar circuitos com pilhas, fios e lâmpadas, comparar ligações em série e em paralelo e relacioná-las com a instalação de casa.',
    perguntas: [
      'O que precisa existir para a corrente elétrica circular?',
      'Por que, em série, o brilho diminui quando se liga mais uma lâmpada?',
      'Se uma lâmpada queimar na sua casa, as outras apagam? O que isso diz sobre a ligação?',
      'Por que os fios são de metal e recobertos de plástico?',
    ],
    atividade: 'Na Montagem livre, cada grupo acende uma lâmpada com pilha, chave e fios, desenha o esquema no caderno (a opção Símbolos ajuda a conferir) e depois liga a segunda lâmpada de dois jeitos. Em Série e paralelo, os grupos preveem o brilho, fecham a chave e registram a corrente. Depois testam materiais e classificam em condutores e isolantes.',
  },
});

const abas = escolha<Modo>('Atividade', 'abas', [['livre', 'Montagem livre'], ['montar', 'Série e paralelo'], ['testar', 'Conduz ou isola?'], ['desafio', 'Desafio']], (modo) => {
  pararTeste();
  estado.mudar({ modo });
  if (modo === 'desafio') trilha.abrir();
  else if (modo === 'montar') novaPrevisao();
  else if (modo === 'livre') perguntar();
});
barraAbas.append(abas.grupo);

/* ---------- Bancada ---------- */
const bancada = svg('svg', { viewBox: '0 0 800 500', class: 'cena', role: 'group', 'aria-label': 'Bancada com o circuito' }) as SVGSVGElement;
bancada.innerHTML = `<defs><radialGradient id="brilho"><stop offset="0" stop-color="#fff7ae"/><stop offset=".45" stop-color="#ffd43b" stop-opacity=".75"/><stop offset="1" stop-color="#ffd43b" stop-opacity="0"/></radialGradient></defs>
  <rect width="800" height="500" fill="#e6c79c"/>${[60, 130, 210, 300, 370, 450].map((y) => `<path d="M0 ${y}q200-14 400 0t400 0" fill="none" stroke="#cfa975" stroke-width="3"/>`).join('')}`;
const fios = svg('g');
const eletrons = svg('g');
const pecas = svg('g');
const pilha = svg('g');
pilha.innerHTML = `<rect x="52" y="190" width="96" height="150" rx="14" fill="#2b3fb8" stroke="#14182b" stroke-width="3"/><rect x="52" y="190" width="96" height="42" rx="14" fill="#e8590c"/><rect x="84" y="174" width="32" height="18" rx="4" fill="#adb5bd" stroke="#14182b" stroke-width="2"/><rect x="72" y="338" width="56" height="10" fill="#adb5bd"/>`;
const tensaoTexto = escrito('', 100, 278, { 'font-size': 30, fill: '#fff' });
pilha.append(escrito('+', 100, 221, { 'font-size': 30, fill: '#fff' }), escrito('−', 100, 328, { 'font-size': 30, fill: '#fff' }), tensaoTexto);

const chave = svg('g', { role: 'button', tabindex: 0, class: 'chave' });
chave.innerHTML = `<rect x="200" y="30" width="120" height="90" rx="12" fill="#f8f9fa" stroke="#495057" stroke-width="2"/><circle cx="225" cy="90" r="9" fill="#495057"/><circle cx="295" cy="90" r="9" fill="#495057"/><path class="haste" d="M225 90h70" stroke="#c2410c" stroke-width="10" stroke-linecap="round"/>`;
const chaveTexto = escrito('', 260, 140, { 'font-size': 17, fill: '#14182b' });
chave.append(chaveTexto);
const alternar = () => { pararTeste(); estado.mudar({ fechado: !estado.ler().fechado }); };
const teclar = (acao: () => void) => (e: Event) => {
  const k = (e as KeyboardEvent).key;
  if (k === 'Enter' || k === ' ') { e.preventDefault(); acao(); }
};
chave.addEventListener('click', alternar);
chave.addEventListener('keydown', teclar(alternar));

const amperimetro = svg('g');
amperimetro.innerHTML = `<rect x="200" y="398" width="124" height="74" rx="14" fill="#14182b"/>`;
const correnteTexto = escrito('', 262, 446, { 'font-size': 26, fill: '#8ce99a' });
amperimetro.append(escrito('amperímetro', 262, 418, { 'font-size': 13, fill: '#fff', class: 'legenda' }), correnteTexto);
bancada.append(fios, eletrons, pecas, pilha, amperimetro, chave);

/** Desenha um trecho de fio e, se houver corrente, os elétrons andando nele. */
function fio(d: string, corrente: number) {
  fios.append(svg('path', { d, fill: 'none', stroke: '#343a40', 'stroke-width': 11, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
  fios.append(svg('path', { d, fill: 'none', stroke: '#d9480f', 'stroke-width': 5, 'stroke-linejoin': 'round' }));
  if (corrente > 0)
    eletrons.append(svg('path', { d, class: 'eletrons', style: `animation-duration:${Math.max(0.15, 0.3 / corrente)}s` }));
}

/** Lâmpada centrada em (x, y), com brilho proporcional à potência. */
function lampada(x: number, y: number, potencia: number, presente: boolean, nome: string, aoClicar?: () => void) {
  const forca = Math.min(1, Math.sqrt(potencia / 8));
  const g = svg('g', aoClicar ? { class: 'lampada', role: 'button', tabindex: 0, 'data-nome': nome, 'aria-label': `${nome}: ${presente ? 'no soquete. Tirar' : 'fora do soquete. Recolocar'}` } : {});
  g.innerHTML = `<circle cx="${x}" cy="${y - 36}" r="${40 + forca * 70}" fill="url(#brilho)" opacity="${potencia > 0 ? 0.35 + forca * 0.65 : 0}"/>
    <rect x="${x - 34}" y="${y - 8}" width="68" height="22" rx="6" fill="#495057"/>` +
    (presente
      ? `<rect x="${x - 15}" y="${y - 22}" width="30" height="16" fill="#adb5bd" stroke="#495057"/><path d="M${x - 14} ${y - 22}c0-12-20-16-20-34a34 34 0 1 1 68 0c0 18-20 22-20 34z" fill="${potencia > 0 ? '#fff3a3' : '#eef6ff'}" fill-opacity="${potencia > 0 ? 0.55 + forca * 0.45 : 0.85}" stroke="#495057" stroke-width="3"/><path d="M${x - 8} ${y - 22}l-6-30 7 8 7-10 7 10 7-8-6 30" fill="none" stroke="${potencia > 0 ? '#e8590c' : '#868e96'}" stroke-width="3"/>`
      : `<circle cx="${x}" cy="${y - 45}" r="32" fill="none" stroke="#495057" stroke-width="3" stroke-dasharray="7 7"/>`);
  if (aoClicar && potencia > 0) g.append(escrito(`${decimal(potencia)} W`, x, y + 60, { 'font-size': 16, fill: '#7a2e00' }));
  g.append(escrito(nome, x, y + 34, { 'font-size': 16, fill: '#14182b' }));
  if (aoClicar) {
    g.addEventListener('click', aoClicar);
    g.addEventListener('keydown', teclar(aoClicar));
  }
  pecas.append(g);
}

function tirar(i: number) {
  estado.mudar({ lampadas: estado.ler().lampadas.map((v, j) => (j === i ? !v : v)) });
}

/* ---------- Teste de materiais ---------- */
const desenhoObjeto: Record<string, string> = {
  moeda: '<circle r="24" fill="#f2c94c" stroke="#8a6d1d" stroke-width="3"/><circle r="17" fill="none" stroke="#8a6d1d"/><text y="7" text-anchor="middle" font-size="19" fill="#5c4708">1</text>',
  clipe: '<path d="M18-8H-22a11 11 0 0 0 0 22H24a15 15 0 0 0 0-30H-16a5 5 0 0 0 0 10h34" fill="none" stroke="#6c757d" stroke-width="5" stroke-linecap="round"/>',
  prego: '<path d="M-34-12v24M-34 0H22l16 0" stroke="#5c636a" stroke-width="9"/><path d="M22-5 40 0 22 5z" fill="#5c636a"/>',
  grafite: '<rect x="-40" y="-5" width="80" height="10" rx="4" fill="#343a40"/><rect x="-36" y="-3" width="60" height="2" fill="#adb5bd"/>',
  borracha: '<rect x="-32" y="-16" width="64" height="32" rx="6" fill="#f783ac" stroke="#a61e4d" stroke-width="2"/><rect x="-32" y="-16" width="24" height="32" rx="6" fill="#4dabf7"/>',
  regua: '<rect x="-42" y="-13" width="84" height="26" rx="3" fill="#b2f2bb" fill-opacity=".85" stroke="#2b8a3e" stroke-width="2"/><path d="M-32-13v12m10-12v7m10-7v12m10-12v7m10-7v12m10-12v7m10-7v12" stroke="#2b8a3e"/>',
  palito: '<path d="M-40 0H40" stroke="#c28e4e" stroke-width="9" stroke-linecap="round"/>',
  vidro: '<rect x="-42" y="-7" width="84" height="14" rx="7" fill="#d0ebff" fill-opacity=".8" stroke="#1971c2" stroke-width="2"/><path d="M-30-2h50" stroke="#fff" stroke-width="3"/>',
};
const POSICAO = (i: number) => [180 + (i % 4) * 160, i < 4 ? 402 : 462];
const vao = svg('g');
vao.innerHTML = '<rect x="330" y="300" width="140" height="60" rx="12" fill="#fff" fill-opacity=".6" stroke="#495057" stroke-width="3" stroke-dasharray="8 6"/><circle cx="335" cy="330" r="10" fill="#adb5bd" stroke="#495057" stroke-width="2"/><circle cx="465" cy="330" r="10" fill="#adb5bd" stroke="#495057" stroke-width="2"/>';
/** Objetos já testados com a chave fechada: ganham um selo de resultado. */
let testados = new Set<string>();
let emSerie = false;
const teste = animador(() => {
  if (!emSerie) return;
  const { id } = OBJETOS[Math.min(OBJETOS.length - 1, Math.floor(teste.f * OBJETOS.length))];
  if (estado.ler().objeto !== id) estado.mudar({ objeto: id, fechado: true });
});
const testarTodos = () => { teste.parar(); testados = new Set(); emSerie = true; teste.tocar(OBJETOS.length * 1400, () => { emSerie = false; testados = new Set(OBJETOS.map((o) => o.id)); estado.mudar({}); }); };
const botaoTodos = botao('▶ Testar todos os objetos', testarTodos, 'opcional');
const pararTeste = () => { emSerie = false; teste.parar(); };
const escolherObjeto = (id: string) => { pararTeste(); estado.mudar({ objeto: estado.ler().objeto === id ? '' : id, fechado: true }); };
// No celular os cartões do desenho ficariam pequenos demais para tocar: entram botões comuns.
const botoesObjeto = OBJETOS.map((o) => botao(o.nome, () => escolherObjeto(o.id), 'opcional'));
const listaObjetos = el('div', { class: 'lista-objetos', role: 'group', 'aria-label': 'Objetos para testar' }, ...botoesObjeto);
const objetos = OBJETOS.map((o, i) => {
  const g = svg('g', { class: 'objeto' });
  const [x, y] = POSICAO(i);
  g.innerHTML = `<rect x="-70" y="-28" width="140" height="56" rx="12" fill="#fff" class="ficha"/><g transform="translate(0 -7) scale(.75)">${desenhoObjeto[o.id]}</g>`;
  g.append(svg('g', { class: 'selo', display: 'none' }));
  g.append(escrito(o.nome, 0, 22, { 'font-size': 13, fill: '#14182b' }));
  const casa = () => g.setAttribute('transform', estado.ler().objeto === o.id ? 'translate(400 330)' : `translate(${x} ${y})`);
  let inicio = { x: 0, y: 0 };
  const moveu = (e: PointerEvent) => Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 8;
  g.addEventListener('pointerdown', (e) => (inicio = { x: (e as PointerEvent).clientX, y: (e as PointerEvent).clientY }));
  arrastavel(bancada, g, {
    rotulo: `${o.nome}: Enter coloca no vão do circuito ou retira`,
    aoArrastar: (p) => g.setAttribute('transform', `translate(${p.x} ${p.y})`),
    aoMover: () => {},
  });
  const trocar = () => escolherObjeto(o.id);
  g.addEventListener('pointerup', (e) => {
    if (!moveu(e as PointerEvent)) return trocar();
    pararTeste();
    const p = new DOMPoint((e as PointerEvent).clientX, (e as PointerEvent).clientY).matrixTransform(bancada.getScreenCTM()!.inverse());
    if (Math.hypot(p.x - 400, p.y - 330) < 90) estado.mudar({ objeto: o.id, fechado: true });
    else if (estado.ler().objeto === o.id) estado.mudar({ objeto: '' });
    casa();
  });
  g.addEventListener('keydown', teclar(trocar));
  return { g, casa };
});
const camadaObjetos = svg('g', {}, vao, ...objetos.map((o) => o.g));
bancada.append(camadaObjetos);

/* ---------- Textos, previsão, desafios e controles ---------- */
const leitura = el('p', { class: 'leitura', 'aria-live': 'polite' });
const nota = el('p', { class: 'observacao' });
const casa = el('details', {}, el('summary', {}, 'E na sua casa?'),
  el('p', {}, 'Lâmpadas e tomadas de uma casa são ligadas em paralelo à rede (127 V ou 220 V): cada aparelho recebe toda a tensão e funciona sozinho. O disjuntor desliga o circuito quando a corrente total fica alta demais.'),
  el('p', {}, el('strong', {}, 'Atenção: '), 'faça experiências só com pilhas. Nunca com tomadas.'));

const poe = preverObservarExplicar('Fechar a chave e tirar a lâmpada 1', () => {
  estado.mudar({ fechado: true, lampadas: estado.ler().lampadas.map((_, i) => i !== 0) });
});
const novaPrevisao = () => {
  const { ligacao, lampadas } = estado.ler();
  // A pergunta vale para o circuito completo e desligado.
  if (lampadas.includes(false)) estado.mudar({ lampadas: lampadas.map(() => true), fechado: false });
  poe.definir({
    pergunta: `Ligação em ${ligacao === 'serie' ? 'série' : 'paralelo'}: se a lâmpada 1 for retirada, o que acontece com as outras?`,
    opcoes: ['Continuam acesas', 'Apagam'],
    certa: ligacao === 'serie' ? 1 : 0,
    explicacao: ligacao === 'serie' ? 'Em série há um único caminho: retirar uma lâmpada abre o circuito todo.' : 'Em paralelo cada lâmpada tem o seu próprio caminho até a pilha.',
  });
};

const ligacoes = escolha<Ligacao>('Ligação', 'ligacao', [['serie', 'Em série'], ['paralelo', 'Em paralelo']], (ligacao) => {
  estado.mudar({ ligacao, lampadas: estado.ler().lampadas.map(() => true), fechado: false });
  novaPrevisao();
});
const ctrlTensao = deslizante('Tensão das pilhas', { min: 1.5, max: 9, passo: 1.5 }, (v) => `${String(v).replace('.', ',')} V`, (tensao) => estado.mudar({ tensao }));
const ctrlN = deslizante('Lâmpadas', { min: 1, max: 3 }, String, (n) => {
  estado.mudar({ lampadas: Array<boolean>(n).fill(true), fechado: false });
  novaPrevisao();
});
const botaoChave = botao('', alternar, 'grande');
const painelMontar = el('div', {}, ligacoes.grupo, ctrlN.caixa, el('p', { class: 'observacao' }, 'Toque em uma lâmpada para tirá-la ou recolocá-la.'));

/* ---------- Montagem livre ---------- */
const livre = criarMontagem(() => {});
const PERGUNTAS = [
  { mostra: 'serie', p: { pergunta: 'Uma lâmpada está acesa com 6 V. Se outra igual entrar em série com ela, cada uma vai brilhar…', opcoes: ['menos', 'igual', 'mais'], certa: 0, explicacao: 'A mesma corrente passa pelas duas e a resistência dobra. A corrente cai de 0,60 A para 0,30 A e o brilho diminui.' } },
  { mostra: 'paralelo', p: { pergunta: 'E se a segunda lâmpada for ligada em paralelo com a primeira?', opcoes: ['as duas brilham menos', 'cada uma brilha igual à primeira sozinha', 'só uma acende'], certa: 1, explicacao: 'Cada lâmpada recebe os 6 V e tem 0,60 A. A pilha fornece o dobro: 1,20 A.' } },
  { mostra: 'curto', p: { pergunta: 'Um fio liga direto os dois lados da lâmpada acesa. O que acontece com ela?', opcoes: ['brilha mais', 'continua igual', 'apaga'], certa: 2, explicacao: 'Quase toda a corrente passa pelo fio, que não oferece resistência. É um curto-circuito: a lâmpada apaga e a pilha esquenta. Abra a chave!' } },
] as const;
let vez = 0;
const poeLivre = preverObservarExplicar('Montar e observar', () => livre.carregar(PERGUNTAS[vez].mostra));
const perguntar = () => poeLivre.definir({ ...PERGUNTAS[vez].p, opcoes: [...PERGUNTAS[vez].p.opcoes] });
const outra = botao('Outra pergunta', () => { vez = (vez + 1) % PERGUNTAS.length; perguntar(); }, 'opcional');
const investigar = el('details', {}, el('summary', {}, 'Prever e observar'), poeLivre.caixa, outra);

const trilha = trilhaDeDesafios([
  { enunciado: 'Monte um circuito em que a chave acende e apaga uma lâmpada.', explicacao: 'O caminho sai de um polo da pilha, passa pela chave e pela lâmpada e volta ao outro polo.', conferir: () => chaveControla(livre.ler()) },
  { enunciado: 'Acenda duas lâmpadas de modo que, se uma queimar, a outra continue acesa.', explicacao: 'É a ligação em paralelo: cada lâmpada tem o seu próprio caminho.', conferir: () => independentes(livre.ler()) },
  { enunciado: 'Ligue um amperímetro no circuito e faça-o marcar 0,30 A.', explicacao: 'O amperímetro entra em série. Exemplos: 6 V com duas lâmpadas em série, ou 3 V com uma lâmpada.', conferir: () => amperimetroMarca(livre.ler(), 0.3) },
  { enunciado: 'Use o voltímetro para medir a tensão em uma lâmpada acesa.', explicacao: 'O voltímetro fica em paralelo: um terminal em cada lado da lâmpada.', conferir: () => voltimetroNaLampada(livre.ler()) },
  { enunciado: 'Três lâmpadas em série brilham, cada uma, comparadas a uma lâmpada sozinha na mesma pilha:', opcoes: ['Menos', 'Igual', 'Mais'], certa: 0, explicacao: 'A resistência total triplica, a corrente cai a um terço e a tensão se divide.' },
  { enunciado: 'Qual destes materiais é isolante?', opcoes: ['Grafite', 'Clipe de aço', 'Borracha'], certa: 2, explicacao: 'A borracha não deixa a corrente passar.' },
  { enunciado: 'Numa casa, os aparelhos são ligados:', opcoes: ['Em série', 'Em paralelo'], certa: 1, explicacao: 'Assim cada um recebe a tensão da rede e pode ser desligado sem afetar os outros.' },
]);

const telaPronta = el('div', {}, leitura, bancada, nota, listaObjetos);
palco.append(livre.tela, telaPronta);
controles.append(livre.painel, investigar, botaoChave, botaoTodos, ctrlTensao.caixa, painelMontar, casa);
acomodar(palco, controles, poe.caixa, trilha.caixa);

let luz = false;
estado.observar((e) => {
  const { modo, tensao, ligacao, lampadas, fechado, objeto } = e;
  const testando = modo === 'testar';
  abas.marcar(modo);
  ligacoes.marcar(ligacao);
  ctrlTensao.definir(tensao);
  ctrlN.definir(lampadas.length);
  const naBancada = modo === 'livre' || modo === 'desafio';
  livre.tela.hidden = livre.painel.hidden = !naBancada;
  livre.prontos.hidden = investigar.hidden = modo !== 'livre';
  telaPronta.hidden = botaoChave.hidden = ctrlTensao.caixa.hidden = naBancada;
  botaoTodos.hidden = !testando;
  if (testando && fechado && objeto) testados.add(objeto);
  painelMontar.hidden = modo !== 'montar';
  // Com uma lâmpada só não há "as outras" para prever.
  poe.caixa.hidden = modo !== 'montar' || lampadas.length < 2;
  trilha.caixa.hidden = modo !== 'desafio';
  botaoChave.textContent = fechado ? '⏻ Abrir a chave' : '⏻ Fechar a chave';
  chave.setAttribute('aria-label', `Chave ${fechado ? 'fechada' : 'aberta'}. Acionar para ${fechado ? 'abrir' : 'fechar'}.`);
  chave.querySelector('.haste')!.setAttribute('transform', fechado ? '' : 'rotate(-35 225 90)');
  chaveTexto.textContent = fechado ? 'chave fechada' : 'chave aberta';
  tensaoTexto.textContent = `${String(tensao).replace('.', ',')} V`;

  // Elementos que recebem foco são redesenhados: guarda quem estava com ele.
  const comFoco = document.activeElement?.getAttribute('data-nome');
  fios.replaceChildren();
  eletrons.replaceChildren();
  pecas.replaceChildren();
  camadaObjetos.style.display = testando ? '' : 'none';
  objetos.forEach((o, i) => {
    o.casa();
    o.g.classList.toggle('no-vao', OBJETOS[i].id === objeto);
    const selo = o.g.querySelector('.selo')!;
    const { id, conduz } = OBJETOS[i];
    botoesObjeto[i].textContent = `${testados.has(id) ? (conduz ? '✔ ' : '✘ ') : ''}${OBJETOS[i].nome}`;
    selo.setAttribute('display', testados.has(id) && id !== objeto ? 'inline' : 'none');
    selo.innerHTML = `<circle cx="58" cy="-18" r="14" fill="${conduz ? '#2b8a3e' : '#c92a2a'}" stroke="#fff" stroke-width="3"/><path d="${conduz ? 'M51-18l5 6 9-12' : 'M52-24l12 12m0-12l-12 12'}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
    botoesObjeto[i].setAttribute('aria-pressed', String(OBJETOS[i].id === objeto));
  });
  listaObjetos.classList.toggle('ativa', testando);

  let total: number;
  // Sentido dos elétrons: saem do polo negativo (embaixo) e voltam ao positivo.
  if (testando) {
    const o = OBJETOS.find((x) => x.id === objeto);
    total = fechado ? correnteNoTeste(tensao, o) : 0;
    fio('M100 345V330H200', total);
    fio('M200 330H335', total);
    fio('M465 330H640V320', total);
    fio('M640 320H730V90H295', total);
    fio('M225 90H100V175', total);
    lampada(640, 310, total * total * 10, true, 'Lâmpada');
    nota.textContent = o ? `${o.nome}: ${o.conduz ? '✔ conduz' : '✘ não conduz'}. ${o.porque}` : 'Arraste um objeto até o vão tracejado (ou selecione e tecle Enter).';
  } else {
    const r = analisar(e);
    total = r.total;
    const xs = lampadas.map((_, i) => [460, 380 + i * 250, 340 + i * 175][lampadas.length - 1]);
    if (ligacao === 'serie') {
      fio(`M100 345V380H730V90H295`, total);
      fio('M225 90H100V175', total);
      xs.forEach((x, i) => lampada(x, 372, r.potencias[i], lampadas[i], `Lâmpada ${i + 1}`, () => tirar(i)));
    } else {
      // O tronco comum leva a soma; cada ramo leva só a sua corrente.
      let resto = total;
      let anterior = 100;
      xs.forEach((x, i) => {
        fio(`M${anterior} ${i ? 440 : 345}${i ? '' : 'V440'}H${x}`, resto);
        fio(`M${x} 440V90`, r.correntes[i]);
        resto -= r.correntes[i];
        if (resto < 1e-9) resto = 0;
        anterior = x;
      });
      anterior = 295;
      xs.forEach((x, i) => {
        const nesteTrecho = r.correntes.slice(i).reduce((s, c) => s + c, 0);
        fio(`M${x} 90H${anterior}`, nesteTrecho);
        anterior = x;
      });
      fio('M225 90H100V175', total);
      xs.forEach((x, i) => lampada(x, 270, r.potencias[i], lampadas[i], `Lâmpada ${i + 1}`, () => tirar(i)));
    }
    nota.textContent = 'Os pontos azuis mostram o movimento dos elétrons (modelo, fora de escala). Lâmpadas iguais de 10 Ω. Quanto mais watts (W), mais forte o brilho.';
  }
  amperimetro.setAttribute('transform', `translate(-50 ${testando ? -105 : ligacao === 'serie' ? -55 : 5})`);
  correnteTexto.textContent = `${decimal(total)} A`;
  leitura.textContent = `Corrente na pilha: ${decimal(total)} A`;
  if (comFoco) pecas.querySelector<SVGElement>(`[data-nome="${comFoco}"]`)?.focus();
  if (testando && total > 0 && !luz) confete();
  luz = testando && total > 0;
});

function reiniciar() {
  const { modo } = estado.ler();
  pararTeste();
  testados = new Set();
  estado.reiniciar();
  estado.mudar({ modo });
  trilha.reiniciar();
  livre.reiniciar();
  vez = 0;
  perguntar();
  if (modo === 'desafio') trilha.abrir();
  novaPrevisao();
}
novaPrevisao();
perguntar();
livre.iniciar();
