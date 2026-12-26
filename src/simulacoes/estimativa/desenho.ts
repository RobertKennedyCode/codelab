/** Pote de sementes, reta de arredondamento e barraca da feira. */
import { paisagem, tx } from '../mat6/svg';
import { arredondar, espalhar, gerador, reais, vizinhos } from './calculos';

export function cenaPote(total: number, semente: number, estimativa: number, mostrar: ReadonlySet<string>, conferido: boolean) {
  let s = paisagem(520) + `<rect x="330" y="28" width="340" height="40" rx="10" fill="#e8590c"/><rect x="250" y="70" width="500" height="460" rx="60" fill="#fff" fill-opacity=".8" stroke="#1864ab" stroke-width="8"/>`;
  const sorteio = gerador(semente);
  for (const { coluna, linha } of espalhar(total, 24, 20, sorteio)) {
    const x = 271 + coluna * 19.9 + sorteio() * 4;
    const y = 98 + linha * 21 + sorteio() * 4;
    s += `<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="${sorteio() > 0.5 ? '#8a3600' : '#e8590c'}" transform="rotate(${sorteio() * 180} ${x} ${y})"/>`;
  }
  s += `<path d="M268 130v330" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".7"/>`;
  if (mostrar.has('grade')) {
    // Divide o pote em 8 partes de mesmo tamanho: contar uma e multiplicar.
    for (let k = 0; k <= 4; k++) s += `<path d="M${270 + k * 119.4} 90v420" stroke="#14182b" stroke-width="3" stroke-dasharray="10 6"/>`;
    for (let k = 0; k <= 2; k++) s += `<path d="M270 ${90 + k * 210}h478" stroke="#14182b" stroke-width="3" stroke-dasharray="10 6"/>`;
    s += `<rect x="270" y="90" width="119.4" height="210" fill="#ffd43b" opacity=".28"/>`;
  }
  s += `<rect x="190" y="540" width="620" height="48" rx="12" fill="#fff"/>` + tx(conferido ? `Palpite: ${estimativa} · No pote: ${total} sementes` : `Meu palpite: ${estimativa} sementes`, 500, 573);
  return s;
}

export const RETA = { x0: 200, x1: 800, y: 320 };

export function cenaReta(n: number, ordem: number, mostrar: ReadonlySet<string>) {
  const { antes, depois } = vizinhos(n, ordem);
  const x = (v: number) => RETA.x0 + ((v - antes) / ordem) * (RETA.x1 - RETA.x0);
  const num = (v: number) => v.toLocaleString('pt-BR');
  let s = paisagem(RETA.y + 40) + `<rect x="150" y="${RETA.y - 8}" width="700" height="16" rx="8" fill="#14182b"/>`;
  for (let k = 0; k <= 10; k++) s += `<path d="M${RETA.x0 + k * 60} ${RETA.y - (k % 5 ? 18 : 30)}v${k % 5 ? 36 : 60}" stroke="#14182b" stroke-width="4"/>`;
  s += tx(num(antes), RETA.x0, RETA.y + 78, 'g halo') + tx(num(depois), RETA.x1, RETA.y + 78, 'g halo');
  if (mostrar.has('meio')) s += `<path d="M500 ${RETA.y - 70}v140" stroke="#862e9c" stroke-width="5" stroke-dasharray="10 7"/>` + tx(`meio: ${num(antes + ordem / 2)}`, 500, RETA.y + 126, 'halo', '#862e9c');
  s += `<path d="M${x(n)} ${RETA.y - 12}l-20-46h40z" fill="#c92a2a"/><rect x="${x(n) - 58}" y="${RETA.y - 112}" width="116" height="54" rx="12" fill="#fff" stroke="#c92a2a" stroke-width="4"/>${tx(num(n), x(n), RETA.y - 76)}`;
  s += `<rect x="220" y="40" width="560" height="52" rx="12" fill="#fff"/>` + tx(`Arredondar ${num(n)} para ${ordem === 10 ? 'a dezena' : ordem === 100 ? 'a centena' : 'o milhar'}`, 500, 75);
  if (mostrar.has('resposta')) s += `<rect x="300" y="480" width="400" height="60" rx="14" fill="#14182b"/>` + tx(`${num(n)} ≈ ${num(arredondar(n, ordem))}`, 500, 521, 'g', '#fff');
  return s;
}

export const FEIRA = [
  { nome: 'Caderno', preco: 1290 },
  { nome: 'Estojo', preco: 1885 },
  { nome: 'Cola', preco: 415 },
];

export function cenaFeira(qtd: number[], mostrar: ReadonlySet<string>) {
  let s = paisagem(430) + `<rect x="160" y="60" width="680" height="400" rx="16" fill="#fff4e6" stroke="#8a5a22" stroke-width="6"/>
    ${Array.from({ length: 10 }, (_, i) => `<path d="M${160 + i * 68} 20h68v44q-34 30-68 0z" fill="${i % 2 ? '#fff' : '#2f9e44'}" stroke="#1b6b2f" stroke-width="2"/>`).join('')}`;
  const icones = [
    `<rect x="-26" y="-34" width="52" height="68" rx="5" fill="#4c6ef5"/><path d="M-16-34v68M-6-16h22M-6 0h22" stroke="#fff" stroke-width="4"/>`,
    `<rect x="-42" y="-20" width="84" height="44" rx="20" fill="#f06595"/><path d="M-30-4h60" stroke="#fff" stroke-width="4" stroke-dasharray="6 4"/>`,
    `<path d="M-18-8h36v40h-36z" fill="#fff" stroke="#495057" stroke-width="3"/><path d="M-9-8l4-24h10l4 24z" fill="#fa5252"/><rect x="-18" y="6" width="36" height="14" fill="#ffd43b"/>`,
  ];
  FEIRA.forEach((p, i) => {
    const y = 130 + i * 110;
    s += `<g transform="translate(230 ${y})">${icones[i]}</g>` + tx(`${qtd[i]} × ${p.nome}`, 290, y - 6, '', '#14182b', 'start') + tx(`${reais(p.preco)} cada`, 290, y + 26, '', '#5c3a12', 'start');
    if (mostrar.has('arredondado')) s += tx(`≈ ${qtd[i]} × ${reais(arredondar(p.preco, 100))}`, 820, y + 8, 'halo', '#862e9c', 'end');
  });
  if (mostrar.has('estimativa')) s += `<rect x="170" y="478" width="660" height="50" rx="12" fill="#fff"/>` + tx(`Estimativa: cerca de ${reais(qtd.reduce((a, q, i) => a + q * arredondar(FEIRA[i].preco, 100), 0))}`, 500, 512, '', '#862e9c');
  if (mostrar.has('exato')) s += `<rect x="170" y="536" width="660" height="50" rx="12" fill="#14182b"/>` + tx(`Valor exato: ${reais(qtd.reduce((a, q, i) => a + q * FEIRA[i].preco, 0))}`, 500, 570, '', '#fff');
  return s;
}
