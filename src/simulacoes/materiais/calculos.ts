/** Caixa de materiais: cada quadradinho guarda um material e cai, boia, escorre, dissolve ou evapora. */
export type Material = 'vazio' | 'areia' | 'sal' | 'agua' | 'salgada' | 'oleo' | 'serragem' | 'gelo' | 'vapor' | 'peneira' | 'vidro';
export const MATERIAIS: Material[] = ['vazio', 'areia', 'sal', 'agua', 'salgada', 'oleo', 'serragem', 'gelo', 'vapor', 'peneira', 'vidro'];
interface Ficha { nome: string; tipo: 'ar' | 'grao' | 'liquido' | 'gas' | 'fixo'; /** g/cm³, valores aproximados */ densidade: number; cor: [number, number, number] }
export const FICHAS: Record<Material, Ficha> = {
  vazio: { nome: 'ar', tipo: 'ar', densidade: 0, cor: [238, 243, 250] },
  areia: { nome: 'areia', tipo: 'grao', densidade: 2.6, cor: [217, 166, 90] },
  sal: { nome: 'sal', tipo: 'grao', densidade: 2.2, cor: [255, 255, 255] },
  agua: { nome: 'água', tipo: 'liquido', densidade: 1, cor: [77, 171, 247] },
  salgada: { nome: 'água com sal', tipo: 'liquido', densidade: 1.1, cor: [59, 130, 208] },
  oleo: { nome: 'óleo', tipo: 'liquido', densidade: 0.9, cor: [250, 200, 50] },
  serragem: { nome: 'serragem', tipo: 'grao', densidade: 0.5, cor: [140, 90, 50] },
  gelo: { nome: 'gelo', tipo: 'grao', densidade: 0.92, cor: [200, 235, 255] },
  vapor: { nome: 'vapor', tipo: 'gas', densidade: 0.001, cor: [206, 214, 224] },
  peneira: { nome: 'peneira', tipo: 'fixo', densidade: 99, cor: [90, 98, 110] },
  vidro: { nome: 'vidro', tipo: 'fixo', densidade: 99, cor: [92, 124, 153] },
};
const N = Object.fromEntries(MATERIAIS.map((m, i) => [m, i])) as Record<Material, number>;
const TIPO = MATERIAIS.map((m) => FICHAS[m].tipo);
const DENS = MATERIAIS.map((m) => FICHAS[m].densidade);
export const LARG = 144;
export const ALT = 88;

