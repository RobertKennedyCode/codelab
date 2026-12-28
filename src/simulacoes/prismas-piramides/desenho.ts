/** Desenho do sólido (ou da planificação) sobre uma mesa de ateliê, e a tabela do padrão. */
import { tx } from '../mat6/svg';
import { contagem, faces, malha, nomeDaBase, nomeDoSolido, projetar, type P3, type Tipo } from './calculos';

export interface Cena {
  tipo: Tipo;
  n: number;
  aberto: number;
  giro: number;
  inclinacao: number;
  mostrar: ReadonlySet<string>;
  /** Contagem em andamento: o que está sendo contado e quantos já foram. */
  contando?: { o: 'vertices' | 'faces' | 'arestas'; ate: number };
}

const fundo = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#dbe4ff"/>
  <path d="M-2000 330H3000V3000H-2000z" fill="#d9a86c"/>
  <path d="M-2000 330H3000M-2000 420H3000M-2000 510H3000M-2000 610H3000" stroke="#b07b43" stroke-width="4"/>
  <path d="M230 330v90M640 420v90M360 510v100M780 330v90" stroke="#b07b43" stroke-width="4"/>
  <g transform="translate(60 380) rotate(-18)"><rect width="26" height="170" fill="#ffd43b" stroke="#8a6500" stroke-width="3"/><path d="M0 170l13 34 13-34z" fill="#f4cf8f" stroke="#8a6500" stroke-width="3"/><rect y="-22" width="26" height="22" rx="5" fill="#ff8787" stroke="#8a2a2a" stroke-width="3"/></g><g transform="translate(900 370) rotate(8)"><rect width="46" height="230" rx="5" fill="#74c0fc" stroke="#1864ab" stroke-width="3"/>${Array.from({ length: 21 }, (_, i) => `<path d="M0 ${12 + i * 10}h${i % 5 ? 9 : 18}" stroke="#0b3d6e" stroke-width="2"/>`).join('')}</g>
  <rect x="150" y="70" width="700" height="500" rx="26" fill="#2b8a3e" opacity=".92" stroke="#1b5e2a" stroke-width="6"/>
  <path d="M190 110h620M190 190h620M190 270h620M190 350h620M190 430h620M190 510h620M250 90v460M370 90v460M490 90v460M610 90v460M730 90v460" stroke="#69db7c" stroke-width="1.5" opacity=".45"/>`;

export function cenaSolido({ tipo, n, aberto, giro, inclinacao, mostrar: pedido, contando }: Cena) {
  const mostrar: ReadonlySet<string> = contando ? new Set<string>([...['nome', 'formas'].filter((m) => pedido.has(m)), contando.o]) : pedido;
  /** Durante a contagem, só os que já foram contados; o último fica em destaque. */
  const conta = (i: number) => !contando || i < contando.ate;
  const ultimo = (i: number) => (contando && i === contando.ate - 1 ? 1.45 : 1);
  const inc = inclinacao + (1.45 - inclinacao) * aberto;
  const lista = faces(tipo, n, aberto);
  const vista = lista.map((f) => ({ ...f, pontos: f.pontos.map((p) => projetar(p, giro, inc)) }));
  // Enquadra o que há na tela, sem ampliar demais o sólido fechado.
  const todos = vista.flatMap((f) => f.pontos);
  const xs = todos.map((p) => p[0]);
  const ys = todos.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const escala = Math.min(180, 640 / (x1 - x0), 390 / (y1 - y0));
  const tela = (p: P3) => [500 + (p[0] - (x0 + x1) / 2) * escala, 300 - (p[1] - (y0 + y1) / 2) * escala];
  const d = (pontos: P3[]) => `M${pontos.map((p) => tela(p).map((v) => v.toFixed(1)).join(' ')).join('L')}Z`;
  const centro = (pontos: P3[]): P3 => pontos.reduce<P3>((s, p) => [s[0] + p[0] / pontos.length, s[1] + p[1] / pontos.length, s[2] + p[2] / pontos.length], [0, 0, 0]);

  // Visibilidade no sólido fechado: a normal que sai do sólido aponta para quem olha?
  const meioDoSolido = centro(todos);
  const deFrente = vista.map((f) => {
    const [a, b, c] = f.pontos;
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const m = centro(f.pontos);
    if (normal.reduce((s, x, i) => s + x * (m[i] - meioDoSolido[i]), 0) < 0) normal = normal.map((x) => -x);
    return normal[2] > 1e-6;
  });
  const fechado = aberto === 0;
  const colorir = mostrar.has('faces');
  const cores = ['#ffd43b', '#74c0fc', '#ffa8a8', '#b197fc', '#8ce99a', '#ffc078', '#66d9e8', '#faa2c1', '#c0eb75', '#e599f7'];
  let s = fundo;
  const ordem = vista.map((f, i) => ({ f, i, z: centro(f.pontos)[2] })).sort((a, b) => a.z - b.z);
  for (const { f, i } of ordem) {
    const cor = colorir && conta(i) ? cores[i] : f.tipo === 'base' ? '#ffd43b' : i % 2 ? '#74c0fc' : '#a5d8ff';
    s += `<path d="${d(f.pontos)}" fill="${cor}" fill-opacity="${fechado && deFrente[i] ? 0.86 : 0.95}" stroke="#14182b" stroke-width="${fechado ? 0 : 4}" stroke-linejoin="round"/>`;
    if (!fechado && f.tipo === 'base') s += `<path d="${d(f.pontos)}" fill="none" stroke="#a84300" stroke-width="3" stroke-dasharray="9 7"/>`;
  }
  // Arestas e vértices são os do sólido, mesmo quando a planificação separa as cópias.
  const m = malha(faces(tipo, n, 0));
  const onde = m.vertices.map((p) => projetar(p, giro, inc));
  if (fechado) {
    for (const aresta of m.arestas) {
      const visivel = aresta.faces.some((k) => deFrente[k]);
      const [a, b] = [tela(onde[aresta.a]), tela(onde[aresta.b])];
      s += `<path d="M${a.join(' ')}L${b.join(' ')}" stroke="${mostrar.has('arestas') && conta(m.arestas.indexOf(aresta)) ? '#c2255c' : '#14182b'}" stroke-width="${mostrar.has('arestas') && conta(m.arestas.indexOf(aresta)) ? 7 * ultimo(m.arestas.indexOf(aresta)) : 4}" stroke-linecap="round" ${visivel ? '' : 'stroke-dasharray="3 11" opacity=".75"'}/>`;
    }
    if (mostrar.has('arestas'))
      m.arestas.forEach((aresta, i) => {
        if (!conta(i)) return;
        const [a, b] = [tela(onde[aresta.a]), tela(onde[aresta.b])];
        const [x, y] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        s += `<rect x="${x - 17}" y="${y - 13}" width="34" height="26" rx="6" fill="#fff" stroke="#c2255c" stroke-width="2"/>${tx(i + 1, x, y + 7, 'p', '#a61e4d')}`;
      });
    if (mostrar.has('vertices'))
      onde.forEach((p, i) => {
        if (!conta(i)) return;
        const [x, y] = tela(p);
        s += `<circle cx="${x}" cy="${y}" r="${17 * ultimo(i)}" fill="${ultimo(i) > 1 ? '#c92a2a' : '#14182b'}" stroke="#fff" stroke-width="3"/>${tx(i + 1, x, y + 6, 'p', '#fff')}`;
      });
    if (colorir)
      vista.forEach((f, i) => {
        if (!conta(i)) return;
        const [x, y] = tela(centro(f.pontos));
        // Faces de trás aparecem com o número tracejado.
        s += `<circle cx="${x}" cy="${y}" r="${18 * ultimo(i)}" fill="#fff" stroke="#14182b" stroke-width="3" ${deFrente[i] ? '' : 'stroke-dasharray="4 4"'}/>${tx(i + 1, x, y + 6, 'p')}`;
      });
  } else if (colorir)
    vista.forEach((f, i) => {
      const [x, y] = tela(centro(f.pontos));
      s += tx(i + 1, x, y + 7, 'halo');
    });
  if (contando) s += `<rect x="170" y="86" width="160" height="92" rx="14" fill="#fff" stroke="#c92a2a" stroke-width="5"/>${tx({ vertices: 'vértices', faces: 'faces', arestas: 'arestas' }[contando.o], 250, 116, 'p')}${tx(contando.ate, 250, 162, 'gg', '#c92a2a')}`;
  if (mostrar.has('nome')) s += `<rect x="290" y="14" width="420" height="44" rx="12" fill="#fff"/>${tx(nomeDoSolido(tipo, n), 500, 44)}`;
  if (mostrar.has('formas'))
    s += `<rect x="190" y="530" width="620" height="44" rx="12" fill="#fff"/>${tx(tipo === 'prisma' ? `2 bases: ${nomeDaBase(n)} · ${n} retângulos` : `1 base: ${nomeDaBase(n)} · ${n} triângulos`, 500, 559, 'p')}`;
  return s;
}

/** Tabela de 3 a 6 lados: as contagens só aparecem quando a turma pede. */
export function cenaPadrao(tipo: Tipo, n: number, mostrar: ReadonlySet<string>) {
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#1f3d2f"/><rect x="146" y="40" width="708" height="520" rx="18" fill="#2f5d45" stroke="#c8965a" stroke-width="12"/>`;
  s += tx(tipo === 'prisma' ? 'Prismas' : 'Pirâmides', 500, 98, 'g', '#fff');
  const colunas = [262, 420, 540, 660, 780];
  ['Base (lados)', 'V', 'F', 'A', 'V − A + F'].forEach((t, i) => (s += tx(t, colunas[i], 156, i === 0 || i === 4 ? 'p' : 'g', '#ffe066')));
  for (let k = 3; k <= 8; k++) {
    const y = 216 + (k - 3) * 58;
    const c = contagem(tipo, k);
    if (k === n) s += `<rect x="166" y="${y - 36}" width="668" height="50" rx="10" fill="#fff" opacity=".18"/>`;
    const ver = mostrar.has('tabela') || (mostrar.has('linha') && k === n);
    [k, ver ? c.v : '?', ver ? c.f : '?', ver ? c.a : '?', ver ? 2 : '?'].forEach((t, i) => (s += tx(t, colunas[i], y, '', '#fff')));
  }
  if (mostrar.has('tabela')) s += tx(tipo === 'prisma' ? 'Padrão: V = 2 × n · F = n + 2 · A = 3 × n' : 'Padrão: V = n + 1 · F = n + 1 · A = 2 × n', 500, 544, '', '#ffe066');
  return s;
}
