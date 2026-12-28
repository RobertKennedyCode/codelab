/** Sol, Terra e Lua (8º ano): fases, eclipses e estações. */
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios, type Pergunta } from '../../base/interacao';
import { montarPalco, secao, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import {
  alturaDoMeioDia, CIDADES, dataDoDia, diaNoAngulo, duracaoDoDia, eclipse, idade, nomeDaFase, volta, MES_SINODICO,
  type Alinhamento, type Cidade, type Hemisferio,
} from './calculos';
import { anguloDaTerra, anguloDoPonto, ceu, cenaEclipse, cenaEstacoes, cenaFases, luaDeCima, posicaoDaLua, posicaoDaTerra } from './desenho';
import './estilo.css';

type Id = 'fases' | 'eclipses' | 'estacoes' | 'desafio';
type Vista = 'fases' | 'eclipses' | 'estacoes';
const inicial = { anguloBase: 0, hemisferio: 'sul' as Hemisferio, alinhamento: 'nova' as Alinhamento, noBase: 90, diaBase: 80, semInclinacao: false, cidade: 'saopaulo' as Cidade };
let { anguloBase, hemisferio, alinhamento, noBase, diaBase, semInclinacao, cidade } = inicial;
let abaAtual: Id = 'fases';
let desafioVista: Vista = 'fases';

/** O relógio conta dias (fases e estações) ou lunações (eclipses). */
const relogioFases = { duracao: MES_SINODICO * 3, porSegundo: 2.5, passo: 1 };
const relogioEclipses = { duracao: 24, porSegundo: 0.7, passo: 1 };
const relogioAno = { duracao: 365 * 5, porSegundo: 20, passo: 10 };
const opcoesFases: Array<[string, string]> = [['nome', 'Nome da fase'], ['iluminado', 'Parte iluminada'], ['horarios', 'Horários'], ['principais', 'Posições principais'], ['mes', 'O mês inteiro']];

const palco = montarPalco<Id>(document.body, {
  pagina: 'sol-terra-lua.html',
  titulo: 'Sol, Terra e Lua',
  descricao: 'Modelo do Sol, da Terra e da Lua: fases, eclipses e estações',
  roteiro: {
    objetivo: 'Justificar as fases da Lua e os eclipses pelas posições relativas de Sol, Terra e Lua, e explicar as estações pela inclinação do eixo da Terra durante a translação.',
    perguntas: [
      'A Lua tem luz própria? Por que vemos formas diferentes?',
      'Se toda lua nova está entre a Terra e o Sol, por que não há eclipse solar todo mês?',
      'O verão acontece porque a Terra está mais perto do Sol? Como verificar?',
      'O que aconteceria com as estações se o eixo não fosse inclinado?',
    ],
    atividade: 'Numa sala escura, uma lâmpada é o Sol, uma bola de isopor num palito é a Lua e a cabeça de cada estudante é a Terra. Gire segurando a bola e desenhem o que veem. Depois, observem a Lua por quatro semanas e anotem data, hora e forma. A aparência mostrada é a de quem está no hemisfério sul, de frente para a Lua no ponto mais alto; perto do horizonte o desenho parece girado. Nunca olhem diretamente para o Sol, nem durante um eclipse, sem proteção adequada.',
  },
  abas: [
    { id: 'fases', rotulo: 'Fases', relogio: relogioFases, mostrar: opcoesFases },
    { id: 'eclipses', rotulo: 'Eclipses', relogio: relogioEclipses, mostrar: [['resultado', 'Resultado'], ['sombras', 'Sombras'], ['plano', 'Nome do plano'], ['ceu', 'Visto da Terra']] },
    { id: 'estacoes', rotulo: 'Estações', relogio: relogioAno, mostrar: [['nomes', 'Datas e linhas'], ['estacao', 'Estações'], ['distancia', 'Distância ao Sol'], ['dia', 'Duração do dia']] },
    { id: 'desafio', rotulo: 'Desafio' },
  ],
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    abaAtual = aba;
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    ({ anguloBase, hemisferio, alinhamento, noBase, diaBase, semInclinacao, cidade } = inicial);
    novasPrevisoes();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;

/** O relógio só soma ao ponto de partida nas abas que o têm. */
const angulo = () => volta(anguloBase + (abaAtual === 'fases' ? (relogio.tempo / MES_SINODICO) * 360 : 0));
const doNo = () => volta(noBase + (abaAtual === 'eclipses' ? Math.floor(relogio.tempo) * 30.67 : 0));
const dia = () => ((Math.floor(diaBase - 1 + (abaAtual === 'estacoes' ? relogio.tempo : 0))) % 365) + 1;
const lugar = () => CIDADES.find((c) => c.id === cidade)!;

const fundo = svg('g');
const lua = svg('g');
lua.innerHTML = luaDeCima;
const terra = svg('g', {}, svg('circle', { r: 46, class: 'pega' }));
const estrelas = svg('g');
estrelas.innerHTML = ceu;
mundo.append(estrelas, fundo, lua, terra);

const porAngulo = (a: number) => {
  anguloBase = volta(a);
  if (abaAtual === 'fases') relogio.voltar();
  else palco.atualizar();
};
const porDia = (d: number) => {
  diaBase = ((d - 1 + 365) % 365) + 1;
  if (abaAtual === 'estacoes') relogio.voltar();
  else palco.atualizar();
};
const rotularLua = arrastavel(cena, lua, {
  rotulo: 'Lua',
  aoArrastar: (p) => porAngulo(Math.round(anguloDoPonto(p.x, p.y))),
  aoMover: (dx, dy) => porAngulo(Math.round(angulo() / 15) * 15 + (dx || dy) * 15),
});
const rotularTerra = arrastavel(cena, terra, {
  rotulo: 'Terra',
  aoArrastar: (p) => porDia(diaNoAngulo(anguloDaTerra(p.x, p.y))),
  aoMover: (dx, dy) => porDia(dia() + (dx || -dy) * 10),
});

/* ---------- Controles ---------- */
const nomeAngulo = (v: number) => `${idade(v).toFixed(1).replace('.', ',')} dias`;
const ctrlFase = deslizante('Dias desde a lua nova', { min: 0, max: 359 }, nomeAngulo, porAngulo);
const hemi = escolha<Hemisferio>('Quem observa', 'hemisferio', [['sul', 'Hemisfério sul'], ['norte', 'Hemisfério norte']], (v) => {
  hemisferio = v;
  palco.atualizar();
});
const notaFase = el('p', { class: 'medida', 'aria-live': 'polite' });
palco.painel('fases').append(ctrlFase.caixa, hemi.grupo, notaFase,
  el('p', { class: 'explicacao' }, 'A Lua não tem luz própria: o Sol ilumina sempre metade dela. Conforme ela dá a volta na Terra, vemos partes diferentes dessa metade. A sombra da Terra não causa as fases.'));

const quando = escolha<Alinhamento>('Alinhamento', 'alinhamento', [['nova', 'Lua nova'], ['cheia', 'Lua cheia']], (v) => {
  alinhamento = v;
  palco.atualizar();
});
const ctrlNo = deslizante('Posição do Sol em relação ao nó', { min: 0, max: 359 }, (v) => `${v}°`, (v) => {
  noBase = v;
  if (abaAtual === 'eclipses') relogio.voltar();
  else palco.atualizar();
});
palco.painel('eclipses').append(quando.grupo, ctrlNo.caixa,
  el('p', { class: 'explicacao' }, 'A órbita da Lua é inclinada cerca de 5° em relação à da Terra. Ela cruza o plano da órbita da Terra em dois pontos, os nós (0° e 180°). Só há eclipse quando a lua nova ou cheia acontece perto deles. Cada passo é um mês lunar.'));

const onde = escolha<Cidade>('Cidade', 'cidade', CIDADES.map((c) => [c.id, c.nome]), (v) => {
  cidade = v;
  palco.atualizar();
});
const ctrlDia = deslizante('Dia do ano', { min: 1, max: 365 }, dataDoDia, porDia);
const caixaEixo = el('input', { type: 'checkbox' });
caixaEixo.addEventListener('change', () => {
  semInclinacao = caixaEixo.checked;
  palco.atualizar();
});
const notaDia = el('p', { class: 'medida', 'aria-live': 'polite' });
palco.painel('estacoes').append(ctrlDia.caixa, onde.grupo, el('label', { class: 'opcao' }, caixaEixo, el('span', {}, 'E se o eixo não fosse inclinado?')), notaDia,
  el('p', { class: 'explicacao' }, 'A Terra gira em torno de si em um dia (rotação) e em torno do Sol em um ano (translação). O eixo inclinado 23,4° aponta quase sempre na mesma direção, então cada hemisfério recebe o Sol mais de frente em uma parte do ano.'));

/* ---------- Prever, observar, explicar ---------- */
const assistir = (fim: number) => {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(fim);
  else relogio.tocar();
};
const poeFase = preverObservarExplicar('▶ Levar a Lua até o primeiro quarto', () => {
  hemisferio = 'sul';
  anguloBase = 90;
  relogio.voltar();
});
const P_FASE: Pergunta = { pergunta: 'No quarto crescente, visto do Brasil (hemisfério sul), que lado da Lua aparece iluminado?', opcoes: ['O esquerdo, como a letra C', 'O direito, como a letra D', 'A parte de baixo, pela sombra da Terra'], certa: 0, explicacao: 'No hemisfério sul a Lua crescente tem a luz à esquerda, na forma de um C. No norte vê-se o contrário, porque o observador está “de cabeça para baixo” em relação a nós.' };
palco.rodape('fases').append(secao('Investigar: prever e observar', false, poeFase.caixa));
const poeEclipse = preverObservarExplicar('▶ Observar 12 luas novas', () => {
  alinhamento = 'nova';
  noBase = 90;
  assistir(11);
});
const P_ECLIPSE: Pergunta = { pergunta: 'Há um eclipse solar em toda lua nova?', opcoes: ['Não: quase sempre a sombra da Lua passa acima ou abaixo da Terra', 'Sim, todo mês', 'Não: a Lua nova não fica entre a Terra e o Sol'], certa: 0, explicacao: 'Por causa da inclinação da órbita, a Lua costuma passar acima ou abaixo da linha Terra–Sol. Há temporadas de eclipses, cerca de duas por ano.' };
palco.rodape('eclipses').append(secao('Investigar: prever e observar', false, poeEclipse.caixa));
const poeAno = preverObservarExplicar('▶ Ir para o começo de janeiro', () => {
  porDia(3);
});
const P_ANO: Pergunta = { pergunta: 'No começo de janeiro, a Terra está no ponto mais próximo do Sol. Que estação é em Londres?', opcoes: ['Inverno', 'Verão', 'Primavera'], certa: 0, explicacao: 'Mesmo mais perto do Sol, o hemisfério norte está no inverno (ligue “Distância ao Sol” e “Estações”). Quem manda nas estações é a inclinação do eixo, não a distância.' };
palco.rodape('estacoes').append(secao('Investigar: prever e observar', false, poeAno.caixa));
function novasPrevisoes() {
  poeFase.definir(P_FASE);
  poeEclipse.definir(P_ECLIPSE);
  poeAno.definir(P_ANO);
}

/* ---------- Desafios ---------- */
const ver = (v: Vista) => () => {
  desafioVista = v;
  ({ anguloBase, hemisferio, alinhamento, noBase, diaBase, semInclinacao, cidade } = inicial);
  palco.atualizar();
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Arraste a Lua até a fase em que ela fica toda iluminada para quem está na Terra.', explicacao: 'Na lua cheia a Terra fica entre o Sol e a Lua (quase alinhados).', conferir: () => nomeDaFase(angulo()) === 'Lua cheia', preparar: ver('fases') },
  { enunciado: 'Deixe a Lua em quarto minguante.', explicacao: 'A três quartos da volta: no hemisfério sul a parte iluminada fica à direita.', conferir: () => nomeDaFase(angulo()) === 'Quarto minguante', preparar: ver('fases') },
  { enunciado: 'Monte um eclipse solar (escolha a fase e a posição do nó).', explicacao: 'Lua nova perto de um nó da órbita.', conferir: () => eclipse(alinhamento, doNo()) === 'solar', preparar: ver('eclipses') },
  { enunciado: 'Leve a Terra para uma data em que é inverno em São Paulo.', explicacao: 'Entre 21 de junho e 22 de setembro o hemisfério sul recebe o Sol mais inclinado e os dias são curtos.', conferir: () => dia() >= 172 && dia() < 265, preparar: ver('estacoes') },
  { enunciado: 'O que causa principalmente as estações do ano?', opcoes: ['A inclinação do eixo durante a translação', 'A distância entre a Terra e o Sol', 'A rotação da Terra'], certa: 0, explicacao: 'A inclinação muda o ângulo dos raios e a duração do dia ao longo da órbita.', preparar: ver('estacoes') },
]));
const extras = el('div', { class: 'tela-painel' });
palco.painel('desafio').append(trilha.caixa, extras);
const controlesDe: Record<Vista, HTMLElement[]> = { fases: [ctrlFase.caixa], eclipses: [quando.grupo, ctrlNo.caixa], estacoes: [ctrlDia.caixa] };
const casaDe: Array<[HTMLElement, () => void]> = [
  [ctrlFase.caixa, () => palco.painel('fases').prepend(ctrlFase.caixa)],
  [ctrlNo.caixa, () => palco.painel('eclipses').prepend(quando.grupo, ctrlNo.caixa)],
  [ctrlDia.caixa, () => palco.painel('estacoes').prepend(ctrlDia.caixa)],
];
let arranjo = '';
function arrumar(aba: Id) {
  const novo = aba === 'desafio' ? `desafio-${desafioVista}` : aba;
  if (novo === arranjo) return;
  arranjo = novo;
  for (const [, voltar] of casaDe) voltar();
  if (aba === 'desafio') extras.append(...controlesDe[desafioVista]);
}

/* ---------- Desenho ---------- */
function desenhar({ aba, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  arrumar(aba);
  const vista: Vista = aba === 'desafio' ? desafioVista : aba;
  const ligados = aba === 'desafio' ? new Set(vista === 'eclipses' ? ['sombras'] : vista === 'estacoes' ? ['nomes'] : []) : mostrar;
  const a = angulo();
  const d = dia();
  const c = lugar();
  fundo.innerHTML = vista === 'fases' ? cenaFases(a, hemisferio, ligados)
    : vista === 'eclipses' ? cenaEclipse(alinhamento, doNo(), ligados)
      : cenaEstacoes({ dia: d, semInclinacao, latitude: c.latitude, cidade: c.nome }, ligados);
  lua.setAttribute('display', vista === 'fases' ? 'inline' : 'none');
  lua.setAttribute('transform', `translate(${posicaoDaLua(a).join(' ')})`);
  rotularLua(`Lua, ${idade(a).toFixed(0)} dias depois da lua nova. Setas movem pela órbita.`);
  terra.setAttribute('display', vista === 'estacoes' ? 'inline' : 'none');
  terra.setAttribute('transform', `translate(${posicaoDaTerra(d).join(' ')})`);
  rotularTerra(`Terra, em ${dataDoDia(d)}. Setas movem pela órbita.`);

  ctrlFase.definir(Math.round(a) % 360);
  hemi.marcar(hemisferio);
  quando.marcar(alinhamento);
  ctrlNo.definir(Math.round(doNo()) % 360);
  ctrlDia.definir(d);
  onde.marcar(cidade);
  caixaEixo.checked = semInclinacao;
  const nota = mostrar.has('nome') ? nomeDaFase(a) : '';
  if (notaFase.textContent !== nota) notaFase.textContent = nota;
  const inclinacao = semInclinacao ? 0 : undefined;
  const textoDia = mostrar.has('dia')
    ? `${c.nome}: cerca de ${duracaoDoDia(c.latitude, d, inclinacao).toFixed(1).replace('.', ',')} h de luz; Sol do meio-dia a ${Math.round(alturaDoMeioDia(c.latitude, d, inclinacao))}° do horizonte.`
    : '';
  if (notaDia.textContent !== textoDia) notaDia.textContent = textoDia;
}

novasPrevisoes();
palco.iniciar();
relogio.pausar();
