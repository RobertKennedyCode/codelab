/** Canteiro de azulejos (retângulos) e quadro de 1 a 100 (múltiplos). */
import { tx } from '../mat6/svg';
import { arrumar, classificar, divisores, retangulos } from './calculos';

export const AREA = { x: 180, y: 90, w: 640, h: 330 };
export const lado = (n: number, colunas: number) => {
  const { linhas, sobra } = arrumar(n, colunas);
  return Math.min(56, AREA.w / colunas, AREA.h / (linhas + (sobra ? 1 : 0) || 1));
};

export function cenaRetangulo(n: number, colunas: number, achados: ReadonlySet<number>, mostrar: ReadonlySet<string>) {
  const { linhas, sobra } = arrumar(n, colunas);
  const u = lado(n, colunas);
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#d8f5a2"/>
    ${Array.from({ length: 40 }, (_, i) => `<path d="M${(i * 137) % 1100 - 50} ${(i * 89) % 620}q4-14 8 0q4-10 8 0" stroke="#74b816" stroke-width="3" fill="none"/>`).join('')}
    <rect x="${AREA.x - 14}" y="${AREA.y - 14}" width="${AREA.w + 28}" height="${AREA.h + 28}" rx="14" fill="#e9d8b4" stroke="#8a5a22" stroke-width="5"/>`;
  for (let k = 0; k < n; k++) {
    const x = AREA.x + (k % colunas) * u;
    const y = AREA.y + Math.floor(k / colunas) * u;
    const fora = k >= n - sobra;
    s += `<rect x="${x + u * 0.05}" y="${y + u * 0.05}" width="${u * 0.9}" height="${u * 0.9}" rx="${u * 0.12}" fill="${fora ? '#ff8787' : '#4c6ef5'}" stroke="${fora ? '#a61e1e' : '#1c2f8a'}" stroke-width="2"/>`;
    // Peça que sobra ganha um X: a cor não é a única pista.
    if (fora) s += `<path d="M${x + u * 0.25} ${y + u * 0.25}l${u * 0.5} ${u * 0.5}m0 ${-u * 0.5}l${-u * 0.5} ${u * 0.5}" stroke="#fff" stroke-width="3"/>`;
  }
  s += `<rect x="330" y="14" width="340" height="52" rx="14" fill="#fff"/>` + tx(`${n} ${n === 1 ? 'peça' : 'peças'}`, 500, 52, 'g');
  s += `<rect x="190" y="438" width="620" height="44" rx="12" fill="#fff"/>` + tx(sobra ? `${sobra === 1 ? 'Sobrou' : 'Sobraram'} ${sobra}: não fecha o retângulo` : `Fechou: ${linhas} × ${colunas}`, 500, 469, '', sobra ? '#a61e1e' : '#146c2e');
  const lista = retangulos(n).filter(([a]) => achados.has(a));
  s += tx(`Retângulos achados: ${lista.map(([a, b]) => `${a}×${b}`).join('  ') || 'nenhum ainda'}`, 500, 514, 'halo');
  if (mostrar.has('divisores')) s += tx(`Divisores: ${divisores(n).join(', ')}`, 500, 551, 'halo', '#5f3dc4');
  if (mostrar.has('tipo')) s += tx(`${n} é ${classificar(n)}`, 500, 588, 'halo', '#a84300');
  return s;
}

export const GRADE = { x: 280, y: 70, u: 44 };
export const celulaDe = (n: number) => ({ x: GRADE.x + ((n - 1) % 10) * GRADE.u, y: GRADE.y + Math.floor((n - 1) / 10) * GRADE.u });

export function cenaGrade(k: number, k2: number, ate: number, mostrar: ReadonlySet<string>) {
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#d0ebff"/><rect x="${GRADE.x - 10}" y="${GRADE.y - 10}" width="460" height="460" rx="12" fill="#1c2f8a"/>`;
  for (let n = 1; n <= 100; n++) {
    const { x, y } = celulaDe(n);
    const um = n <= ate && n % k === 0;
    const dois = k2 > 1 && n <= ate && n % k2 === 0;
    s += `<rect x="${x + 1}" y="${y + 1}" width="42" height="42" rx="5" fill="${um ? '#ffd43b' : '#fff'}"/>`;
    if (dois) s += `<circle cx="${x + 22}" cy="${y + 22}" r="19" fill="${um ? 'none' : '#eebefa'}" stroke="#862e9c" stroke-width="4"/>`;
    s += tx(n, x + 22, y + 29, 'p');
  }
  s += `<rect x="290" y="10" width="420" height="42" rx="12" fill="#fff"/>` + tx(`De ${k} em ${k}${k2 > 1 ? ` e de ${k2} em ${k2}` : ''}, até ${ate}`, 500, 40);
  s += `<rect x="330" y="534" width="24" height="24" fill="#ffd43b" stroke="#14182b"/>` + tx(`de ${k}`, 362, 554, '', '#14182b', 'start');
  if (k2 > 1) s += `<circle cx="540" cy="546" r="14" fill="#eebefa" stroke="#862e9c" stroke-width="4"/>` + tx(`de ${k2}`, 562, 554, '', '#14182b', 'start');
  if (mostrar.has('comuns') && k2 > 1) {
    const comuns = Array.from({ length: ate }, (_, i) => i + 1).filter((n) => n % k === 0 && n % k2 === 0);
    s += tx(`Nos dois: ${comuns.slice(0, 8).join(', ') || 'nenhum até aqui'}${comuns.length > 8 ? '…' : ''}`, 500, 591, 'halo', '#862e9c');
  }
  return s;
}
