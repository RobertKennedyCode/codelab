/** Regras dos jogos da quinta leva: sapo, óculos, loja, gangorra, encaixe, circuito, drone e luzes. */
import { inteiro, num, type Nivel, type Ponto, type Sorteio } from './regras';

const um = <T>(r: Sorteio, lista: readonly T[]) => lista[Math.floor(r() * lista.length)];
const reais = (v: number) => `R$ ${num(v)}`;

/* ---------- Sapo na reta ---------- */
export interface Pulo { texto: string; valor: number; max: number; porque: string }
export function pulo(nivel: Nivel, r: Sorteio): Pulo {
  const max = [1, 2, 3][nivel];
  for (;;) {
    const tipo = r();
    if (tipo < 0.45) {
      const casas = nivel === 0 ? 10 : um(r, [10, 100]);
      const n = inteiro(r, 1, max * casas - 1);
      if (n % casas === 0 || (casas === 100 && n % 10 === 0)) continue;
      const v = n / casas;
      return { texto: num(v), valor: v, max, porque: `${num(v)} são ${n} ${casas === 10 ? 'décimos' : 'centésimos'}${n > casas ? `: ${Math.floor(v)} inteiro${Math.floor(v) > 1 ? 's' : ''} e mais ${n % casas}` : ''}.` };
    }
    if (nivel === 2 && tipo < 0.65) {
      const p = inteiro(r, 1, 11) * 25;
      if (p % 100 === 0) continue;
      return { texto: `${p}%`, valor: p / 100, max, porque: `${p}% = ${p} ÷ 100 = ${num(p / 100)}.` };
    }
    const d = um(r, nivel === 0 ? [2, 4, 5] : [3, 4, 5, 8]);
    const n = inteiro(r, 1, max * d - 1);
    if (n % d === 0 || (d === 4 && n % 2 === 0) || (d === 8 && n % 2 === 0)) continue;
    const v = Math.round((n / d) * 1000) / 1000;
    return { texto: `${n}/${d}`, valor: n / d, max, porque: `Cada inteiro se divide em ${d} partes, e contamos ${n}: ${n} ÷ ${d} ${d === 3 ? '≈' : '='} ${num(d === 3 ? Math.round(v * 100) / 100 : v)}.` };
  }
}
/** Nota pela distância, em relação ao tamanho da reta. */
export const acertoDoPulo = (p: Pulo, x: number) => { const e = Math.abs(x - p.valor) / p.max; return e <= 0.025 ? 1 : e >= 0.15 ? 0 : Math.round((1 - (e - 0.025) / 0.125) * 90) / 100; };

/* ---------- Oculista ---------- */
export interface Consulta { precisa: number; usa: number; passo: number; max: number }
/** `precisa` é o grau certo: negativo para miopia, positivo para hipermetropia. */
export function consulta(nivel: Nivel, r: Sorteio): Consulta {
  for (;;) {
    const precisa = nivel === 0 ? um(r, [-3, 3]) : inteiro(r, 1, nivel === 1 ? 5 : 6) * (r() < 0.5 ? -1 : 1);
    const usa = nivel === 2 ? inteiro(r, -3, 3) : 0;
    if (precisa === usa || (nivel === 2 && (usa === 0 || Math.abs(precisa - usa) > 6))) continue;
    return { precisa, usa, passo: nivel === 0 ? 3 : 1, max: nivel === 0 ? 3 : 6 };
  }
}
export const grau = (v: number) => (v > 0 ? `+${v}` : num(v));
/** Quadradinhos entre o foco e a retina: negativo é antes dela. */
export const foco = (precisa: number, lente: number) => precisa - lente;

