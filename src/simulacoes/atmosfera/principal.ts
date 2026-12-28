/** Ar, efeito estufa e camada de ozônio (7º ano). */
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { deslizante, preverObservarExplicar, trilhaDeDesafios, type Pergunta } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { ACOES, co2NoAno, CO2_HOJE, CO2_PRE, EVENTOS, ozonio, temperatura, uvb, type Acao, type Evento } from './calculos';
import { cenaAr, cenaEstufa, cenaFuturo, cenaOzonio } from './desenho';
import './estilo.css';

type Id = 'ar' | 'estufa' | 'solucoes' | 'ozonio' | 'desafio';
const inicial = () => ({ evento: 'limpo' as Evento, co2: CO2_PRE, estufa: true, acoes: new Set<Acao>(), montreal: true });
let s = inicial();
let abaAtual: Id = 'ar';

const continuo = { duracao: 3600, porSegundo: 1, passo: 0.5 };
const abas: Aba<Id>[] = [
  { id: 'ar', rotulo: 'O ar', relogio: continuo, mostrar: [['composicao', 'Composição (%)']] },
  { id: 'estufa', rotulo: 'Efeito estufa', relogio: continuo, mostrar: [['legenda', 'Legenda'], ['temperatura', 'Temperatura']] },
  { id: 'solucoes', rotulo: 'Soluções', relogio: { duracao: 75, porSegundo: 10, passo: 5 }, mostrar: [['temperatura', 'Temperatura']] },
  { id: 'ozonio', rotulo: 'Ozônio', relogio: { duracao: 100, porSegundo: 6, passo: 5 }, mostrar: [['nomes', 'Nomes'], ['valores', 'Valores']] },
  { id: 'desafio', rotulo: 'Desafios', relogio: continuo, mostrar: [['legenda', 'Legenda'], ['temperatura', 'Temperatura']] },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'atmosfera.html',
  titulo: 'Ar, efeito estufa e ozônio',
  descricao: 'Moléculas do ar, efeito estufa, cenários de CO₂ e camada de ozônio',
  roteiro: {
    objetivo: 'Reconhecer o ar como mistura, explicar o efeito estufa natural e o seu aumento por ações humanas, propor soluções e justificar a importância da camada de ozônio.',
    perguntas: [
      'Qual é o gás mais abundante no ar que respiramos?',
      'Como seria a Terra sem nenhum efeito estufa? O efeito estufa é bom ou ruim?',
      'Uma única ação basta para estabilizar o CO₂? Quais dependem de cada pessoa e quais de governos e empresas?',
      'O que o Protocolo de Montreal mostra sobre acordos entre países?',
    ],
    atividade: 'Grupos escolhem uma proposta para reduzir gases de efeito estufa na escola ou no bairro, estimam quem precisa participar e apresentam como acompanhar o resultado. Cuidado com a confusão comum: o buraco na camada de ozônio não é a causa do aquecimento global. Simplificações: poucas moléculas representam muitas; temperatura de equilíbrio com cerca de 3 °C a cada vez que o CO₂ dobra (o planeta demora a chegar lá); outros gases estufa (vapor de água, metano) não aparecem separados; os cenários até 2100 e a curva do ozônio são ilustrativos, não previsões.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    abaAtual = aba;
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    s = inicial();
    for (const p of previsoes) p();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { mundo } = palco;
const desenhoMundo = svg('g');
mundo.append(desenhoMundo);

const nota = () => el('p', { class: 'medida', 'aria-live': 'polite' });
const dizer = (alvo: HTMLElement, t: string) => {
  if (alvo.textContent !== t) alvo.textContent = t;
};

/* ---------- O ar ---------- */
const escEvento = escolha<Evento>('Situação', 'evento', Object.entries(EVENTOS).map(([id, e]) => [id as Evento, e.nome]), (v) => {
  s.evento = v;
  palco.atualizar();
});
const textoEvento = el('p', { class: 'explicacao' });
palco.painel('ar').append(escEvento.grupo);
palco.rodape('ar').append(textoEvento);

/* ---------- Efeito estufa ---------- */
function controlesEstufa() {
  const co2 = deslizante('CO₂', { min: 140, max: 1120, passo: 5 }, (v) => `${v} ppm${v === CO2_PRE ? ' (antes da indústria)' : v === CO2_HOJE ? ' (hoje)' : ''}`, (v) => {
    s.co2 = v;
    palco.atualizar();
  });
  const caixa = el('input', { type: 'checkbox' });
  caixa.addEventListener('change', () => {
    s.estufa = caixa.checked;
    palco.atualizar();
  });
  return { nos: [el('label', { class: 'opcao' }, caixa, el('span', {}, 'Há gases de efeito estufa')), co2.caixa], marcar: () => { co2.definir(s.co2); caixa.checked = s.estufa; } };
}
const estufaLivre = controlesEstufa();
const estufaDesafio = controlesEstufa();
const leituraEstufa = nota();
palco.painel('estufa').append(...estufaLivre.nos, leituraEstufa);

/* ---------- Soluções ---------- */
const caixasAcoes = Object.entries(ACOES).map(([id, a]) => {
  const c = el('input', { type: 'checkbox' });
  c.addEventListener('change', () => {
    if (c.checked) s.acoes.add(id as Acao);
    else s.acoes.delete(id as Acao);
    palco.relogio.voltar();
  });
  return { id: id as Acao, c, rotulo: el('label', { class: 'opcao' }, c, el('span', {}, a.nome)) };
});
const leituraFuturo = nota();
palco.painel('solucoes').append(el('fieldset', {}, el('legend', {}, 'Ações a partir de 2025'), ...caixasAcoes.map((a) => a.rotulo)), leituraFuturo);

/* ---------- Ozônio ---------- */
const escMontreal = escolha<'com' | 'sem'>('Os países…', 'montreal', [['com', 'assinaram o Protocolo de Montreal (1987)'], ['sem', 'continuaram a usar CFC (hipótese)']], (v) => {
  s.montreal = v === 'com';
  palco.relogio.voltar();
});
const leituraOzonio = nota();
palco.painel('ozonio').append(escMontreal.grupo, leituraOzonio);
palco.rodape('ozonio').append(el('p', { class: 'explicacao' }, 'Os CFCs, antes usados em sprays e geladeiras, liberam na estratosfera átomos de cloro que destroem ozônio. A perda é maior sobre a Antártida (o “buraco”). O ozônio perto do chão, ao contrário, é um poluente. Proteja-se do Sol: sombra, chapéu, roupa e protetor solar.'));

/* ---------- Prever, observar, explicar ---------- */
function previsao(aba: Id, pergunta: Pergunta, preparar: () => void) {
  const poe = preverObservarExplicar('▶ Observar', () => {
    preparar();
    palco.relogio.voltar();
    for (const c of document.querySelectorAll<HTMLInputElement>('.tela-mostrar input')) if (!c.checked) c.click();
    // Quem pede menos movimento vê o fim direto; nas cenas sem fim, a cena fica parada.
    if (!semMovimento()) palco.relogio.tocar();
    else if (palco.relogio.duracao < 3600) palco.relogio.irPara(palco.relogio.duracao);
  });
  poe.definir(pergunta);
  palco.rodape(aba).append(secao('Investigar: prever e observar', false, poe.caixa));
  return () => poe.definir(pergunta);
}
const previsoes = [
  previsao('ar', { pergunta: 'Qual gás aparece em maior quantidade no ar?', opcoes: ['Nitrogênio', 'Oxigênio', 'Gás carbônico'], certa: 0, explicacao: 'Cerca de 78% do ar seco é nitrogênio; o oxigênio é cerca de 21%, e o CO₂ só 0,04%.' },
    () => (s.evento = 'limpo')),
  previsao('estufa', { pergunta: 'Sem nenhum gás de efeito estufa, a temperatura média da Terra seria…', opcoes: ['bem abaixo de 0 °C', 'igual à de hoje', 'muito mais alta'], certa: 0, explicacao: 'Cerca de −18 °C. O efeito estufa natural permite água líquida e vida como conhecemos. O problema é o excesso causado pelas ações humanas.' },
    () => (s.estufa = false)),
  previsao('ozonio', { pergunta: 'Sem o acordo para abandonar os CFCs, o que chegaria mais ao chão?', opcoes: ['Radiação ultravioleta', 'Oxigênio', 'Luz infravermelha'], certa: 0, explicacao: 'O ozônio absorve a maior parte da radiação UV-B, que causa queimaduras, câncer de pele, problemas nos olhos e danos a plantas e ao plâncton.' },
    () => (s.montreal = false)),
];

/* ---------- Desafios ---------- */
const montar = (co2: number, estufa: boolean) => () => {
  s = { ...inicial(), co2, estufa };
  palco.atualizar();
};
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'A Terra está congelada no desenho. Faça a média voltar a ficar entre 13 °C e 15 °C. Ligue “Temperatura” no Mostrar.', explicacao: 'Os gases de efeito estufa são necessários; perto de 280 ppm, a média era de cerca de 14 °C.', preparar: montar(280, false), conferir: () => temperatura(s.co2, s.estufa) >= 13 && temperatura(s.co2, s.estufa) <= 15 },
  { enunciado: 'Ajuste o CO₂ para o dobro do valor de antes das fábricas.', explicacao: '2 × 280 = 560 ppm: cerca de 3 °C a mais no equilíbrio, o bastante para mudar chuvas, geleiras e o nível do mar.', preparar: montar(280, true), conferir: () => s.estufa && Math.abs(s.co2 - 560) <= 5 },
  { enunciado: 'Qual destas é uma causa do aumento do efeito estufa?', opcoes: ['Queimadas e desmatamento', 'O buraco na camada de ozônio', 'O uso de energia solar'], certa: 0, explicacao: 'Queimar e derrubar florestas solta carbono. O buraco no ozônio é outro problema.', preparar: montar(425, true) },
  { enunciado: 'O que mais fortalece a recuperação da camada de ozônio?', opcoes: ['Não usar nem liberar substâncias como os CFCs', 'Plantar árvores na praia', 'Usar menos água no banho'], certa: 0, explicacao: 'O ozônio se refaz naturalmente, desde que as substâncias destruidoras deixem de ser lançadas.', preparar: montar(425, true) },
  { enunciado: 'O ar é uma substância pura?', opcoes: ['Não, é uma mistura de gases', 'Sim, é só oxigênio', 'Sim, é só nitrogênio'], certa: 0, explicacao: 'Os gases podem ser separados (por exemplo, resfriando o ar até virar líquido), o que mostra que é uma mistura.', preparar: montar(425, true) },
]));
palco.painel('desafio').append(trilha.caixa, ...estufaDesafio.nos);

