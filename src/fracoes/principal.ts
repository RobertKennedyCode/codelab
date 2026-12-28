/**
 * Simulação de Frações (EF06MA07), com três atividades:
 * repartir pizzas, comparar frações e o desafio da pizzaria.
 */
import { el } from '../base/dom';
import { preservandoFoco } from '../base/foco';
import { criarEstado } from '../base/estado';
import { acomodar } from '../base/layout';
import { montarMoldura } from '../base/moldura';
import { avatar, NOMES } from './amigos';
import { botao, escolha } from '../base/controles';
import { confete, semMovimento } from '../base/efeitos';
import { limparVoos, voar } from './animacao';
import {
  comparar,
  denominadorComum,
  distribuir,
  FATIAS_PIZZA,
  divisao,
  entregaCerta,
  limitar,
  limitarCortes,
  limitarPartilha,
  palpites,
  partilhar,
  PEDIDOS,
  simplificar,
  type Fracao,
  type Partilha,
} from './calculos';
import {
  bandeja,
  barra,
  cardapio,
  fatia,
  quadradinho,
  quadradinhoVazio,
  SABORES,
  vazio,
  type Alimento,
  type Sabor,
} from './comida';
import { retaNumerica } from './reta';
import './fracoes.css';

type Modo = 'pizza' | 'comparar' | 'desafio';

const estado = criarEstado({
  modo: 'pizza' as Modo,
  partilha: { pizzas: 3, amigos: 4 } as Partilha,
  sabor: 'calabresa' as Sabor,
  alimento: 'pizza' as Alimento,
  cortes: 1,
  fatias: 8,
  servido: false,
  palpite: null as number | null,
  passo: 0,
  a: { num: 1, den: 2 } as Fracao,
  b: { num: 2, den: 4 } as Fracao,
  forma: 'pizza' as Alimento,
  pedido: 0,
  entregue: false,
});

/** Reiniciar volta os valores ao começo, sem tirar a turma da atividade aberta. */
function reiniciar() {
  const { modo } = estado.ler();
  estado.reiniciar();
  estado.mudar({ modo });
}

/** Mudou a mesa: a turma volta a prever. */
const novaMesa = { servido: false, palpite: null, passo: 0 };

const { palco, controles, abas: barraAbas } = montarMoldura(document.body, {
  titulo: 'Pizzaria das Frações',
  aoReiniciar: reiniciar,
  bncc: {
    etapa: 'Ensino Fundamental',
    ano: '6º ano',
    componente: 'Matemática',
    unidadeTematica: 'Números',
    objeto:
      'Frações: significados (parte/todo, quociente), equivalência, comparação, adição e subtração; cálculo da fração de um número natural; adição e subtração de frações',
    habilidades: [
      {
        codigo: 'EF06MA07',
        texto:
          'Compreender, comparar e ordenar frações associadas às ideias de partes de inteiros e resultado de divisão, identificando frações equivalentes.',
      },
    ],
  },
  roteiro: {
    objetivo: 'Entender a fração como parte de um inteiro e como divisão, comparar frações e reconhecer equivalentes.',
    perguntas: [
      'Antes de servir: se 3 pizzas são repartidas entre 4 amigos, quanto cada um recebe?',
      'E se chegar mais um amigo, a parte de cada um aumenta ou diminui?',
      'As frações 1/2 e 2/4 representam a mesma quantidade? Por quê?',
      'O que acontece com o tamanho de cada parte quando o denominador aumenta?',
    ],
    atividade:
      'Em duplas: façam uma previsão no caderno, sirvam a pizza e confiram. Depois joguem o Desafio e expliquem cada entrega à turma.',
  },
});

/* ---------- Peças de interface ---------- */

const escrita = ({ num, den }: Fracao) =>
  el(
    'span',
    { class: 'fracao', role: 'img', 'aria-label': `${num} sobre ${den}` },
    el('span', {}, String(num)),
    el('span', {}, String(den)),
  );

