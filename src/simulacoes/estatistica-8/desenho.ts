import { cartao, fundo, num, tx } from '../mat8/ui';
import { amplitude, classes, media, mediana, moda, type Aluno, type Grafico, type Metodo, PESQUISAS } from './calculos';

const COR: Record<number, string> = { 6: '#1c7ed6', 7: '#f08c00', 8: '#2f9e44', 9: '#ae3ec9' };
export const NOME: Record<Metodo, string> = { casual: 'casual simples', sistematica: 'sistemática', estratificada: 'estratificada' };
const textoModa = (v: number[]) => { const m = moda(v); return m.length ? m.slice(0, 3).join(' e ') : 'não há'; };

export function cenaAmostra(pop: Aluno[], amostra: number[], metodo: Metodo, medias: number[], mostrar: ReadonlySet<string>, sorteio?: { f: number; antes: number }) {
  let s = fundo('#f1f3f5') + tx('Escola: 200 estudantes (o número é o ano)', 500, 30, 'p');
  // Um estudante por vez; no sorteio de várias amostras, elas se sucedem.
  const varias = sorteio ? medias.length - sorteio.antes > 1 : false;
  const saiu = sorteio && !varias ? Math.ceil(sorteio.f * amostra.length) : amostra.length;
  const marcados = new Set(varias && sorteio!.f < 1 ? amostra.map((k) => (k * 7 + Math.floor(sorteio!.f * 10) * 53) % pop.length) : amostra.slice(0, saiu));
  const agora = sorteio && !varias ? amostra[saiu - 1] : -1;
  if (sorteio) medias = medias.slice(0, varias ? sorteio.antes + Math.round((medias.length - sorteio.antes) * sorteio.f) : sorteio.f < 1 ? sorteio.antes : medias.length);
  pop.forEach((a, i) => {
    const x = 186 + (i % 20) * 33;
    const y = 58 + Math.floor(i / 20) * 33;
    const sim = marcados.has(i);
    if (i === agora) s += `<circle cx="${x}" cy="${y}" r="21" fill="none" stroke="#14182b" stroke-width="5"/>`;
    s += `<circle cx="${x}" cy="${y}" r="14" fill="${sim ? COR[a.ano] : '#fff'}" stroke="${COR[a.ano]}" stroke-width="3"/>${tx(a.ano, x, y + 5, 'pp', sim ? '#fff' : '#14182b')}`;
  });
  s += cartao(170, 385, 660, 195);
  const alturas = amostra.map((i) => pop[i].altura);
  if (!alturas.length) return s + tx('Escolha o método e toque em "Sortear amostra"', 500, 490, '');
  if (mostrar.has('relatorio')) {
    s += tx(`Relatório: amostra ${NOME[metodo]} de ${alturas.length} estudantes`, 500, 418, '', '#5f3dc4');
    s += tx(`média ${num(media(alturas), 1)} cm · mediana ${num(mediana(alturas), 1)} cm · moda ${textoModa(alturas)}`, 500, 458, 'p') + tx(`amplitude ${amplitude(alturas)} cm`, 500, 490, 'p');
    s += tx(`Conclusão: a altura típica fica perto de ${num(mediana(alturas), 0)} cm.`, 500, 530, 'p') + tx('Outra amostra pode dar valores um pouco diferentes.', 500, 560, 'pp');
    return s;
  }
  // Médias de cada amostra sorteada, numa reta de 140 a 175 cm.
  const x = (v: number) => 210 + ((v - 145) / 25) * 580;
  s += tx('Média de altura de cada amostra sorteada (cm)', 500, 413, 'p') + `<path d="M200 525H800" stroke="#14182b" stroke-width="4"/>`;
  for (let v = 145; v <= 170; v += 5) s += `<path d="M${x(v)} 517v16" stroke="#14182b" stroke-width="2"/>` + tx(v, x(v), 558, 'p');
  const pilhas = new Map<number, number>();
  medias.forEach((m, i) => {
    const k = Math.round(m * 2);
    const n = pilhas.get(k) ?? 0;
    pilhas.set(k, n + 1);
    s += `<circle cx="${x(k / 2)}" cy="${510 - Math.min(n, 7) * 12}" r="6" fill="${i === medias.length - 1 ? '#e8590c' : '#495057'}"/>`;
  });
  if (mostrar.has('media')) s += tx(`média desta amostra: ${num(media(alturas), 1)} cm`, 290, 440, 'p halo', '#a84300');
  if (mostrar.has('populacao')) {
    const m = media(pop.map((a) => a.altura));
    s += `<path d="M${x(m)} 445v90" stroke="#1c7ed6" stroke-width="4" stroke-dasharray="7 5"/>` + tx(`escola toda: ${num(m, 1)} cm`, 710, 440, 'p halo', '#1864ab');
  }
  return s;
}