/* ---------- Caixa rápido ---------- */
export const NOTAS = [100, 50, 20, 10, 5, 2, 1];
export interface Compra { preco: number; mudancas: number[]; final: number; porque: string }
export function compra(nivel: Nivel, r: Sorteio): Compra {
  for (;;) {
    const preco = nivel === 0 ? inteiro(r, 4, 20) * 10 : inteiro(r, 6, 40) * 5;
    const quais = [[10, 20, 25, 50], [5, 10, 15, 20, 30, 40], [10, 20, 25, 50]][nivel];
    const mudancas = nivel === 0 ? [-um(r, quais)] : nivel === 1 ? [um(r, quais) * (r() < 0.6 ? -1 : 1)] : [um(r, quais) * (r() < 0.5 ? -1 : 1), -um(r, [10, 20, 25, 50])];
    const passos = [preco];
    for (const m of mudancas) passos.push(Math.round(passos[passos.length - 1] * (100 + m)) / 100);
    const final = passos[passos.length - 1];
    if (passos.some((v) => v % 1) || final > 300 || final === preco) continue;
    const porque = mudancas.map((m, i) => { const v = Math.abs(passos[i + 1] - passos[i]); return `${Math.abs(m)}% de ${reais(passos[i])} = ${reais(v)}, então ${num(passos[i])} ${m < 0 ? '−' : '+'} ${num(v)} = ${num(passos[i + 1])}`; }).join('. Depois, ');
    return { preco, mudancas, final, porque: `${porque}.` };
  }
}

/* ---------- Gangorra ---------- */
export interface Carga { massa: number; lugar: number }
export interface Gangorra { cargas: Carga[]; massa: number; certo: number }
export const LUGARES_DA_GANGORRA = 6;
export const giroDe = (cargas: Carga[]) => cargas.reduce((s, c) => s + c.massa * c.lugar, 0);
/** Lugares negativos ficam à esquerda do apoio. */
export function gangorra(nivel: Nivel, r: Sorteio): Gangorra {
  for (;;) {
    const cargas: Carga[] = Array.from({ length: nivel + 1 }, (_, i) => ({ massa: inteiro(r, 1, [6, 6, 8][nivel]) * 5, lugar: nivel === 2 && i === 2 ? inteiro(r, 1, 6) : -inteiro(r, 1, 6) }));
    if (new Set(cargas.map((c) => c.lugar)).size < cargas.length) continue;
    const massa = inteiro(r, 1, 10) * 5;
    const certo = -giroDe(cargas) / massa;
    if (certo % 1 || !certo || Math.abs(certo) > LUGARES_DA_GANGORRA || cargas.some((c) => c.lugar === certo) || (nivel < 2 && certo < 0)) continue;
    if (nivel === 0 && cargas[0].massa === massa) continue;
    return { cargas, massa, certo };
  }
}

/* ---------- Encaixe ---------- */
export type Movimento = 'direita' | 'esquerda' | 'cima' | 'baixo' | 'horario' | 'anti' | 'eixox' | 'eixoy';
export const MOVIMENTOS: Record<Movimento, string> = { esquerda: '← 2', direita: '2 →', cima: '↑ 2', baixo: '↓ 2', anti: 'Girar 90° ⟲', horario: 'Girar 90° ⟳', eixox: 'Espelhar no eixo x', eixoy: 'Espelhar no eixo y' };
/** Uma bandeira: não tem simetria, então toda posição é diferente. */
export const FIGURA: Ponto[] = [{ x: 1, y: 1 }, { x: 2, y: 1 }, { x: 2, y: 2 }, { x: 4, y: 2 }, { x: 4, y: 4 }, { x: 1, y: 4 }];
export const LADO = 6;
const PASSOS: Record<Movimento, (p: Ponto) => Ponto> = {
  direita: ({ x, y }) => ({ x: x + 2, y }), esquerda: ({ x, y }) => ({ x: x - 2, y }), cima: ({ x, y }) => ({ x, y: y + 2 }), baixo: ({ x, y }) => ({ x, y: y - 2 }),
  horario: ({ x, y }) => ({ x: y, y: -x }), anti: ({ x, y }) => ({ x: -y, y: x }), eixox: ({ x, y }) => ({ x, y: -y }), eixoy: ({ x, y }) => ({ x: -x, y }),
};
/** Aplica o movimento; null se a figura sair do quadro. */
export function mover(f: Ponto[], m: Movimento) {
  const n = f.map(PASSOS[m]).map(({ x, y }) => ({ x: x || 0, y: y || 0 }));
  return n.every((p) => Math.abs(p.x) <= LADO && Math.abs(p.y) <= LADO) ? n : null;
}
export const chave = (f: Ponto[]) => f.map((p) => `${p.x},${p.y}`).join(' ');
/** Menor caminho de `de` a cada posição possível. */
export function caminhos(de: Ponto[]) {
  const vistos = new Map<string, { f: Ponto[]; passos: Movimento[] }>([[chave(de), { f: de, passos: [] }]]);
  const fila = [vistos.get(chave(de))!];
  for (let i = 0; i < fila.length; i++) for (const m of Object.keys(PASSOS) as Movimento[]) {
    const n = mover(fila[i].f, m);
    if (!n || vistos.has(chave(n))) continue;
    const novo = { f: n, passos: [...fila[i].passos, m] };
    vistos.set(chave(n), novo);
    fila.push(novo);
  }
  return vistos;
}
export function encaixe(nivel: Nivel, r: Sorteio) {
  const quantos = [1, 2, 3][nivel] + (r() < 0.5 && nivel < 2 ? 1 : 0);
  const todos = [...caminhos(FIGURA).values()].filter((v) => v.passos.length === quantos && (nivel === 0 || v.passos.some((m) => ['horario', 'anti', 'eixox', 'eixoy'].includes(m))));
  return um(r, todos);
}
export const acertoDoEncaixe = (fez: number, minimo: number) => Math.max(0.4, Math.round((1 - 0.15 * Math.max(0, fez - minimo)) * 100) / 100);