function linhaDePasso(rotulo: string, alvo: string, saida: HTMLOutputElement, mudar: (variacao: number) => void) {
  const passo = (variacao: number) => {
    const b = botao(variacao > 0 ? '+' : '−', () => mudar(variacao));
    b.setAttribute('aria-label', `${variacao > 0 ? 'Aumentar' : 'Diminuir'} ${alvo}`);
    return b;
  };
  return el('div', { class: 'passo' }, el('span', {}, rotulo), passo(-1), saida, passo(1));
}

/* ---------- Estrutura da tela ---------- */

const abas = escolha<Modo>(
  'Atividade',
  'abas',
  [['pizza', 'Repartir'], ['comparar', 'Comparar'], ['desafio', 'Desafio']],
  (modo) => estado.mudar({ modo }),
);
barraAbas.append(abas.grupo);

const telas = { pizza: el('div'), comparar: el('div', { class: 'comparar' }), desafio: el('div') };
const paineis = { pizza: el('div'), comparar: el('div'), desafio: el('div') };
palco.append(...Object.values(telas));
controles.append(...Object.values(paineis));

/* ---------- Atividade 1: repartir pizzas ---------- */

const forno = el('div', { class: 'forno' });
const mesa = el('ul', { class: 'mesa' });
const conta = el('div', { class: 'resultado', 'aria-live': 'polite' });
const etapas = el('ol', { class: 'etapas' }, el('li', {}, '1. Prever'), el('li', {}, '2. Servir'), el('li', {}, '3. Explicar'));
const previsao = el('div', { class: 'previsao' });
const explicacao = el('div', { class: 'explicacao' });
const lugarDaPergunta = el('div');
telas.pizza.append(lugarDaPergunta, forno, mesa, conta, explicacao);

const valoresPizza = { pizzas: el('output'), amigos: el('output') };
const grupoPartilha = el('fieldset', {}, el('legend', {}, 'Na mesa'));
for (const [parte, rotulo] of [['pizzas', 'Inteiros'], ['amigos', 'Amigos']] as const) {
  grupoPartilha.append(
    linhaDePasso(rotulo, `número de ${rotulo.toLowerCase()}`, valoresPizza[parte], (variacao) => {
      const { partilha, cortes } = estado.ler();
      const nova = limitarPartilha({ ...partilha, [parte]: partilha[parte] + variacao });
      estado.mudar({ ...novaMesa, partilha: nova, cortes: limitarCortes(cortes, nova.amigos) });
    }),
  );
}
const saidaCortes = el('output');
const passoCortes = linhaDePasso('Pedaços', 'número de pedaços por inteiro', saidaCortes, (variacao) => {
  const { partilha, cortes } = estado.ler();
  estado.mudar({ ...novaMesa, cortes: limitarCortes(cortes + variacao, partilha.amigos) });
});
grupoPartilha.append(passoCortes);
const fatiasDaPizza = escolha<string>(
  'Pedaços por pizza',
  'fatias',
  FATIAS_PIZZA.map((n) => [String(n), String(n)]),
  (n) => estado.mudar({ ...novaMesa, fatias: Number(n) }),
);
const alimentos = escolha<Alimento>(
  'O que repartir',
  'alimento',
  [['pizza', 'Pizza'], ['chocolate', 'Chocolate']],
  (alimento) => estado.mudar({ ...novaMesa, alimento }),
);
const sabores = escolha<Sabor>('Sabor', 'sabor', SABORES, (sabor) => estado.mudar({ sabor }));
const servir = botao('Servir os pedaços', () => void servirFatias(), 'grande');
const maisOpcoes = el('details', {}, el('summary', {}, 'Mais opções'), sabores.grupo);
paineis.pizza.append(servir, alimentos.grupo, grupoPartilha, fatiasDaPizza.grupo, maisOpcoes);
acomodar(lugarDaPergunta, paineis.pizza, etapas, previsao);

let servindo = 0; // muda quando um serviço em andamento deve ser abandonado

/** Elementos dos pedaços nas bandejas, para tirar de lá os que saem voando. */
let noForno: SVGElement[] = [];

/** Pedaços em cada inteiro: a pizza tem cortes fixos; o chocolate acompanha os amigos. */
const pedacosPorInteiro = () => {
  const { alimento, fatias, cortes, partilha } = estado.ler();
  return alimento === 'pizza' ? fatias : partilha.amigos * cortes;
};

