/** Semelhança de triângulos (9º ano): ampliar, casos de semelhança e medir pela sombra. */
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { alca, limitar, num, pintar, previsao } from '../mat9/comum';
import { candidato, CASOS, REFERENCIA, semelhantes, vertices, type Caso } from './calculos';
import { cenaAmpliar, cenaCasos, cenaSombra } from './desenho';

type Id = 'ampliar' | 'casos' | 'sombra' | 'desafio';
type Cena = Exclude<Id, 'desafio'>;
const inicio = () => ({ k: 1.5, giro: 0, caso: 'aa' as Caso, livre: 0.25, sol: 50 });
let s = inicio();
let aba: Id = 'ampliar';
let cenaDesafio: Cena = 'ampliar';

const abas: Aba<Id>[] = [
  { id: 'ampliar', rotulo: 'Ampliar', mostrar: [['lados', 'Lados'], ['angulos', 'Ângulos'], ['razoes', 'Razões'], ['areas', 'Perímetro e área']] },
  { id: 'casos', rotulo: 'Casos', mostrar: [['medidas', 'Todas as medidas'], ['veredito', 'São semelhantes?']] },
  { id: 'sombra', rotulo: 'Sombra', fita: { x: 1 / 46, y: 1 / 46, unidade: 'm' }, mostrar: [['sombras', 'Comprimento das sombras'], ['triangulos', 'Triângulos'], ['conta', 'Proporção'], ['altura', 'Altura da árvore']] },
  { id: 'desafio', rotulo: 'Desafio' },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'semelhanca.html',
  titulo: 'Semelhança de triângulos',
  descricao: 'Triângulos ampliados e sombras de uma árvore e de uma pessoa',
  roteiro: {
    objetivo: 'Reconhecer quando dois triângulos são semelhantes, identificar lados correspondentes e usar a proporção para calcular medidas inacessíveis.',
    perguntas: [
      'Ampliando um triângulo, o que muda e o que se conserva?',
      'Se dois ângulos de um triângulo são iguais aos de outro, o terceiro também é? Por quê?',
      'Dois lados proporcionais e um ângulo igual sempre bastam? Onde o ângulo precisa estar?',
      'Por que as sombras têm de ser medidas no mesmo horário?',
    ],
    atividade: 'No pátio, cada grupo mede a própria sombra e a de um poste ou árvore no mesmo momento, calcula a altura pela proporção e compara com os outros grupos. Discutam as fontes de erro.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    aba = nova;
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    s = inicio();
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
const cenaG = svg('g');
const porSol = (v: number) => { s.sol = limitar(Math.round(v), 35, 75); palco.atualizar(); };
const sol = alca(cena, 'Sol', (p) => porSol((Math.atan2((300 - p.y) / 260, (500 - p.x) / 330) * 180) / Math.PI), (dx, dy) => porSol(s.sol + dx - dy), '#ff922b');
mundo.append(cenaG, sol.g);
const ligar = (...ids: string[]) => {
  const rotulos = abas.find((a) => a.id === aba)!.mostrar!;
  document.querySelectorAll<HTMLInputElement>('.tela-mostrar input').forEach((c, i) => rotulos[i] && ids.includes(rotulos[i][0]) && !c.checked && c.click());
};

/* ---------- Ampliar ---------- */
const ctrlK = deslizante('Fator da cópia', { min: 0.5, max: 2, passo: 0.25 }, (v) => `× ${num(v)}`, (v) => { s.k = v; palco.atualizar(); });
const ctrlGiro = deslizante('Girar a cópia', { min: 0, max: 360, passo: 15 }, (v) => `${v}°`, (v) => { s.giro = v; palco.atualizar(); });
const p1 = previsao({
  pergunta: 'Se todos os lados de um triângulo dobram, o que acontece com a área?',
  opcoes: ['Também dobra', 'Fica 4 vezes maior', 'Não muda'],
  certa: 1,
  explicacao: 'Base e altura dobram, então a área é multiplicada por 2 × 2 = 4. Os ângulos não mudam e o perímetro dobra.',
}, () => { s.k = 2; ligar('lados', 'angulos', 'areas'); palco.atualizar(); });
palco.painel('ampliar').append(ctrlK.caixa, ctrlGiro.caixa);
palco.rodape('ampliar').append(p1.secao, el('p', { class: 'explicacao' }, 'Os arcos (um, dois ou três) marcam os vértices que se correspondem.'));

/* ---------- Casos ---------- */
const casos = escolha<Caso>('O que se sabe do novo triângulo', 'casos', (Object.keys(CASOS) as Caso[]).map((k) => [k, CASOS[k].nome]), (v) => { s.caso = v; palco.atualizar(); });
const ctrlLivre = deslizante('Mexer no que não foi dado', { min: 0, max: 1, passo: 0.25 }, (v) => `posição ${v * 4 + 1} de 5`, (v) => { s.livre = v; palco.atualizar(); });
const p2 = previsao({
  pergunta: 'Dois lados na mesma razão e um ângulo igual que não fica entre eles. Isso garante a semelhança?',
  opcoes: ['Sim, sempre', 'Não, podem existir dois triângulos diferentes', 'Só se o triângulo for grande'],
  certa: 1,
  explicacao: 'Com o ângulo fora dos dois lados, o terceiro vértice pode ficar em duas posições: uma delas dá um triângulo de outra forma. O caso correto é lado, ângulo entre eles, lado.',
}, () => { s.caso = 'lla'; s.livre = 1; ligar('medidas', 'veredito'); palco.atualizar(); });
palco.painel('casos').append(casos.grupo, ctrlLivre.caixa);
palco.rodape('casos').append(p2.secao);

/* ---------- Sombra ---------- */
const ctrlSol = deslizante('Altura do Sol', { min: 35, max: 75 }, (v) => `${v}° acima do chão`, porSol);
const p3 = previsao({
  pergunta: 'No mesmo instante, uma pessoa de 1,6 m faz 2 m de sombra e um prédio faz 10 m. Qual é a altura do prédio?',
  opcoes: ['8 m', '9,6 m', '12,5 m'],
  certa: 0,
  explicacao: 'Os raios do Sol são paralelos, então os triângulos são semelhantes: altura ÷ 1,6 = 10 ÷ 2 = 5, e a altura é 8 m. Na tela, a árvore segue a mesma ideia.',
}, () => { ligar('sombras', 'triangulos', 'conta'); });
palco.painel('sombra').append(ctrlSol.caixa, el('p', { class: 'explicacao' }, 'Arraste o Sol. Calcule a altura da árvore antes de ligar "Altura da árvore".'));
palco.rodape('sombra').append(p3.secao);
const previsoes = [p1, p2, p3];

/* ---------- Desafios ---------- */
const em = (c: Cena, preparar: () => void) => () => { cenaDesafio = c; preparar(); palco.atualizar(); };
const ref = vertices(REFERENCIA.ab, REFERENCIA.ac);
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'faça uma cópia com perímetro igual à metade do original.', explicacao: 'O perímetro é multiplicado pelo mesmo fator dos lados: × 0,5.', conferir: () => s.k === 0.5, preparar: em('ampliar', () => { s.k = 1; s.giro = 0; }) },
  { enunciado: 'faça uma cópia com área 2,25 vezes a original.', explicacao: 'A área cresce com o quadrado do fator: 1,5² = 2,25.', conferir: () => s.k === 1.5, preparar: em('ampliar', () => { s.k = 1; s.giro = 0; }) },
  { enunciado: 'no caso "dois lados e outro ângulo", deixe na tela um triângulo que não seja semelhante à referência.', explicacao: 'É a segunda posição possível para o vértice C′: os dados se mantêm e a forma muda.', conferir: () => s.caso === 'lla' && !semelhantes(ref, candidato(s.caso, s.livre)), preparar: em('casos', () => { s.caso = 'aa'; s.livre = 0.25; }) },
  { enunciado: 'um triângulo tem ângulos de 40° e 75°; outro, de 75° e 65°. Eles são semelhantes?', opcoes: ['Sim', 'Não', 'Faltam os lados'], certa: 0, explicacao: 'O terceiro ângulo do primeiro é 65°: os três coincidem.', preparar: em('casos', () => { s.caso = 'aa'; }) },
  { enunciado: 'triângulos semelhantes têm lados correspondentes de 6 cm e 15 cm. Outro lado do menor mede 8 cm. Qual é o correspondente no maior?', opcoes: ['17 cm', '20 cm', '23 cm'], certa: 1, explicacao: 'A razão é 15 ÷ 6 = 2,5, e 8 × 2,5 = 20 cm.', preparar: em('ampliar', () => { s.k = 2; }) },
  { enunciado: 'uma vara de 2 m faz 3 m de sombra. Na mesma hora, um poste faz 12 m. Qual é a altura do poste?', opcoes: ['11 m', '8 m', '18 m'], certa: 1, explicacao: 'h ÷ 2 = 12 ÷ 3, então h = 8 m.', preparar: em('sombra', () => { s.sol = 40; }) },
]));
const extras = el('div', { class: 'tela-painel' });
palco.painel('desafio').append(trilha.caixa, extras);

