/** Reprodução e puberdade (8º ano): formas de reprodução, variedade, puberdade e ciclo menstrual. */
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios, type Pergunta } from '../../base/interacao';
import { montarPalco, secao, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { CICLO, diaDoCiclo, fase, FASES, HORMONIO, jaComecaram, SERES, type Mudanca, type Perfil, type Ser } from './calculos';
import { cenaCiclo, cenaFormas, cenaPuberdade, cenaVariedade, idadeDoX, xDaIdade } from './desenho';
import './estilo.css';

type Id = 'formas' | 'variedade' | 'puberdade' | 'ciclo' | 'desafio';
const inicial = { ser: 'bacteria' as Ser, mudanca: 'nenhuma' as Mudanca, mae: false, perfil: 'menina' as Perfil, idade: 8 };
let { ser, mudanca, mae, perfil, idade } = inicial;
let abaAtual: Id = 'formas';
let desafioVista: 'formas' | 'puberdade' | 'ciclo' = 'formas';

const etapas = { duracao: 3.99, porSegundo: 0.5, passo: 1 };
const doenca = { duracao: 2, porSegundo: 0.6, passo: 1 };
const continuo = { duracao: 600, porSegundo: 1, passo: 0.5 };
const diasCiclo = { duracao: CICLO - 0.01, porSegundo: 1.5, passo: 1 };
const desafioRelogio = { duracao: CICLO - 0.01, porSegundo: 1, passo: 1 };

const palco = montarPalco<Id>(document.body, {
  pagina: 'reproducao.html',
  titulo: 'Reprodução e puberdade',
  descricao: 'Esquemas de formas de reprodução, variedade em plantas, puberdade e ciclo menstrual',
  roteiro: {
    objetivo: 'Comparar reprodução assexuada e sexuada em diferentes seres e explicar as transformações da puberdade pela ação de hormônios coordenados pelo sistema nervoso.',
    perguntas: [
      'Por que os filhos da reprodução sexuada não são iguais aos pais nem entre si?',
      'Em que situação gerar clones é vantajoso? Quando é um risco?',
      'O que o cérebro tem a ver com as mudanças do corpo na puberdade?',
      'Por que comparar o próprio corpo com o dos colegas não faz sentido?',
    ],
    atividade: 'Abram uma caixa de perguntas anônimas sobre puberdade e respondam com linguagem científica. Combinem respeito: ninguém é obrigado a falar de si. Os desenhos são esquemas fora de escala; idades e alturas são medianas aproximadas. Dúvidas sobre o próprio corpo devem ser levadas à família e a profissionais de saúde (a Unidade Básica de Saúde atende adolescentes).',
  },
  abas: [
    { id: 'formas', rotulo: 'Formas', relogio: etapas, mostrar: [['etapa', 'Nome da etapa'], ['genes', 'Material genético']] },
    { id: 'variedade', rotulo: 'Variedade', relogio: doenca, mostrar: [['resistencia', 'Quem é resistente'], ['contagem', 'Contagem']] },
    { id: 'puberdade', rotulo: 'Puberdade', relogio: continuo, mostrar: [['mudancas', 'Mudanças'], ['hormonios', 'Cérebro e hormônios']] },
    { id: 'ciclo', rotulo: 'Ciclo', relogio: diasCiclo, mostrar: [['nomes', 'Nomes'], ['fase', 'Nome da fase'], ['grafico', 'Hormônios']] },
    { id: 'desafio', rotulo: 'Desafio', relogio: desafioRelogio },
  ],
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    abaAtual = aba;
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    ({ ser, mudanca, mae, perfil, idade } = inicial);
    novasPrevisoes();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo, relogio } = palco;

const fundo = svg('g');
const marcador = svg('g', { class: 'marcador' }, svg('circle', { r: 20 }));
mundo.append(fundo, marcador);
const mudarIdade = (v: number) => {
  idade = Math.min(18, Math.max(8, v));
  palco.atualizar();
};
const rotularMarcador = arrastavel(cena, marcador, {
  rotulo: 'Idade',
  aoArrastar: (p) => mudarIdade(idadeDoX(p.x)),
  aoMover: (dx, dy) => mudarIdade(idade + (dx || -dy) * 0.5),
});

const assistir = (fim: number) => {
  relogio.voltar();
  if (semMovimento()) relogio.irPara(fim);
  else relogio.tocar();
};

/* ---------- Formas ---------- */
const quem = escolha<Ser>('Ser vivo', 'ser', (Object.keys(SERES) as Ser[]).map((s) => [s, SERES[s].nome]), (v) => {
  ser = v;
  relogio.voltar();
});
const ficha = el('dl', { class: 'ficha-ser', 'aria-live': 'polite' });
palco.painel('formas').append(quem.grupo, ficha);
const poeForma = preverObservarExplicar('▶ Observar o morangueiro', () => {
  ser = 'morango';
  assistir(3);
});
const P_FORMA: Pergunta = { pergunta: 'A nova planta que nasce do estolão do morangueiro é…', opcoes: ['Geneticamente igual à planta-mãe', 'Uma mistura de duas plantas', 'Sempre de outra espécie'], certa: 0, explicacao: 'O estolão é parte da própria planta: a muda recebe o mesmo material genético (salvo mutações).' };
palco.rodape('formas').append(secao('Investigar: prever e observar', false, poeForma.caixa));

/* ---------- Variedade ---------- */
const amb = escolha<Mudanca>('Ambiente', 'mudanca', [['nenhuma', 'Sem mudança'], ['doenca', 'Doença nova']], (v) => {
  mudanca = v;
  relogio.voltar();
});
const caixaMae = el('input', { type: 'checkbox' });
caixaMae.addEventListener('change', () => {
  mae = caixaMae.checked;
  palco.atualizar();
});
palco.painel('variedade').append(amb.grupo,
  el('label', { class: 'opcao' }, caixaMae, el('span', {}, 'A planta-mãe das mudas é resistente')),
  el('p', { class: 'explicacao' }, 'É um modelo: na natureza, clones também podem variar por mutação, e filhos de reprodução sexuada podem ter proporções diferentes de resistentes.'));
const poeVar = preverObservarExplicar('▶ Soltar a doença', () => {
  mudanca = 'doenca';
  mae = false;
  assistir(2);
});
const P_VAR: Pergunta = { pergunta: 'A planta-mãe não é resistente a uma doença nova. O que deve acontecer?', opcoes: ['Os clones adoecem, mas parte dos filhos de sementes sobrevive', 'Os clones resistem melhor que os filhos de sementes', 'A doença não faz diferença'], certa: 0, explicacao: 'Clones repetem a característica da mãe. A reprodução sexuada mistura o material dos pais e produz variedade: alguns podem resistir e deixar descendentes.' };
palco.rodape('variedade').append(secao('Investigar: prever e observar', false, poeVar.caixa));

/* ---------- Puberdade ---------- */
const quemPub = escolha<Perfil>('Perfil', 'perfil', [['menina', 'Menina'], ['menino', 'Menino']], (v) => {
  perfil = v;
  palco.atualizar();
});
const ctrlIdade = deslizante('Idade', { min: 8, max: 18, passo: 0.5 }, (v) => `${String(v).replace('.', ',')} anos`, mudarIdade);
const notaPub = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.painel('puberdade').append(quemPub.grupo, ctrlIdade.caixa, notaPub,
  el('p', { class: 'observacao' }, 'Começar um pouco antes ou depois é comum. Antes dos 8 anos (meninas) ou 9 (meninos), ou sem nenhum sinal aos 13 (meninas) ou 14 (meninos), vale procurar um profissional de saúde.'));
const poePub = preverObservarExplicar('▶ Ver aos 12 anos', () => {
  perfil = 'menina';
  mudarIdade(12);
});
const P_PUB: Pergunta = { pergunta: 'Aos 12 anos, qual altura mediana costuma ser maior?', opcoes: ['A das meninas', 'A dos meninos', 'São sempre iguais'], certa: 0, explicacao: 'O estirão das meninas costuma começar antes (menina 151 cm, menino 149 cm, medianas). Depois os meninos passam por um estirão mais tardio e longo.' };
palco.rodape('puberdade').append(secao('Investigar: prever e observar', false, poePub.caixa));

/* ---------- Ciclo ---------- */
const notaCiclo = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.painel('ciclo').append(notaCiclo,
  el('p', { class: 'observacao' }, 'Modelo de 28 dias. Ciclos de adultas variam de cerca de 21 a 35 dias e são bastante irregulares nos primeiros anos; o dia da ovulação também muda.'));
const poeCiclo = preverObservarExplicar('▶ Ir até o dia 14', () => {
  relogio.irPara(13);
});
const P_CICLO: Pergunta = { pergunta: 'Num ciclo de 28 dias, o que costuma acontecer perto do dia 14?', opcoes: ['A ovulação: o ovário libera um ovócito', 'A menstruação começa', 'O endométrio desaparece'], certa: 0, explicacao: 'O pico do hormônio LH leva à ovulação. A menstruação marca o começo do ciclo, no dia 1.' };
palco.rodape('ciclo').append(secao('Investigar: prever e observar', false, poeCiclo.caixa));

function novasPrevisoes() {
  poeForma.definir(P_FORMA);
  poeVar.definir(P_VAR);
  poePub.definir(P_PUB);
  poeCiclo.definir(P_CICLO);
}

/* ---------- Desafios ---------- */
const ver = (v: typeof desafioVista) => () => {
  desafioVista = v;
  idade = 8;
  ser = 'bacteria';
  relogio.voltar();
};
const ctrlDesafio = deslizante('Idade', { min: 8, max: 18, passo: 0.5 }, (v) => `${String(v).replace('.', ',')} anos`, mudarIdade);
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Avance o ciclo (▶ ou passo) até o dia da ovulação deste modelo.', explicacao: 'No ciclo de 28 dias do modelo, é perto do dia 14.', conferir: () => diaDoCiclo(relogio.tempo) === 14, preparar: ver('ciclo') },
  { enunciado: 'Arraste a idade até aparecer a primeira menstruação no perfil de menina (idade típica).', explicacao: 'A menarca costuma ocorrer perto dos 12 anos, com grande variação.', conferir: () => perfil === 'menina' && idade >= 12 && idade < 13, preparar: () => { perfil = 'menina'; ver('puberdade')(); } },
  { enunciado: 'Qual glândula, comandada pelo hipotálamo, estimula ovários e testículos?', opcoes: ['Hipófise', 'Pâncreas', 'Fígado'], certa: 0, explicacao: 'O hipotálamo (no cérebro) sinaliza a hipófise, que libera hormônios que agem nos ovários e testículos.', preparar: ver('puberdade') },
  { enunciado: 'Que reprodução gera mais variedade entre os descendentes?', opcoes: ['Sexuada', 'Assexuada', 'As duas, igualmente'], certa: 0, explicacao: 'Na sexuada, cada descendente combina de um jeito o material de dois pais.', preparar: ver('formas') },
  { enunciado: 'O sapo põe muitos ovos na água. Por que isso é uma vantagem?', opcoes: ['Muitos se perdem, mas alguns sobrevivem', 'Cada filhote recebe mais cuidado', 'A casca dura protege da seca'], certa: 0, explicacao: 'Fecundação externa e pouco cuidado são compensados por muitos ovos.', preparar: () => { ver('formas')(); ser = 'sapo'; relogio.irPara(1); } },
]));
palco.painel('desafio').append(trilha.caixa, ctrlDesafio.caixa);

