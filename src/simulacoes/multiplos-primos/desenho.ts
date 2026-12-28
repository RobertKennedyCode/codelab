/** Canteiro de azulejos (retângulos), quadro de 1 a 100 (múltiplos) e crivo. */
import { suave } from '../../base/animar';
import { tx } from '../mat6/svg';
import { sapo } from '../reta-numerica/desenho';
import { arrumar, classificar, divisores, multiplos, PASSOS_CRIVO, PRIMOS, retangulos } from './calculos';

export const AREA = { x: 180, y: 90, w: 640, h: 330 };
export const lado = (n: number, colunas: number) => {
  const { linhas, sobra } = arrumar(n, colunas);
  return Math.min(82, AREA.w / colunas, AREA.h / (linhas + (sobra ? 1 : 0) || 1));
};

const fundoJardim = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#d8f5a2"/>
    ${Array.from({ length: 70 }, (_, i) => `<path d="M${(i * 137) % 1500 - 250} ${(i * 89) % 700 - 40}q4-14 8 0q4-10 8 0" stroke="#74b816" stroke-width="3" fill="none"/>`).join('')}
    <rect x="${AREA.x - 14}" y="${AREA.y - 14}" width="${AREA.w + 28}" height="${AREA.h + 28}" rx="14" fill="#e9d8b4" stroke="#8a5a22" stroke-width="5"/>`;
/** Azulejo com flor; a peça que sobra fica vermelha, com um X. */
function azulejo(x: number, y: number, u: number, fora: boolean) {
  const [m, c] = [u * 0.05, u / 2];
  const flor = u < 20 ? '' : `<g fill="#fff" opacity=".9">${[0, 90, 180, 270].map((a) => `<ellipse cx="${x + c}" cy="${y + c - u * 0.18}" rx="${u * 0.1}" ry="${u * 0.16}" transform="rotate(${a} ${x + c} ${y + c})"/>`).join('')}</g><circle cx="${x + c}" cy="${y + c}" r="${u * 0.09}" fill="#ffd43b"/>`;
  return `<rect x="${x + m}" y="${y + m}" width="${u * 0.9}" height="${u * 0.9}" rx="${u * 0.12}" fill="${fora ? '#ff8787' : '#4c6ef5'}" stroke="${fora ? '#a61e1e' : '#1c2f8a'}" stroke-width="2"/>${fora ? `<path d="M${x + u * 0.25} ${y + u * 0.25}l${u * 0.5} ${u * 0.5}m0 ${-u * 0.5}l${-u * 0.5} ${u * 0.5}" stroke="#fff" stroke-width="3"/>` : flor}`;
}
/** `de`: como as peças estavam arrumadas; `f`: quanto da mudança já aconteceu. */
export function cenaRetangulo(n: number, colunas: number, achados: ReadonlySet<number>, mostrar: ReadonlySet<string>, de?: { n: number; colunas: number }, f = 1) {
  const { linhas, sobra } = arrumar(n, colunas);
  const u = lado(n, colunas);
  const v = de ? lado(de.n, de.colunas) : u;
  const q = suave(f);
  let s = fundoJardim;
  for (let k = 0; k < n; k++) {
    const [x, y] = [AREA.x + (k % colunas) * u, AREA.y + Math.floor(k / colunas) * u];
    // Peça nova cai do alto; as outras andam até o lugar novo.
    const [x0, y0] = !de ? [x, y] : k >= de.n ? [x, -90] : [AREA.x + (k % de.colunas) * v, AREA.y + Math.floor(k / de.colunas) * v];
    s += azulejo(x0 + (x - x0) * q, y0 + (y - y0) * q, v + (u - v) * q, k >= n - sobra);
  }
  if (!sobra) s += `<rect x="${AREA.x - 4}" y="${AREA.y - 4}" width="${colunas * u + 8}" height="${linhas * u + 8}" rx="10" fill="none" stroke="#f08c00" stroke-width="6" opacity="${q}"/>`;
  s += `<rect x="330" y="14" width="340" height="52" rx="14" fill="#fff"/>` + tx(`${n} ${n === 1 ? 'peça' : 'peças'}`, 500, 52, 'g');
  s += `<rect x="190" y="438" width="620" height="44" rx="12" fill="#fff"/>` + tx(sobra ? `${sobra === 1 ? 'Sobrou' : 'Sobraram'} ${sobra}: não fecha o retângulo` : `Fechou: ${linhas} × ${colunas} = ${n}`, 500, 469, '', sobra ? '#a61e1e' : '#146c2e');
  // Miniaturas dos retângulos já achados.
  const lista = retangulos(n).filter(([a]) => achados.has(a));
  const w = 4.6;
  const larguras = lista.map(([, b]) => Math.max(64, b * w + 10));
  let x = 500 - (larguras.reduce((a, b) => a + b, 0) + 12 * lista.length) / 2;
  s += lista.length ? lista.map(([a, b], i) => { const cx = x + larguras[i] / 2; x += larguras[i] + 12; return `<g fill="#4c6ef5">${Array.from({ length: a * b }, (_, k) => `<rect x="${(cx - (b * w) / 2 + (k % b) * w).toFixed(1)}" y="${(490 + Math.floor(k / b) * w).toFixed(1)}" width="${w - 0.8}" height="${w - 0.8}"/>`).join('')}</g>${tx(`${a}×${b}`, cx, 537, 'halo')}`; }).join('') : tx('Nenhum retângulo achado ainda', 500, 516, 'halo');
  if (mostrar.has('divisores')) s += tx(`Divisores: ${divisores(n).join(', ')}`, 500, 564, 'halo', '#5f3dc4');
  if (mostrar.has('tipo')) s += tx(`${n} é ${classificar(n)}`, 500, 592, 'halo', '#a84300');
  return s;
}

export const GRADE = { x: 280, y: 70, u: 44 };
export const celulaDe = (n: number) => ({ x: GRADE.x + ((n - 1) % 10) * GRADE.u, y: GRADE.y + Math.floor((n - 1) / 10) * GRADE.u });

/** `salto`: o sapo no ar, entre um múltiplo e o próximo. */
export function cenaGrade(k: number, k2: number, ate: number, mostrar: ReadonlySet<string>, salto?: { de: number; f: number }) {
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#d0ebff"/><rect x="${GRADE.x - 10}" y="${GRADE.y - 10}" width="460" height="460" rx="12" fill="#1c2f8a"/>`;
  for (let n = 1; n <= 100; n++) {
    const { x, y } = celulaDe(n);
    const um = n <= ate && n % k === 0;
    const dois = k2 > 1 && n <= ate && n % k2 === 0;
    s += `<rect x="${x + 1}" y="${y + 1}" width="42" height="42" rx="5" fill="${um ? '#ffd43b' : '#fff'}"/>`;
    if (dois) s += `<circle cx="${x + 22}" cy="${y + 22}" r="19" fill="${um ? 'none' : '#eebefa'}" stroke="#862e9c" stroke-width="4"/>`;
    s += tx(n, x + 22, y + 29, 'p');
  }
  // Tabuada que cresce de um lado e, do outro, os números que estão nas duas sequências.
  const feitos = multiplos(k, ate);
  const ultimos = feitos.slice(-11);
  s += `<rect x="134" y="60" width="132" height="460" rx="12" fill="#fff" stroke="#1c2f8a" stroke-width="3"/>` + tx(`de ${k} em ${k}`, 200, 92, '', '#1c2f8a') + ultimos.map((n, i) => tx(`${n / k} × ${k} = ${n}`, 200, 130 + i * 35, i === ultimos.length - 1 ? '' : 'p', i === ultimos.length - 1 ? '#a84300' : '#14182b')).join('');
  const nosDois = k2 > 1 ? feitos.filter((n) => n % k2 === 0) : [];
  s += `<rect x="736" y="60" width="130" height="460" rx="12" fill="#fff" stroke="#862e9c" stroke-width="3"/>` + (k2 > 1
    ? tx('nos dois', 801, 92, '', '#862e9c') + (mostrar.has('comuns') ? nosDois.slice(0, 11).map((n, i) => tx(n, 801, 130 + i * 35, i ? '' : 'g', '#862e9c')).join('') : tx('?', 801, 150, 'gg', '#862e9c'))
    : tx('múltiplos', 801, 92, '', '#1c2f8a') + tx(feitos.length, 801, 150, 'gg', '#a84300') + tx(`de 1 a ${ate}`, 801, 188, 'p'));
  s += `<rect x="290" y="10" width="420" height="42" rx="12" fill="#fff"/>` + tx(`De ${k} em ${k}${k2 > 1 ? ` e de ${k2} em ${k2}` : ''}, até ${ate}`, 500, 40);
  s += `<rect x="330" y="534" width="24" height="24" fill="#ffd43b" stroke="#14182b"/>` + tx(`de ${k}`, 362, 554, '', '#14182b', 'start');
  if (k2 > 1) s += `<circle cx="540" cy="546" r="14" fill="#eebefa" stroke="#862e9c" stroke-width="4"/>` + tx(`de ${k2}`, 562, 554, '', '#14182b', 'start');
  if (mostrar.has('comuns') && k2 > 1) {
    const comuns = Array.from({ length: ate }, (_, i) => i + 1).filter((n) => n % k === 0 && n % k2 === 0);
    s += tx(comuns.length ? `O menor múltiplo comum de ${k} e ${k2} é ${comuns[0]}.` : 'Nenhum múltiplo comum até aqui.', 500, 591, 'halo', '#862e9c');
  }
  if (salto) {
    const meio = (n: number) => (n ? { x: celulaDe(n).x + 22, y: celulaDe(n).y + 30 } : { x: GRADE.x - 8, y: GRADE.y + 30 });
    const [a, b] = [meio(salto.de), meio(Math.min(100, salto.de + k))];
    const q = salto.f;
    s += sapo(a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q - 46 * 4 * q * (1 - q), '#37b24d', '#1b6b2c', 0.62);
  }
  return s;
}