/* ---------- Circuito ---------- */
/** Lados de uma peça: 0 cima, 1 direita, 2 baixo, 3 esquerda. */
export interface Peca { lados: [number, number]; tipo: 'fio' | 'pilha' | 'lampada' }
export interface Placa { colunas: number; linhas: number; pecas: Peca[]; lampadas: number }
const DX = [0, 1, 0, -1];
const DY = [-1, 0, 1, 0];
export const rodar = (p: Peca): Peca => ({ ...p, lados: [(p.lados[0] + 1) % 4, (p.lados[1] + 1) % 4] });
/** Segue o fio a partir da pilha. Devolve as casas ligadas em ordem e se voltou à pilha. */
export function seguir({ colunas, linhas, pecas }: Pick<Placa, 'colunas' | 'linhas' | 'pecas'>) {
  const pilha = pecas.findIndex((p) => p.tipo === 'pilha');
  const casas = [pilha];
  let [i, sai] = [pilha, pecas[pilha].lados[0]];
  for (;;) {
    const [x, y] = [(i % colunas) + DX[sai], Math.floor(i / colunas) + DY[sai]];
    if (x < 0 || y < 0 || x >= colunas || y >= linhas) return { casas, fechou: false };
    const j = y * colunas + x;
    const entra = (sai + 2) % 4;
    if (!pecas[j].lados.includes(entra)) return { casas, fechou: false };
    if (j === pilha) return { casas, fechou: true };
    casas.push(j);
    sai = pecas[j].lados[0] === entra ? pecas[j].lados[1] : pecas[j].lados[0];
    i = j;
  }
}
export const acendeu = (p: Placa) => { const { casas, fechou } = seguir(p); return fechou && casas.filter((i) => p.pecas[i].tipo === 'lampada').length === p.lampadas; };
export function circuito(nivel: Nivel, r: Sorteio): { certa: Placa; placa: Placa } {
  const [bx, by] = [[2, 2], [3, 2], [4, 2]][nivel];
  const lampadas = nivel + 1;
  const [colunas, linhas] = [bx * 2, by * 2];
  for (;;) {
    // Uma árvore de blocos 2 × 2: o contorno dela é um caminho fechado.
    const dentro = new Set([inteiro(r, 0, bx * by - 1)]);
    const liga = new Set<string>();
    while (dentro.size < bx * by - 1) {
      const a = um(r, [...dentro]);
      const d = inteiro(r, 0, 3);
      const [x, y] = [(a % bx) + DX[d], Math.floor(a / bx) + DY[d]];
      const b = y * bx + x;
      if (x < 0 || y < 0 || x >= bx || y >= by || dentro.has(b)) continue;
      dentro.add(b);
      liga.add(`${a}-${b}`).add(`${b}-${a}`);
    }
    const bloco = (x: number, y: number) => Math.floor(y / 2) * bx + Math.floor(x / 2);
    /** Dois vizinhos se ligam se o fio não atravessa a árvore. */
    const une = (x: number, y: number, d: number) => {
      const [u, v] = [x + DX[d], y + DY[d]];
      if (u < 0 || v < 0 || u >= colunas || v >= linhas) return false;
      const [a, b] = [bloco(x, y), bloco(u, v)];
      if (a !== b) return liga.has(`${a}-${b}`);
      // No mesmo bloco: há fio, a menos que o bloco se abra para o vizinho daquele lado.
      const fora = DX[d] ? (y % 2 ? 2 : 0) : x % 2 ? 1 : 3;
      const [p, q] = [(a % bx) + DX[fora], Math.floor(a / bx) + DY[fora]];
      return !(p >= 0 && q >= 0 && p < bx && q < by && liga.has(`${a}-${q * bx + p}`));
    };
    const pecas: Peca[] = Array.from({ length: colunas * linhas }, (_, i) => {
      const [x, y] = [i % colunas, Math.floor(i / colunas)];
      const l = dentro.has(bloco(x, y)) ? [0, 1, 2, 3].filter((d) => une(x, y, d)) : r() < 0.5 ? [0, 2] : [0, 1];
      return { lados: [l[0], l[1]], tipo: 'fio' };
    });
    const retas = pecas.map((p, i) => i).filter((i) => dentro.has(bloco(i % colunas, Math.floor(i / colunas))) && (pecas[i].lados[1] - pecas[i].lados[0]) % 2 === 0);
    if (retas.length < lampadas + 1) continue;
    for (let k = 0; k <= lampadas; k++) { const i = retas.splice(inteiro(r, 0, retas.length - 1), 1)[0]; pecas[i] = { ...pecas[i], tipo: k ? 'lampada' : 'pilha' }; }
    const certa = { colunas, linhas, pecas, lampadas };
    const placa = { ...certa, pecas: pecas.map((p) => { if (p.tipo === 'pilha') return p; let q = p; for (let k = inteiro(r, 0, 3); k > 0; k--) q = rodar(q); return q; }) };
    if (!acendeu(placa)) return { certa, placa };
  }
}

