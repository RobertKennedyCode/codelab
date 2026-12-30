/** Radioatividade (Ensino Médio): meia-vida, datação e poder de penetração. */
import { botao, escolha } from '../../base/controles';
import { svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { grafico, letra, numero as num, parede, placa } from '../laboratorio';
import { lista, nota, previsao } from '../mat8/ui';
import { BARREIRAS, EMISSOES, idade, intactos, ISOTOPOS, passa, restante, sortear, type Emissao, type Nucleo } from './calculos';
import './estilo.css';

type Cena = 'meia' | 'data' | 'emite';
type Tela = Cena | 'desafio';
const OBJETOS = [
  { id: 'tecido', nome: 'Tecido antigo', resta: 0.75 },
  { id: 'carvao', nome: 'Carvão de fogueira', resta: 0.4 },
  { id: 'mamute', nome: 'Osso de mamute', resta: 0.06 },
  { id: 'dino', nome: 'Osso de dinossauro', resta: 0 },
] as const;
const N = 200;
const inicial = () => ({ iso: 'iodo' as string, semente: 1, objeto: 'tecido' as string, chute: 0, tipo: 'alfa' as Emissao, barreira: 0 });
let e = inicial();
let sorte = sortear(N, 1);
let aba: Tela = 'meia';
let bancada: Cena = 'meia';
const cenaAtual = (): Cena => (aba === 'desafio' ? bancada : aba);
const iso = () => ISOTOPOS.find((i) => i.id === e.iso)!;
const objeto = () => OBJETOS.find((o) => o.id === e.objeto)!;
/** O relógio conta meias-vidas: 5 delas em 20 segundos. */
const relogio = { duracao: 5, porSegundo: 0.25, passo: 0.1 };
const palco = montarPalco<Tela>(document.body, {
  pagina: 'radioatividade.html',
  titulo: 'Radioatividade',
  descricao: 'Amostra de núcleos que decaem com o tempo, e barreiras para as radiações',
  roteiro: {
    objetivo: 'Entender a meia-vida como um comportamento de conjunto, usar o carbono-14 para datar e comparar as emissões alfa, beta e gama.',
    perguntas: ['Dá para saber qual núcleo será o próximo a decair?', 'Depois de duas meias-vidas, a amostra acabou?', 'Por que o carbono-14 não serve para datar dinossauros?', 'Que barreira usar para cada tipo de radiação?'],
    atividade: 'A turma simula o decaimento com 100 moedas: a cada rodada, tira as que deram cara e anota quantas sobraram. Depois compara o gráfico das moedas com o da tela. Converse sobre o acidente com césio-137 em Goiânia, em 1987, e sobre os usos na medicina. As porcentagens dos objetos são exemplos para calcular, e não medidas de peças reais.',
  },
  abas: [
    { id: 'meia', rotulo: 'Meia-vida', relogio, mostrar: [['grafico', 'Gráfico'], ['conta', 'Contagem']] },
    { id: 'data', rotulo: 'Datação', mostrar: [['conta', 'Conta da idade']] },
    { id: 'emite', rotulo: 'Emissões', relogio: { duracao: 600, porSegundo: 1, passo: 0.25 }, mostrar: [['equacao', 'Equação nuclear']] },
    { id: 'desafio', rotulo: 'Desafio', relogio, mostrar: [['grafico', 'Gráfico'], ['conta', 'Contas'], ['equacao', 'Equação nuclear']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; e = inicial(); sorte = sortear(N, 1); r.voltar(); if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => { e = inicial(); sorte = sortear(N, 1); bancada = 'meia'; palco.marcar('grafico'); [p1, p2, p3].forEach((p) => p.reiniciar()); trilha.reiniciar(); if (aba === 'desafio') trilha.abrir(); },
});
const r = palco.relogio;
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const fundo = svg('g');
palco.mundo.append(fundo);

let grupos = 0;
function controles(c: Cena) {
  const i = lista('Material', ISOTOPOS.map((x) => [x.id, x.nome] as [string, string]), (v) => { mudar({ iso: v }); });
  const o = lista('Objeto', OBJETOS.map((x) => [x.id, x.nome] as [string, string]), (v) => mudar({ objeto: v, chute: 0 }));
  const q = deslizante('Idade estimada', { min: 0, max: 30000, passo: 100 }, (v) => `${num(v)} anos`, (v) => mudar({ chute: v }));
  const t = escolha<Emissao>('Radiação', `duas-colunas emissao${grupos++}`, (Object.keys(EMISSOES) as Emissao[]).map((k) => [k, EMISSOES[k].nome]), (tipo) => mudar({ tipo }));
  const b = lista('Barreira', BARREIRAS.map((n, k) => [String(k), n] as [string, string]), (v) => mudar({ barreira: Number(v) }));
  const outra = botao('Outra amostra', () => { sorte = sortear(N, ++e.semente); r.voltar(); r.tocar(); palco.atualizar(); }, 'opcional');
  const nos: Record<Cena, HTMLElement[]> = { meia: [i.caixa, outra], data: [o.caixa, q.caixa], emite: [t.grupo, b.caixa] };
  return { nos: nos[c], atualizar() { i.definir(e.iso); o.definir(e.objeto); q.definir(e.chute); t.marcar(e.tipo); b.definir(String(e.barreira)); } };
}
const CENAS: Cena[] = ['meia', 'data', 'emite'];
const cs = CENAS.map(controles);
const ds = CENAS.map(controles);
CENAS.forEach((c, i) => palco.painel(c).append(...cs[i].nos));
const uso = nota('');
palco.painel('meia').append(uso);
const p1 = previsao({ pergunta: 'Uma amostra tem 200 núcleos. Depois de 2 meias-vidas, restam cerca de…', opcoes: ['nenhum', '50', '100'], certa: 1, explicacao: 'Metade de 200 é 100, e metade de 100 é 50. O número exato varia, porque cada núcleo decai ao acaso.' }, () => { palco.marcar('conta'); r.voltar(); r.tocar(); }, 'Deixar decair');
const p2 = previsao({ pergunta: 'Um objeto tem 25% do carbono-14 de um ser vivo. Qual é a idade dele?', opcoes: ['Cerca de 5.700 anos', 'Cerca de 11.500 anos', 'Cerca de 23.000 anos'], certa: 1, explicacao: '25% são duas metades seguidas: 2 · 5.730 = 11.460 anos.' }, () => palco.marcar('conta'), 'Ver a curva');
const p3 = previsao({ pergunta: 'Qual radiação é barrada por uma folha de papel?', opcoes: ['Alfa', 'Beta', 'Gama'], certa: 0, explicacao: 'A partícula alfa é grande e tem carga 2+: perde energia logo. Mesmo assim, é muito perigosa se entrar no corpo.' }, () => mudar({ tipo: 'alfa', barreira: 0 }), 'Testar com papel');
palco.rodape('meia').append(p1.caixa);
palco.rodape('data').append(p2.caixa);
palco.rodape('emite').append(p3.caixa);
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; r.voltar(); r.pausar(); palco.atualizar(); };
const perto = () => objeto().resta > 0 && Math.abs(restante(e.chute, 5730) - objeto().resta) < 0.012;
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Ache a idade do carvão de fogueira, que tem 40% do carbono-14.', explicacao: 'Fica entre uma e duas meias-vidas: cerca de 7.600 anos.', conferir: () => e.objeto === 'carvao' && perto(), preparar: em('data', { objeto: 'carvao' }) },
  { enunciado: 'Escolha a barreira mais fina que segura a radiação beta.', explicacao: 'O papel não segura; o alumínio já basta.', conferir: () => e.tipo === 'beta' && e.barreira === 1, preparar: em('emite', { tipo: 'beta' }) },
  { enunciado: 'O iodo-131 tem meia-vida de 8 dias. Depois de 24 dias, que parte resta?', opcoes: ['1/3', '1/6', '1/8'], certa: 2, explicacao: '24 dias são 3 meias-vidas: ½ · ½ · ½ = 1/8.', preparar: em('meia') },
  { enunciado: 'Avance o tempo até restar cerca de 25% da amostra na curva (duas meias-vidas).', explicacao: 'Cada meia-vida corta a quantidade pela metade.', conferir: () => Math.abs(tempoAtual - 2) < 0.11, preparar: em('meia', { iso: 'cesio' }) },
  { enunciado: 'Na emissão alfa, o número atômico do núcleo…', opcoes: ['diminui 2', 'aumenta 1', 'não muda'], certa: 0, explicacao: 'A partícula alfa leva 2 prótons e 2 nêutrons: Z cai 2 e A cai 4.', preparar: em('emite') },
]));
palco.painel('desafio').append(trilha.caixa, ...ds.flatMap((d) => d.nos));
let tempoAtual = 0;