async function servirFatias() {
  const { partilha, sabor, servido, alimento } = estado.ler();
  if (servido) return estado.mudar(novaMesa);
  if (!semMovimento()) {
    const vez = ++servindo;
    const tinhaFoco = document.activeElement === servir;
    servir.disabled = true;
    const comida = cardapio(alimento, sabor);
    const total = pedacosPorInteiro();
    const { cada } = distribuir(partilha, total);
    const inteiros = [...forno.querySelectorAll('svg')];
    const voos: Promise<void>[] = [];
    mesa.querySelectorAll('li').forEach((lugar, amigo) => {
      const pratos = lugar.querySelectorAll('.pratos svg');
      for (let j = 0; j < cada; j++) {
        const g = amigo * cada + j; // posição do pedaço contando todos os inteiros
        const i = g % total;
        voos.push(
          voar({
            pedaco: comida.pedaco(i, total),
            origem: inteiros[Math.floor(g / total)],
            destino: pratos[Math.floor(j / total)],
            caixa: comida.caixa,
            ajuste: comida.mover(i, j % total, total),
            atraso: Math.floor(g / total) * 250 + amigo * 90 + (j % total) * 25,
          }),
        );
        noForno[g].style.visibility = 'hidden';
      }
    });
    await Promise.all(voos);
    if (vez !== servindo) return;
    limparVoos();
    servir.disabled = false;
    // Botão desligado perde o foco do teclado: devolve.
    if (tinhaFoco) servir.focus();
  }
  estado.mudar({ servido: true });
}

function desenharPartilha(partilha: Partilha, sabor: Sabor, servido: boolean, alimento: Alimento, total: number) {
  servindo++;
  limparVoos();
  servir.disabled = false;
  const { pizzas, amigos } = partilha;
  const comida = cardapio(alimento, sabor);
  const { cada, sobra } = distribuir(partilha, total);

  noForno = [];
  forno.replaceChildren(
    ...Array.from({ length: pizzas }, (_, p) =>
      comida.inteiro(
        `Bandeja ${p + 1}: inteiro cortado em ${total} pedaços iguais`,
        ...Array.from({ length: total }, (_, i) => {
          const saiu = servido && p * total + i < cada * amigos;
          const pedaco = saiu ? comida.vazio(i, total) : comida.pedaco(i, total);
          noForno.push(pedaco);
          return pedaco;
        }),
      ),
    ),
  );

  mesa.replaceChildren(
    ...Array.from({ length: amigos }, (_, amigo) => {
      // Um prato para cada inteiro que o amigo consegue juntar.
      const pratos = Array.from({ length: Math.ceil(cada / total) }, (_, prato) =>
        comida.inteiro(
          `Prato de ${NOMES[amigo]}`,
          ...Array.from({ length: total }, (_, slot) => {
            const j = prato * total + slot;
            if (!servido || j >= cada) return comida.vazio(slot, total);
            const i = (amigo * cada + j) % total;
            const pedaco = comida.pedaco(i, total);
            const { giro, dx, dy } = comida.mover(i, slot, total);
            pedaco.setAttribute('transform', alimento === 'pizza' ? `rotate(${giro} 50 50)` : `translate(${dx} ${dy})`);
            return pedaco;
          }),
        ),
      );
      return el('li', { class: servido ? 'feliz' : '' }, avatar(amigo, servido), el('strong', {}, NOMES[amigo]), el('div', { class: 'pratos' }, ...pratos));
    }),
  );

  valoresPizza.pizzas.textContent = String(pizzas);
  valoresPizza.amigos.textContent = String(amigos);
  servir.textContent = servido ? 'Juntar de novo' : 'Servir os pedaços';
  // Bandeja vazia não ensina nada: some quando tudo foi servido.
  forno.hidden = servido && sobra === 0;
}

