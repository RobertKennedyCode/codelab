/** Pote de sementes, reta de arredondamento e barraca da feira. */
import { suave, trecho } from '../../base/animar';
import { tx } from '../mat6/svg';
import { arredondar, espalhar, gerador, reais, vizinhos } from './calculos';

/** `f` de 0 a 1: a contagem, de dez em dez, depois de conferir o palpite. */
export function cenaPote(total: number, semente: number, estimativa: number, mostrar: ReadonlySet<string>, conferido: boolean, f = 1) {
  const contadas = conferido ? Math.min(total, f >= 1 ? total : Math.floor((f * total) / 10) * 10) : 0;
  let s = `<ellipse cx="500" cy="536" rx="330" ry="26" fill="#3f8f45"/><path d="M262 96q-6-28 30-30h416q36 2 30 30z" fill="#a5d8ff" stroke="#1864ab" stroke-width="6"/><rect x="312" y="22" width="376" height="46" rx="12" fill="#e8590c" stroke="#8a3600" stroke-width="4"/><path d="${Array.from({ length: 17 }, (_, i) => `M${330 + i * 21} 28v34`).join('')}" stroke="#c2470a" stroke-width="4"/>
    <rect x="250" y="70" width="500" height="460" rx="60" fill="#fff" fill-opacity=".88" stroke="#1864ab" stroke-width="8"/>`;
  const sorteio = gerador(semente);
  let naParte = 0;
  // Conta por fileiras, de cima para baixo, para dar para acompanhar.
  const graos = espalhar(total, 24, 20, sorteio).map(({ coluna, linha }) => ({ x: 271 + coluna * 19.9 + sorteio() * 4, y: 98 + linha * 21 + sorteio() * 4, cor: sorteio() > 0.5 ? '#8a3600' : '#e8590c', giro: sorteio() * 180 })).sort((p, q) => p.y - q.y || p.x - q.x);
  graos.forEach(({ x, y, cor, giro }, i) => {
    if (x < 389.4 && y < 300) naParte++;
    const ja = i < contadas;
    s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${giro.toFixed(0)})"><ellipse rx="8.500" ry="6" fill="${ja ? '#2b8a3e' : cor}"/><ellipse cx="-2" cy="-2" rx="3" ry="1.500" fill="#fff" opacity=".6"/></g>`;
  });
  s += `<path d="M268 130v330" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>`;
  if (mostrar.has('grade')) {
    // Divide o pote em 8 partes de mesmo tamanho: contar uma e multiplicar.
    for (let k = 0; k <= 4; k++) s += `<path d="M${270 + k * 119.4} 90v420" stroke="#14182b" stroke-width="3" stroke-dasharray="10 6"/>`;
    for (let k = 0; k <= 2; k++) s += `<path d="M270 ${90 + k * 210}h478" stroke="#14182b" stroke-width="3" stroke-dasharray="10 6"/>`;
    s += `<rect x="270" y="90" width="119.4" height="210" fill="#ffd43b" opacity=".28"/>`;
    if (conferido && f >= 1) s += `<rect x="142" y="180" width="124" height="116" rx="12" fill="#fff" stroke="#b08900" stroke-width="4"/>${tx('nesta parte', 204, 208, 'p')}${tx(naParte, 204, 244, 'g', '#a84300')}${tx(`${naParte} × 8 = ${naParte * 8}`, 204, 280, 'p')}`;
  }
  s += `<rect x="190" y="542" width="620" height="48" rx="12" fill="${conferido && f < 1 ? '#d3f9d8' : '#fff'}" stroke="#14182b" stroke-width="3"/>` + tx(!conferido ? `Meu palpite: ${estimativa} sementes` : f < 1 ? `Contando: ${contadas}` : `Palpite: ${estimativa} · No pote: ${total} sementes`, 500, 575);
  return s;
}

export const RETA = { x0: 200, x1: 800, y: 408 };
/** Altura da ladeira: o ponto mais alto fica no meio do caminho. */
export const ladeira = (p: number) => RETA.y - 16 - 150 * Math.sin(Math.PI * p) ** 2;
/** Posição da bolinha na descida, de 0 a 1 entre os dois vizinhos. */
export const descida = (p: number, f: number) => { const fim = p >= 0.5 ? 1 : 0; const q = f * f; return p + (fim - p) * q; };

