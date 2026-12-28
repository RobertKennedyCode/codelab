/** Congruência e transformações (8º ano). */
import { svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { alca, fileira, limitar, lista, nota, pintar, previsao } from '../mat8/ui';
import { aplicar, coincide, FIGURA, NOMES, quadrilatero, type P, type Passo } from './calculos';
import { cenaCongruencia, cenaTransformar, PROVA, tela, U, type Quad } from './desenho';

type Id = 'transformar' | 'congruencia' | 'desafio';
const inicial = { dx: 2, h: 4, giro: 0, prova: 0, tipo: 'paralelogramo' as Quad };
let { dx, h, giro, prova, tipo } = inicial;
let passos: Passo[] = [];
let alvo: P[] | null = null;
let abaAtual: Id = 'transformar';

const abas: Aba<Id>[] = [
  { id: 'transformar', rotulo: 'Transformar', mostrar: [['coordenadas', 'Coordenadas'], ['medidas', 'Medidas dos lados']] },
  { id: 'congruencia', rotulo: 'Congruência', mostrar: [['medidas', 'Medidas']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'congruencia-transformacoes.html',
  titulo: 'Congruência e transformações',
  descricao: 'Figura em malha cartesiana e quadrilátero dividido em dois triângulos',
  roteiro: {
    objetivo: 'Compor translações, reflexões e rotações e usar a congruência de triângulos para demonstrar propriedades de quadriláteros.',
    perguntas: [
      'A figura muda de tamanho ou de forma em alguma dessas transformações?',
      'Refletir e depois transladar dá o mesmo que transladar e depois refletir?',
      'Que transformação leva o triângulo ABC sobre o triângulo CDA?',
      'O que a diagonal AC garante sobre os lados opostos do paralelogramo?',
    ],
    atividade: 'Cada dupla cria uma sequência de três transformações e desafia outra dupla a descobri-la pela posição final. Depois escreve, com suas palavras, por que os lados opostos de um paralelogramo são iguais.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    abaAtual = aba;
    if (aba === 'desafio') trilha.abrir();
    else { alvo = null; }
  },
  aoReiniciar: () => {
    ({ dx, h, giro, prova, tipo } = inicial);
    passos = [];
    alvo = null;
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const fundo = svg('g');
const imagem = () => aplicar(FIGURA, passos);
/** A figura precisa continuar dentro da malha. */
const cabe = (f: P[]) => f.every(([x, y]) => Math.abs(x) <= 8 && Math.abs(y) <= 7);
function fazer(...novos: Passo[]) {
  if (cabe(aplicar(FIGURA, [...passos, ...novos]))) passos = [...passos, ...novos];
  palco.atualizar();
}
function transladar(x: number, y: number) {
  fazer(...Array<Passo>(Math.abs(x)).fill(x > 0 ? 'direita' : 'esquerda'), ...Array<Passo>(Math.abs(y)).fill(y > 0 ? 'cima' : 'baixo'));
}
const puxaFigura = alca(cena, 'Figura', (p) => {
  const [ax, ay] = imagem()[0];
  const x = Math.round((p.x - 500) / U) - ax;
  const y = Math.round((300 - p.y) / U) - ay;
  if (x || y) transladar(x, y);
}, (x, y) => transladar(x, -y));

function mudarD(nx: number, ny: number) {
  h = limitar(Math.round(ny), 2, 5);
  dx = tipo === 'retangulo' ? 0 : limitar(Math.round(nx), -2, 4);
  if (tipo === 'losango') {
    // No losango AD = AB = 5: o vértice D anda sobre uma circunferência.
    h = limitar(h, 3, 5);
    dx = Math.sign(nx || 1) * Math.sqrt(25 - h * h);
  }
  giro = 0;
  palco.atualizar();
}
const puxaD = alca(cena, 'Vértice D', (p) => mudarD((p.x - 500) / U + 5, (300 - p.y) / U + 3), (x, y) => {
  if (tipo === 'losango') mudarD(x ? x : dx, h - y);
  else mudarD(dx + x, h - y);
});
mundo.append(fundo, puxaFigura.g, puxaD.g);

const botoes = [
  fileira(['← 1', () => fazer('esquerda')], ['→ 1', () => fazer('direita')], ['↑ 1', () => fazer('cima')], ['↓ 1', () => fazer('baixo')]),
  fileira(['Refletir no eixo x', () => fazer('refletirX')], ['Refletir no eixo y', () => fazer('refletirY')], ['Girar 90°', () => fazer('girar')]),
  fileira(['Desfazer', () => { passos = passos.slice(0, -1); palco.atualizar(); }], ['Limpar', () => { passos = []; palco.atualizar(); }]),
];
const historico = document.createElement('p');
historico.className = 'historico';
historico.setAttribute('aria-live', 'polite');
palco.painel('transformar').append(...botoes, historico);

const selQuad = lista<Quad>('Quadrilátero', [['paralelogramo', 'Paralelogramo'], ['retangulo', 'Retângulo'], ['losango', 'Losango']], (v) => {
  tipo = v;
  [dx, h] = v === 'retangulo' ? [0, 4] : v === 'losango' ? [3, 4] : [2, 4];
  giro = 0;
  prova = 0;
  palco.atualizar();
});
const ctrlGiro = deslizante('Girar o triângulo ABC em torno de M', { min: 0, max: 180, passo: 5 }, (v) => `${v}°`, (v) => { giro = v; palco.atualizar(); });
palco.painel('congruencia').append(selQuad.caixa, ctrlGiro.caixa, fileira(
  ['Próximo passo', () => { prova = Math.min(PROVA.length, prova + 1); palco.atualizar(); }],
  ['Recomeçar', () => { prova = 0; palco.atualizar(); }],
));

const previsoes = [
  previsao({
    pergunta: 'A figura é refletida no eixo x e depois no eixo y. Que única transformação dá o mesmo resultado?',
    opcoes: ['Uma translação', 'Um giro de 180° em torno de O', 'Um giro de 90° em torno de O'],
    certa: 1,
    explicacao: 'As duas reflexões trocam (x; y) por (−x; −y), o mesmo que meia volta em torno da origem.',
  }, () => { passos = ['refletirX', 'refletirY']; palco.atualizar(); }),
  previsao({
    pergunta: 'Girando o triângulo ABC 180° em torno do meio de AC, onde o vértice B vai parar?',
    opcoes: ['Sobre A', 'Sobre C', 'Sobre D'],
    certa: 2,
    explicacao: 'M é o meio de AC: o giro troca A com C e leva B exatamente sobre D. Os triângulos são congruentes.',
  }, () => {
    giro = 180;
    palco.atualizar();
  }),
];
palco.rodape('transformar').append(previsoes[0].caixa, nota('Arraste a figura pelo ponto amarelo para transladar.'));
palco.rodape('congruencia').append(previsoes[1].caixa, nota('Arraste D para mudar a forma.'));

const meta = (enunciado: string, receita: Passo[], explicacao: string) => ({
  enunciado: `leve a figura azul até a figura verde: ${enunciado}`,
  explicacao,
  conferir: () => coincide(imagem(), alvo!),
  preparar: () => { alvo = aplicar(FIGURA, receita); passos = []; palco.atualizar(); },
});
const trilha = trilhaDeDesafios([
  meta('use só translações.', ['esquerda', 'esquerda', 'esquerda', 'esquerda', 'esquerda', 'esquerda', 'baixo', 'baixo'], 'Uma translação de 6 unidades para a esquerda e 2 para baixo.'),
  meta('ela está virada como num espelho.', ['refletirY'], 'É a reflexão no eixo y: (x; y) vira (−x; y).'),
  meta('ela foi girada.', ['girar'], 'Um giro de 90° no sentido anti-horário: (x; y) vira (−y; x).'),
  meta('combine duas transformações.', ['refletirX', 'esquerda', 'esquerda', 'esquerda', 'esquerda', 'esquerda'], 'Reflexão no eixo x seguida de translação de 5 para a esquerda.'),
  { enunciado: 'que caso de congruência mostra que a diagonal divide o paralelogramo em triângulos iguais, usando os ângulos alternos?', opcoes: ['ALA', 'AAA', 'Nenhum'], certa: 0, explicacao: 'Dois ângulos e o lado comum entre eles: ALA. AAA garante só semelhança.' },
]);
palco.painel('desafio').append(trilha.caixa);

function desenhar({ aba, mostrar }: Quadro<Id>) {
  const congr = aba === 'congruencia';
  // Os botões de transformação acompanham o desafio.
  const destino = palco.painel(aba === 'desafio' ? 'desafio' : 'transformar');
  if (historico.parentElement !== destino) destino.append(...botoes, historico);
  const v = quadrilatero(dx, h);
  pintar(fundo, congr ? cenaCongruencia(v, tipo, giro, prova, mostrar) : cenaTransformar(FIGURA, imagem(), aba === 'desafio' ? alvo : null, aba === 'desafio' ? new Set() : mostrar));
  const f = tela(imagem()[0]);
  puxaFigura.por(f[0], f[1], !congr);
  puxaFigura.rotular(`Figura com o vértice marcado em (${imagem()[0].join('; ')}). Arraste ou use as setas.`);
  const d = tela(v[3]);
  puxaD.por(d[0], d[1], congr);
  puxaD.rotular('Vértice D do quadrilátero. Arraste ou use as setas.');
  historico.textContent = passos.length ? `${passos.length} passo(s): ${passos.slice(-8).map((p) => NOMES[p]).join(', ')}` : 'Nenhuma transformação ainda.';
  ctrlGiro.definir(giro);
  selQuad.definir(tipo);
}

palco.iniciar();
