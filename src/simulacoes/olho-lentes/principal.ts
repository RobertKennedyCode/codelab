/** Olho humano e lentes corretivas (6º ano) na base de palco. */
import { animador, suave } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios, type Pergunta } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { corrigido, focalizar, LONGE, OLHOS, PERTO, tipoDeLente, type Defeito, type Foco } from './calculos';
import { cenaDefeito, cenaImagem, DEFS, distanciaEmX, EIXO, xObjeto } from './desenho';
import './estilo.css';

type Id = 'vemos' | 'defeitos' | 'desafio';
const inicial = { defeito: 'miopia' as Defeito, distancia: LONGE, lente: 0, luz: 70 };
let { defeito, distancia, lente, luz } = inicial;
let abaAtual: Id = 'vemos';

const relogio3 = { duracao: 3600, porSegundo: 1, passo: 0.25 };
const mostrarDefeito: Array<[string, string]> = [['nomes', 'Nomes'], ['foco', 'Onde fica o foco'], ['esforco', 'Esforço do cristalino']];
const abas: Aba<Id>[] = [
  { id: 'vemos', rotulo: 'Como vemos', relogio: relogio3, mostrar: [['nomes', 'Nomes'], ['imagem', 'Imagem na retina'], ['cerebro', 'Caminho até o cérebro']] },
  { id: 'defeitos', rotulo: 'Defeitos e lentes', relogio: relogio3, mostrar: mostrarDefeito },
  { id: 'desafio', rotulo: 'Consultório', relogio: relogio3, mostrar: mostrarDefeito },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'olho-lentes.html',
  titulo: 'Olho e lentes',
  descricao: 'Olho humano em corte, com raios de luz e lente de óculos',
  roteiro: {
    objetivo: 'Explicar o papel da visão e, a partir do funcionamento do olho humano, escolher a lente que corrige miopia, hipermetropia e presbiopia.',
    perguntas: [
      'Se a imagem chega de ponta-cabeça à retina, por que vemos o mundo em pé?',
      'O que muda na pupila quando a luz diminui? E no cristalino quando olhamos de perto?',
      'No olho míope, onde a imagem de um objeto distante se forma? Que lente leva o foco até a retina?',
      'Por que uma criança com hipermetropia pode enxergar longe, mas ficar com os olhos cansados?',
    ],
    atividade: 'Em duplas, um faz o "paciente" (escolhe o defeito) e o outro o "oculista" (escolhe a lente). Depois registram onde estava o foco antes e depois da lente. Observação: o astigmatismo (córnea com curvaturas diferentes em cada direção) não aparece neste corte de lado; é corrigido com lentes cilíndricas. A simulação não substitui consulta com oftalmologista.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    parar();
    abaAtual = aba;
    if (aba === 'desafio') trilha.abrir();
    if (aba === 'defeitos') novaPrevisao();
  },
  aoReiniciar: () => {
    parar();
    ({ defeito, distancia, lente, luz } = inicial);
    poeVer.definir(perguntaImagem);
    novaPrevisao();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const anima = animador(() => palco.atualizar());
/** O que está em movimento: a sala clareando, a luz viajando, o olho mudando ou o teste de lentes. */
let acao: 'sala' | 'viagem' | 'olho' | 'lentes' | null = null;
let luzAntes = luz;
let focoAntes: Foco | null = null;
let lenteCerta = 0;
function parar() { acao = null; anima.parar(); }
const fazer = (qual: NonNullable<typeof acao>, ms: number, fim?: () => void) => { parar(); acao = qual; anima.tocar(ms, () => { acao = null; fim?.(); }); };
/** Testa lentes: primeiro piora com o tipo errado, depois chega à menor lente que corrige. */
function testarLentes() {
  const servem = Array.from({ length: 25 }, (_, i) => -6 + i / 2).filter((l) => corrigido(defeito, distancia, l));
  lenteCerta = servem.sort((a, b) => Math.abs(a) - Math.abs(b))[0] ?? 0;
  lente = 0;
  fazer('lentes', 5200, () => { lente = lenteCerta; palco.atualizar(); });
}
const lenteAgora = () => {
  if (acao !== 'lentes') return lente;
  const errado = lenteCerta > 0 ? -3 : 3;
  const f = anima.f;
  return f < 0.4 ? errado * suave(f / 0.4) : errado + (lenteCerta - errado) * suave((f - 0.4) / 0.6);
};

const defs = svg('defs');
defs.innerHTML = DEFS;
cena.prepend(defs);

/* ---------- Objeto arrastável ---------- */
const desenhoMundo = svg('g');
const alvo = svg('g', {}, svg('rect', { class: 'pega', x: -46, y: EIXO - 75, width: 92, height: 215, rx: 12 }));
const moverObjeto = (d: number) => {
  parar();
  distancia = d;
  palco.atualizar();
};
const PASSOS = [PERTO, 0.33, 0.4, 0.5, 0.6, LONGE];
const rotularObjeto = arrastavel(cena, alvo, {
  rotulo: 'Objeto observado',
  aoArrastar: (p) => moverObjeto(distanciaEmX(p.x)),
  aoMover: (dx, dy) => {
    const i = PASSOS.findIndex((v) => v >= distancia - 0.001);
    moverObjeto(PASSOS[Math.min(PASSOS.length - 1, Math.max(0, i - (dx || -dy)))]);
  },
});
mundo.append(desenhoMundo, alvo);

/* ---------- Como vemos ---------- */
const ctrlLuz = deslizante('Luz do ambiente', { min: 0, max: 100, passo: 5 }, (v) => (v < 35 ? 'pouca' : v < 70 ? 'média' : 'muita'), (v) => {
  parar();
  luz = v;
  palco.atualizar();
});
const interruptor = botao('Apagar a luz', () => { luzAntes = luz; luz = luz > 30 ? 5 : 95; fazer('sala', 1600); });
palco.painel('vemos').append(botao('▶ Seguir a luz', () => fazer('viagem', 15_000)), ctrlLuz.caixa, interruptor);
const poeVer = preverObservarExplicar('▶ Observar na retina', () => {
  // Liga a camada que responde à pergunta.
  const caixa = [...document.querySelectorAll<HTMLInputElement>('.tela-mostrar input')][1];
  if (caixa && !caixa.checked) caixa.click();
});
const perguntaImagem: Pergunta = { pergunta: 'Como a imagem da vela se forma no fundo do olho?', opcoes: ['Em pé, igual à vela', 'De cabeça para baixo', 'Não se forma imagem'], certa: 1, explicacao: 'A luz viaja em linha reta: o que vem de cima chega embaixo da retina. O nervo óptico leva os sinais ao cérebro, que interpreta a cena em pé.' };
poeVer.definir(perguntaImagem);
palco.rodape('vemos').append(
  secao('Investigar: prever e observar', false, poeVer.caixa),
  el('p', { class: 'explicacao' }, 'A luz atravessa a córnea, passa pela pupila e pelo cristalino e chega à retina, onde células sensíveis à luz a transformam em sinais. A pupila se ajusta à quantidade de luz. Nunca olhe direto para o Sol nem aponte laser para os olhos.'),
);

/* ---------- Defeitos e lentes ---------- */
const escolhaDefeito = escolha<Defeito>('Olho', 'olho', [['normal', 'Sem defeito'], ['miopia', 'Miopia'], ['hipermetropia', 'Hipermetropia'], ['presbiopia', 'Presbiopia']], (v) => {
  focoAntes = focalizar(defeito, distancia, lente);
  defeito = v;
  lente = 0;
  novaPrevisao();
  fazer('olho', 900);
});
const escolhaDistancia = escolha<'longe' | 'perto'>('Olhar para', 'distancia', [['longe', 'Longe'], ['perto', 'Perto']], (v) => moverObjeto(v === 'longe' ? LONGE : PERTO));
const grau = (v: number) => (v ? `${v > 0 ? '+' : '−'}${String(Math.abs(v)).replace('.', ',')} grau (${tipoDeLente(v)})` : 'sem lente');
const novaLente = () => deslizante('Lente dos óculos', { min: -6, max: 6, passo: 0.5 }, grau, (v) => {
  parar();
  lente = v;
  palco.atualizar();
});
const ctrlLente = novaLente();
const ctrlLenteDesafio = novaLente();
const resultado = el('p', { class: 'medida', 'aria-live': 'polite' });
const resultadoDesafio = el('p', { class: 'medida', 'aria-live': 'polite' });
const formato = el('p', { class: 'explicacao' });
palco.painel('defeitos').append(escolhaDefeito.grupo, escolhaDistancia.grupo, ctrlLente.caixa, botao('Testar lentes', testarLentes), resultado);

const PREVER: Record<Defeito, Pergunta> = {
  normal: { pergunta: 'Para ver um livro de perto, o que o cristalino faz?', opcoes: ['Fica mais grosso', 'Fica mais fino', 'Não muda'], certa: 0, explicacao: 'O músculo ciliar se contrai e o cristalino fica mais curvo (mais grosso): é a acomodação.' },
  miopia: { pergunta: 'Na miopia, onde se forma a imagem da árvore distante, sem óculos?', opcoes: ['Antes da retina', 'Na retina', 'Depois da retina'], certa: 0, explicacao: 'O olho é comprido: os raios se cruzam antes da retina. Uma lente divergente abre um pouco os raios e leva o foco para trás.' },
  hipermetropia: { pergunta: 'Na hipermetropia, onde se forma a imagem de um livro a 25 cm, sem óculos?', opcoes: ['Antes da retina', 'Na retina', 'Depois da retina'], certa: 2, explicacao: 'O olho é curto e o esforço do cristalino não basta de perto. Uma lente convergente junta os raios mais cedo.' },
  presbiopia: { pergunta: 'Que lente ajuda quem tem presbiopia a ler?', opcoes: ['Divergente', 'Convergente', 'Nenhuma lente ajuda'], certa: 1, explicacao: 'O cristalino já não engrossa o bastante: a lente convergente faz parte desse trabalho.' },
};
const poe = preverObservarExplicar('▶ Observar sem óculos', () => {
  parar();
  lente = 0;
  distancia = defeito === 'miopia' ? LONGE : PERTO;
  palco.atualizar();
});
function novaPrevisao() {
  poe.definir(PREVER[defeito]);
}
palco.rodape('defeitos').append(secao('Investigar: prever e observar', false, poe.caixa), formato);

/* ---------- Desafios ---------- */
const paciente = (d: Defeito, dist: number) => () => {
  parar();
  defeito = d;
  distancia = dist;
  lente = 0;
  palco.atualizar();
};
const acertou = () => corrigido(defeito, distancia, lente);
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Bia não enxerga a lousa. Ajuste a lente até a árvore distante ficar nítida.', explicacao: 'Miopia: lente divergente (grau negativo), perto de −3.', conferir: () => distancia === LONGE && acertou(), preparar: paciente('miopia', LONGE) },
  { enunciado: 'Seu Zé, de 55 anos, afasta o jornal para ler. Faça o livro a 25 cm ficar nítido.', explicacao: 'Presbiopia: lente convergente para perto, em torno de +3.', conferir: () => distancia === PERTO && acertou(), preparar: paciente('presbiopia', PERTO) },
  { enunciado: 'Caio tem dor de cabeça ao ler. Deixe o livro nítido com o cristalino menos cansado.', explicacao: 'Hipermetropia: a lente convergente (perto de +4) faz o trabalho extra que o cristalino fazia.', conferir: () => distancia === PERTO && acertou(), preparar: paciente('hipermetropia', PERTO) },
  { enunciado: 'Que parte do olho recebe a imagem e a transforma em sinais nervosos?', opcoes: ['Íris', 'Retina', 'Córnea'], certa: 1, explicacao: 'As células da retina convertem a luz em impulsos que seguem pelo nervo óptico.', preparar: paciente('normal', LONGE) },
  { enunciado: 'No escuro, o que acontece com a pupila?', opcoes: ['Aumenta', 'Diminui', 'Some'], certa: 0, explicacao: 'Ela se dilata para deixar entrar mais luz.', preparar: paciente('normal', LONGE) },
]));
const distanciaDesafio = escolha<'longe' | 'perto'>('Olhar para', 'distancia-desafio', [['longe', 'Longe'], ['perto', 'Perto']], (v) => moverObjeto(v === 'longe' ? LONGE : PERTO));
palco.painel('desafio').append(trilha.caixa, distanciaDesafio.grupo, ctrlLenteDesafio.caixa, resultadoDesafio);

