/** Calor e temperatura (7º ano). */
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { deslizante, preverObservarExplicar, trilhaDeDesafios, type Pergunta } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { AMBIENTE, aproximar, aquecer, calorRecebido, CONDUTORES, equilibrio, MATERIAIS, temperaturaNaGarrafa, type Barra, type Garrafa, type Material } from './calculos';
import { cenaAquecer, cenaConducao, cenaConveccao, cenaEquilibrio, cenaGarrafa, cenaIrradiacao, DEFS } from './desenho';
import { previsao as prever } from '../mat8/ui';
import { criarMoleculas } from './moleculas';
import './estilo.css';

type Id = 'moleculas' | 'aquecer' | 'equilibrio' | 'propagacao' | 'garrafa' | 'desafio';
type Forma = 'conducao' | 'conveccao' | 'irradiacao';
const inicial = () => ({
  a: 'agua' as Material,
  b: 'areia' as Material,
  massaA: 200,
  massaB: 200,
  quente: 'ferro' as Material,
  tQuente: 90,
  mQuente: 200,
  mFria: 200,
  forma: 'conducao' as Forma,
  barra: 'cobre' as Barra,
  garrafa: { vacuo: false, espelhada: false, tampa: false } as Garrafa,
});
let s = inicial();
let abaAtual: Id = 'moleculas';

const partes: Array<[string, string]> = [['fluxo', 'Caminho do calor']];
const abas: Aba<Id>[] = [
  { id: 'moleculas', rotulo: 'Moléculas', relogio: { duracao: 1e6, porSegundo: 1, passo: 0.1 }, mostrar: [['cores', 'Cor pela rapidez'], ['histograma', 'Gráfico da rapidez'], ['seguir', 'Seguir uma molécula'], ['batidas', 'Batidas nas paredes']] },
  { id: 'aquecer', rotulo: 'Aquecer', relogio: { duracao: 120, porSegundo: 8, passo: 10 }, mostrar: [['temperatura', 'Temperatura'], ['particulas', 'Partículas'], ['energia', 'Energia fornecida']], cronometro: (t) => `${t.toFixed(0)} s` },
  { id: 'equilibrio', rotulo: 'Equilíbrio', relogio: { duracao: 40, porSegundo: 3, passo: 2 }, mostrar: [['particulas', 'Partículas'], ...partes] },
  { id: 'propagacao', rotulo: 'Propagação', relogio: { duracao: 200, porSegundo: 4, passo: 2 }, mostrar: partes, cronometro: (t) => `${t.toFixed(0)} s` },
  { id: 'garrafa', rotulo: 'Garrafa térmica', relogio: { duracao: 6, porSegundo: 0.6, passo: 0.5 }, mostrar: partes },
  { id: 'desafio', rotulo: 'Desafios', relogio: { duracao: 6, porSegundo: 1, passo: 0.5 }, mostrar: partes },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'calor.html',
  titulo: 'Calor e temperatura',
  descricao: 'Bancada com recipientes, termômetros e fontes de calor',
  roteiro: {
    objetivo: 'Diferenciar temperatura, calor e sensação térmica; reconhecer condução, convecção e irradiação; explicar o equilíbrio térmico e o funcionamento da garrafa térmica.',
    perguntas: [
      'Por que existe uma temperatura mínima, mas não se fala em uma máxima do mesmo jeito?',
      'O que muda nas moléculas quando o gás esquenta: o tamanho, a quantidade ou a rapidez?',
      'Por que uma lata de aerossol fechada pode estourar perto do fogo?',
      'Recebendo a mesma energia, por que a areia esquenta mais que a água?',
      'Por que o chão de cerâmica parece mais frio que o tapete, se ambos estão à mesma temperatura?',
      'Em que situação o calor deixa de passar de um corpo para outro?',
      'Que caminhos de perda de calor cada parte da garrafa térmica reduz?',
    ],
    atividade: 'Em grupos, projetar um recipiente que conserve gelo (ou café) com materiais da sala, justificando cada camada. Comparar com um coletor solar: por que fundo preto e tampa de vidro? Relacionar o equilíbrio térmico com a manutenção da temperatura do corpo e dos oceanos. Simplificações: aquecimento sem perdas, tempos da cera e da garrafa em escala ilustrativa, valores arredondados. Cuidado com fogo e líquidos quentes em experimentos reais. Na aba Moléculas, o recipiente tem só algumas dezenas de moléculas, enormes e lentas: em um copo de ar real há mais de um sextilhão, a centenas de metros por segundo. A pressão é relativa, e as moléculas não viram líquido nem quando esfriam muito. O zero absoluto (0 K, ou −273,15 °C) aparece como um limite ideal: na natureza e nos laboratórios só se chega muito perto dele, e mesmo ali restaria uma agitação mínima, explicada pela Física Quântica.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    abaAtual = aba;
    if (aba === 'desafio') trilha.abrir();
    if (aba === 'moleculas' && !semMovimento()) palco.relogio.tocar();
  },
  aoReiniciar: () => {
    s = inicial();
    moleculas.reiniciar();
    marcarMoleculas();
    preverMoleculas.reiniciar();
    for (const p of previsoes) p();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
    if (abaAtual === 'moleculas' && !semMovimento()) palco.relogio.tocar();
  },
});
const { cena, mundo } = palco;
const defs = svg('defs');
defs.innerHTML = DEFS;
cena.prepend(defs);