/* ---------- Drone ---------- */
export const TERNOS = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [12, 16, 20], [15, 20, 25], [7, 24, 25], [10, 24, 26], [20, 21, 29]];
export interface Voo { de: Ponto; ate: Ponto; pede: 'cabo' | 'altura' | 'distancia'; a: number; b: number; c: number; resposta: number; porque: string }
export function voo(nivel: Nivel, r: Sorteio): Voo {
  const [p, q, c] = um(r, nivel === 2 ? TERNOS.slice(0, 5) : TERNOS);
  const [a, b] = r() < 0.5 || q > 20 ? [q, p] : [p, q];
  const quad = (n: number) => `${n}²`;
  if (nivel === 1) return { de: { x: 0, y: b }, ate: { x: a, y: 0 }, pede: 'altura', a, b, c, resposta: b, porque: `${quad(b)} = ${quad(c)} − ${quad(a)} = ${c * c} − ${a * a} = ${b * b}, e √${b * b} = ${b}.` };
  const conta = `${quad(a)} + ${quad(b)} = ${a * a} + ${b * b} = ${c * c}, e √${c * c} = ${c}.`;
  if (nivel === 0) return { de: { x: 0, y: b }, ate: { x: a, y: 0 }, pede: 'cabo', a, b, c, resposta: c, porque: conta };
  const [x, y] = [inteiro(r, 0, 16 - a), inteiro(r, 0, 16 - b)];
  const sobe = r() < 0.5;
  const de = { x, y: sobe ? y : y + b };
  const ate = { x: x + a, y: sobe ? y + b : y };
  return { de, ate, pede: 'distancia', a, b, c, resposta: c, porque: `Na horizontal são ${ate.x} − ${de.x} = ${a}; na vertical, ${Math.max(de.y, ate.y)} − ${Math.min(de.y, ate.y)} = ${b}. ${conta}` };
}
export const acertoDoVoo = (v: Voo, x: number) => (x === v.resposta ? 1 : Math.abs(x - v.resposta) === 1 ? 0.5 : 0);

