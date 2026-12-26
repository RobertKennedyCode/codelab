/** Simulação de Frações: comparar, reconhecer equivalentes e partilhar pizzas (EF06MA07). */
import { el } from '../base/dom';
import { criarEstado } from '../base/estado';
import { montarMoldura } from '../base/moldura';
import {
  comparar,
  denominadorComum,
  divisao,
  limitar,
  limitarPartilha,
  partilhar,
  simplificar,
  type Fracao,
  type Partilha,
} from './calculos';
import { desenhar, desenharPizza, type Forma } from './desenho';
import './fracoes.css';

type Modo = 'comparar' | 'pizza';

const estado = criarEstado<{ modo: Modo; a: Fracao; b: Fracao; forma: Forma; partilha: Partilha }>({
  modo: 'comparar',
  a: { num: 1, den: 2 },
  b: { num: 2, den: 4 },
  forma: 'barra',
  partilha: { pizzas: 3, amigos: 4 },
});

/** Reiniciar volta os valores ao começo, sem tirar a turma da atividade aberta. */
function reiniciar() {
  const { modo } = estado.ler();
  estado.reiniciar();
  estado.mudar({ modo });
}

const { palco, controles } = montarMoldura(document.body, {
  titulo: 'Frações',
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
    objetivo: 'Comparar frações e perceber que frações diferentes podem representar a mesma quantidade.',
    perguntas: [
      'As frações 1/2 e 2/4 pintam a mesma quantidade? Por quê?',
      'O que acontece com o tamanho de cada parte quando o denominador aumenta?',
      'Qual é maior, 2/3 ou 3/5? Como você pode ter certeza?',
      'Quando uma fração fica maior que um inteiro?',
      'Se 3 pizzas são repartidas entre 4 amigos, quanto cada um recebe?',
      'E se chegar mais um amigo, a parte de cada um aumenta ou diminui?',
    ],
    atividade:
      'Em duplas, encontrem três frações equivalentes a 2/3. Antes de montar cada uma, escrevam a previsão no caderno e depois confiram no desenho.',
  },
});

const nomes = { a: 'A', b: 'B' } as const;
type Lado = keyof typeof nomes;
const lados = Object.keys(nomes) as Lado[];

/* Desenhos e resultado */
const linhas = { a: el('div', { class: 'linha a' }), b: el('div', { class: 'linha b' }) };
const resultado = el('div', { class: 'resultado', 'aria-live': 'polite' });
const telaComparar = el('div', {}, linhas.a, linhas.b, resultado);
const pizzas = el('div', { class: 'pizzas' });
const partes = el('div', { class: 'resultado', 'aria-live': 'polite' });
const telaPizza = el('div', {}, pizzas, partes);
palco.append(telaComparar, telaPizza);

/** Fração escrita com traço, lida por leitores de tela como "1 de 2". */
const escrita = ({ num, den }: Fracao) =>
  el(
    'span',
    { class: 'fracao', role: 'img', 'aria-label': `${num} sobre ${den}` },
    el('span', {}, String(num)),
    el('span', {}, String(den)),
  );

/* Controles: botões grandes, que funcionam com toque, mouse e teclado. */
function linhaDePasso(rotulo: string, alvo: string, saida: HTMLOutputElement, mudar: (variacao: number) => void) {
  const botao = (variacao: number) => {
    const b = el(
      'button',
      { type: 'button', 'aria-label': `${variacao > 0 ? 'Aumentar' : 'Diminuir'} ${alvo}` },
      variacao > 0 ? '+' : '−',
    );
    b.addEventListener('click', () => mudar(variacao));
    return b;
  };
  return el('div', { class: 'passo' }, el('span', {}, rotulo), botao(-1), saida, botao(1));
}

/** Grupo de opções em que só uma fica marcada. */
function escolha<T extends string>(titulo: string, nome: string, itens: Array<[T, string]>, aoEscolher: (valor: T) => void) {
  const grupo = el('fieldset', {}, el('legend', {}, titulo));
  const opcoes = itens.map(([valor, rotulo]) => {
    const opcao = el('input', { type: 'radio', name: nome, value: valor });
    opcao.addEventListener('change', () => aoEscolher(valor));
    grupo.append(el('label', { class: 'opcao' }, opcao, rotulo));
    return opcao;
  });
  return { grupo, marcar: (valor: T) => opcoes.forEach((o) => (o.checked = o.value === valor)) };
}

const atividade = escolha<Modo>(
  'Atividade',
  'modo',
  [['comparar', 'Comparar frações'], ['pizza', 'Repartir pizzas']],
  (modo) => estado.mudar({ modo }),
);
const painelComparar = el('div');
const painelPizza = el('div');
controles.append(atividade.grupo, painelComparar, painelPizza);