export const EIXO = { x0: 200, x1: 660, y: 450, min: 130, max: 200 };
/** Altura máxima do estudante novo; o eixo vai além para caber a última classe. */
export const NOVO_MAX = 190;
export const xAltura = (v: number) => EIXO.x0 + ((v - EIXO.min) / (EIXO.max - EIXO.min)) * (EIXO.x1 - EIXO.x0);

export function cenaClasses(dados: number[], novo: number, largura: number, mostrar: ReadonlySet<string>, f = 1) {
  const todos = [...dados, novo];
  const cs = classes(todos, largura);
  const max = Math.max(...cs.map((c) => c.f));
  let s = fundo('#fff9db') + tx(`Alturas de ${todos.length} estudantes, em classes de ${largura} cm`, 440, 40, 'p');
  // Montagem: os estudantes entram um a um nas classes.
  const entraram = todos.slice(0, Math.round(todos.length * f));
  for (const classe of cs) {
    const c = { ...classe, f: entraram.filter((v) => v >= classe.de && v < classe.ate).length };
    const x = xAltura(c.de);
    const w = xAltura(c.ate) - x;
    const h = (c.f / max) * 210;
    s += `<rect x="${x}" y="${EIXO.y - 130 - h}" width="${w}" height="${h}" fill="#ffd43b" stroke="#a87900" stroke-width="3"/>` + tx(c.f, x + w / 2, EIXO.y - 138 - h, 'p');
  }
  s += `<path d="M${EIXO.x0 - 10} ${EIXO.y - 130}H${EIXO.x1 + 10}M${EIXO.x0 - 10} ${EIXO.y}H${EIXO.x1 + 10}" stroke="#14182b" stroke-width="3"/>`;
  for (let v = EIXO.min; v <= EIXO.max; v += 10) s += `<path d="M${xAltura(v)} ${EIXO.y - 130}v8M${xAltura(v)} ${EIXO.y}v8" stroke="#14182b" stroke-width="2"/>` + tx(v, xAltura(v), EIXO.y - 102, 'pp') + tx(v, xAltura(v), EIXO.y + 30, 'pp');
  const pilhas = new Map<number, number>();
  entraram.forEach((v, i) => {
    const n = pilhas.get(v) ?? 0;
    pilhas.set(v, n + 1);
    s += `<circle cx="${xAltura(v)}" cy="${EIXO.y - 10 - n * 11}" r="${f < 1 && i === entraram.length - 1 ? 9 : 5.5}" fill="${i === todos.length - 1 || (f < 1 && i === entraram.length - 1) ? '#e8590c' : '#364fc7'}"/>`;
    if (f < 1 && i === entraram.length - 1) s += `<path d="M${xAltura(v)} ${EIXO.y - 24 - n * 11}V${EIXO.y - 122}" stroke="#e8590c" stroke-width="3" stroke-dasharray="6 5"/>`;
  });
  s += tx('arraste o estudante laranja', 430, EIXO.y + 49, 'pp', '#a84300');
  const marca = (v: number, cor: string, traco: string) => `<path d="M${xAltura(v)} ${EIXO.y - 66}v78" stroke="${cor}" stroke-width="4" stroke-dasharray="${traco}"/>`;
  if (mostrar.has('media')) s += marca(media(todos), '#c92a2a', '0');
  if (mostrar.has('mediana')) s += marca(mediana(todos), '#2b8a3e', '8 4');
  s += cartao(680, 60, 190, 330);
  const linhas: Array<[string, string, string, string]> = [
    ['media', 'Média', `${num(media(todos), 1)} cm`, '#c92a2a'],
    ['mediana', 'Mediana', `${num(mediana(todos), 1)} cm`, '#2b8a3e'],
    ['moda', 'Moda', textoModa(todos), '#5f3dc4'],
    ['amplitude', 'Amplitude', `${amplitude(todos)} cm`, '#1864ab'],
  ];
  linhas.forEach(([id, rotulo, valor, cor], i) => (s += tx(rotulo, 775, 92 + i * 80, 'p', cor) + tx(mostrar.has(id) ? valor : '?', 775, 126 + i * 80, '')));
  if (mostrar.has('tabela')) s += cartao(180, 510, 640, 76) + cs.map((c, i) => tx(`${c.de}⊢${c.ate}`, 190 + (i + 0.5) * (620 / cs.length), 535, 'pp') + tx(c.f, 190 + (i + 0.5) * (620 / cs.length), 568, 'p')).join('');
  return s;
}

