/** Combustíveis e máquinas térmicas (7º ano). */
import { animador } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios, type Pergunta } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { COMBUSTIVEIS, co2Liberado, MAQUINAS, type Combustivel, type Maquina } from './calculos';
import { anoDeX, cenaCombustiveis, cenaHistoria, cenaMaquina, cenaQuatroTempos, DEFS, marcoAtual, xAno } from './desenho';
import './estilo.css';

type Id = 'maquinas' | 'motor' | 'combustiveis' | 'historia' | 'desafio';
const inicial = () => ({ maquina: 'newcomen' as Maquina, a: 'gasolina' as Combustivel, b: 'etanol' as Combustivel, mj: 400, ano: 1712 });
let s = inicial();
let abaAtual: Id = 'maquinas';

const continuo = { duracao: 3600, porSegundo: 1, passo: 0.25 };
const abas: Aba<Id>[] = [
  { id: 'maquinas', rotulo: 'Máquinas', relogio: continuo, mostrar: [['energia', 'Fluxo de energia']] },
  { id: 'motor', rotulo: 'Quatro tempos', relogio: { duracao: 3600, porSegundo: 1, passo: 0.5 }, mostrar: [['nomes', 'Nomes das peças'], ['tempo', 'Nome do tempo']] },
  { id: 'combustiveis', rotulo: 'Combustíveis', mostrar: [['massa', 'Massa gasta'], ['co2', 'CO₂ da queima'], ['renovavel', 'Renovável?']] },
  { id: 'historia', rotulo: 'História', relogio: continuo },
  { id: 'desafio', rotulo: 'Desafios', mostrar: [['massa', 'Massa gasta'], ['co2', 'CO₂ da queima'], ['renovavel', 'Renovável?']] },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'maquinas-termicas.html',
  titulo: 'Máquinas térmicas e combustíveis',
  descricao: 'Máquina a vapor, motor de quatro tempos, combustíveis e linha do tempo',
  roteiro: {
    objetivo: 'Discutir o uso de máquinas térmicas e combustíveis ao longo do tempo, avaliando avanços, custos e problemas socioambientais.',
    perguntas: [
      'Se a energia não desaparece, para onde vai a parte que a máquina não aproveita?',
      'Em qual dos quatro tempos o motor realmente empurra o eixo?',
      'Que critérios, além do CO₂ da queima, importam ao escolher um combustível?',
      'Quem ganhou e quem perdeu com a máquina a vapor?',
    ],
    atividade: 'Cada grupo defende um combustível num debate (preço, origem, poluição, disponibilidade no Brasil, impacto no ambiente e no trabalho). Ao final, a turma monta uma tabela de vantagens e problemas. Simplificações: rendimentos e energias são valores típicos arredondados; o CO₂ mostrado é só o da queima, sem o ciclo de vida (plantio, extração, refino, transporte).',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    parar();
    abaAtual = aba;
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    parar();
    s = inicial();
    for (const p of previsoes) p();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
/** Os dois combustíveis queimando ao mesmo tempo. */
const anima = animador(() => palco.atualizar());
let queimou = false;
function parar() { queimou = false; anima.parar(); }
const defs = svg('defs');
defs.innerHTML = DEFS;
cena.prepend(defs);
const desenhoMundo = svg('g');
mundo.append(desenhoMundo);

const texto = () => el('p', { class: 'explicacao' });
const dizer = (alvo: HTMLElement, t: string) => {
  if (alvo.textContent !== t) alvo.textContent = t;
};
const n1 = (v: number) => v.toFixed(1).replace('.', ',');

/* ---------- Máquinas ---------- */
const escMaquina = escolha<Maquina>('Máquina', 'maquina', Object.entries(MAQUINAS).map(([id, m]) => [id as Maquina, m.nome]), (v) => {
  s.maquina = v;
  palco.atualizar();
});
const usoMaquina = texto();
palco.painel('maquinas').append(escMaquina.grupo, usoMaquina);

/* ---------- Motor ---------- */
const explicaTempo = texto();
const FASES = [
  'Admissão: a válvula de entrada abre e o pistão desce, puxando ar com combustível (nos motores a gasolina ou etanol).',
  'Compressão: válvulas fechadas, o pistão sobe e aperta a mistura, que esquenta.',
  'Explosão: a vela solta uma faísca, os gases se expandem e empurram o pistão. É o único tempo que entrega energia.',
  'Escape: a válvula de saída abre e o pistão sobe, expulsando os gases.',
];
palco.painel('motor').append(el('p', { class: 'observacao' }, 'Use a velocidade lenta ou o botão de avançar um passo para ver cada tempo.'));
palco.rodape('motor').append(explicaTempo);

/* ---------- Combustíveis ---------- */
const itens = Object.entries(COMBUSTIVEIS).map(([id, c]) => [id as Combustivel, c.nome] as [Combustivel, string]);
function comparador(sufixo: string) {
  const a = escolha<Combustivel>('Combustível 1', `comb-a${sufixo}`, itens, (v) => {
    s.a = v;
    parar();
    palco.atualizar();
  });
  const b = escolha<Combustivel>('Combustível 2', `comb-b${sufixo}`, itens, (v) => {
    s.b = v;
    parar();
    palco.atualizar();
  });
  return { nos: [a.grupo, b.grupo], marcar: () => { a.marcar(s.a); b.marcar(s.b); } };
}
const comp = comparador('');
const compDesafio = comparador('-d');
const ctrlMj = deslizante('Energia necessária', { min: 100, max: 1000, passo: 100 }, (v) => `${v} MJ`, (v) => {
  s.mj = v;
  parar();
  palco.atualizar();
});
const origem = texto();
palco.painel('combustiveis').append(botao('Queimar os dois', () => { parar(); queimou = true; anima.tocar(5000); }), ...comp.nos, ctrlMj.caixa, el('p', { class: 'observacao' }, '400 MJ é mais ou menos a energia de um tanque pequeno de moto (cerca de 9 kg de gasolina).'));
palco.rodape('combustiveis').append(origem);

/* ---------- História ---------- */
const moverAno = (ano: number) => {
  s.ano = Math.max(1700, Math.min(2030, ano));
  palco.atualizar();
};
const ctrlAno = deslizante('Ano', { min: 1700, max: 2030 }, String, moverAno);
const marco = texto();
palco.painel('historia').append(ctrlAno.caixa, marco);
const marcador = svg('g', {}, svg('path', { d: 'M0 6L-22 46H22z', fill: '#c92a2a', stroke: '#fff', 'stroke-width': 3 }), svg('circle', { cy: 36, r: 26, fill: '#fff', 'fill-opacity': 0.001 }));
const rotularMarcador = arrastavel(cena, marcador, { rotulo: 'Ano na linha do tempo', aoArrastar: (p) => moverAno(anoDeX(p.x)), aoMover: (dx, dy) => moverAno(s.ano + (dx || -dy) * 5) });
mundo.append(marcador);

/* ---------- Prever, observar, explicar ---------- */
function previsao(aba: Id, pergunta: Pergunta, preparar: () => void) {
  const poe = preverObservarExplicar('▶ Observar', () => {
    preparar();
    palco.atualizar();
    const caixas = [...document.querySelectorAll<HTMLInputElement>('.tela-mostrar input')];
    for (const c of caixas) if (!c.checked) c.click();
  });
  poe.definir(pergunta);
  palco.rodape(aba).append(secao('Investigar: prever e observar', false, poe.caixa));
  return () => poe.definir(pergunta);
}
const previsoes = [
  previsao('maquinas', { pergunta: 'De cada 100 unidades de energia do carvão, quantas a máquina de Newcomen transformava em trabalho útil?', opcoes: ['Cerca de 1', 'Cerca de 50', 'Cerca de 90'], certa: 0, explicacao: 'Quase tudo virava calor desperdiçado. Melhorar o rendimento significa gastar menos combustível.' },
    () => (s.maquina = 'newcomen')),
  previsao('combustiveis', { pergunta: 'Para a mesma energia, gasta-se mais quilogramas de gasolina ou de etanol?', opcoes: ['De etanol', 'De gasolina', 'A mesma massa'], certa: 0, explicacao: 'O etanol fornece menos energia por quilograma. Em compensação, vem da cana, que retira CO₂ do ar ao crescer.' },
    () => Object.assign(s, { a: 'gasolina', b: 'etanol', mj: 400 })),
];

/* ---------- Desafios ---------- */
const montar = (extra: Partial<ReturnType<typeof inicial>>) => () => {
  s = { ...inicial(), a: 'carvao', b: 'lenha', ...extra };
  palco.atualizar();
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Coloque no combustível 1 um renovável e no 2 um não renovável que solte menos CO₂ na queima que o carvão. Ligue o “Mostrar” para conferir.', explicacao: 'Renováveis: lenha (com replantio) e etanol. Gás natural, gasolina e diesel soltam menos que o carvão, mas não são renováveis.', preparar: montar({ a: 'carvao', b: 'lenha' }), conferir: () => COMBUSTIVEIS[s.a].renovavel && !COMBUSTIVEIS[s.b].renovavel && co2Liberado(s.b, 100) < co2Liberado('carvao', 100) },
  { enunciado: 'Escolha dois combustíveis que precisem de menos de 10 kg cada para fornecer 400 MJ.', explicacao: 'Gasolina, diesel, gás natural e hidrogênio concentram mais energia por quilograma.', preparar: montar({ a: 'lenha', b: 'etanol' }), conferir: () => s.a !== s.b && 400 / COMBUSTIVEIS[s.a].pci < 10 && 400 / COMBUSTIVEIS[s.b].pci < 10 },
  { enunciado: 'Em qual tempo do motor os gases empurram o pistão com força?', opcoes: ['Explosão', 'Compressão', 'Escape'], certa: 0, explicacao: 'Os outros três tempos usam o embalo do eixo (e dos outros cilindros).' },
  { enunciado: 'Qual foi um problema social ligado às primeiras fábricas a vapor?', opcoes: ['Jornadas longas, inclusive de crianças', 'Falta total de empregos nas cidades', 'Fim do uso de carvão'], certa: 0, explicacao: 'A produção cresceu, mas com jornadas exaustivas, trabalho infantil e cidades poluídas.' },
  { enunciado: 'Por que o hidrogênio nem sempre é um combustível limpo?', opcoes: ['Depende de como é produzido', 'Porque solta muito CO₂ ao queimar', 'Porque é um combustível fóssil sólido'], certa: 0, explicacao: 'Na queima forma água, mas produzi-lo a partir de gás natural libera CO₂.' },
]));
palco.painel('desafio').append(trilha.caixa, ...compDesafio.nos);