/* ---------- Mistura de luzes ---------- */
/** Intensidade do vermelho, do verde e do azul: 0, 1 (metade) ou 2 (toda). */
export type Luz = [number, number, number];
const CORES: Array<[string, Luz]> = [['vermelho', [2, 0, 0]], ['verde', [0, 2, 0]], ['azul', [0, 0, 2]], ['amarelo', [2, 2, 0]], ['ciano', [0, 2, 2]], ['magenta', [2, 0, 2]], ['branco', [2, 2, 2]], ['preto', [0, 0, 0]]];
const TONS: Array<[string, Luz]> = [['laranja', [2, 1, 0]], ['violeta', [1, 0, 2]], ['verde-limão', [1, 2, 0]], ['azul-celeste', [0, 1, 2]], ['rosa-choque', [2, 0, 1]], ['verde-água', [0, 2, 1]], ['cinza', [1, 1, 1]], ['rosa claro', [2, 1, 1]], ['verde claro', [1, 2, 1]], ['lilás', [1, 1, 2]]];
/** Tons que só aparecem como resultado, nunca como pedido. */
const OUTROS: Array<[string, Luz]> = [['vermelho escuro', [1, 0, 0]], ['verde escuro', [0, 1, 0]], ['azul escuro', [0, 0, 1]], ['amarelo escuro', [1, 1, 0]], ['ciano escuro', [0, 1, 1]], ['magenta escuro', [1, 0, 1]], ['amarelo claro', [2, 2, 1]], ['ciano claro', [1, 2, 2]], ['magenta claro', [2, 1, 2]]];
export const nomeDaCor = (l: Luz) => [...CORES, ...TONS, ...OUTROS].find(([, x]) => x.every((v, i) => v === l[i]))![0];
export const emRgb = (l: Luz) => `rgb(${l.map((v) => [0, 140, 255][v]).join(',')})`;
/** O objeto só devolve as luzes que ele reflete. */
export const visto = (luz: Luz, objeto: Luz) => luz.map((v, i) => (objeto[i] ? v : 0)) as Luz;
export interface Show { alvo: Luz; objeto: Luz; texto: string }
export function show(nivel: Nivel, r: Sorteio, anterior = ''): Show {
  for (;;) {
    const branco: Luz = [2, 2, 2];
    let s: Show;
    if (nivel === 1) {
      const [nome, objeto] = um(r, CORES.slice(0, 6));
      const luz = [0, 1, 2].map(() => (r() < 0.5 ? 0 : 2)) as Luz;
      const alvo = visto(luz, objeto);
      if (alvo.join() === objeto.join() && r() < 0.8) continue;
      s = { alvo, objeto, texto: `Faça a camiseta ${{ vermelho: 'vermelha', amarelo: 'amarela' }[nome] ?? nome} parecer ${{ vermelho: 'vermelha', amarelo: 'amarela', preto: 'preta', branco: 'branca' }[nomeDaCor(alvo)] ?? nomeDaCor(alvo)}` };
    } else { const [nome, alvo] = um(r, nivel ? TONS : CORES.slice(0, 7)); s = { alvo, objeto: branco, texto: `Pinte o palco de ${nome}` }; }
    if (s.texto !== anterior) return s;
  }
}
/** Com tudo apagado qualquer objeto fica preto: isso só não vale como resposta. */
export const igualLuz = (a: Luz, b: Luz) => a.every((v, i) => v === b[i]);
export const respondeShow = (s: Show, luz: Luz) => luz.some(Boolean) && igualLuz(visto(luz, s.objeto), s.alvo);
