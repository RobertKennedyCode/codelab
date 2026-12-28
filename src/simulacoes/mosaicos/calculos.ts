/** Ângulos dos polígonos regulares, encaixe ao redor de um ponto e ladrilhamento. */
export type P = { x: number; y: number };

export const somaInternos = (n: number) => (n - 2) * 180;
export const interno = (n: number) => somaInternos(n) / n;
export const externo = (n: number) => 360 / n;
export const NOMES: Record<number, string> = { 3: 'triângulo', 4: 'quadrado', 5: 'pentágono', 6: 'hexágono', 7: 'heptágono', 8: 'octógono', 9: 'eneágono', 10: 'decágono', 11: 'undecágono', 12: 'dodecágono' };

export const somaPecas = (pecas: number[]) => pecas.reduce((s, n) => s + interno(n), 0);
export type Encaixe = 'buraco' | 'perfeito' | 'sobra';
export const encaixe = (pecas: number[]): Encaixe => {
  const s = somaPecas(pecas);
  return Math.abs(s - 360) < 1e-6 ? 'perfeito' : s < 360 ? 'buraco' : 'sobra';
};

/** Polígono regular de lado `lado` que começa em `a` e segue na direção `direcao` (graus, tela). */
export function doLado(n: number, lado: number, a: P, direcao: number): P[] {
  const pontos = [a];
  let d = direcao;
  for (let i = 1; i < n; i++) {
    const u = pontos[i - 1];
    pontos.push({ x: u.x + lado * Math.cos((d * Math.PI) / 180), y: u.y + lado * Math.sin((d * Math.PI) / 180) });
    d += externo(n);
  }
  return pontos;
}

/** Duas figuras convexas se sobrepõem? Encostar não conta. */
export function sobrepoe(a: P[], b: P[]): boolean {
  for (const figura of [a, b])
    for (let i = 0; i < figura.length; i++) {
      const p = figura[i];
      const q = figura[(i + 1) % figura.length];
      const len = Math.hypot(q.x - p.x, q.y - p.y);
      const [ex, ey] = [(p.y - q.y) / len, (q.x - p.x) / len];
      const faixa = (f: P[]) => {
        const v = f.map((r) => r.x * ex + r.y * ey);
        return [Math.min(...v), Math.max(...v)];
      };
      const [a0, a1] = faixa(a);
      const [b0, b1] = faixa(b);
      if (a1 <= b0 + 0.5 || b1 <= a0 + 0.5) return false;
    }
  return true;
}

export const centro = (f: P[]): P => ({ x: f.reduce((s, p) => s + p.x, 0) / f.length, y: f.reduce((s, p) => s + p.y, 0) / f.length });

/** Cobre a janela colando cópias lado a lado; o que ficaria sobreposto não é colocado. */
export function ladrilhar(n: number, lado: number, janela: { x0: number; y0: number; x1: number; y1: number }): P[][] {
  const meio = { x: (janela.x0 + janela.x1) / 2, y: (janela.y0 + janela.y1) / 2 };
  const primeiro = doLado(n, lado, { x: 0, y: 0 }, 0);
  const c = centro(primeiro);
  const pecas = [primeiro.map((p) => ({ x: p.x - c.x + meio.x, y: p.y - c.y + meio.y }))];
  const centros = [meio];
  const raio = lado / (2 * Math.sin(Math.PI / n));
  for (let i = 0; i < pecas.length; i++) {
    const f = pecas[i];
    for (let j = 0; j < n; j++) {
      // Lado percorrido ao contrário: a cópia fica do lado de fora.
      const a = f[(j + 1) % n];
      const b = f[j];
      const nova = doLado(n, lado, a, (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI);
      const m = centro(nova);
      if (m.x < janela.x0 || m.x > janela.x1 || m.y < janela.y0 || m.y > janela.y1) continue;
      if (centros.some((o, k) => Math.hypot(o.x - m.x, o.y - m.y) < 2 * raio && sobrepoe(pecas[k], nova))) continue;
      pecas.push(nova);
      centros.push(m);
    }
  }
  return pecas;
}

export const areaDe = (f: P[]) => Math.abs(f.reduce((s, p, i) => s + p.x * f[(i + 1) % f.length].y - f[(i + 1) % f.length].x * p.y, 0)) / 2;

/** O robô anda `n` lados e gira `giro` graus depois de cada um. Devolve os cantos. */
export function caminho(n: number, giro: number): P[] {
  const pontos: P[] = [{ x: 0, y: 0 }];
  for (let i = 0; i < n; i++) {
    const u = pontos[i];
    const d = (-i * giro * Math.PI) / 180;
    pontos.push({ x: u.x + Math.cos(d), y: u.y + Math.sin(d) });
  }
  return pontos;
}
export const fecha = (n: number, giro: number) => n * giro === 360;

export const METAS = {
  doisTipos: (p: number[]) => encaixe(p) === 'perfeito' && new Set(p).size >= 2,
  octogonos: (p: number[]) => encaixe(p) === 'perfeito' && p.includes(8),
  dodecagono: (p: number[]) => encaixe(p) === 'perfeito' && p.includes(12),
  hexagono: (n: number, g: number) => n === 6 && g === 60,
  interno140: (n: number, g: number) => fecha(n, g) && interno(n) === 140,
};