/** `rolou`: null enquanto a bolinha está parada; depois, o andamento da descida. */
export function cenaReta(n: number, ordem: number, mostrar: ReadonlySet<string>, rolou: number | null = null) {
  const { antes, depois } = vizinhos(n, ordem);
  const p = (n - antes) / ordem;
  const x = (q: number) => RETA.x0 + q * (RETA.x1 - RETA.x0);
  const num = (v: number) => v.toLocaleString('pt-BR');
  const q = rolou === null ? p : descida(p, rolou);
  const morro = Array.from({ length: 61 }, (_, i) => `${x(i / 60).toFixed(1)} ${(ladeira(i / 60) + 14).toFixed(1)}`).join('L');
  let s = `<path d="M-2000 ${RETA.y}H${RETA.x0}L${morro}H3000V3000H-2000z" fill="#5cab5a"/><path d="M130 ${RETA.y - 2}H${RETA.x0}L${morro}H870" fill="none" stroke="#2b7a33" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>`;
  // Metade que desce para cada lado.
  s += `<path d="M${x(0)} ${RETA.y + 14}H500" stroke="#1864ab" stroke-width="9"/><path d="M500 ${RETA.y + 14}H${x(1)}" stroke="#a84300" stroke-width="9"/>`;
  for (let k = 0; k <= 10; k++) s += `<path d="M${RETA.x0 + k * 60} ${RETA.y + 14 - (k % 5 ? 8 : 14)}v${k % 5 ? 18 : 30}" stroke="#14182b" stroke-width="4"/>`;
  const chegou = rolou !== null && rolou >= 1;
  const destino = (v: number, em: number, cor: string) => { const acertou = chegou && v === arredondar(n, ordem); return `<rect x="${em - 62}" y="${RETA.y + 40}" width="124" height="52" rx="12" fill="${acertou ? '#ffe066' : '#fff'}" stroke="${cor}" stroke-width="${acertou ? 7 : 4}"/>${tx(num(v), em, RETA.y + 77, 'g')}`; };
  s += destino(antes, RETA.x0, '#1864ab') + destino(depois, RETA.x1, '#a84300');
  if (mostrar.has('meio')) s += `<path d="M500 ${ladeira(0.5) - 20}V${RETA.y + 30}" stroke="#862e9c" stroke-width="5" stroke-dasharray="10 7"/>` + tx(`meio: ${num(antes + ordem / 2)}`, 500, RETA.y + 76, 'halo', '#862e9c');
  const [bx, by] = [x(q), ladeira(q)];
  if (rolou !== null) s += `<g transform="translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${((q - p) * 900).toFixed(0)})"><circle r="20" fill="#c92a2a" stroke="#fff" stroke-width="4"/><path d="M-13 0h26M0-13v26" stroke="#fff" stroke-width="4"/></g>`;
  s += `<path d="M${bx} ${by - 26}l-14-22h28z" fill="#c92a2a"/><rect x="${bx - 58}" y="${by - 100}" width="116" height="54" rx="12" fill="#fff" stroke="#c92a2a" stroke-width="4"/>${tx(num(n), bx, by - 64)}`;
  s += `<rect x="220" y="24" width="560" height="52" rx="12" fill="#fff"/>` + tx(`Arredondar ${num(n)} para ${ordem === 10 ? 'a dezena' : ordem === 100 ? 'a centena' : 'o milhar'}`, 500, 59);
  if (mostrar.has('resposta') || chegou) s += `<rect x="300" y="526" width="400" height="60" rx="14" fill="#14182b"/>` + tx(`${num(n)} ≈ ${num(arredondar(n, ordem))}`, 500, 567, 'g', '#fff');
  return s;
}

export const FEIRA = [
  { nome: 'Caderno', preco: 1290 },
  { nome: 'Estojo', preco: 1885 },
  { nome: 'Cola', preco: 415 },
];

/** `f` de 0 a 1: os produtos passam no caixa e a soma cresce. */
export function cenaFeira(qtd: number[], mostrar: ReadonlySet<string>, f = 1) {
  const itens = qtd.reduce((a, b) => a + b, 0);
  let vez = 0;
  let s = `<rect x="160" y="60" width="680" height="400" rx="16" fill="#fff4e6" stroke="#8a5a22" stroke-width="6"/>
    ${Array.from({ length: 10 }, (_, i) => `<path d="M${160 + i * 68} 20h68v44q-34 30-68 0z" fill="${i % 2 ? '#fff' : '#2f9e44'}" stroke="#1b6b2f" stroke-width="2"/>`).join('')}`;
  const icones = [
    `<rect x="-26" y="-34" width="52" height="68" rx="5" fill="#4c6ef5"/><path d="M-16-34v68M-6-16h22M-6 0h22" stroke="#fff" stroke-width="4"/>`,
    `<rect x="-42" y="-20" width="84" height="44" rx="20" fill="#f06595"/><path d="M-30-4h60" stroke="#fff" stroke-width="4" stroke-dasharray="6 4"/>`,
    `<path d="M-18-8h36v40h-36z" fill="#fff" stroke="#495057" stroke-width="3"/><path d="M-9-8l4-24h10l4 24z" fill="#fa5252"/><rect x="-18" y="6" width="36" height="14" fill="#ffd43b"/>`,
  ];
  FEIRA.forEach((p, i) => {
    const y = 130 + i * 110;
    s += `<g transform="translate(230 ${y})">${icones[i]}</g>` + tx(`${qtd[i]} × ${p.nome}`, 290, y - 6, '', '#14182b', 'start') + tx(`${reais(p.preco)} cada`, 290, y + 26, '', '#5c3a12', 'start');
    // Um desenho para cada unidade comprada.
    for (let k = 0; k < qtd[i]; k++) { const q = suave(trecho(f, (vez / Math.max(1, itens)) * 0.8, (vez / Math.max(1, itens)) * 0.8 + 0.2)); vez++; if (q > 0) s += `<g transform="translate(${(1050 + (558 + k * 50 - 1050) * q).toFixed(1)} ${y - 18}) scale(.58)">${icones[i]}</g>`; }
    s += `<path d="M180 ${y + 48}h640" stroke="#c8915a" stroke-width="${i < 2 ? 5 : 0}"/>`;
    if (mostrar.has('arredondado')) s += tx(`≈ ${qtd[i]} × ${reais(arredondar(p.preco, 100))}`, 820, y + 32, 'halo', '#862e9c', 'end');
  });
  if (mostrar.has('estimativa')) s += `<rect x="170" y="478" width="660" height="50" rx="12" fill="#fff"/>` + tx(`Estimativa: cerca de ${reais(Math.round((qtd.reduce((a, q, i) => a + q * arredondar(FEIRA[i].preco, 100), 0) * f) / 100) * 100)}`, 500, 512, '', '#862e9c');
  if (mostrar.has('exato')) s += `<rect x="170" y="536" width="660" height="50" rx="12" fill="#14182b"/>` + tx(`Valor exato: ${reais(Math.round(qtd.reduce((a, q, i) => a + q * FEIRA[i].preco, 0) * f))}`, 500, 570, '', '#fff');
  return s;
}