/** Etapa 1 (prever) antes de servir; etapa 3 (explicar) depois, uma ideia por vez. */
function desenharEtapas(partilha: Partilha, servido: boolean, palpite: number | null, passo: number, alimento: Alimento, total: number) {
  const { pizzas, amigos } = partilha;
  const { porAmigo, inteiras, resto } = partilhar(partilha);
  const comida = cardapio(alimento, estado.ler().sabor);
  const { cada, sobra } = distribuir(partilha, total);
  const recebido = { num: cada, den: total };
  const opcoes = palpites(partilha);

  etapas.querySelectorAll('li').forEach((li, i) => li.toggleAttribute('data-atual', i === (servido ? 2 : 0)));
  previsao.hidden = servido;
  conta.hidden = explicacao.hidden = !servido;

  if (!servido) {
    previsao.replaceChildren(
      el('p', { class: 'veredito' }, `${pizzas} ${comida.nome(pizzas)} para ${amigos} ${amigos === 1 ? 'amigo' : 'amigos'}. Quanto cada um vai receber?`),
      el(
        'div',
        { class: 'palpites' },
        ...opcoes.map((opcao, i) => {
          const b = botao('', () => estado.mudar({ palpite: i }), 'palpite');
          b.setAttribute('aria-pressed', String(palpite === i));
          b.setAttribute('aria-label', `Palpite: ${opcao.num} sobre ${opcao.den}`);
          b.append(escrita(opcao));
          return b;
        }),
      ),
    );
    return;
  }

  const acertou = palpite !== null && comparar(opcoes[palpite], porAmigo) === '=';
  conta.replaceChildren(el('p', { class: 'veredito' }, 'Cada um recebe ', escrita(sobra ? recebido : porAmigo), ` de ${comida.nome(1)}`));
  if (palpite !== null && !sobra) {
    conta.append(el('p', { class: acertou ? 'acerto' : 'erro' }, acertou ? '✔ A previsão estava certa!' : '✘ A previsão foi diferente. Vamos entender:'));
  }

  // Cada passo da explicação é uma frase curta.
  const frases: Array<Array<Node | string>> = [
    [`${pizzas} ÷ ${amigos}: são ${pizzas} ${comida.nome(pizzas)} para ${amigos}.`],
    [`Cada inteiro tem ${total} pedaços: ${pizzas * total} no total. Cada um pega ${cada}${sobra ? ` e sobram ${sobra}` : ''}.`],
  ];
  if (sobra) {
    frases.push(['Para não sobrar, cada um teria de receber ', escrita(porAmigo), '. Experimente outro corte!']);
  } else {
    const iguais: Array<Node | string> = [`${cada} pedaços de ${total} é `, escrita(recebido)];
    if (total !== porAmigo.den) iguais.push(', o mesmo que ', escrita(porAmigo), '. São frações equivalentes.');
    const simples = simplificar(porAmigo);
    if (simples.den !== porAmigo.den && resto.num !== 0) iguais.push(' Simplificando: ', escrita(simples), '.');
    if (inteiras > 0 && amigos > 1) iguais.push(` Dá ${inteiras} ${comida.nome(inteiras)} ${inteiras === 1 ? 'inteira' : 'inteiras'}${resto.num ? ' e mais um pedaço de outra' : ''}.`);
    frases.push(iguais);
  }
  frases.push([`Na reta numérica: ${divisao(sobra ? recebido : porAmigo)}.`]);

  const atual = Math.min(passo, frases.length - 1);
  const voltar = botao('◀ Voltar', () => estado.mudar({ passo: atual - 1 }));
  const avancar = botao('Próximo ▶', () => estado.mudar({ passo: atual + 1 }));
  voltar.disabled = atual === 0;
  avancar.disabled = atual === frases.length - 1;
  explicacao.replaceChildren(
    el('p', { class: 'frase', 'aria-live': 'polite' }, ...frases[atual]),
    el('div', { class: 'navega' }, voltar, el('span', {}, `${atual + 1} de ${frases.length}`), avancar),
  );
  // A reta aparece no último passo.
  if (atual === frases.length - 1) {
    explicacao.append(retaNumerica([{ ...(sobra ? recebido : porAmigo), rotulo: 'cada um', classe: 'marca-a' }], total));
  }
}

/* ---------- Atividade 2: comparar ---------- */