const CORES = ['#1c7ed6', '#f08c00', '#2f9e44', '#ae3ec9', '#e03131'];

export function cenaGraficos(qual: number, tipo: Grafico, mostrar: ReadonlySet<string>, f = 1) {
  const d = PESQUISAS[qual];
  const total = d.valores.reduce((a, b) => a + b, 0);
  const max = Math.max(...d.valores);
  let s = fundo('#f8f0fc') + tx(d.nome, 500, 50, 'g') + cartao(160, 75, 680, 400);
  const n = d.valores.length;
  if (tipo === 'setores') {
    let a = -Math.PI / 2;
    d.valores.forEach((v, i) => {
      const b = a + (v / total) * 2 * Math.PI * Math.max(0.01, f);
      s += `<path d="M390 275L${390 + 170 * Math.cos(a)} ${275 + 170 * Math.sin(a)}A170 170 0 ${b - a > Math.PI ? 1 : 0} 1 ${390 + 170 * Math.cos(b)} ${275 + 170 * Math.sin(b)}z" fill="${CORES[i]}" stroke="#fff" stroke-width="3"/>`;
      s += tx(i + 1, 390 + 115 * Math.cos((a + b) / 2), 281 + 115 * Math.sin((a + b) / 2), '', '#fff');
      s += `<rect x="610" y="${170 + i * 46}" width="26" height="26" fill="${CORES[i]}"/>` + tx(`${i + 1}. ${d.rotulos[i]}: ${num((v / total) * 100, 0)}%`, 646, 190 + i * 46, 'p', '#14182b', 'start');
      a = b;
    });
  } else {
    const x = (i: number) => 230 + (i + 0.5) * (580 / n);
    const y = (v: number) => 410 - (v / max) * 270 * f;
    s += `<path d="M230 110V410H820" fill="none" stroke="#14182b" stroke-width="4"/>` + tx(d.unidade, 230, 100, 'p');
    if (tipo === 'linha') s += `<path d="M${d.valores.map((v, i) => `${x(i)} ${y(v)}`).join('L')}" fill="none" stroke="#5f3dc4" stroke-width="5"/>`;
    d.valores.forEach((v, i) => {
      s += tipo === 'colunas' ? `<rect x="${x(i) - 34}" y="${y(v)}" width="68" height="${410 - y(v)}" fill="${CORES[i]}"/>` : `<circle cx="${x(i)}" cy="${y(v)}" r="9" fill="#5f3dc4"/>`;
      s += tx(v, x(i), y(v) - 14, 'p halo') + tx(d.rotulos[i], x(i), 440, 'p');
    });
  }
  if (mostrar.has('avaliacao')) {
    const ok = d.adequados.includes(tipo);
    s += cartao(230, 495, 540, 70, ok ? '#2f9e44' : '#e8590c') + tx(ok ? '✔ Este gráfico é adequado' : '✘ Este gráfico não é adequado', 500, 538, '', ok ? '#146c2e' : '#a84300');
  }
  return s;
}
