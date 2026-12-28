/** Probabilidade por frequência (7º ano): tampinha, sacola misteriosa, roleta e muitos grupos. */
import { animador, suave } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { pintar } from '../mat6/svg';
import { grupos, MAXIMO, P_TAMPINHA, sacola, serie } from './calculos';
import { cenaGrupos, cenaRoleta, cenaSacola, cenaTampinha } from './desenho';
import './estilo.css';

type Id = 'tampinha' | 'sacola' | 'roleta' | 'grupos' | 'desafio';
const inicial = () => ({ semente: 1, verdes: 2, n: 10, rodada: 0, palpite: 5, misterio: 1 });
let e = inicial();
let aba: Id = 'tampinha';

const relogio500 = { duracao: MAXIMO, porSegundo: 2, passo: 1 };
const abas: Aba<Id>[] = [
  { id: 'tampinha', rotulo: 'Tampinha', relogio: relogio500, mostrar: [['fracao', 'Conta da frequência']] },
  { id: 'sacola', rotulo: 'Sacola', relogio: relogio500, mostrar: [['fracao', 'Conta da frequência'], ['abrir', 'Abrir a sacola']] },
  { id: 'roleta', rotulo: 'Roleta', relogio: relogio500, mostrar: [['fracao', 'Conta da frequência'], ['teoria', 'Probabilidade teórica']] },
  { id: 'grupos', rotulo: 'Grupos', mostrar: [['valores', 'Valores'], ['faixa', 'Menor e maior']] },
  { id: 'desafio', rotulo: 'Desafio', relogio: relogio500 },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'probabilidade-frequencia.html',
  titulo: 'Probabilidade por frequência',
  descricao: 'Experimento aleatório repetido, com o gráfico da frequência dos resultados',
  roteiro: {
    objetivo: 'Estimar a probabilidade de um evento pela frequência em muitas repetições e perceber que mais repetições costumam dar estimativas mais estáveis.',
    perguntas: [
      'A tampinha tem dois lados. Isso basta para dizer que cada um tem 50% de chance?',
      'Por que a linha do gráfico balança muito no começo e pouco depois?',
      'Como descobrir o que há na sacola sem olhar dentro dela?',
      'Se dez grupos fazem o mesmo experimento, todos obtêm o mesmo número?',
    ],
    atividade: 'Cada grupo lança uma tampinha de garrafa 50 vezes e anota a frequência de cada posição. Depois a turma junta os resultados e compara a estimativa de cada grupo com a do total.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    anima.parar();
    aba = nova;
    if (nova === 'desafio') trilha.abrir();
    else novaPrevisao();
  },
  aoReiniciar: () => {
    anima.parar();
    e = inicial();
    novaPrevisao();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { mundo, relogio } = palco;
const fundo = svg('g');
mundo.append(fundo);

/** Acrescenta tentativas de uma vez, sem animar. */
let [desde, ate] = [0, 0];
/** Muitas tentativas de uma vez: a linha cresce à vista. Também desliza os pontos dos grupos. */
const anima = animador(() => {
  if (anima.ativo && aba !== 'grupos') relogio.irPara(Math.round(desde + (ate - desde) * anima.f));
  else palco.atualizar();
});
let valoresAntes: number[] = [];
function mais(quantas: number) {
  anima.parar();
  relogio.pausar();
  [desde, ate] = [Math.floor(relogio.tempo + 1e-6), Math.min(MAXIMO, Math.floor(relogio.tempo + 1e-6) + quantas)];
  if (ate - desde < 5) return relogio.irPara(ate);
  anima.tocar(quantas < 50 ? 1300 : 2400, () => relogio.irPara(ate));
}
const valoresDosGrupos = () => grupos(P_TAMPINHA, e.n, e.semente + e.rodada);
function trocarGrupos(mudar: () => void) { const antes = valoresDosGrupos(); mudar(); valoresAntes = antes; anima.tocar(1200); }
const botoesMais = () => el('div', { class: 'numeros' }, ...[1, 10, 100].map((q) => botao(`+${q}`, () => mais(q), 'opcional')));
const novaSerie = () => botao('Começar outra série', () => { anima.parar(); e.semente++; relogio.voltar(); palco.atualizar(); }, 'opcional');

/* ---------- Painéis ---------- */
palco.painel('tampinha').append(botoesMais(), novaSerie(), el('p', { class: 'explicacao' }, 'A tampinha deste modelo não é uma moeda: as duas posições podem não ter a mesma chance. Toque ▶ ou some lançamentos.'));

const ctrlPalpite = () => deslizante('Meu palpite: bolas vermelhas', { min: 0, max: 10 }, (v) => `${v} de 10`, (v) => { e.palpite = v; palco.atualizar(); });
const palpite = ctrlPalpite();
palco.painel('sacola').append(botoesMais(), palpite.caixa, botao('Outra sacola', () => { anima.parar(); e.misterio++; relogio.voltar(); palco.atualizar(); }, 'opcional'), el('p', { class: 'explicacao' }, 'Cada bola retirada volta para a sacola. Dê seu palpite antes de abrir.'));

const ctrlVerdes = deslizante('Fatias verdes (de 8)', { min: 1, max: 7 }, (v) => `${v}`, (v) => { anima.parar(); e.verdes = v; relogio.voltar(); palco.atualizar(); });
palco.painel('roleta').append(ctrlVerdes.caixa, botoesMais(), novaSerie());

const tamanhos = escolha<string>('Lançamentos por grupo', 'tamanho', [['10', '10'], ['50', '50'], ['200', '200'], ['1000', '1000']], (v) => trocarGrupos(() => { e.n = Number(v); }));
tamanhos.grupo.classList.add('tamanhos');
const repetir = () => trocarGrupos(() => { e.rodada++; });
palco.painel('grupos').append(tamanhos.grupo, botao('Repetir o experimento', repetir, 'observar'));

const previsoes = {
  tampinha: { botao: 'Lançar 300 e observar', fazer: () => mais(300), p: { pergunta: 'Depois de centenas de lançamentos desta tampinha, o que esperar?', opcoes: ['Só o experimento pode dizer', 'Exatamente metade para cada lado', 'Sempre o mesmo lado'], certa: 0, explicacao: 'A tampinha não é igual dos dois lados, então não há motivo para 50%. A frequência em muitas repetições é a estimativa: compare o valor do gráfico.' } },
  sacola: { botao: 'Retirar 100 e observar', fazer: () => mais(100), p: { pergunta: 'Para descobrir a composição da sacola sem abrir, o que dá mais segurança?', opcoes: ['Muitas retiradas, devolvendo a bola', 'Três retiradas', 'A cor da primeira bola'], certa: 0, explicacao: 'Com muitas retiradas, a fração de vermelhas tende a se aproximar da fração que existe na sacola. Poucas retiradas podem enganar.' } },
  roleta: { botao: 'Girar 200 e observar', fazer: () => { e.verdes = 2; relogio.voltar(); mais(200); }, p: { pergunta: 'Com 2 fatias verdes em 8, em 200 giros o verde deve sair…', opcoes: ['perto de 50 vezes', 'exatamente 50 vezes', 'perto de 100 vezes'], certa: 0, explicacao: '2/8 = 25%, e 25% de 200 é 50. O resultado fica perto, mas raramente é exato: é um experimento aleatório.' } },
  grupos: { botao: 'Fazer com 1000 e observar', fazer: () => trocarGrupos(() => { e.n = 1000; e.rodada++; }), p: { pergunta: 'Se cada grupo passar de 10 para 1000 lançamentos, os resultados dos grupos ficam…', opcoes: ['mais próximos uns dos outros', 'mais espalhados', 'exatamente iguais'], certa: 0, explicacao: 'Muitas repetições reduzem o efeito da sorte: as estimativas se juntam, sem ficarem idênticas. Ligue “Menor e maior” e compare com 10.' } },
};
const poes = (Object.keys(previsoes) as Array<keyof typeof previsoes>).map((id) => {
  const c = preverObservarExplicar(previsoes[id].botao, previsoes[id].fazer);
  palco.rodape(id).append(secao('Prever e observar', false, c.caixa));
  return { id, c };
});
function novaPrevisao() {
  for (const { id, c } of poes) c.definir(previsoes[id].p);
}

/* ---------- Desafios: na sacola misteriosa do desafio ---------- */
const palpiteD = ctrlPalpite();
const caixaD = el('div', { class: 'tela-painel' }, botoesMais(), palpiteD.caixa);
let comSacola = true;
let misterioD = 100;
const preparar = (usa: boolean) => () => {
  anima.parar();
  comSacola = usa;
  caixaD.hidden = !usa;
  if (usa) misterioD++;
  e.palpite = 0;
  relogio.voltar();
  palco.atualizar();
};
const perguntar = (enunciado: string, opcoes: string[], explicacao: string) => ({ enunciado, opcoes, certa: 0, explicacao, preparar: preparar(false) });
const descobrir = (enunciado: string) => ({
  enunciado,
  explicacao: 'A fração de vezes em que saiu vermelha, multiplicada por 10, dá a estimativa do número de bolas vermelhas.',
  conferir: () => relogio.tempo >= 100 && e.palpite === sacola(misterioD),
  preparar: preparar(true),
});
const trilha = trilhaDeDesafios(misturar([
  descobrir('faça pelo menos 100 retiradas e marque quantas das 10 bolas são vermelhas.'),
  descobrir('outra sacola! Descubra a composição (pelo menos 100 retiradas).'),
  perguntar('uma tampinha caiu de boca para cima 186 vezes em 300. A melhor estimativa dessa chance é…', ['62%', '50%', '18,6%'], '186 ÷ 300 = 0,62 = 62%.'),
  perguntar('em 500 retiradas de uma sacola com 10 bolas saíram 148 azuis. Quantas azuis há, provavelmente?', ['3', '7', '5'], '148 ÷ 500 é quase 30%, ou 3 em cada 10.'),
  perguntar('qual estimativa merece mais confiança?', ['a feita com 1000 repetições', 'a feita com 10 repetições', 'as duas, igualmente'], 'Com mais repetições, a frequência costuma variar menos.'),
  perguntar('um jogador lançou um dado 6 vezes e não saiu nenhum 6. Isso mostra que o dado é viciado?', ['Não: são poucas repetições', 'Sim: cada face devia sair uma vez', 'Sim: a chance do 6 é zero'], 'Em poucas repetições, ficar sem uma face é bem comum.'),
]));
palco.painel('desafio').append(trilha.caixa, caixaD);

/* ---------- Desenho ---------- */
function desenhar({ aba: atual, tempo, mostrar }: Quadro<Id>) {
  // Quem pede menos movimento vê só resultados completos.
  const t = semMovimento() ? Math.floor(tempo) : tempo;
  if (atual === 'tampinha') pintar(fundo, cenaTampinha(serie(P_TAMPINHA, MAXIMO, e.semente), t, mostrar));
  else if (atual === 'sacola') pintar(fundo, cenaSacola(sacola(e.misterio), serie(sacola(e.misterio) / 10, MAXIMO, e.misterio), t, mostrar));
  else if (atual === 'roleta') pintar(fundo, cenaRoleta(e.verdes, serie(e.verdes / 8, MAXIMO, e.semente + 7), t, mostrar));
  else if (atual === 'grupos') pintar(fundo, cenaGrupos(anima.ativo && valoresAntes.length ? valoresDosGrupos().map((v, i) => valoresAntes[i] + (v - valoresAntes[i]) * suave(anima.f)) : valoresDosGrupos(), e.n, mostrar));
  else {
    const v = sacola(misterioD);
    pintar(fundo, cenaSacola(v, serie(v / 10, MAXIMO, misterioD), comSacola ? t : 0, new Set(['fracao'])));
  }
  ctrlVerdes.definir(e.verdes);
  palpite.definir(e.palpite);
  palpiteD.definir(e.palpite);
  tamanhos.marcar(String(e.n));
}

novaPrevisao();
palco.iniciar();
relogio.pausar();