const nomes = { a: 'A', b: 'B' } as const;
type Lado = keyof typeof nomes;
const lados = Object.keys(nomes) as Lado[];

const linhas = { a: el('div', { class: 'linha' }), b: el('div', { class: 'linha' }) };
const resultado = el('div', { class: 'resultado', 'aria-live': 'polite' });
telas.comparar.append(linhas.a, linhas.b, resultado);

const valores = {} as Record<Lado, Record<keyof Fracao, HTMLOutputElement>>;
for (const lado of lados) {
  valores[lado] = { num: el('output'), den: el('output') };
  const grupo = el('fieldset', {}, el('legend', {}, `Fração ${nomes[lado]}`));
  for (const [parte, rotulo] of [['num', 'Numerador'], ['den', 'Denominador']] as const) {
    grupo.append(
      linhaDePasso(rotulo, `${rotulo.toLowerCase()} da fração ${nomes[lado]}`, valores[lado][parte], (variacao) => {
        const fracao = estado.ler()[lado];
        estado.mudar({ [lado]: limitar({ ...fracao, [parte]: fracao[parte] + variacao }) });
      }),
    );
  }
  paineis.comparar.append(grupo);
}
/** Leva a fração B para cima da A, meio transparente, para comparar o tamanho das partes. */
const sobrepor = botao('Pôr a B em cima da A', async () => {
  const [a, b] = [linhas.a, linhas.b].map((l) => l.querySelector<SVGSVGElement>('.inteiros svg')!);
  const [ra, rb] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
  const copia = b.cloneNode(true) as SVGSVGElement;
  copia.classList.add('voando', 'fantasma');
  copia.querySelectorAll('.nova').forEach((n) => n.classList.remove('nova'));
  Object.assign(copia.style, { left: `${rb.left}px`, top: `${rb.top}px`, width: `${rb.width}px`, height: `${rb.height}px` });
  limparVoos();
  (document.querySelector('.moldura') ?? document.body).append(copia);
  const la = `translate(${ra.left - rb.left}px, ${ra.top - rb.top}px)`;
  await copia.animate([{ transform: 'none' }, { transform: la, offset: 0.25 }, { transform: la, offset: 0.8 }, { transform: 'none' }], { duration: semMovimento() ? 2500 : 4200, easing: 'ease-in-out' }).finished.catch(() => {});
  copia.remove();
}, 'grande');
/** Corta cada pedaço ao meio: a fração muda de nome, mas não de tamanho. */
const cortarMais = botao('Cortar os pedaços da A ao meio', () => {
  const { a } = estado.ler();
  estado.mudar({ b: limitar({ num: a.num * 2, den: a.den * 2 }) });
});
paineis.comparar.append(el('div', { class: 'acoes' }, sobrepor, cortarMais));
const formato = escolha<Alimento>('Alimento', 'forma', [['pizza', 'Pizza'], ['chocolate', 'Chocolate']], (forma) =>
  estado.mudar({ forma }),
);
paineis.comparar.append(formato.grupo);

/** Guarda o que já está desenhado, para animar só as peças novas. */
const desenhado: Partial<Record<Lado, Fracao & { forma: Alimento }>> = {};
let eramEquivalentes = true;

function desenharLado(lado: Lado, fracao: Fracao, forma: Alimento) {
  const antes = desenhado[lado];
  if (antes && antes.num === fracao.num && antes.den === fracao.den && antes.forma === forma) return;
  const novos = antes && antes.den === fracao.den && antes.forma === forma ? antes.num : 0;
  desenhado[lado] = { ...fracao, forma };

  const { num, den } = fracao;
  const inteiros = Math.max(1, Math.ceil(num / den));
  const desenhos = Array.from({ length: inteiros }, (_, u) => {
    const rotulo = `Fração ${nomes[lado]}: ${num} partes de um inteiro dividido em ${den}`;
    if (forma === 'chocolate') {
      return barra(
        rotulo,
        ...Array.from({ length: den }, (_, i) => {
          const indice = u * den + i;
          if (indice >= num) return quadradinhoVazio(i, den);
          const pedaco = quadradinho(i, den);
          if (indice >= novos) pedaco.classList.add('nova');
          return pedaco;
        }),
      );
    }
    return bandeja(
      rotulo,
      ...Array.from({ length: den }, (_, i) => {
        const indice = u * den + i;
        if (indice >= num) return vazio(i, den);
        const pedaco = fatia(i, den, 'calabresa');
        if (indice >= novos) pedaco.classList.add('nova');
        return pedaco;
      }),
    );
  });

  const legenda = el('p', {}, el('strong', { class: 'selo' }, nomes[lado]), ' ', escrita(fracao));
  const simples = simplificar(fracao);
  if (simples.den !== den) legenda.append(' = ', escrita(simples));
  linhas[lado].replaceChildren(legenda, el('div', { class: 'inteiros' }, ...desenhos));
  valores[lado].num.textContent = String(num);
  valores[lado].den.textContent = String(den);
}

