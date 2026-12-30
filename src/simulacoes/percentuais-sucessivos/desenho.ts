/** Cenas: vitrine com colunas de preço, duas lojas lado a lado e o cofre dos juros. */
import { cartao, fundo, num, reais, tx } from '../mat9/comum';
import { composto, etapas, fator, simples, sinal, variacaoTotal } from './calculos';

export const COLUNAS = { base: 500, altura: 250, x: (i: number) => 185 + i * 140, largura: 90 };
/** Altura em pixels de um valor; o teto acompanha o maior preço possível. */
export const escala = (inicial: number, valores: number[]) => COLUNAS.altura / Math.max(inicial * 1.6, ...valores);

const moeda = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="7" fill="#fcc419" stroke="#a87700" stroke-width="2"/>`;

const toldo = `<rect x="150" y="44" width="700" height="34" fill="#c92a2a"/>${Array.from({ length: 14 }, (_, i) => `<path d="M${150 + i * 50} 74h50q-25 36-50 0z" fill="${i % 2 ? '#fff' : '#e03131'}" stroke="#a61e1e" stroke-width="2"/>`).join('')}`;

export function cenaEtapas(inicial: number, taxas: number[], revelado: number, mostrar: ReadonlySet<string>) {
  const valores = etapas(inicial, taxas);
  const k = escala(inicial, valores);
  const { base, largura } = COLUNAS;
  let s = `${fundo('#dbe4ff')}<path d="M-2000 ${base}H3000V3000H-2000z" fill="#b08968"/>${toldo}`;
  s += `<path d="M160 ${base - inicial * k}H840" stroke="#495057" stroke-width="2" stroke-dasharray="8 7"/>`;
  valores.forEach((v, i) => {
    // A coluna cresce ou encolhe a partir da anterior enquanto o tempo passa.
    const parte = i === 0 ? 1 : Math.min(1, Math.max(0, revelado - (i - 1)));
    if (!parte) return;
    const h = (i === 0 ? v : valores[i - 1] + (v - valores[i - 1]) * parte) * k;
    const x = COLUNAS.x(i);
    const sobe = i > 0 && taxas[i - 1] >= 0;
    s += `<rect x="${x}" y="${base - h}" width="${largura}" height="${h}" rx="6" fill="${i === 0 ? '#748ffc' : sobe ? '#ff8787' : '#69db7c'}" stroke="#14182b" stroke-width="3"/>`;
    for (let y = base - 12; y > base - h + 8; y -= 16) s += moeda(x + largura / 2, y);
    s += tx(i === 0 ? 'Início' : `Etapa ${i}`, x + largura / 2, base + 30, 'p', '#fff');
    if (i) {
      s += cartao(x + 4, base + 42, largura - 8, 34, '#14182b') + tx(sinal(taxas[i - 1]), x + largura / 2, base + 66, 'p', sobe ? '#a61e1e' : '#146c2e');
      if (mostrar.has('fatores')) s += tx(`×${num(fator(taxas[i - 1]))}`, x - 25, 120, '', '#6b21a8') + `<path d="M${x - 62} 135q37-18 74 0l-10-10m10 10l-13 4" fill="none" stroke="#6b21a8" stroke-width="3"/>`;
    }
    if (i === 0 || (mostrar.has('valores') && parte === 1)) s += tx(reais(v), x + largura / 2, base - h - 14, 'p halo');
  });
  if (mostrar.has('total') && taxas.length && revelado >= taxas.length)
    s += cartao(330, 148, 340, 44, '#2b3fb8') + tx(`No total: ${sinal(variacaoTotal(taxas))}`, 500, 178, '', '#2b3fb8');
  return s;
}

export function cenaOrdem(inicial: number, a: number, b: number, t: number, mostrar: ReadonlySet<string>) {
  let s = fundo('#fff4e6');
  const loja = (y: number, nome: string, cor: string, taxas: number[]) => {
    const valores = etapas(inicial, taxas);
    const k = 420 / (inicial * 2.25);
    s += cartao(155, y, 690, 240, cor) + tx(`${nome}: ${sinal(taxas[0])} e depois ${sinal(taxas[1])}`, 500, y + 34, '', cor);
    s += `<path d="M${265 + inicial * k} ${y + 50}v178" stroke="#14182b" stroke-width="2" stroke-dasharray="6 6"/>`;
    valores.forEach((v, i) => {
      const parte = i === 0 ? 1 : Math.min(1, Math.max(0, t - (i - 1)));
      const w = (i === 0 ? v : valores[i - 1] + (v - valores[i - 1]) * parte) * k;
      const yy = y + 52 + i * 60;
      s += tx(['Antes', '1ª', 'Fim'][i], 250, yy + 30, 'p', '#14182b', 'end');
      if (!parte) return;
      s += `<rect x="265" y="${yy}" width="${w}" height="44" rx="8" fill="${cor}" opacity="${0.45 + i * 0.25}" stroke="#14182b" stroke-width="2"/>`;
      if (i === 0 || (mostrar.has('valores') && parte === 1)) s += tx(reais(v), 277 + (i && w <= inicial * k ? inicial * k : w), yy + 30, 'p halo', '#14182b', 'start');
    });
    if (mostrar.has('fatores')) s += tx(`×${num(fator(taxas[0]))} ×${num(fator(taxas[1]))}`, 830, y + 34, 'p', '#6b21a8', 'end');
  };
  loja(40, 'Loja A', '#1864ab', [a, b]);
  loja(320, 'Loja B', '#a84300', [b, a]);
  return s;
}

export const GRAFICO = { x0: 250, x1: 800, y0: 500, y1: 100 };
export function cenaJuros(capital: number, taxa: number, meses: number, mostrar: ReadonlySet<string>) {
  const { x0, x1, y0, y1 } = GRAFICO;
  const teto = Math.ceil(composto(capital, taxa, 24) / 500) * 500;
  const X = (m: number) => x0 + (m / 24) * (x1 - x0);
  const Y = (v: number) => y0 - (v / teto) * (y0 - y1);
  let s = fundo('#e6fcf5') + cartao(150, 40, 700, 530, '#087f5b');
  for (let i = 0; i <= 4; i++) s += `<path d="M${x0} ${Y((teto * i) / 4)}H${x1}" stroke="#dee2e6" stroke-width="2"/>` + tx(num((teto * i) / 4, 0), x0 - 10, Y((teto * i) / 4) + 6, 'p', '#495057', 'end');
  for (let m = 0; m <= 24; m += 6) s += tx(m, X(m), y0 + 30, 'p');
  s += tx('meses', x1, y0 + 56, 'p', '#495057', 'end') + tx('R$', x0, y1 - 18, 'p', '#495057');
  const ate = Math.floor(meses);
  const largura = (x1 - x0) / 24;
  for (let m = 0; m <= ate; m++) s += `<rect x="${X(m) - largura * 0.35}" y="${Y(composto(capital, taxa, m))}" width="${largura * 0.7}" height="${y0 - Y(composto(capital, taxa, m))}" fill="#38d9a9" stroke="#087f5b" stroke-width="1.5"/>`;
  if (mostrar.has('simples')) {
    const pontos = Array.from({ length: ate + 1 }, (_, m) => `${X(m)},${Y(simples(capital, taxa, m))}`);
    s += `<polyline points="${pontos.join(' ')}" fill="none" stroke="#c92a2a" stroke-width="5"/>`;
    s += tx('linha: juros simples', 440, 120, 'p', '#a61e1e');
  }
  s += `<path d="M${x0} ${y0}H${x1}" stroke="#14182b" stroke-width="3"/>`;
  s += tx(`Mês ${ate}`, 320, 80, 'g', '#087f5b');
  if (mostrar.has('valores')) {
    s += tx(`Compostos: ${reais(composto(capital, taxa, ate))}`, 420, 170, '', '#087f5b');
    if (mostrar.has('simples')) s += tx(`Simples: ${reais(simples(capital, taxa, ate))}`, 420, 200, '', '#a61e1e');
  }
  return s;
}