/* ---------- Desenho ---------- */
function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  const vemos = aba === 'vemos';
  const vista = lenteAgora();
  desenhoMundo.innerHTML = vemos ? cenaImagem({ tempo, luz: acao === 'sala' ? luzAntes + (luz - luzAntes) * suave(anima.f) : luz, mostrar, viagem: acao === 'viagem' ? anima.f : undefined })
    : cenaDefeito({ defeito, distancia, lente: vista, tempo, mostrar, antes: acao === 'olho' && focoAntes ? { foco: focoAntes, q: suave(anima.f) } : undefined });
  interruptor.textContent = luz > 30 ? 'Apagar a luz' : 'Acender a luz';
  alvo.setAttribute('display', vemos ? 'none' : 'inline');
  alvo.setAttribute('transform', `translate(${xObjeto(distancia)} 0)`);
  rotularObjeto(`Objeto observado, a ${distancia >= LONGE ? '6 metros ou mais' : `${Math.round(distancia * 100)} centímetros`}. Setas para os lados mudam a distância.`);

  ctrlLuz.definir(luz);
  ctrlLente.definir(Math.round(vista * 2) / 2);
  ctrlLenteDesafio.definir(lente);
  escolhaDefeito.marcar(defeito);
  const onde = distancia >= LONGE ? 'longe' : distancia <= PERTO ? 'perto' : null;
  escolhaDistancia.marcar(onde!);
  distanciaDesafio.marcar(onde!);
  const f = focalizar(defeito, distancia, vista);
  const forte = vista < 0 && distancia >= LONGE && f.acomodacao >= 1;
  const frase = f.onde !== 'na retina' ? '✘ A imagem está borrada.' : forte ? 'Nítida, mas a lente está forte demais: o cristalino precisa compensar.' : f.acomodacao >= 4.5 ? '✔ Nítida, mas o cristalino faz muito esforço.' : '✔ A imagem está nítida.';
  for (const saida of [resultado, resultadoDesafio]) if (saida.textContent !== frase) saida.textContent = frase;
  const explica = `${OLHOS[defeito].nome}. ${OLHOS[defeito].formato}`;
  if (formato.textContent !== explica) formato.textContent = explica;
}

novaPrevisao();
palco.iniciar();
