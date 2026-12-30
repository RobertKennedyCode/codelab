/** Fractais (Ensino Médio): etapas, progressões geométricas, árvore e jogo do caos. */
import { botao } from '../../base/controles';
import { svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, numero as num, placa } from '../laboratorio';
import { lista, previsao } from '../mat8/ui';
import { arvore, cantor, caos, dimensao, koch, PULO, quantos, razao, sierpinski, tapete, TIPOS, type P, type Tipo } from './calculos';
import './estilo.css';

type Cena = 'etapas' | 'arvore' | 'caos';
type Tela = Cena | 'desafio';
const MAX: Record<Tipo, number> = { koch: 5, sierpinski: 7, tapete: 4, cantor: 6 };
const inicial = () => ({ tipo: 'koch' as Tipo, n: 2, galhos: 7, angulo: 28, k: 0.72, lados: 3, semente: 1 });
let e = inicial();
let aba: Tela = 'etapas';
let bancada: Cena = 'etapas';
const cenaAtual = (): Cena => (aba === 'desafio' ? bancada : aba);
const verE: Array<[string, string]> = [['conta', 'Progressão'], ['tabela', 'Tabela das etapas'], ['dimensao', 'Dimensão']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'fractais.html',
  titulo: 'Fractais',
  descricao: 'Figura que se repete em partes cada vez menores',
  roteiro: {
    objetivo: 'Construir fractais por repetição, descrever as etapas com progressões geométricas e perceber padrões parecidos na natureza.',
    perguntas: ['Em cada etapa, por quanto se multiplica o número de peças?', 'Como o floco de Koch pode ter perímetro cada vez maior e caber na mesma folha?', 'Se eu repetir para sempre, que área sobra no triângulo de Sierpinski?', 'Onde há formas assim na natureza?'],
    atividade: 'Em papel triangulado, cada grupo desenha três etapas do triângulo de Sierpinski e escreve a fórmula da etapa n. Depois juntam-se os triângulos da turma em um cartaz grande, que vira uma etapa a mais. No jogo do caos, a turma pode fazer os primeiros pontos com dado e régua. A tela mostra poucas etapas; o fractal é o resultado de repetir sem parar.',
  },
  abas: [
    { id: 'etapas', rotulo: 'Etapas', mostrar: verE },
    { id: 'arvore', rotulo: 'Árvore', mostrar: [['conta', 'Contagem dos galhos']] },
    { id: 'caos', rotulo: 'Jogo do caos', relogio: { duracao: 20, porSegundo: 1, passo: 0.5 }, mostrar: [['conta', 'Regra do jogo']] },
    { id: 'desafio', rotulo: 'Desafio', mostrar: verE },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; e = inicial(); sortearPontos(); r.voltar(); if (nova === 'desafio') trilha.abrir(); if (nova === 'caos') r.tocar(); },
  aoReiniciar: () => { e = inicial(); bancada = 'etapas'; sortearPontos(); palco.marcar('conta'); [p1, p2, p3].forEach((p) => p.reiniciar()); trilha.reiniciar(); if (aba === 'desafio') trilha.abrir(); },
});
const r = palco.relogio;
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); e.n = Math.min(e.n, MAX[e.tipo]); palco.atualizar(); };
const fundo = svg('g');
palco.mundo.append(fundo);
const vertices = (): P[] => Array.from({ length: e.lados }, (_, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / e.lados; return { x: 500 + 262 * Math.cos(a), y: (e.lados === 3 ? 372 : 322) + 262 * Math.sin(a) }; });
let pontos: P[] = [];
function sortearPontos() { pontos = caos(vertices(), PULO[e.lados], 6000, e.semente); }
sortearPontos();

