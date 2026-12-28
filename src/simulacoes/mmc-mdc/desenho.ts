/** Cenas: o caminho das pedras (múltiplos) e o piso de azulejos (divisores). */
import { tx } from '../mat6/svg';
import { comuns, divisores, encaixa, mmc, multiplos, piso } from './calculos';

export const LIMITE = 90;
const AZUL = '#1864ab';
const LARANJA = '#a84300';

const sapo = (x: number, y: number, cor: string, borda: string) =>
  `<g transform="translate(${x} ${y})"><ellipse rx="17" ry="12" fill="${cor}" stroke="${borda}" stroke-width="3"/><circle cx="-8" cy="-11" r="6" fill="#fff" stroke="${borda}" stroke-width="2"/><circle cx="8" cy="-11" r="6" fill="#fff" stroke="${borda}" stroke-width="2"/><circle cx="-8" cy="-11" r="2.5" fill="#14182b"/><circle cx="8" cy="-11" r="2.5" fill="#14182b"/><path d="M-7 2q7 6 14 0M-17 4l-9 9M17 4l9 9" fill="none" stroke="${borda}" stroke-width="3"/></g>`;

const casa = (n: number) => ({ x: 160 + ((n - 1) % 10) * 68, y: 80 + Math.floor((n - 1) / 10) * 55 });

/** `t` é até que número os sapos já chegaram. */
export function cenaSaltos(a: number, b: number, t: number, mostrar: ReadonlySet<string>) {
  const ate = Math.min(LIMITE, Math.floor(t + 1e-6));
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#c5ecf5"/>
    <path d="M-2000 590q60-18 120 0t120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0V3000H-2000z" fill="#74c0d8"/>`;
  for (let n = 1; n <= LIMITE; n++) {
    const { x, y } = casa(n);
    const passou = n <= ate;
    const A = passou && n % a === 0;
    const B = passou && n % b === 0;
    const ambos = A && B && mostrar.has('comuns');
    s += `<rect x="${x + 2}" y="${y + 2}" width="64" height="50" rx="16" fill="${ambos ? '#ffe066' : A && B ? '#e5dbff' : A ? '#d0ebff' : B ? '#ffe8cc' : passou ? '#f8f9fa' : '#e9f5ea'}" stroke="${ambos ? '#8a5a00' : '#5c8f6a'}" stroke-width="${ambos ? 5 : 2}"/>`;
    s += tx(n, x + 34, y + 33, 'p');
    if (A) s += `<circle cx="${x + 13}" cy="${y + 40}" r="8" fill="${AZUL}"/>`;
    if (B) s += `<rect x="${x + 47}" y="${y + 33}" width="15" height="15" fill="${LARANJA}"/>`;
  }
  // Os sapos ficam na última pedra em que cada um pousou.
  const A = Math.floor(ate / a) * a;
  const B = Math.floor(ate / b) * b;
  if (A) s += sapo(casa(A).x + 16, casa(A).y + 6, '#4dabf7', AZUL);
  if (B) s += sapo(casa(B).x + 52, casa(B).y + 6, '#ffa94d', LARANJA);
  s += `<rect x="150" y="12" width="700" height="56" rx="14" fill="#fff" stroke="#14182b" stroke-width="3"/>
    <circle cx="176" cy="40" r="10" fill="${AZUL}"/>${tx(`sapo de ${a} em ${a}`, 196, 47, 'p', AZUL, 'start')}
    <rect x="426" y="31" width="18" height="18" fill="${LARANJA}"/>${tx(`sapo de ${b} em ${b}`, 452, 47, 'p', LARANJA, 'start')}`;
  if (mostrar.has('mmc')) s += tx(`MMC(${a}, ${b}) = ${mmc(a, b)}`, 838, 48, 'p', '#5f3dc4', 'end');
  if (mostrar.has('listas')) {
    const lista = (n: number) => multiplos(n, ate).slice(0, 8).join(', ') + (multiplos(n, ate).length > 8 ? '…' : '');
    s += `<rect x="150" y="574" width="700" height="26" fill="#fff"/>` + tx(`●  ${lista(a) || '—'}`, 160, 593, 'p', AZUL, 'start') + tx(`■  ${lista(b) || '—'}`, 510, 593, 'p', LARANJA, 'start');
  }
  return s;
}

export function medidasDoPiso(a: number, b: number) {
  const u = Math.min(600 / a, 370 / b);
  return { u, x: 500 - (a * u) / 2, y: 110 };
}

export function cenaPiso(a: number, b: number, s: number, mostrar: ReadonlySet<string>) {
  const { u, x, y } = medidasDoPiso(a, b);
  const { colunas, linhas, sobraA, sobraB } = piso(a, b, s);
  const ok = encaixa(a, b, s);
  let d = `<defs><pattern id="sobra" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#ffe3e3"/><rect width="6" height="14" fill="#e03131"/></pattern></defs>
    <rect x="-2000" y="-2000" width="5000" height="5000" fill="#f3e9d7"/><path d="M-2000 500H3000V3000H-2000z" fill="#d9c3a0"/>
    <rect x="${x - 12}" y="${y - 12}" width="${a * u + 24}" height="${b * u + 24}" rx="6" fill="#8a5a22"/>
    <rect x="${x}" y="${y}" width="${a * u}" height="${b * u}" fill="url(#sobra)"/>`;
  for (let c = 0; c < colunas; c++)
    for (let l = 0; l < linhas; l++) {
      const px = x + c * s * u;
      const py = y + l * s * u;
      const lado = s * u;
      d += `<rect x="${px + 1}" y="${py + 1}" width="${lado - 2}" height="${lado - 2}" rx="${Math.min(8, lado / 6)}" fill="${(c + l) % 2 ? '#66d9c4' : '#96f2d7'}" stroke="#087f5b" stroke-width="2"/>`;
      if (lado > 30) d += `<path d="M${px + 7} ${py + lado * 0.45}V${py + 7}H${px + lado * 0.45}" fill="none" stroke="#fff" stroke-width="3"/>`;
    }
  d += tx(`${a} dm`, x + (a * u) / 2, y - 24, '', '#14182b') + tx(`${b} dm`, x - 22, y + (b * u) / 2, 'halo p', '#14182b', 'end');
  const situacao = ok ? 'Cobriu tudo, sem cortar!' : 'Sobrou espaço (listras vermelhas).';
  d += `<rect x="190" y="14" width="620" height="54" rx="14" fill="#fff" stroke="${ok ? '#087f5b' : '#c92a2a'}" stroke-width="4"/>${tx(`Lado ${s} dm: ${situacao}`, 500, 48, 'p')}`;
  if (mostrar.has('quantos')) d += tx(`${colunas} × ${linhas} = ${colunas * linhas} azulejos inteiros${sobraA || sobraB ? ' (com sobra)' : ''}`, 500, 525, 'p halo');
  if (mostrar.has('divisores')) {
    const linha = (n: number, py: number) => tx(`Divisores de ${n}: ${divisores(n).join(', ')}`, 500, py, 'p halo', n === a ? AZUL : LARANJA);
    d += linha(a, 552) + (a === b ? '' : linha(b, 578));
  }
  if (mostrar.has('mdc')) d += tx(`Comuns: ${comuns(a, b).join(', ')} · MDC = ${comuns(a, b).at(-1)}`, 500, 604, 'p halo', '#5f3dc4');
  return d;
}