export function criarCaixa(sorteio: () => number = Math.random) {
  const c = new Uint8Array(LARG * ALT);
  const mexeu = new Uint8Array(LARG * ALT);
  const i = (x: number, y: number) => y * LARG + x;
  const troca = (a: number, b: number) => { const t = c[a]; c[a] = c[b]; c[b] = t; mexeu[a] = mexeu[b] = 1; };
  /** Líquidos e o ar passam pela peneira; os grãos, não. */
  const passa = (de: number, x: number, y: number, dy: number): number => {
    let alvo = y + dy;
    while (alvo >= 0 && alvo < ALT && c[i(x, alvo)] === N.peneira) {
      if (TIPO[c[de]] === 'grao') return -1;
      alvo += dy;
    }
    return alvo >= 0 && alvo < ALT ? i(x, alvo) : -1;
  };
  const afunda = (de: number, para: number) => {
    const [a, b] = [c[de], c[para]];
    if (TIPO[b] === 'fixo') return false;
    if (TIPO[b] === 'ar' || TIPO[b] === 'gas') return true;
    if (DENS[a] <= DENS[b]) return false;
    // Dentro de líquido, o material mais denso desce mais devagar; grão não atravessa grão.
    return TIPO[b] === 'liquido' ? sorteio() < (TIPO[a] === 'liquido' ? 0.35 : 0.6) : DENS[b] < 1 && sorteio() < 0.35;
  };
  function mover(x: number, y: number) {
    const aqui = i(x, y);
    const m = c[aqui];
    const tipo = TIPO[m];
    if (mexeu[aqui] || tipo === 'ar' || tipo === 'fixo') return;
    const lado = sorteio() < 0.5 ? -1 : 1;
    if (tipo === 'gas') {
      // O vapor sobe e, na tampa fria, volta a ser água.
      const cima = passa(aqui, x, y, -1);
      if (cima >= 0 && TIPO[c[cima]] !== 'fixo' && TIPO[c[cima]] !== 'gas') return troca(aqui, cima);
      if (y === 0 && sorteio() < 0.02) { c[aqui] = N.agua; mexeu[aqui] = 1; return; }
      const vx = x + lado;
      if (vx >= 0 && vx < LARG && TIPO[c[i(vx, y)]] === 'ar') troca(aqui, i(vx, y));
      return;
    }
    const baixo = passa(aqui, x, y, 1);
    if (baixo >= 0 && afunda(aqui, baixo)) return troca(aqui, baixo);
    for (const d of [lado, -lado]) {
      const vx = x + d;
      if (vx < 0 || vx >= LARG || y + 1 >= ALT) continue;
      const diag = i(vx, y + 1);
      if (TIPO[c[i(vx, y)]] !== 'fixo' && c[diag] !== N.peneira && afunda(aqui, diag)) return troca(aqui, diag);
    }
    if (tipo !== 'liquido') return;
    // O líquido se infiltra entre os grãos até achar espaço embaixo deles.
    if (y + 1 < ALT && TIPO[c[i(x, y + 1)]] !== 'liquido' && sorteio() < 0.25) {
      let v = y + 1;
      while (v < ALT && (TIPO[c[i(x, v)]] === 'grao' || c[i(x, v)] === N.peneira)) v++;
      if (v < ALT && TIPO[c[i(x, v)]] === 'ar') return troca(aqui, i(x, v));
    }
    // Líquido escorre para o lado até achar espaço, o que deixa a superfície reta.
    for (const d of [lado, -lado]) {
      let vx = x;
      for (let k = 0; k < 6; k++) {
        const prox = vx + d;
        if (prox < 0 || prox >= LARG) break;
        const v = c[i(prox, y)];
        if (TIPO[v] !== 'ar' && !(TIPO[v] === 'liquido' && v !== m && DENS[v] < DENS[m] && sorteio() < 0.3)) break;
        vx = prox;
      }
      if (vx !== x) return troca(aqui, i(vx, y));
    }
  }
  const vizinhos = (x: number, y: number) => [[x, y + 1], [x, y - 1], [x - 1, y], [x + 1, y]].filter(([a, b]) => a >= 0 && b >= 0 && a < LARG && b < ALT).map(([a, b]) => i(a, b));

  return {
    celulas: c,
    ler: (x: number, y: number) => MATERIAIS[c[i(x, y)]],
    limpar: () => c.fill(0),
    /** Põe um material em um disco; peneira e vidro substituem tudo, e os outros só ocupam o ar. */
    por(m: Material, cx: number, cy: number, raio: number, densidade = 1) {
      for (let y = Math.max(0, cy - raio); y <= Math.min(ALT - 1, cy + raio); y++) for (let x = Math.max(0, cx - raio); x <= Math.min(LARG - 1, cx + raio); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 > raio * raio + 0.5 || sorteio() > densidade) continue;
        if (m === 'vazio' || TIPO[N[m]] === 'fixo' || c[i(x, y)] === N.vazio) c[i(x, y)] = N[m];
      }
    },
    retangulo(m: Material, x0: number, y0: number, x1: number, y1: number) { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) c[i(x, y)] = N[m]; },
    /** Mexer: troca quadradinhos vizinhos ao acaso, sem tocar no que é fixo. */
    mexer(vezes = 5000) {
      for (let k = 0; k < vezes; k++) {
        const [x, y] = [Math.floor(sorteio() * LARG), Math.floor(sorteio() * ALT)];
        const [vx, vy] = [x + Math.floor(sorteio() * 9) - 4, y + Math.floor(sorteio() * 9) - 4];
        if (vx < 0 || vy < 0 || vx >= LARG || vy >= ALT) continue;
        const [a, b] = [i(x, y), i(vx, vy)];
        const solto = (t: number) => TIPO[c[t]] === 'grao' || TIPO[c[t]] === 'liquido';
        // Não atravessa a peneira nem o vidro.
        if (solto(a) && solto(b) && ![...Array(Math.abs(vy - y) + 1).keys()].some((q) => TIPO[c[i(x, Math.min(y, vy) + q)]] === 'fixo')) troca(a, b);
      }
      mexeu.fill(0);
    },
    passo(chapa: boolean) {
      mexeu.fill(0);
      const vai = sorteio() < 0.5;
      for (let y = ALT - 1; y >= 0; y--) for (let k = 0; k < LARG; k++) mover(vai ? k : LARG - 1 - k, y);
      for (let y = 0; y < ALT; y++) for (let x = 0; x < LARG; x++) {
        const aqui = i(x, y);
        if (c[aqui] === N.sal) {
          let agua = vizinhos(x, y).find((v) => c[v] === N.agua);
          // Cercado de água já salgada, o sal vai para a água pura mais próxima acima dela.
          if (agua === undefined) {
            let t = y - 1;
            while (t > 0 && c[i(x, t)] === N.salgada) t--;
            if (t >= 0 && c[i(x, t)] === N.agua) agua = i(x, t);
          }
          // O sal ocupa espaço entre as moléculas: some de vista, e a água vira água com sal.
          if (agua !== undefined && sorteio() < 0.08) { c[agua] = N.salgada; c[aqui] = N.vazio; }
        } else if (c[aqui] === N.gelo && sorteio() < (chapa ? 0.02 : 0.0006)) c[aqui] = N.agua;
        // O sal dissolvido se espalha pela água.
        else if (c[aqui] === N.salgada && sorteio() < 0.12) {
          const v = vizinhos(x, y).filter((q) => c[q] === N.agua);
          if (v.length) troca(aqui, v[Math.floor(sorteio() * v.length)]);
        }
      }
      if (chapa) for (let k = 0; k < 26; k++) {
        // Ferve a água mais funda de uma coluna: o vapor sai, e o sal fica.
        const x = Math.floor(sorteio() * LARG);
        for (let y = ALT - 1; y >= 0; y--) {
          const m = c[i(x, y)];
          if (m === N.agua) { c[i(x, y)] = N.vapor; break; }
          if (m === N.salgada) {
            c[i(x, y)] = N.sal;
            // Sai pelo primeiro espaço livre acima; sem espaço, a água ainda não ferve ali.
            let t = y - 1;
            while (t >= 0 && TIPO[c[i(x, t)]] !== 'ar') t--;
            if (t >= 0) c[i(x, t)] = N.vapor;
            else c[i(x, y)] = N.salgada;
            break;
          }
        }
      }
    },
    contar() {
      const t = Object.fromEntries(MATERIAIS.map((m) => [m, 0])) as Record<Material, number>;
      for (const v of c) t[MATERIAIS[v]]++;
      return t;
    },
    /** Altura média de um material: 0 no fundo e 1 no topo. */
    altura(m: Material) {
      let [soma, n] = [0, 0];
      for (let y = 0; y < ALT; y++) for (let x = 0; x < LARG; x++) if (c[i(x, y)] === N[m]) { soma += ALT - 1 - y; n++; }
      return n ? soma / n / (ALT - 1) : null;
    },
  };
}
export type Caixa = ReturnType<typeof criarCaixa>;
/** Tira a água pela chapa sem deixar a água voltar: abre a tampa. */
export function abrirTampa(caixa: Caixa) { for (let x = 0; x < LARG; x++) if (caixa.celulas[x] === N.vapor) caixa.celulas[x] = N.vazio; }

const POUCO = 40;
export interface Analise { materiais: string[]; fases: string[]; tipo: 'vazia' | 'substância' | 'homogênea' | 'heterogênea' }
/** Classifica o que há na caixa. Água com sal dissolvido é uma fase só com dois materiais. */
export function analisar(caixa: Caixa): Analise {
  const n = caixa.contar();
  const tem = (m: Material) => n[m] >= POUCO;
  const liquidos = tem('salgada') ? ['água com sal'] : tem('agua') ? ['água'] : [];
  const fases = [...liquidos, ...(['oleo', 'areia', 'sal', 'serragem', 'gelo'] as Material[]).filter(tem).map((m) => FICHAS[m].nome)];
  const materiais = [...(n.agua + n.salgada + n.gelo >= POUCO ? ['água'] : []), ...(n.sal + n.salgada >= POUCO && (tem('sal') || tem('salgada')) ? ['sal'] : []), ...(['oleo', 'areia', 'serragem'] as Material[]).filter(tem).map((m) => FICHAS[m].nome)];
  return { materiais, fases, tipo: !fases.length ? 'vazia' : fases.length > 1 ? 'heterogênea' : materiais.length > 1 ? 'homogênea' : 'substância' };
}