const mudar = () => palco.relogio.voltar();
const materiais = Object.entries(MATERIAIS).map(([id, m]) => [id as Material, m.nome] as [Material, string]);
const controle = (rotulo: string, faixa: { min: number; max: number; passo: number }, unidade: string, fixar: (v: number) => void) => {
  const d = deslizante(rotulo, faixa, (v) => `${v} ${unidade}`, (v) => {
    fixar(v);
    mudar();
  });
  return d;
};
const grupo = <T extends string>(titulo: string, nome: string, itens: Array<[T, string]>, fixar: (v: T) => void) =>
  escolha<T>(titulo, nome, itens, (v) => {
    fixar(v);
    mudar();
  });
const nota = () => el('p', { class: 'medida', 'aria-live': 'polite' });

/* ---------- Moléculas ---------- */
const grupoMoleculas = svg('g');
const moleculas = criarMoleculas(cena, grupoMoleculas, () => palco.atualizar(), () => { if (!semMovimento()) palco.relogio.tocar(); });
palco.painel('moleculas').append(...moleculas.nos);
const marcarMoleculas = () => { for (const o of ['cores', 'histograma']) palco.marcar(o); };
const preverMoleculas = prever({ pergunta: 'O recipiente fechado é aquecido. O que acontece com as moléculas?', opcoes: ['Ficam maiores', 'Ficam mais rápidas', 'Aumentam em número'], certa: 1, explicacao: 'Aquecer é dar energia de movimento. As moléculas não crescem nem se multiplicam: correm mais, batem mais vezes e com mais força, e a pressão sobe.' }, () => {
  moleculas.preparar({ fonte: 1 });
  marcarMoleculas();
  mudar();
  if (!semMovimento()) palco.relogio.tocar();
}, 'Aquecer e observar');
palco.rodape('moleculas').append(preverMoleculas.caixa);

/* ---------- Aquecer ---------- */
const escA = grupo('Recipiente da esquerda', 'mat-a', materiais, (v) => (s.a = v));
const escB = grupo('Recipiente da direita', 'mat-b', materiais, (v) => (s.b = v));
const masA = controle('Massa da esquerda', { min: 100, max: 500, passo: 50 }, 'g', (v) => (s.massaA = v));
const masB = controle('Massa da direita', { min: 100, max: 500, passo: 50 }, 'g', (v) => (s.massaB = v));
const energia = nota();
palco.painel('aquecer').append(escA.grupo, masA.caixa, escB.grupo, masB.caixa, energia);

/* ---------- Equilíbrio ---------- */
const escQ = grupo('Corpo quente', 'quente', materiais, (v) => (s.quente = v));
const temQ = controle('Temperatura inicial do quente', { min: 30, max: 100, passo: 5 }, '°C', (v) => (s.tQuente = v));
const masQ = controle('Massa do quente', { min: 100, max: 500, passo: 50 }, 'g', (v) => (s.mQuente = v));
const masF = controle('Massa da água fria (20 °C)', { min: 100, max: 500, passo: 50 }, 'g', (v) => (s.mFria = v));
const leituraEq = nota();
palco.painel('equilibrio').append(escQ.grupo, temQ.caixa, masQ.caixa, masF.caixa, leituraEq);

/* ---------- Propagação ---------- */
const escForma = grupo<Forma>('Forma de propagação', 'forma', [['conducao', 'Condução'], ['conveccao', 'Convecção'], ['irradiacao', 'Irradiação']], (v) => (s.forma = v));
const escBarra = grupo<Barra>('Material da barra', 'barra', Object.entries(CONDUTORES).map(([id, m]) => [id as Barra, m.nome]), (v) => (s.barra = v));
const textoForma = el('p', { class: 'explicacao' });
const FORMAS: Record<Forma, string> = {
  conducao: 'Condução: a agitação passa de partícula a partícula, sem que o material se desloque. Metais conduzem bem; madeira, plástico e ar parado isolam.',
  conveccao: 'Convecção: em líquidos e gases, a parte aquecida fica menos densa e sobe; a fria desce, formando correntes.',
  irradiacao: 'Irradiação: energia transportada por ondas eletromagnéticas, mesmo no vácuo. É assim que o calor do Sol chega à Terra.',
};
palco.painel('propagacao').append(escForma.grupo, escBarra.grupo, textoForma);