function controles(c: Cena) {
  const t = lista<Tipo>('Fractal', (Object.keys(TIPOS) as Tipo[]).map((k) => [k, TIPOS[k].nome]), (v) => mudar({ tipo: v }));
  const n = deslizante('Etapa', { min: 0, max: 7 }, (v) => String(v), (v) => mudar({ n: v }));
  const g = deslizante('Repetições', { min: 0, max: 10 }, (v) => String(v), (v) => mudar({ galhos: v }));
  const a = deslizante('Ângulo dos galhos', { min: 0, max: 90, passo: 2 }, (v) => `${v}°`, (v) => mudar({ angulo: v }));
  const k = deslizante('Tamanho do próximo galho', { min: 0.4, max: 0.76, passo: 0.02 }, (v) => `${num(v * 100, 0)}%`, (v) => mudar({ k: v }));
  const l = lista('Figura de base', [['3', 'Triângulo'], ['5', 'Pentágono'], ['6', 'Hexágono']], (v) => { mudar({ lados: Number(v) }); sortearPontos(); r.voltar(); r.tocar(); palco.atualizar(); });
  const nos: Record<Cena, HTMLElement[]> = { etapas: [t.caixa, n.caixa, botao('Próxima etapa', () => mudar({ n: e.n >= MAX[e.tipo] ? 0 : e.n + 1 }))], arvore: [g.caixa, a.caixa, k.caixa], caos: [l.caixa, botao('Sortear de novo', () => { e.semente++; sortearPontos(); r.voltar(); r.tocar(); }, 'opcional')] };
  return { nos: nos[c], atualizar() { t.definir(e.tipo); n.caixa.querySelector('input')!.max = String(MAX[e.tipo]); n.definir(e.n); g.definir(e.galhos); a.definir(e.angulo); k.definir(e.k); l.definir(String(e.lados) as '3'); } };
}
const cs = (['etapas', 'arvore', 'caos'] as Cena[]).map(controles);
const ds = (['etapas', 'arvore'] as Cena[]).map(controles);
(['etapas', 'arvore', 'caos'] as Cena[]).forEach((c, i) => palco.painel(c).append(...cs[i].nos));
const p1 = previsao({ pergunta: 'A cada etapa do floco de Koch, o perímetro…', opcoes: ['cresce sem parar', 'cresce até um limite', 'não muda'], certa: 0, explicacao: 'Ele é multiplicado por 4/3 em toda etapa. A área, porém, nunca passa de 1,6 vez a do triângulo inicial.' }, () => { mudar({ tipo: 'koch', n: 4 }); palco.marcar('conta'); }, 'Ver a etapa 4');
const p2 = previsao({ pergunta: 'Uma árvore com 1 tronco faz 2 galhos em cada ponta. Depois de 5 repetições, quantas pontas há?', opcoes: ['10', '25', '32'], certa: 2, explicacao: 'O número dobra a cada repetição: 2⁵ = 32.' }, () => { mudar({ galhos: 5 }); palco.marcar('conta'); }, 'Contar');
const p3 = previsao({ pergunta: 'Marco milhares de pontos por sorteio, sempre no meio do caminho até um vértice. O que aparece?', opcoes: ['Uma mancha sem forma', 'Um triângulo cheio', 'Um desenho com buracos que se repetem'], certa: 2, explicacao: 'Mesmo com sorteio, a regra "metade do caminho" nunca deixa cair nos buracos: surge o triângulo de Sierpinski.' }, () => { mudar({ lados: 3 }); sortearPontos(); r.voltar(); r.tocar(); }, 'Jogar');
palco.rodape('etapas').append(p1.caixa);
palco.rodape('arvore').append(p2.caixa);
palco.rodape('caos').append(p3.caixa);
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Leve o triângulo de Sierpinski até a etapa em que há 81 triângulos.', explicacao: '3⁴ = 81: é a etapa 4.', conferir: () => e.tipo === 'sierpinski' && e.n === 4, preparar: em('etapas', { tipo: 'sierpinski' }) },
  { enunciado: 'Ache o fractal em que a medida é multiplicada por 8/9 a cada etapa.', explicacao: 'No tapete, de cada 9 quadrados sobram 8.', conferir: () => e.tipo === 'tapete', preparar: em('etapas', { n: 1 }) },
  { enunciado: 'No conjunto de Cantor, pare na primeira etapa em que resta menos de 30% do comprimento.', explicacao: '(2/3)³ ≈ 29,6%: etapa 3.', conferir: () => e.tipo === 'cantor' && e.n === 3, preparar: em('etapas', { tipo: 'cantor' }) },
  { enunciado: 'Faça uma árvore com exatamente 64 pontas.', explicacao: '2⁶ = 64: são 6 repetições.', conferir: () => e.galhos === 6, preparar: em('arvore', { galhos: 3 }) },
  { enunciado: 'O número de peças de um fractal, etapa por etapa, forma uma progressão…', opcoes: ['aritmética', 'geométrica'], certa: 1, explicacao: 'Cada etapa multiplica a anterior sempre pelo mesmo número.', preparar: em('etapas', { n: 2 }) },
]));
palco.painel('desafio').append(trilha.caixa, ...ds.flatMap((d) => d.nos));

