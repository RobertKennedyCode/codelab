/** Simulação de Frações: comparar e reconhecer equivalentes (EF06MA07). */
import { el } from '../base/dom';
import { criarEstado } from '../base/estado';
import { montarMoldura } from '../base/moldura';
import { comparar, denominadorComum, divisao, limitar, simplificar, type Fracao } from './calculos';
import { desenhar, type Forma } from './desenho';
import './fracoes.css';

const estado = criarEstado<{ a: Fracao; b: Fracao; forma: Forma }>({
  a: { num: 1, den: 2 },
  b: { num: 2, den: 4 },
  forma: 'barra',
});

const { palco, controles } = montarMoldura(document.body, {
  titulo: 'Frações: comparar e encontrar equivalentes',
  aoReiniciar: estado.reiniciar,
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
palco.append(linhas.a, linhas.b, resultado);

/** Fração escrita com traço, lida por leitores de tela como "1 de 2". */
const escrita = ({ num, den }: Fracao) =>
  el(
    'span',
    { class: 'fracao', role: 'img', 'aria-label': `${num} sobre ${den}` },
    el('span', {}, String(num)),
    el('span', {}, String(den)),
  );

/* Controles: botões grandes, que funcionam com toque, mouse e teclado. */
function passo(lado: Lado, parte: keyof Fracao, variacao: number) {
  const rotulo = parte === 'num' ? 'numerador' : 'denominador';
  const botao = el(
    'button',
    { type: 'button', 'aria-label': `${variacao > 0 ? 'Aumentar' : 'Diminuir'} ${rotulo} da fração ${nomes[lado]}` },
    variacao > 0 ? '+' : '−',
  );
  botao.addEventListener('click', () => {
    const fracao = estado.ler()[lado];
    estado.mudar({ [lado]: limitar({ ...fracao, [parte]: fracao[parte] + variacao }) });
  });
  return botao;
}

const valores = {} as Record<Lado, Record<keyof Fracao, HTMLOutputElement>>;
for (const lado of lados) {
  valores[lado] = { num: el('output'), den: el('output') };
  const grupo = el('fieldset', { class: lado }, el('legend', {}, `Fração ${nomes[lado]}`));
  for (const [parte, rotulo] of [['num', 'Numerador'], ['den', 'Denominador']] as const) {
    grupo.append(
      el('div', { class: 'passo' }, el('span', {}, rotulo), passo(lado, parte, -1), valores[lado][parte], passo(lado, parte, 1)),
    );
  }
  controles.append(grupo);
}

const formas = el('fieldset', {}, el('legend', {}, 'Formato'));
const opcoes = (['barra', 'circulo'] as const).map((forma) => {
  const opcao = el('input', { type: 'radio', name: 'forma', value: forma });
  opcao.addEventListener('change', () => estado.mudar({ forma }));
  formas.append(el('label', { class: 'opcao' }, opcao, forma === 'barra' ? 'Barra' : 'Círculo'));
  return opcao;
});
controles.append(formas);

const palavras = { '<': 'é menor que', '=': 'é equivalente a', '>': 'é maior que' };

estado.observar(({ a, b, forma }) => {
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
  opcoes.forEach((opcao) => (opcao.checked = opcao.value === forma));

  const sinal = comparar(a, b);
  resultado.replaceChildren(
    el('p', { class: 'veredito' }, escrita(a), ` ${sinal} `, escrita(b), ` — A ${palavras[sinal]} B`),
  );
  if (a.den !== b.den) {
    const [a2, b2] = denominadorComum(a, b);
    resultado.append(el('p', {}, 'Com o mesmo denominador: ', escrita(a2), ` ${sinal} `, escrita(b2)));
  }
});