/* ---------- Garrafa ---------- */
function protecoes() {
  const caixas = ([['tampa', 'Tampa'], ['vacuo', 'Vácuo entre as paredes'], ['espelhada', 'Parede espelhada']] as const).map(([chave, rotulo]) => {
    const c = el('input', { type: 'checkbox' });
    c.addEventListener('change', () => {
      s.garrafa = { ...s.garrafa, [chave]: c.checked };
      mudar();
    });
    return { chave, c, rotulo: el('label', { class: 'opcao' }, c, el('span', {}, rotulo)) };
  });
  return { caixa: el('fieldset', {}, el('legend', {}, 'Proteções da garrafa'), ...caixas.map((x) => x.rotulo)), marcar: () => caixas.forEach((x) => (x.c.checked = s.garrafa[x.chave])) };
}
const protGarrafa = protecoes();
const protDesafio = protecoes();
const leituraGarrafa = nota();
palco.painel('garrafa').append(protGarrafa.caixa, leituraGarrafa);

/* ---------- Prever, observar, explicar ---------- */
function previsao(aba: Id, pergunta: Pergunta, preparar: () => void) {
  const poe = preverObservarExplicar('▶ Observar', () => {
    preparar();
    mudar();
    // O cronômetro fica de fora: a caixa dele cobre os rótulos da bancada no celular.
    for (const c of document.querySelectorAll<HTMLInputElement>('.tela-mostrar input')) if (!c.checked && !c.parentElement!.textContent!.includes('Cronômetro')) c.click();
    if (semMovimento()) palco.relogio.irPara(palco.relogio.duracao);
    else palco.relogio.tocar();
  });
  poe.definir(pergunta);
  palco.rodape(aba).append(secao('Investigar: prever e observar', false, poe.caixa));
  return () => poe.definir(pergunta);
}
const previsoes = [
  previsao('aquecer', { pergunta: '200 g de água e 200 g de ferro recebem a mesma energia. Qual fica mais quente?', opcoes: ['O ferro', 'A água', 'Ficam iguais'], certa: 0, explicacao: 'O ferro tem calor específico menor: precisa de pouca energia para subir 1 °C. A energia é a mesma, a temperatura não.' },
    () => Object.assign(s, { a: 'agua', b: 'ferro', massaA: 200, massaB: 200 })),
  previsao('equilibrio', { pergunta: 'Um bloco de ferro a 90 °C encosta em água a 20 °C, mesma massa. A temperatura final será…', opcoes: ['mais perto de 20 °C', 'exatamente 55 °C', 'mais perto de 90 °C'], certa: 0, explicacao: 'A água precisa de muito mais energia para mudar de temperatura, por isso a final fica perto dos 20 °C. O calor cedido pelo ferro é igual ao recebido pela água.' },
    () => Object.assign(s, { quente: 'ferro', tQuente: 90, mQuente: 200, mFria: 200 })),
  previsao('propagacao', { pergunta: 'Sob a mesma lâmpada, qual lata esquenta mais depressa?', opcoes: ['A preta', 'A prateada', 'As duas igualmente'], certa: 0, explicacao: 'Superfícies escuras absorvem mais a radiação; as claras e espelhadas refletem boa parte.' },
    () => (s.forma = 'irradiacao')),
];

/* ---------- Desafios ---------- */
const montar = (g: Partial<Garrafa>) => () => {
  s = { ...inicial(), garrafa: { vacuo: false, espelhada: false, tampa: false, ...g } };
  mudar();
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Monte a garrafa para o café a 90 °C ficar acima de 70 °C depois de 6 horas.', explicacao: 'Tampa, vácuo e espelho juntos fecham quase todos os caminhos do calor.', preparar: montar({}), conferir: () => temperaturaNaGarrafa(s.garrafa, 6) > 70 },
  { enunciado: 'A tampa sumiu. Mesmo com vácuo e parede espelhada, por onde sai a maior parte do calor?', opcoes: ['Pela boca, com o vapor e o ar', 'Pelo vácuo', 'Pelo espelho'], certa: 0, explicacao: 'Sem tampa, a convecção e a evaporação levam o calor embora, mesmo com boas paredes.', preparar: montar({ vacuo: true, espelhada: true }) },
  { enunciado: 'Uma colher de metal parece mais fria que uma de madeira na mesma gaveta. Por quê?', opcoes: ['O metal conduz o calor da mão mais depressa', 'O metal está a uma temperatura menor', 'A madeira produz calor'], certa: 0, explicacao: 'Sensação térmica depende da rapidez com que perdemos calor, e não só da temperatura.', preparar: montar({ tampa: true }) },
  { enunciado: 'Como o calor do Sol atravessa o espaço até a Terra?', opcoes: ['Irradiação', 'Condução', 'Convecção'], certa: 0, explicacao: 'No espaço quase não há matéria: só a radiação atravessa.', preparar: montar({}) },
  { enunciado: 'Por que o congelador costuma ficar no alto da geladeira antiga?', opcoes: ['O ar frio desce e o quente sobe', 'O frio sobe', 'Para o motor não esquentar'], certa: 0, explicacao: 'O ar resfriado fica mais denso e desce, criando correntes de convecção que esfriam todo o interior.', preparar: montar({}) },
]));
palco.painel('desafio').append(trilha.caixa, protDesafio.caixa);