const palavras = { '<': 'é menor que', '=': 'é equivalente a', '>': 'é maior que' };

function desenharComparacao(a: Fracao, b: Fracao) {
  const sinal = comparar(a, b);
  const dobro = limitar({ num: a.num * 2, den: a.den * 2 });
  cortarMais.disabled = dobro.num !== a.num * 2 || dobro.den !== a.den * 2;
  resultado.replaceChildren(el('p', { class: 'veredito' }, escrita(a), ` ${sinal} `, escrita(b), ` — A ${palavras[sinal]} B`));
  if (a.den !== b.den) {
    const [a2, b2] = denominadorComum(a, b);
    resultado.append(el('p', {}, 'Com o mesmo denominador: ', escrita(a2), ` ${sinal} `, escrita(b2)));
  }
  const [a3, b3] = denominadorComum(a, b);
  const partes = a3.den <= 48 ? a3.den : 1;
  resultado.append(retaNumerica([{ ...a, rotulo: 'A', classe: 'marca-a' }, { ...b3, ...b, rotulo: 'B', classe: 'marca-b' }], partes));
  // Comemora quando a turma descobre uma equivalência.
  const equivalentes = sinal === '=';
  if (equivalentes && !eramEquivalentes && a.den !== b.den) confete();
  eramEquivalentes = equivalentes;
}

/* ---------- Atividade 3: desafio da pizzaria ---------- */

const placar = el('p', { class: 'placar' });
const cliente = el('div', { class: 'cliente' });
const tabuleiro = el('div', { class: 'tabuleiro' });
const recado = el('p', { class: 'veredito', 'aria-live': 'polite' });
telas.desafio.append(placar, cliente, tabuleiro, recado);

const escolhidas = new Set<number>();
const entregar = botao('Entregar', () => {
  const pedido = PEDIDOS[estado.ler().pedido];
  if (entregaCerta(escolhidas.size, pedido)) {
    estado.mudar({ entregue: true });
    confete();
    proximo.focus();
    return;
  }
  recado.replaceChildren('Ainda não: você separou ', escrita({ num: escolhidas.size, den: pedido.fatias }), ' e o pedido é ', escrita(pedido), '.');
  if (!semMovimento()) {
    tabuleiro.animate([{ transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'none' }], { duration: 120, iterations: 3 });
  }
}, 'grande');
const proximo = botao('Próximo pedido', () => {
  const { pedido } = estado.ler();
  estado.mudar({ entregue: false, pedido: (pedido + 1) % PEDIDOS.length });
  entregar.focus();
}, 'grande');
paineis.desafio.append(el('p', {}, 'Toque nas fatias para separar o pedido do cliente.'), entregar, proximo);

let pedidoDesenhado = '';