/* ---------- Desenho ---------- */
function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  desenhoMundo.innerHTML = aba === 'maquinas' ? cenaMaquina({ maquina: s.maquina, tempo, mostrar })
    : aba === 'motor' ? cenaQuatroTempos({ tempo, mostrar })
      : aba === 'historia' ? cenaHistoria({ ano: s.ano, tempo })
        : cenaCombustiveis({ a: s.a, b: s.b, mj: s.mj, mostrar, queima: queimou && aba === 'combustiveis' ? anima.f : 0 });
  marcador.setAttribute('display', aba === 'historia' ? 'inline' : 'none');
  marcador.setAttribute('transform', `translate(${xAno(s.ano)} 448)`);
  rotularMarcador(`Ano na linha do tempo: ${s.ano}. Setas andam de 5 em 5 anos.`);
  escMaquina.marcar(s.maquina);
  dizer(usoMaquina, `Para que servia ou serve: ${MAQUINAS[s.maquina].uso}`);
  dizer(explicaTempo, FASES[Math.floor(tempo % 4)]);
  comp.marcar();
  compDesafio.marcar();
  ctrlMj.definir(s.mj);
  dizer(origem, `${COMBUSTIVEIS[s.a].nome}: ${COMBUSTIVEIS[s.a].origem} ${COMBUSTIVEIS[s.b].nome}: ${COMBUSTIVEIS[s.b].origem}${mostrar.has('massa') ? ` Para ${s.mj} MJ: ${n1(s.mj / COMBUSTIVEIS[s.a].pci)} kg e ${n1(s.mj / COMBUSTIVEIS[s.b].pci)} kg.` : ''}`);
  ctrlAno.definir(s.ano);
  dizer(marco, marcoAtual(s.ano)?.[2] ?? 'O trabalho dependia de músculos, rodas d’água, moinhos e velas.');
}

palco.iniciar();
palco.relogio.pausar();
