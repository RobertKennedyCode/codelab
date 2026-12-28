/** Gás em um recipiente: moléculas que andam, batem umas nas outras e nas paredes. */
import { sorteio } from '../genes/calculos';
export type Tipo = 'leve' | 'ar' | 'pesada';
export const MASSA: Record<Tipo, number> = { leve: 0.4, ar: 1, pesada: 2.2 };
export const RAIO: Record<Tipo, number> = { leve: 6, ar: 8, pesada: 11 };
/** −1 = gelo, 0 = nada, 1 = chama. */
export type Fonte = -1 | 0 | 1;
export const T0 = 293; // K
const V0 = 215; // velocidade típica das moléculas do ar a 20 °C, em pixels por segundo
export const [FRIO, QUENTE] = [93, 773]; // K: limites da fonte
export const ALTURA = 320;
export const LARGO = 400;
export interface Mol { x: number; y: number; vx: number; vy: number }
export interface Batida { x: number; y: number; t: number }
export class Gas {
  mols: Mol[] = [];
  batidas: Batida[] = [];
  t = 0;
  impulso = 0;
  tipo: Tipo;
  largura: number;
  private r = sorteio(12);
  constructor(n: number, tipo: Tipo, largura = LARGO) { this.tipo = tipo; this.largura = largura; this.quantidade(n); }
  /** Temperatura = energia de movimento média, em kelvins. */
  get temperatura() {
    if (!this.mols.length) return T0;
    return (T0 * MASSA[this.tipo] * this.mols.reduce((s, m) => s + m.vx * m.vx + m.vy * m.vy, 0)) / this.mols.length / (V0 * V0);
  }
  /** Pressão relativa: 1 atm com 50 moléculas a 20 °C no recipiente aberto por inteiro. */
  get pressao() { return (this.mols.length / 50) * (this.temperatura / T0) * (LARGO / this.largura); }
  get batidasPorSegundo() { return this.batidas.filter((b) => this.t - b.t < 1).length / Math.min(1, Math.max(0.2, this.t)); }
  velocidade(m: Mol) { return Math.hypot(m.vx, m.vy) / V0; }
  quantidade(n: number) {
    const temp = this.temperatura;
    const raio = RAIO[this.tipo];
    this.mols.length = Math.min(this.mols.length, n);
    while (this.mols.length < n) {
      let [x, y] = [0, 0];
      // Procura um lugar livre, para ninguém nascer em cima de outra.
      for (let k = 0; k < 60; k++) { x = raio + this.r() * (this.largura - 2 * raio); y = raio + this.r() * (ALTURA - 2 * raio); if (this.mols.every((m) => Math.hypot(m.x - x, m.y - y) > 2 * raio)) break; }
      const a = this.r() * 2 * Math.PI;
      const v = V0 * Math.sqrt(temp / T0 / MASSA[this.tipo]);
      this.mols.push({ x, y, vx: v * Math.cos(a), vy: v * Math.sin(a) });
    }
  }
  /** Troca o tipo de molécula sem mudar a temperatura. */
  trocar(tipo: Tipo) {
    const k = Math.sqrt(MASSA[this.tipo] / MASSA[tipo]);
    for (const m of this.mols) { m.vx *= k; m.vy *= k; }
    this.tipo = tipo;
  }
  avancar(dt: number, fonte: Fonte) {
    const n = Math.max(1, Math.ceil(dt / 0.008));
    for (let i = 0; i < n; i++) this.passo(dt / n, fonte);
    this.batidas = this.batidas.filter((b) => this.t - b.t < 1);
  }
  private passo(h: number, fonte: Fonte) {
    const raio = RAIO[this.tipo];
    const L = this.largura;
    this.t += h;
    const temp = fonte ? this.temperatura : T0;
    const bate = (x: number, y: number, v: number) => { this.batidas.push({ x, y, t: this.t }); this.impulso += 2 * MASSA[this.tipo] * Math.abs(v); };
    for (const m of this.mols) {
      m.x += m.vx * h;
      m.y += m.vy * h;
      if (m.x < raio) { m.x = raio; if (m.vx < 0) { bate(0, m.y, m.vx); m.vx = -m.vx; } }
      if (m.x > L - raio) { m.x = L - raio; if (m.vx > 0) { bate(L, m.y, m.vx); m.vx = -m.vx; } }
      if (m.y < raio) { m.y = raio; if (m.vy < 0) { bate(m.x, 0, m.vy); m.vy = -m.vy; } }
      if (m.y > ALTURA - raio) {
        m.y = ALTURA - raio;
        if (m.vy > 0) {
          bate(m.x, ALTURA, m.vy);
          m.vy = -m.vy;
          // A base troca energia só com quem encosta nela; as outras recebem pelas batidas.
          const k = fonte === 1 && temp < QUENTE ? 1.16 : fonte === -1 && temp > FRIO ? 0.8 : 1;
          m.vx *= k;
          m.vy *= k;
        }
      }
    }
    // Choques entre moléculas iguais: trocam a parte da velocidade na linha que as une.
    const d2 = 4 * raio * raio;
    for (let i = 0; i < this.mols.length; i++) for (let j = i + 1; j < this.mols.length; j++) {
      const [a, b] = [this.mols[i], this.mols[j]];
      const [dx, dy] = [b.x - a.x, b.y - a.y];
      const q = dx * dx + dy * dy;
      if (q >= d2 || q === 0) continue;
      const s = ((b.vx - a.vx) * dx + (b.vy - a.vy) * dy) / q;
      if (s >= 0) continue; // já estão se afastando
      a.vx += s * dx; a.vy += s * dy;
      b.vx -= s * dx; b.vy -= s * dy;
    }
  }
}
export const celsius = (k: number) => k - 273;