function desenharDesafio(indice: number, entregue: boolean) {
  const chave = `${indice}-${entregue}`;
  if (chave === pedidoDesenhado) return;
  pedidoDesenhado = chave;
  const pedido = PEDIDOS[indice];
  const prontos = indice + (entregue ? 1 : 0);

  placar.replaceChildren(
    el('span', { role: 'img', 'aria-label': `${prontos} de ${PEDIDOS.length} pedidos entregues` }, '★'.repeat(prontos) + '☆'.repeat(PEDIDOS.length - prontos)),
  );
  cliente.replaceChildren(
    avatar(pedido.cliente, entregue),
    el('p', { class: 'balao' }, `${NOMES[pedido.cliente]}: “Quero `, escrita(pedido), ' da pizza, por favor!”'),
  );
  entregar.hidden = entregue;
  proximo.hidden = !entregue;
  proximo.textContent = prontos === PEDIDOS.length ? 'Jogar de novo' : 'Próximo pedido';
  if (entregue) {
    const fim = prontos === PEDIDOS.length ? ' Todos os pedidos entregues!' : '';
    recado.replaceChildren('Pedido certo! ', escrita({ num: escolhidas.size, den: pedido.fatias }), ' é equivalente a ', escrita(pedido), `.${fim}`);
    tabuleiro.querySelectorAll('[role=button]').forEach((f) => f.setAttribute('tabindex', '-1'));
    tabuleiro.classList.add('entregue');
    return;
  }

  escolhidas.clear();
  recado.textContent = `A pizza está cortada em ${pedido.fatias} fatias iguais.`;
  tabuleiro.classList.remove('entregue');
  const fatias = Array.from({ length: pedido.fatias }, (_, i) => {
    const pedaco = fatia(i, pedido.fatias, estado.ler().sabor);
    const atributos = { role: 'button', tabindex: '0', 'aria-pressed': 'false', 'aria-label': `Fatia ${i + 1}` };
    for (const [nome, valor] of Object.entries(atributos)) pedaco.setAttribute(nome, valor);
    // A fatia escolhida sai um pouco para fora.
    const angulo = ((i + 0.5) / pedido.fatias) * 2 * Math.PI - Math.PI / 2;
    pedaco.style.setProperty('--sai-x', `${7 * Math.cos(angulo)}px`);
    pedaco.style.setProperty('--sai-y', `${7 * Math.sin(angulo)}px`);
    const alternar = () => {
      if (tabuleiro.classList.contains('entregue')) return;
      if (!escolhidas.delete(i)) escolhidas.add(i);
      pedaco.setAttribute('aria-pressed', String(escolhidas.has(i)));
      recado.replaceChildren('Separadas: ', escrita({ num: escolhidas.size, den: pedido.fatias }));
    };
    pedaco.addEventListener('click', alternar);
    pedaco.addEventListener('keydown', (e) => {
      const tecla = (e as KeyboardEvent).key;
      if (tecla === 'Enter' || tecla === ' ') {
        e.preventDefault();
        alternar();
      }
    });
    return pedaco;
  });
  const pizza = bandeja(`Pizza do desafio`, ...fatias);
  pizza.setAttribute('role', 'group');
  tabuleiro.replaceChildren(pizza);
}

/* ---------- Atualização da tela ---------- */

let partilhaDesenhada = '';

estado.observar((s) => {
  abas.marcar(s.modo);
  for (const modo of Object.keys(telas) as Modo[]) telas[modo].hidden = paineis[modo].hidden = s.modo !== modo;

  sabores.marcar(s.sabor);
  alimentos.marcar(s.alimento);
  sabores.grupo.hidden = s.alimento !== 'pizza';
  fatiasDaPizza.marcar(String(s.fatias));
  fatiasDaPizza.grupo.hidden = s.alimento !== 'pizza';
  passoCortes.hidden = s.alimento !== 'chocolate';
  const total = pedacosPorInteiro();
  saidaCortes.textContent = String(total);
  const chave = JSON.stringify([s.partilha, s.sabor, s.servido, s.alimento, total, s.modo]);
  if (chave !== partilhaDesenhada) {
    partilhaDesenhada = chave;
    desenharPartilha(s.partilha, s.sabor, s.servido, s.alimento, total);
  }

  formato.marcar(s.forma);
  for (const lado of lados) desenharLado(lado, s[lado], s.forma);
  desenharComparacao(s.a, s.b);
  if (s.modo === 'pizza')
    preservandoFoco(palco.parentElement!, () => desenharEtapas(s.partilha, s.servido, s.palpite, s.passo, s.alimento, total));
  desenharDesafio(s.pedido, s.entregue);
});