/* ---------- Desenho ---------- */
const desenhoMundo = svg('g');
mundo.append(desenhoMundo, grupoMoleculas);
const n1 = (v: number) => v.toFixed(1).replace('.', ',');

function desenhar({ aba, tempo, tocando, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  let html = '';
  moleculas.mostrar(aba === 'moleculas');
  if (aba === 'moleculas') moleculas.desenhar(tempo, mostrar);
  else if (aba === 'aquecer') {
    const amostras = [{ material: s.a, massa: s.massaA, temp: aquecer(s.a, s.massaA, tempo) }, { material: s.b, massa: s.massaB, temp: aquecer(s.b, s.massaB, tempo) }];
    html = cenaAquecer({ amostras, tempo: tempo / 4, ligado: tocando, mostrar });
    const frase = mostrar.has('energia') ? `Cada recipiente recebeu ${(calorRecebido(tempo) / 1000).toFixed(1).replace('.', ',')} kJ.` : tempo ? 'As chamas são iguais.' : 'Toque ▶ para aquecer.';
    if (energia.textContent !== frase) energia.textContent = frase;
  } else if (aba === 'equilibrio') {
    const c1 = MATERIAIS[s.quente].c;
    const tf = equilibrio(s.mQuente, c1, s.tQuente, s.mFria, MATERIAIS.agua.c, AMBIENTE);
    const t1 = aproximar(s.tQuente, tf, tempo);
    const t2 = aproximar(AMBIENTE, tf, tempo);
    html = cenaEquilibrio({ quente: { material: s.quente, massa: s.mQuente, temp: t1 }, fria: { material: 'agua', massa: s.mFria, temp: t2 }, t1, t2, forca: (t1 - t2) / 80, tempo: tempo / 2, mostrar });
    const frase = t1 - t2 < 1 ? `Equilíbrio em cerca de ${n1(tf)} °C.` : tempo ? 'O calor passa do corpo mais quente para o mais frio.' : 'Toque ▶ para encostar os corpos.';
    if (leituraEq.textContent !== frase) leituraEq.textContent = frase;
  } else if (aba === 'propagacao') {
    const lampada = (ganho: number) => AMBIENTE + ganho * (1 - Math.exp(-tempo / 90));
    html = s.forma === 'conducao' ? cenaConducao({ barra: s.barra, tempo, mostrar }) : s.forma === 'conveccao' ? cenaConveccao({ tempo: tempo / 2, mostrar }) : cenaIrradiacao({ temps: [lampada(32), lampada(11)], tempo: tempo / 4, mostrar });
  } else {
    const horas = tempo;
    const temp = temperaturaNaGarrafa(s.garrafa, horas);
    html = cenaGarrafa({ g: s.garrafa, temp, horas, mostrar });
    const frase = horas >= 6 ? `Depois de 6 horas: ${Math.round(temp)} °C.` : 'Café a 90 °C. Toque ▶ para passar as horas.';
    if (leituraGarrafa.textContent !== frase) leituraGarrafa.textContent = frase;
  }
  desenhoMundo.innerHTML = html;

  escA.marcar(s.a); escB.marcar(s.b); masA.definir(s.massaA); masB.definir(s.massaB);
  escQ.marcar(s.quente); temQ.definir(s.tQuente); masQ.definir(s.mQuente); masF.definir(s.mFria);
  escForma.marcar(s.forma); escBarra.marcar(s.barra);
  escBarra.grupo.hidden = s.forma !== 'conducao';
  if (textoForma.textContent !== FORMAS[s.forma]) textoForma.textContent = FORMAS[s.forma];
  protGarrafa.marcar(); protDesafio.marcar();
}

palco.rodape('garrafa').append(el('p', { class: 'explicacao' }, 'A garrafa térmica não “produz” calor nem frio: ela só dificulta a troca com o ambiente. Por isso também conserva bebidas geladas.'));
marcarMoleculas();
palco.iniciar();
if (semMovimento()) palco.relogio.pausar();
else palco.relogio.tocar();