function cenaMeia(t: number, ver: ReadonlySet<string>) {
  const viva = intactos(sorte, t, 1);
  const antes = intactos(sorte, Math.max(0, t - 0.06), 1);
  const largo = ver.has('grafico');
  const [cols, d] = largo ? [14, 24] : [20, 34];
  const x0 = largo ? 152 : 158;
  let s = placa(140, 76, largo ? 344 : 720, largo ? 392 : 392);
  viva.forEach((v, i) => {
    const [x, y] = [x0 + 9 + (i % cols) * d, (largo ? 98 : 104) + Math.floor(i / cols) * (largo ? 25 : 36)];
    s += `<circle cx="${x}" cy="${y}" r="${largo ? 9.5 : 13}" fill="${v ? '#e8590c' : '#ced4da'}" stroke="${v ? '#7c2d06' : '#868e96'}" stroke-width="2"/>${antes[i] && !v ? `<circle cx="${x}" cy="${y}" r="17" fill="none" stroke="#ffd43b" stroke-width="5"/>` : ''}`;
  });
  const n = viva.filter(Boolean).length;
  const { meia, unidade, nome } = iso();
  s += placa(140, 14, 720, 48) + letra(`${nome}: ${num(t * meia, meia < 100 ? 1 : 0)} ${unidade} · ${num(t, 1)} meias-vidas`, 500, 46, 22, '#364fc7');
  if (ver.has('conta')) s += placa(140, 482, 720, 92) + letra(`restam ${n} de ${N} (${num((100 * n) / N, 0)}%)`, 160, 518, 21, '#a33407', 'start') + letra(`já decaíram: ${N - n}`, 840, 518, 21, '#495057', 'end') + letra(`esperado: ${N} · ½^${num(t, 1)} = ${num(N * restante(t, 1), 0)}`, 500, 554, 20);
  if (largo) {
    const g = grafico(496, 76, 364, 392, { x: [0, 5], y: [0, N], nomeX: 'meias-vidas', nomeY: 'núcleos restantes', marcasX: [0, 1, 2, 3, 4, 5].map((v) => [v, String(v)]), marcasY: [0, 25, 50, 100, 200].map((v) => [v, String(v)]) });
    const pontos = Array.from({ length: 101 }, (_, i) => i / 20);
    s += g.quadro + g.linha(pontos.map((q) => [q, N * restante(q, 1)] as const), '#adb5bd', 4, 'stroke-dasharray="9 7"') + g.linha(pontos.filter((q) => q <= t + 1e-6).map((q) => [q, intactos(sorte, q, 1).filter(Boolean).length] as const), '#e8590c', 5) + `<circle cx="${g.X(t)}" cy="${g.Y(n)}" r="8" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>`;
  }
  return s;
}
const FIGURA: Record<string, string> = {
  tecido: '<path d="M-52-34Q-26-44 0-34T52-34V34Q26 24 0 34T-52 34z" fill="#c2a878" stroke="#5c4520" stroke-width="4"/><path d="M-52-12Q-26-22 0-12T52-12M-52 12Q-26 2 0 12T52 12" fill="none" stroke="#a5111180" stroke-width="7"/>',
  carvao: '<path d="M-50 24L-34-20L-4-32L30-22L52 20L20 36H-30z" fill="#343a40" stroke="#14182b" stroke-width="4"/><path d="M-34-20L-10 6L-30 36M-4-32L-10 6L20 36M30-22L-10 6" stroke="#868e96" stroke-width="3" fill="none"/>',
  mamute: '<path d="M-54 26Q-20 40 14 8Q36-14 34-44Q58-8 26 24Q-14 58-54 38z" fill="#f1e3c0" stroke="#7a5a21" stroke-width="4"/>',
  dino: '<path d="M-40-10a14 14 0 1 1 18-18L30 14a14 14 0 1 1 10 18a14 14 0 1 1-20-6L-26-4a14 14 0 1 1-14-6z" fill="#d6c7a1" stroke="#5c4520" stroke-width="4"/>',
};
function cenaData(ver: ReadonlySet<string>) {
  const o = objeto();
  const g = grafico(330, 76, 530, 400, { x: [0, 30000], y: [0, 100], nomeX: 'idade (anos)', nomeY: 'carbono-14 restante (%)', marcasX: [0, 5730, 11460, 17190, 22920].map((v) => [v, num(v)]), marcasY: [0, 25, 50, 75, 100].map((v) => [v, String(v)]) });
  const y = restante(e.chute, 5730) * 100;
  const ok = perto();
  let s = placa(140, 76, 178, 400) + `<g transform="translate(229 170)">${FIGURA[o.id]}</g>` + letra(o.nome.split(' ')[0], 229, 254, 20) + letra(o.nome.split(' ').slice(1).join(' '), 229, 278, 18, '#495057') + letra('medido:', 229, 330, 18, '#495057') + letra(`${num(o.resta * 100)}%`, 229, 374, 38, '#a33407') + letra('do carbono-14', 229, 402, 17, '#495057');
  s += g.quadro + g.linha(Array.from({ length: 101 }, (_, i) => [i * 300, restante(i * 300, 5730) * 100] as const), '#1c7ed6', 5) + g.linha([[0, o.resta * 100], [30000, o.resta * 100]], '#e8590c', 4, 'stroke-dasharray="9 7"') + `<path d="M${g.X(e.chute)} ${g.Y(0)}V${g.Y(y)}" stroke="#14182b" stroke-width="3"/><circle cx="${g.X(e.chute)}" cy="${g.Y(y)}" r="10" fill="${ok ? '#51cf66' : '#ffd43b'}" stroke="#14182b" stroke-width="3"/>`;
  s += placa(140, 14, 720, 48) + letra(o.resta === 0 ? 'Já não há carbono-14: ele não serve para esta idade' : ok ? `Combina: cerca de ${num(e.chute)} anos` : 'Mova a idade até o ponto encontrar a linha laranja', 500, 46, 22, ok ? '#1b6b2c' : '#364fc7');
  if (ver.has('conta')) s += placa(140, 490, 720, 88) + (o.resta ? letra(`metades: log₂(1 ÷ ${num(o.resta)}) = ${num(-Math.log2(o.resta), 2)}`, 500, 524, 20) + letra(`idade = ${num(-Math.log2(o.resta), 2)} · 5.730 ≈ ${num(Math.round(idade(o.resta, 5730) / 100) * 100)} anos`, 500, 560, 21, '#364fc7') : letra('Os grandes dinossauros sumiram há 66 milhões de anos: mais de 11 mil meias-vidas.', 500, 524, 18) + letra('Para isso usam-se outros átomos, como o urânio-238.', 500, 558, 19, '#364fc7'));
  return s;
}
const nuclideo = ({ simbolo, z, a }: Nucleo, x: number, y: number) => letra(String(a), x - 4, y - 16, 19, '#14182b', 'end') + letra(num(z), x - 4, y + 12, 19, '#14182b', 'end') + letra(simbolo, x, y, 34, '#14182b', 'start');
function cenaEmite(t: number, ver: ReadonlySet<string>) {
  const E = EMISSOES[e.tipo];
  const cor = { alfa: '#e8590c', beta: '#1c7ed6', gama: '#7048e8' }[e.tipo];
  const [X0, XB] = [292, 560];
  const larg = [6, 20, 60][e.barreira];
  let s = `<rect x="${XB}" y="110" width="${larg}" height="280" fill="${['#f8f9fa', '#adb5bd', '#495057'][e.barreira]}" stroke="#14182b" stroke-width="3"/>${letra(BARREIRAS[e.barreira], XB + larg / 2, 420, 20)}`;
  const fr = passa(e.tipo, e.barreira);
  for (let i = 0; i < 14; i++) {
    const f = (t * (e.tipo === 'alfa' ? 0.35 : 0.6) + i * 0.618) % 1;
    const y = 134 + ((i * 97) % 232);
    const fura = i / 14 < fr;
    const x = X0 + f * (860 - X0);
    if (!fura && x > XB - 8) { if (x < XB + 60) s += `<circle cx="${XB - 8}" cy="${y}" r="${5 + (x - XB) / 5}" fill="none" stroke="${cor}" stroke-width="3" opacity="${Math.max(0, 1 - (x - XB) / 60)}"/>`; continue; }
    s += e.tipo === 'gama' ? `<path d="M${x - 22} ${y}q5-14 11 0t11 0t11 0" fill="none" stroke="${cor}" stroke-width="4"/>` : e.tipo === 'beta' ? `<circle cx="${x}" cy="${y}" r="7" fill="${cor}" stroke="#14182b" stroke-width="2"/>` : [[-6, -6, '#e03131'], [6, -6, '#868e96'], [-6, 6, '#868e96'], [6, 6, '#e03131']].map(([a, b, c]) => `<circle cx="${x + Number(a)}" cy="${y + Number(b)}" r="8" fill="${c}" stroke="#14182b" stroke-width="2"/>`).join('');
  }
  s += `<rect x="152" y="176" width="140" height="150" rx="14" fill="#495057" stroke="#14182b" stroke-width="4"/><circle cx="222" cy="251" r="44" fill="#ffd43b" stroke="#14182b" stroke-width="4"/>${[0, 120, 240].map((a) => `<path d="M0 0L-19-33A38 38 0 0 1 19-33z" fill="#14182b" transform="translate(222 251) rotate(${a})"/>`).join('')}<circle cx="222" cy="251" r="9" fill="#ffd43b" stroke="#14182b" stroke-width="3"/><rect x="286" y="196" width="10" height="110" fill="#1b2140"/>`;
  s += placa(140, 14, 720, 48) + letra(fr === 1 ? `${E.nome} atravessa: ${BARREIRAS[e.barreira].toLowerCase()} não basta` : fr ? 'O chumbo enfraquece a radiação gama, mas parte passa' : `${E.nome} para ${['no papel', 'no alumínio', 'no chumbo'][e.barreira]}`, 500, 46, 22, fr ? '#a33407' : '#1b6b2c');
  if (ver.has('equacao')) s += placa(140, 446, 720, 128) + nuclideo(E.pai, 240, 508) + letra('→', 376, 508, 34) + nuclideo(E.filho, 466, 508) + letra('+', 586, 508, 34) + (e.tipo === 'gama' ? letra('γ', 670, 508, 36, cor) : nuclideo(E.saida, 670, 508)) + letra(e.tipo === 'gama' ? 'Só sai energia: o número de prótons e de nêutrons não muda.' : `massa: ${E.pai.a} = ${E.filho.a} + ${E.saida.a}   ·   carga: ${E.pai.z} = ${E.filho.z} ${E.saida.z < 0 ? '− 1' : `+ ${E.saida.z}`}`, 500, 554, 20, '#495057');
  return s;
}
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  tempoAtual = tempo;
  const c = cenaAtual();
  fundo.innerHTML = parede() + (c === 'meia' ? cenaMeia(Math.min(5, tempo), mostrar) : c === 'data' ? cenaData(mostrar) : cenaEmite(tempo, mostrar));
  uso.textContent = `Meia-vida: ${num(iso().meia, 1)} ${iso().unidade}. Lembre: ${iso().uso}.`;
  [...cs, ...ds].forEach((x) => x.atualizar());
  ds.forEach((d, i) => d.nos.forEach((n) => (n.hidden = bancada !== CENAS[i])));
}
palco.marcar('grafico');
palco.iniciar();