const CONTROLES: Record<Cena, HTMLElement[]> = { ampliar: [ctrlK.caixa], casos: [casos.grupo, ctrlLivre.caixa], sombra: [] };
const casas = new Map(Object.values(CONTROLES).flat().map((c) => [c, { pai: c.parentNode!, antes: c.nextSibling }]));
function posicionar() {
  const querem = aba === 'desafio' ? CONTROLES[cenaDesafio] : [];
  for (const [c, casa] of [...casas].reverse()) if (!querem.includes(c) && c.parentNode === extras) casa.pai.insertBefore(c, casa.antes);
  for (const c of querem) if (c.parentNode !== extras) extras.append(c);
}

function desenhar({ aba: atual, mostrar }: Quadro<Id>) {
  aba = atual;
  const tela: Cena = atual === 'desafio' ? cenaDesafio : atual;
  const ver = atual === 'desafio' ? new Set<string>() : mostrar;
  pintar(cenaG, tela === 'ampliar' ? cenaAmpliar(s.k, s.giro, ver) : tela === 'casos' ? cenaCasos(s.caso, s.livre, ver) : cenaSombra(s.sol, ver));
  sol.visivel(tela === 'sombra');
  const r = (s.sol * Math.PI) / 180;
  sol.em(500 - 330 * Math.cos(r), 300 - 260 * Math.sin(r), `Sol a ${s.sol} graus`);
  posicionar();
  ctrlK.definir(s.k);
  ctrlGiro.definir(s.giro);
  casos.marcar(s.caso);
  ctrlLivre.definir(s.livre);
  ctrlSol.definir(s.sol);
}

palco.iniciar();