const caminho = (p: P[]) => p.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join('L');
const FRACAO: Record<Tipo, [string, string]> = { koch: ['4', '3'], sierpinski: ['3', '4'], tapete: ['8', '9'], cantor: ['2', '3'] };
const SOBE = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹'];
const elevado = (n: number) => [...String(n)].map((d) => SOBE[Number(d)]).join('');
function cenaEtapas(ver: ReadonlySet<string>) {
  const { tipo, n } = e;
  const T = TIPOS[tipo];
  const lateral = ver.has('tabela');
  const cx = lateral ? 340 : 500;
  const k = lateral ? 0.86 : 1;
  let s = '';
  if (tipo === 'koch') {
    const L = 370 * k;
    const h = (L * Math.sqrt(3)) / 2;
    const y0 = 268 - (h * 2) / 3 + 18;
    const [a, b, c] = [{ x: cx, y: y0 }, { x: cx + L / 2, y: y0 + h }, { x: cx - L / 2, y: y0 + h }];
    s += `<path d="M${caminho([...koch(n, a, b), ...koch(n, b, c), ...koch(n, c, a)])}z" fill="#a5d8ff" stroke="#1864ab" stroke-width="${n > 3 ? 1.5 : 4}" stroke-linejoin="round"/>`;
  } else if (tipo === 'sierpinski') {
    const L = 440 * k;
    s += `<path d="${sierpinski(n, cx, 82, L).map(([x, y, l]) => `M${x.toFixed(1)} ${y.toFixed(1)}l${(l / 2).toFixed(1)} ${(l * 0.866).toFixed(1)}h${(-l).toFixed(1)}z`).join('')}" fill="#7048e8"/>`;
  } else if (tipo === 'tapete') {
    const L = 380 * k;
    s += `<path d="${tapete(n, cx - L / 2, 84, L).map(([x, y, l]) => `M${x.toFixed(2)} ${y.toFixed(2)}h${l.toFixed(2)}v${l.toFixed(2)}h${(-l).toFixed(2)}z`).join('')}" fill="#2f9e44"/>`;
  } else {
    const L = 660 * (lateral ? 0.58 : 1);
    for (let i = 0; i <= n; i++) s += cantor(i, cx - L / 2, L).map(([x, l]) => `<rect x="${x.toFixed(2)}" y="${96 + i * 54}" width="${Math.max(0.6, l).toFixed(2)}" height="28" fill="${i === n ? '#e8590c' : '#ffc9a3'}"/>`).join('');
  }
  s += placa(140, 14, 720, 48) + letra(`${T.nome} · etapa ${n}`, 500, 46, 23, '#364fc7');
  if (lateral) s += placa(560, 80, 300, 48 + (MAX[tipo] + 1) * 40) + letra('etapa', 598, 110, 18, '#495057') + letra(T.peca, 696, 110, 18, '#495057') + letra(T.medida, 806, 110, 18, '#495057') + Array.from({ length: MAX[tipo] + 1 }, (_, i) => `${i === n ? `<rect x="566" y="${120 + i * 40}" width="288" height="36" rx="6" fill="#fff3bf"/>` : ''}${letra(String(i), 598, 145 + i * 40, 20)}${letra(num(quantos(tipo, i)), 696, 145 + i * 40, 20)}${letra(`${num(razao(tipo) ** i * 100, 1)}%`, 806, 145 + i * 40, 20)}`).join('');
  const [a, b] = FRACAO[tipo];
  const linhas: string[] = [];
  if (ver.has('conta')) linhas.push(`${T.peca}: ${T.inicio > 1 ? `${T.inicio} · ` : ''}${T.pecas}${elevado(n)} = ${num(quantos(tipo, n))}`, `${T.medida}: (${a}/${b})${elevado(n)} = ${num(razao(tipo) ** n * 100, 1)}% do inicial`);
  if (ver.has('dimensao')) linhas.push(`dimensão: log ${T.pecas} ÷ log ${T.reduz} ≈ ${num(dimensao(tipo), 3)}`);
  if (linhas.length) s += placa(140, 586 - 16 - linhas.length * 31, 720, 16 + linhas.length * 31) + linhas.map((t, i) => letra(t, 500, 586 - 16 - (linhas.length - i) * 31 + 30, 21, i === 2 ? '#8a5300' : '#14182b')).join('');
  return s;
}
function cenaArvore(ver: ReadonlySet<string>) {
  const g = arvore(e.galhos, e.angulo, e.k, { x: 500, y: 560 }, 128 * Math.min(1, 0.72 / e.k + 0.1));
  const porNivel: string[] = [];
  for (const { a, b, nivel } of g) porNivel[nivel] = (porNivel[nivel] ?? '') + `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  let s = `<rect x="-2000" y="560" width="5000" height="2000" fill="#8fb573"/>` + porNivel.map((d, i) => `<path d="${d}" stroke="${i > 4 && i >= e.galhos - 2 ? '#2f9e44' : '#7a4a21'}" stroke-width="${Math.max(1.4, 20 * 0.66 ** i)}" stroke-linecap="round" fill="none"/>`).join('');
  s += placa(140, 14, 720, 48) + letra(ver.has('conta') ? `pontas: 2${elevado(e.galhos)} = ${num(2 ** e.galhos)} · galhos ao todo: ${num(2 ** (e.galhos + 1) - 1)}` : 'Cada galho faz dois galhos menores, sempre com a mesma regra', 500, 46, 22, '#364fc7');
  return s;
}
function cenaCaos(t: number, ver: ReadonlySet<string>) {
  // Os primeiros saem devagar, para ver a regra; depois, aos montes.
  const n = Math.min(6000, Math.floor(t < 5 ? t * 2 : 10 + (t - 5) ** 2.6 * 5.4));
  const v = vertices();
  let s = `<path d="M${caminho(v)}z" fill="#fff" stroke="#ced4da" stroke-width="3"/><path d="${pontos.slice(0, n).map((p) => `M${p.x.toFixed(1)} ${p.y.toFixed(1)}h2.6`).join('')}" stroke="#7048e8" stroke-width="2.600"/>`;
  s += v.map((p, i) => `<circle cx="${p.x}" cy="${p.y}" r="17" fill="#e8590c" stroke="#14182b" stroke-width="3"/>${letra('ABCDEF'[i], p.x, p.y + 7, 20, '#fff')}`).join('');
  if (n > 0 && t < 6) { const [a, b] = [n > 1 ? pontos[n - 2] : v[0], pontos[n - 1]]; s += `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#e8590c" stroke-width="4" stroke-dasharray="7 6"/><circle cx="${b.x}" cy="${b.y}" r="8" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>`; }
  return s + placa(140, 6, 720, 46) + letra(ver.has('conta') ? `Sorteie um vértice e ande ${{ 3: 'metade', 5: '62%', 6: 'dois terços' }[e.lados]} do caminho até ele · ${num(n)} pontos` : `${num(n)} pontos sorteados`, 500, 37, 20, '#364fc7');
}
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const c = cenaAtual();
  fundo.innerHTML = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#eef3fb"/>` + (c === 'etapas' ? cenaEtapas(mostrar) : c === 'arvore' ? cenaArvore(mostrar) : cenaCaos(tempo, mostrar));
  [...cs, ...ds].forEach((x) => x.atualizar());
  ds[0].nos.forEach((n) => (n.hidden = bancada !== 'etapas'));
  ds[1].nos.forEach((n) => (n.hidden = bancada !== 'arvore'));
}
palco.marcar('conta');
palco.iniciar();
