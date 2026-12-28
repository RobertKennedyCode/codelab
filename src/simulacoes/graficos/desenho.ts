/** Mural da escola: cartaz com colunas, barras ou linha, tabela e a comparação de eixos. */
import { tx } from '../mat6/svg';
import { razaoAparente, topoDoEixo, total } from './calculos';

export interface Dados {
  titulo: string;
  categoria: string;
  medida: string;
  fonte: string;
  nomes: string[];
  series: Array<{ nome: string; valores: number[] }>;
}
export type Formato = 'colunas' | 'barras' | 'linha';

export const CORES = ['#1971c2', '#e8590c', '#2b8a3e', '#862e9c', '#c2255c'];
export const escapar = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const curto = (t: string) => escapar(t.length > 11 ? `${t.slice(0, 10)}…` : t);

const mural = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#d8a873"/>
  <path d="M40 30h9M180 570h9M905 110h9M120 300h9M890 420h9M300 585h9M720 14h9" stroke="#a9744f" stroke-width="9" stroke-linecap="round"/>
  <rect x="148" y="22" width="704" height="558" rx="8" fill="#fffdf7" stroke="#7a4f22" stroke-width="6"/>
  <circle cx="168" cy="42" r="9" fill="#e03131"/><circle cx="832" cy="42" r="9" fill="#1971c2"/>`;

/** Geometria do gráfico; o fundo sobe quando a tabela aparece. */
export function quadro(tabela: boolean) {
  return { x0: 250, x1: 815, y0: 110, y1: tabela ? 350 : 470 };
}

/** Centro e topo de cada coluna da primeira série: é onde ficam as alças. */
export function pontos(d: Dados, formato: Formato, tabela: boolean) {
  const q = quadro(tabela);
  const { topo } = topoDoEixo(Math.max(...d.series.flatMap((s) => s.valores)));
  const n = d.nomes.length;
  return d.series[0].valores.map((v, i) =>
    formato === 'barras'
      ? { x: q.x0 + (v / topo) * (q.x1 - q.x0), y: q.y0 + ((i + 0.5) * (q.y1 - q.y0)) / n }
      : { x: q.x0 + ((i + 0.5) * (q.x1 - q.x0)) / n, y: q.y1 - (v / topo) * (q.y1 - q.y0) },
  );
}

/** `cresce` de 0 a 1 multiplica as colunas; `voto` é quem está votando agora. */
export function cenaGrafico(d: Dados, formato: Formato, mostrar: ReadonlySet<string>, cresce = 1, voto?: { i: number; f: number; n: number; de: number }) {
  const tabela = mostrar.has('tabela');
  const q = quadro(tabela);
  const [w, h] = [q.x1 - q.x0, q.y1 - q.y0];
  const { topo, passo } = topoDoEixo(Math.max(...d.series.flatMap((s) => s.valores)));
  const n = d.nomes.length;
  const deitado = formato === 'barras';
  let s = mural;
  if (mostrar.has('titulo')) s += tx(escapar(d.titulo), 500, 62);
  for (let v = 0; v <= topo; v += passo) {
    if (deitado) {
      const x = q.x0 + (v / topo) * w;
      s += `<path d="M${x} ${q.y0}v${h}" stroke="#ced4da" stroke-width="2"/>${tx(v, x, q.y1 + 26, 'p')}`;
    } else {
      const y = q.y1 - (v / topo) * h;
      s += `<path d="M${q.x0} ${y}h${w}" stroke="#ced4da" stroke-width="2"/>${tx(v, q.x0 - 10, y + 6, 'p', '#14182b', 'end')}`;
    }
  }
  const faixa = (deitado ? h : w) / n;
  const larg = (faixa * 0.66) / d.series.length;
  const linha: string[][] = d.series.map(() => []);
  d.series.forEach((serie, k) =>
    serie.valores.forEach((v, i) => {
      const ini = i * faixa + faixa * 0.17 + k * larg;
      const tam = (v / topo) * (deitado ? w : h) * cresce;
      // A segunda série é listrada: a cor não é a única pista.
      const tinta = k ? 'url(#gra-listras)' : d.series.length > 1 ? CORES[0] : CORES[i % CORES.length];
      if (formato === 'linha') {
        const [x, y] = [q.x0 + (i + 0.5) * faixa, q.y1 - tam];
        linha[k].push(`${x} ${y}`);
        if (mostrar.has('valores')) s += tx(v, x, y - 20, 'p halo');
        s += `<circle cx="${x}" cy="${y}" r="9" fill="${CORES[k]}"/>`;
      } else if (deitado) {
        s += `<rect x="${q.x0}" y="${q.y0 + ini}" width="${tam}" height="${larg}" fill="${tinta}"/>`;
        if (mostrar.has('valores')) s += tx(v, q.x0 + tam + 26, q.y0 + ini + larg / 2 + 6, 'p halo');
      } else {
        s += `<rect x="${q.x0 + ini}" y="${q.y1 - tam}" width="${larg}" height="${tam}" fill="${tinta}"/>`;
        if (mostrar.has('valores')) s += tx(v, q.x0 + ini + larg / 2, q.y1 - tam - 16, 'p halo');
      }
    }),
  );
  if (formato === 'linha') linha.forEach((p, k) => (s += `<path d="M${p.join('L')}" fill="none" stroke="${CORES[k]}" stroke-width="5" ${k ? 'stroke-dasharray="12 7"' : ''}/>`));
  d.nomes.forEach((nome, i) => {
    s += deitado ? tx(curto(nome), q.x0 - 10, q.y0 + (i + 0.5) * faixa + 6, 'p', '#14182b', 'end') : tx(curto(nome), q.x0 + (i + 0.5) * faixa, q.y1 + 28, 'p');
  });
  s += `<path d="M${q.x0} ${q.y0}V${q.y1}H${q.x1}" fill="none" stroke="#14182b" stroke-width="4"/>`;
  if (mostrar.has('eixos')) {
    const [vertical, horizontal] = deitado ? [d.categoria, d.medida] : [d.medida, d.categoria];
    s += tx(escapar(vertical), 160, 92, 'p', '#862e9c', 'start') + tx(escapar(horizontal), 500, q.y1 + 56, 'p', '#862e9c');
  }
  if (mostrar.has('legenda') && d.series.length > 1)
    d.series.forEach((serie, k) => (s += `<rect x="${530 + k * 150}" y="76" width="26" height="20" fill="${k ? 'url(#gra-listras)' : CORES[0]}"/>${tx(escapar(serie.nome), 562 + k * 150, 93, 'p', '#14182b', 'start')}`));
  if (tabela) {
    const linhas = [[d.categoria, ...d.nomes, 'Total'], ...d.series.map((serie) => [d.series.length > 1 ? serie.nome : d.medida, ...serie.valores.map(String), String(total(serie.valores))])];
    linhas.forEach((celulas, k) => {
      const y = 444 + k * 36;
      s += `<rect x="166" y="${y - 25}" width="668" height="36" fill="${k ? '#fff' : '#e7f5ff'}" stroke="#495057" stroke-width="2"/>`;
      celulas.forEach((c, i) => (s += tx(curto(c), i ? 166 + 150 + (i - 0.5) * (518 / (n + 1)) : 241, y, 'p')));
    });
  }
  if (voto) {
    // O estudante sobe até o alto da coluna em que votou.
    const alvo = pontos(d, formato, tabela)[voto.i];
    const [vx, vy] = [500 + (alvo.x - 500) * voto.f, 640 + (alvo.y - 24 - 640) * voto.f - 60 * 4 * voto.f * (1 - voto.f)];
    const pele = ['#8d5a3b', '#f2c29b', '#e0ac69', '#6f4221', '#ffdbac'][voto.n % 5];
    s += `<g transform="translate(${vx.toFixed(1)} ${vy.toFixed(1)})"><path d="M-20 34q0-24 20-24t20 24z" fill="${CORES[voto.i % CORES.length]}" stroke="#14182b" stroke-width="2.5"/><circle r="17" fill="${pele}" stroke="#14182b" stroke-width="2.5"/><path d="M-17-3q2-17 17-16t17 16q-8-8-17-7t-17 7z" fill="${['#111', '#3b2314', '#7a3b12'][voto.n % 3]}"/><circle cx="-6" cy="1" r="2"/><circle cx="6" cy="1" r="2"/><path d="M-6 8q6 5 12 0" fill="none" stroke="#14182b" stroke-width="2"/></g><rect x="330" y="26" width="340" height="50" rx="12" fill="#ffe066" stroke="#14182b" stroke-width="4"/>${tx(`voto ${voto.n} de ${voto.de}: ${curto(d.nomes[voto.i])}`, 500, 59)}`;
  }
  if (mostrar.has('fonte')) s += tx(escapar(d.fonte), 500, 572, 'p', '#495057');
  return `<defs><pattern id="gra-listras" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#ffd8a8"/><rect width="6" height="12" fill="#e8590c"/></pattern></defs>${s}`;
}