/* ---------- Desenho ---------- */
function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  const vista = aba === 'desafio' ? desafioVista : aba;
  // No desafio, o painel "Mostrar" não existe: a cena vem com os nomes.
  const ligados = aba === 'desafio' ? new Set(vista === 'puberdade' ? ['mudancas'] : vista === 'ciclo' ? ['nomes'] : ['etapa']) : mostrar;
  fundo.innerHTML = vista === 'formas' ? cenaFormas(ser, tempo, ligados)
    : vista === 'variedade' ? cenaVariedade(tempo, mudanca, mae, ligados)
      : vista === 'puberdade' ? cenaPuberdade(perfil, idade, tempo, ligados)
        : cenaCiclo(tempo, ligados);
  marcador.setAttribute('display', vista === 'puberdade' ? 'inline' : 'none');
  marcador.setAttribute('transform', `translate(${xDaIdade(idade)} 550)`);
  rotularMarcador(`Idade: ${idade} anos. Setas mudam a idade.`);

  quem.marcar(ser);
  const s = SERES[ser];
  const chave = `${ser}`;
  if (ficha.dataset.ser !== chave) {
    ficha.dataset.ser = chave;
    ficha.replaceChildren(...[['Processo', `${s.processo} (reprodução ${s.tipo})`], ['Fecundação', s.fecundacao], ['Desenvolvimento', s.desenvolvimento], ['Descendentes', s.filhotes], ['Adaptação', s.adaptacao]]
      .flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, b)]));
  }
  amb.marcar(mudanca);
  caixaMae.checked = mae;
  quemPub.marcar(perfil);
  ctrlIdade.definir(idade);
  ctrlDesafio.definir(idade);
  ctrlDesafio.caixa.hidden = desafioVista !== 'puberdade';
  const n = jaComecaram(perfil, idade).length;
  const textoPub = `O hipotálamo sinaliza a hipófise; os hormônios dela agem nos ${HORMONIO[perfil].glandula.toLowerCase()}, que liberam ${HORMONIO[perfil].hormonio}. ${n ? `Aos ${String(idade).replace('.', ',')} anos, ${n} mudanças do modelo já começaram.` : 'Nesta idade do modelo, as mudanças ainda não começaram.'} O cérebro também continua amadurecendo: emoções e decisões mudam.`;
  if (notaPub.textContent !== textoPub) notaPub.textContent = textoPub;
  const f = fase(diaDoCiclo(tempo));
  const textoCiclo = tempo > 0 || mostrar.has('fase') ? `${FASES[f].nome}: ${FASES[f].texto}` : 'Toque ▶ ou avance passo a passo para acompanhar o ovário e o útero.';
  if (notaCiclo.textContent !== textoCiclo) notaCiclo.textContent = textoCiclo;
}

novasPrevisoes();
palco.iniciar();
relogio.pausar();