/* ---------- Desenho ---------- */
function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  if (aba === 'ar') desenhoMundo.innerHTML = cenaAr({ evento: s.evento, tempo, mostrar });
  else if (aba === 'estufa' || aba === 'desafio') desenhoMundo.innerHTML = cenaEstufa({ co2: s.co2, estufa: s.estufa, temp: temperatura(s.co2, s.estufa), tempo, mostrar });
  else if (aba === 'solucoes') {
    const ano = 2025 + Math.floor(tempo);
    const co2 = co2NoAno(ano, s.acoes);
    desenhoMundo.innerHTML = cenaFuturo({ ano, co2, temp: temperatura(co2), serie: Array.from({ length: 16 }, (_, i) => co2NoAno(2025 + i * 5, s.acoes)), mostrar, acoes: s.acoes, tempo });
    dizer(leituraFuturo, tempo === 0 ? 'Escolha as ações e toque ▶.' : `${ano}: ${co2} ppm de CO₂.`);
  } else {
    const ano = 1970 + Math.floor(tempo);
    const o3 = ozonio(ano, s.montreal);
    desenhoMundo.innerHTML = cenaOzonio({ ano, o3, uv: uvb(o3), tempo: tempo / 4, mostrar });
    dizer(leituraOzonio, tempo === 0 ? 'Toque ▶ para os anos passarem, de 1970 a 2070.' : `Ano ${ano}.`);
  }
  escEvento.marcar(s.evento);
  dizer(textoEvento, EVENTOS[s.evento].texto);
  estufaLivre.marcar();
  estufaDesafio.marcar();
  dizer(leituraEstufa, mostrar.has('temperatura') ? `Temperatura média de equilíbrio: ${temperatura(s.co2, s.estufa).toFixed(1).replace('.', ',')} °C.` : 'Toque ▶ e acompanhe os raios.');
  for (const a of caixasAcoes) a.c.checked = s.acoes.has(a.id);
  escMontreal.marcar(s.montreal ? 'com' : 'sem');
}

palco.iniciar();
palco.relogio.pausar();