/** Os mesmos dois valores com o eixo começando em `inicio`. */
export const COMPARA = { nomes: ['Marca Sol', 'Marca Lua'], valores: [44, 42] };
export function cenaEixo(inicio: number, mostrar: ReadonlySet<string>) {
  const [y0, y1, topo] = [110, 470, 45];
  const y = (v: number) => y1 - ((v - inicio) / (topo - inicio)) * (y1 - y0);
  let s = mural + tx('Aprovação em uma pesquisa (em %)', 500, 66);
  // Com o eixo em movimento, as marcas continuam em números redondos.
  const passo = inicio >= 35 ? 1 : 5;
  for (let v = Math.ceil(inicio / passo) * passo; v <= topo; v += passo) s += `<path d="M250 ${y(v)}h550" stroke="#ced4da" stroke-width="2"/>${tx(v, 238, y(v) + 6, 'p', '#14182b', 'end')}`;
  COMPARA.valores.forEach((v, i) => {
    const x = 340 + i * 260;
    s += `<rect x="${x}" y="${y(v)}" width="140" height="${y1 - y(v)}" fill="${i ? '#e8590c' : '#1971c2'}"/>${tx(COMPARA.nomes[i], x + 70, y1 + 32)}`;
    if (mostrar.has('valores')) s += tx(`${v}%`, x + 70, y(v) - 14, 'halo');
  });
  s += `<path d="M250 ${y0}V${y1}H800" fill="none" stroke="#14182b" stroke-width="4"/>`;
  if (inicio > 0) s += `<path d="M238 ${y1 - 8}l24-10M238 ${y1 + 2}l24-10" stroke="#c92a2a" stroke-width="5"/>`;
  if (mostrar.has('comparar')) s += `<rect x="180" y="520" width="640" height="46" rx="10" fill="#fff3bf"/>${tx(`Sol parece ${razaoAparente(COMPARA.valores[0], COMPARA.valores[1], inicio).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} × Lua · diferença real: ${COMPARA.valores[0] - COMPARA.valores[1]} pontos`, 500, 550, 'p')}`;
  return s;
}