const COR_CRIVO: Record<number, string> = { 1: '#868e96', 2: '#1c7ed6', 3: '#e8590c', 5: '#2b8a3e', 7: '#9c36b5' };
/** Crivo: `t` conta quantos números já foram marcados. */
export function cenaCrivo(t: number) {
  const feitos = PASSOS_CRIVO.slice(0, Math.min(PASSOS_CRIVO.length, Math.floor(t + 1e-6)));
  const fim = feitos.length === PASSOS_CRIVO.length;
  const riscado = new Map(feitos.filter((r) => r.por > 0).map((r) => [r.n, r.por]));
  const marcados = feitos.filter((r) => r.por === 0).map((r) => r.n);
  const atual = marcados.at(-1);
  const agora = feitos.at(-1)?.n;
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#d0ebff"/><rect x="${GRADE.x - 10}" y="${GRADE.y - 10}" width="460" height="460" rx="12" fill="#1c2f8a"/>`;
  for (let n = 1; n <= 100; n++) {
    const { x, y } = celulaDe(n);
    const por = riscado.get(n);
    const primo = marcados.includes(n) || (fim && !por);
    s += `<rect x="${x + 1}" y="${y + 1}" width="42" height="42" rx="5" fill="${primo ? '#ffd43b' : por ? '#e9ecef' : '#fff'}"/>`;
    if (por) s += `<path d="M${x + 7} ${y + 37}L${x + 37} ${y + 7}" stroke="${COR_CRIVO[por]}" stroke-width="5" stroke-linecap="round" opacity=".75"/>`;
    s += tx(n, x + 22, y + 29, 'p', por ? '#495057' : '#14182b');
    if (n === agora && !fim) s += `<rect x="${x - 1}" y="${y - 1}" width="46" height="46" rx="6" fill="none" stroke="#c92a2a" stroke-width="5"/>`;
  }
  s += `<rect x="134" y="60" width="132" height="460" rx="12" fill="#fff" stroke="#1c2f8a" stroke-width="3"/>` + tx('riscar os', 200, 92, 'p') + tx('múltiplos', 200, 114, 'p') + [2, 3, 5, 7].map((p, i) => { const y = 142 + i * 92; const ja = marcados.includes(p); return `<rect x="150" y="${y}" width="100" height="78" rx="10" fill="${p === atual && !fim ? '#fff3bf' : '#fff'}" stroke="${ja ? COR_CRIVO[p] : '#ced4da'}" stroke-width="4"/>${tx(`de ${p}`, 200, y + 34, '', ja ? COR_CRIVO[p] : '#868e96')}${tx(`${feitos.filter((r) => r.por === p).length} riscos`, 200, y + 62, 'p', '#495057')}`; }).join('');
  const lista = fim ? PRIMOS : marcados;
  s += `<rect x="736" y="60" width="130" height="460" rx="12" fill="#fff" stroke="#f08c00" stroke-width="3"/>` + tx('primos', 801, 92, '', '#a84300') + lista.map((n, i) => tx(n, 768 + Math.floor(i / 13) * 62, 124 + (i % 13) * 31, 'p')).join('');
  const frase = !feitos.length ? 'Toque ▶ para começar a riscar.' : fim ? 'O que sobrou sem risco é primo: são 25 até 100.' : feitos.length === 1 ? 'O 1 sai: ele só tem um divisor.' : feitos.at(-1)!.por === 0 ? `${atual} ainda não foi riscado: é primo.` : `Risque os múltiplos de ${atual}, menos o próprio ${atual}.`;
  return s + `<rect x="230" y="8" width="540" height="44" rx="12" fill="#fff"/>${tx(frase, 500, 38, '', fim ? '#146c2e' : '#14182b')}` + tx('Já riscado por um primo menor? Não precisa riscar de novo.', 500, 562, 'halo');
}
