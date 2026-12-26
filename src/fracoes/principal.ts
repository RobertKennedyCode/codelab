/**
 * Simulação de Frações (EF06MA07), com três atividades:
 * repartir pizzas, comparar frações e o desafio da pizzaria.
 */
import { el } from '../base/dom';
import { criarEstado } from '../base/estado';
import { montarMoldura } from '../base/moldura';
import { avatar, NOMES } from './amigos';
import { confete, limparVoos, semMovimento, voar } from './animacao';
import {
  comparar,
  denominadorComum,
  divisao,
  entregaCerta,
  limitar,
  limitarCortes,
  limitarPartilha,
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
import './fracoes.css';

type Modo = 'pizza' | 'comparar' | 'desafio';

const estado = criarEstado({
  modo: 'pizza' as Modo,
  partilha: { pizzas: 3, amigos: 4 } as Partilha,
  sabor: 'calabresa' as Sabor,
  alimento: 'pizza' as Alimento,
  cortes: 1,
  servido: false,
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

const { palco, controles } = montarMoldura(document.body, {
  titulo: '🍕 Pizzaria das Frações',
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

function botao(texto: string, aoClicar: () => void, classe = '') {
  const b = el('button', { type: 'button', class: classe }, texto);
  b.addEventListener('click', aoClicar);
  return b;
}

/** Grupo de opções em que só uma fica marcada. */
function escolha<T extends string>(titulo: string, nome: string, itens: Array<[T, string]>, aoEscolher: (valor: T) => void) {
  const grupo = el('fieldset', { class: nome }, el('legend', {}, titulo));
  const opcoes = itens.map(([valor, rotulo]) => {
    const opcao = el('input', { type: 'radio', name: nome, value: valor });
    opcao.addEventListener('change', () => aoEscolher(valor));
    grupo.append(el('label', { class: 'opcao' }, opcao, el('span', {}, rotulo)));
    return opcao;
  });
  return { grupo, marcar: (valor: T) => opcoes.forEach((o) => (o.checked = o.value === valor)) };
}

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
  [['pizza', '🍕 Repartir'], ['comparar', '⚖️ Comparar'], ['desafio', '⭐ Desafio']],
  (modo) => estado.mudar({ modo }),
);
palco.parentElement!.before(abas.grupo);

const telas = { pizza: el('div'), comparar: el('div'), desafio: el('div') };
const paineis = { pizza: el('div'), comparar: el('div'), desafio: el('div') };
palco.append(...Object.values(telas));
controles.append(...Object.values(paineis));

/* ---------- Atividade 1: repartir pizzas ---------- */

const forno = el('div', { class: 'forno' });
const mesa = el('ul', { class: 'mesa' });
const conta = el('div', { class: 'resultado', 'aria-live': 'polite' });
telas.pizza.append(forno, mesa, conta);

const valoresPizza = { pizzas: el('output'), amigos: el('output') };
const grupoPartilha = el('fieldset', {}, el('legend', {}, 'Na mesa'));
for (const [parte, rotulo] of [['pizzas', 'Inteiros'], ['amigos', 'Amigos']] as const) {
  grupoPartilha.append(
    linhaDePasso(rotulo, `número de ${rotulo.toLowerCase()}`, valoresPizza[parte], (variacao) => {
      const { partilha, cortes } = estado.ler();
      const nova = limitarPartilha({ ...partilha, [parte]: partilha[parte] + variacao });
      estado.mudar({ servido: false, partilha: nova, cortes: limitarCortes(cortes, nova.amigos) });
    }),
  );
}
const saidaCortes = el('output');
grupoPartilha.append(
  linhaDePasso('Pedaços', 'número de pedaços por inteiro', saidaCortes, (variacao) => {
    const { partilha, cortes } = estado.ler();
    estado.mudar({ servido: false, cortes: limitarCortes(cortes + variacao, partilha.amigos) });
  }),
);
const alimentos = escolha<Alimento>(
  'O que repartir',
  'alimento',
  [['pizza', '🍕 Pizza'], ['chocolate', '🍫 Chocolate']],
  (alimento) => estado.mudar({ alimento, servido: false }),
);
const sabores = escolha<Sabor>('Sabor', 'sabor', SABORES, (sabor) => estado.mudar({ sabor }));
const servir = botao('🍽️ Servir os pedaços', () => void servirFatias(), 'grande');
paineis.pizza.append(servir, alimentos.grupo, grupoPartilha, sabores.grupo);

let servindo = 0; // muda quando um serviço em andamento deve ser abandonado

async function servirFatias() {
  const { partilha, sabor, servido, alimento, cortes } = estado.ler();
  if (servido) return estado.mudar({ servido: false });
  if (!semMovimento()) {
    const vez = ++servindo;
    servir.disabled = true;
    const comida = cardapio(alimento, sabor);
    const { amigos } = partilha;
    const total = amigos * cortes;
    const inteiros = [...forno.querySelectorAll('svg')];
    const voos: Promise<void>[] = [];
    mesa.querySelectorAll('li').forEach((lugar, amigo) => {
      const pratos = lugar.querySelectorAll('.pratos svg');
      inteiros.forEach((origem, p) => {
        const slot = p % amigos;
        for (let c = 0; c < cortes; c++) {
          const i = amigo * cortes + c;
          voos.push(
            voar({
              pedaco: comida.pedaco(i, total),
              origem,
              destino: pratos[Math.floor(p / amigos)],
              caixa: comida.caixa,
              ajuste: comida.mover(i, slot * cortes + c, total),
              atraso: p * 250 + amigo * 90 + c * 40,
            }),
          );
        }
      });
    });
    // Os pedaços saem das bandejas assim que começam a voar.
    inteiros.forEach((b) => b.classList.add('saindo'));
    await Promise.all(voos);
    if (vez !== servindo) return;
    limparVoos();
    servir.disabled = false;
  }
  estado.mudar({ servido: true });
}

function desenharPartilha(partilha: Partilha, sabor: Sabor, servido: boolean, alimento: Alimento, cortes: number) {
  servindo++;
  limparVoos();
  servir.disabled = false;
  const { pizzas, amigos } = partilha;
  const { porAmigo, inteiras, resto } = partilhar(partilha);
  const comida = cardapio(alimento, sabor);
  const total = amigos * cortes;

  forno.replaceChildren(
    ...Array.from({ length: pizzas }, (_, p) =>
      comida.inteiro(
        servido ? `Bandeja ${p + 1}, vazia` : `Inteiro ${p + 1}, cortado em ${total} pedaços iguais`,
        ...Array.from({ length: total }, (_, i) => (servido ? comida.vazio(i, total) : comida.pedaco(i, total))),
      ),
    ),
  );

  mesa.replaceChildren(
    ...Array.from({ length: amigos }, (_, amigo) => {
      // Um prato para cada inteiro que o amigo pode juntar.
      const pratos = Array.from({ length: Math.ceil(pizzas / amigos) }, (_, prato) => {
        const slots = Math.min(amigos, pizzas - prato * amigos);
        return comida.inteiro(
          `Prato de ${NOMES[amigo]}`,
          ...Array.from({ length: total }, (_, j) => {
            const slot = Math.floor(j / cortes);
            if (!servido || slot >= slots) return comida.vazio(j, total);
            const i = amigo * cortes + (j % cortes);
            const pedaco = comida.pedaco(i, total);
            const { giro, dx, dy } = comida.mover(i, j, total);
            pedaco.setAttribute('transform', alimento === 'pizza' ? `rotate(${giro} 50 50)` : `translate(${dx} ${dy})`);
            return pedaco;
          }),
        );
      });
      return el('li', { class: servido ? 'feliz' : '' }, avatar(amigo, servido), el('strong', {}, NOMES[amigo]), el('div', { class: 'pratos' }, ...pratos));
    }),
  );

  valoresPizza.pizzas.textContent = String(pizzas);
  valoresPizza.amigos.textContent = String(amigos);
  servir.textContent = servido ? '↩️ Juntar de novo' : '🍽️ Servir os pedaços';
  saidaCortes.textContent = String(total);

  const quantos = `${pizzas} ${comida.nome(pizzas)} para ${amigos} ${amigos === 1 ? 'amigo' : 'amigos'}`;
  if (!servido) {
    conta.replaceChildren(el('p', { class: 'veredito' }, `${quantos}: quanto cada um vai receber?`));
    return;
  }
  conta.replaceChildren(el('p', { class: 'veredito' }, 'Cada um recebe ', escrita(porAmigo), ` de ${comida.nome(1)}`), el('p', {}, `${quantos}: ${divisao(porAmigo)}`));
  if (cortes > 1) {
    const cortado = { num: pizzas * cortes, den: total };
    conta.append(el('p', {}, `Cortando em ${total} pedaços: `, escrita(cortado), ' = ', escrita(porAmigo), '. São frações equivalentes.'));
  }
  const simples = simplificar(porAmigo);
  if (simples.den !== porAmigo.den && resto.num !== 0) conta.append(el('p', {}, 'É o mesmo que ', escrita(simples), ` de ${comida.nome(1)}.`));
  if (inteiras > 0 && amigos > 1) {
    const extra = el('p', {}, `Ou seja: ${inteiras} ${comida.nome(inteiras)} ${inteiras === 1 ? 'inteira' : 'inteiras'}`);
    if (resto.num > 0) extra.append(' e mais ', escrita(resto));
    conta.append(extra);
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

  const legenda = el('p', {}, el('strong', { class: 'selo' }, nomes[lado]), ' ', escrita(fracao), ` · ${divisao(fracao)}`);
  const simples = simplificar(fracao);
  if (simples.den !== den) legenda.append(' · forma simplificada: ', escrita(simples));
  linhas[lado].replaceChildren(legenda, el('div', { class: 'inteiros' }, ...desenhos));
  valores[lado].num.textContent = String(num);
  valores[lado].den.textContent = String(den);
}

const palavras = { '<': 'é menor que', '=': 'é equivalente a', '>': 'é maior que' };

function desenharComparacao(a: Fracao, b: Fracao) {
  const sinal = comparar(a, b);
  resultado.replaceChildren(el('p', { class: 'veredito' }, escrita(a), ` ${sinal} `, escrita(b), ` — A ${palavras[sinal]} B`));
  if (a.den !== b.den) {
    const [a2, b2] = denominadorComum(a, b);
    resultado.append(el('p', {}, 'Com o mesmo denominador: ', escrita(a2), ` ${sinal} `, escrita(b2)));
  }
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
const entregar = botao('🛎️ Entregar', () => {
  const pedido = PEDIDOS[estado.ler().pedido];
  if (entregaCerta(escolhidas.size, pedido)) {
    estado.mudar({ entregue: true });
    confete();
    return;
  }
  recado.replaceChildren('Ainda não: você separou ', escrita({ num: escolhidas.size, den: pedido.fatias }), ' e o pedido é ', escrita(pedido), '.');
  if (!semMovimento()) {
    tabuleiro.animate([{ transform: 'translateX(-10px)' }, { transform: 'translateX(10px)' }, { transform: 'none' }], { duration: 120, iterations: 3 });
  }
}, 'grande');
const proximo = botao('➡️ Próximo pedido', () => {
  const { pedido } = estado.ler();
  estado.mudar({ entregue: false, pedido: (pedido + 1) % PEDIDOS.length });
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
  proximo.textContent = prontos === PEDIDOS.length ? '🔁 Jogar de novo' : '➡️ Próximo pedido';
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
  const chave = JSON.stringify([s.partilha, s.sabor, s.servido, s.alimento, s.cortes]);
  if (chave !== partilhaDesenhada || s.modo !== 'pizza') {
    partilhaDesenhada = chave;
    desenharPartilha(s.partilha, s.sabor, s.servido, s.alimento, s.cortes);
  }

  formato.marcar(s.forma);
  for (const lado of lados) desenharLado(lado, s[lado], s.forma);
  desenharComparacao(s.a, s.b);
  desenharDesafio(s.pedido, s.entregue);
});