const valores = {} as Record<Lado, Record<keyof Fracao, HTMLOutputElement>>;
for (const lado of lados) {
  valores[lado] = { num: el('output'), den: el('output') };
  const grupo = el('fieldset', { class: lado }, el('legend', {}, `Fração ${nomes[lado]}`));
  for (const [parte, rotulo] of [['num', 'Numerador'], ['den', 'Denominador']] as const) {
    const alvo = `${rotulo.toLowerCase()} da fração ${nomes[lado]}`;
    grupo.append(
      linhaDePasso(rotulo, alvo, valores[lado][parte], (variacao) => {
        const fracao = estado.ler()[lado];
        estado.mudar({ [lado]: limitar({ ...fracao, [parte]: fracao[parte] + variacao }) });
      }),
    );
  }
  painelComparar.append(grupo);
}

const formato = escolha<Forma>('Formato', 'forma', [['barra', 'Barra'], ['circulo', 'Círculo']], (forma) =>
  estado.mudar({ forma }),
);
painelComparar.append(formato.grupo);

const valoresPizza: Record<keyof Partilha, HTMLOutputElement> = { pizzas: el('output'), amigos: el('output') };
const grupoPizza = el('fieldset', {}, el('legend', {}, 'Partilha'));
for (const [parte, rotulo] of [['pizzas', 'Pizzas'], ['amigos', 'Amigos']] as const) {
  grupoPizza.append(
    linhaDePasso(rotulo, `número de ${parte}`, valoresPizza[parte], (variacao) => {
      const { partilha } = estado.ler();
      estado.mudar({ partilha: limitarPartilha({ ...partilha, [parte]: partilha[parte] + variacao }) });
    }),
  );
}
painelPizza.append(grupoPizza);

function desenharPartilha(partilha: Partilha) {
  const { pizzas: total, amigos } = partilha;
  const { porAmigo, inteiras, resto } = partilhar(partilha);
  pizzas.replaceChildren(...Array.from({ length: total }, (_, i) => desenharPizza(i + 1, amigos)));
  valoresPizza.pizzas.textContent = String(total);
  valoresPizza.amigos.textContent = String(amigos);

  partes.replaceChildren(
    el('p', {}, `${total} ${total === 1 ? 'pizza' : 'pizzas'} para ${amigos} ${amigos === 1 ? 'amigo' : 'amigos'}: ${divisao(porAmigo)}`),
    el('p', { class: 'veredito' }, 'Cada um recebe ', escrita(porAmigo), ' de pizza'),
  );
  const simples = simplificar(porAmigo);
  if (simples.den !== porAmigo.den && resto.num !== 0) {
    partes.append(el('p', {}, 'É o mesmo que ', escrita(simples), ' de pizza.'));
  }
  if (inteiras > 0 && amigos > 1) {
    const sobra = el('p', {}, `Ou seja: ${inteiras} ${inteiras === 1 ? 'pizza inteira' : 'pizzas inteiras'}`);
    if (resto.num > 0) sobra.append(' e mais ', escrita(resto));
    partes.append(sobra);
  }
}

const palavras = { '<': 'é menor que', '=': 'é equivalente a', '>': 'é maior que' };

estado.observar(({ modo, a, b, forma, partilha }) => {
  atividade.marcar(modo);
  telaComparar.hidden = painelComparar.hidden = modo !== 'comparar';
  telaPizza.hidden = painelPizza.hidden = modo !== 'pizza';
  desenharPartilha(partilha);

  const fracoes = { a, b };
  for (const lado of lados) {
    const fracao = fracoes[lado];
    const simples = simplificar(fracao);
    const legenda = el('p', {}, el('strong', {}, `${nomes[lado]}: `), escrita(fracao), ` · ${divisao(fracao)}`);
    if (simples.den !== fracao.den) legenda.append(' · forma simplificada: ', escrita(simples));
    linhas[lado].replaceChildren(legenda, desenhar(fracao, forma));
    valores[lado].num.textContent = String(fracao.num);
    valores[lado].den.textContent = String(fracao.den);
  }
  formato.marcar(forma);

  const sinal = comparar(a, b);
  resultado.replaceChildren(
    el('p', { class: 'veredito' }, escrita(a), ` ${sinal} `, escrita(b), ` — A ${palavras[sinal]} B`),
  );
  if (a.den !== b.den) {
    const [a2, b2] = denominadorComum(a, b);
    resultado.append(el('p', {}, 'Com o mesmo denominador: ', escrita(a2), ` ${sinal} `, escrita(b2)));
  }
});
