/** Cenas de porcentagem: parede de 100 azulejos, pomar em 10 caixas e vitrine de loja. */
import { suave, trecho } from '../../base/animar';
import { fracaoSvg, paisagem, tx } from '../mat6/svg';
import { celula, compor, contar, decimal, fracao, numero, parte, preco, reais, type Tipo } from './calculos';

/* ---------- Malha ---------- */
export const G = { x: 290, y: 80, lado: 44 };
export const posicaoDaCelula = (coluna: number, linha: number) => ({ x: G.x + coluna * G.lado, y: G.y + (9 - linha) * G.lado });

const balde = (x: number, y: number) => `<g transform="translate(${x} ${y})">
  <path d="M-34 0L-27 62H27L34 0z" fill="#adb5bd" stroke="#495057" stroke-width="3"/>
  <ellipse cx="0" cy="0" rx="34" ry="10" fill="#1c7ed6" stroke="#495057" stroke-width="3"/>
  <path d="M-34 0Q0-52 34 0" fill="none" stroke="#495057" stroke-width="3"/>
  <path d="M-14 6q2 22 8 8t10 4q6 4 4-12" fill="#1c7ed6"/></g>`;
const rolo = (x: number, y: number) => `<g transform="translate(${x} ${y}) rotate(-14)"><rect x="-44" y="0" width="88" height="30" rx="15" fill="#1c7ed6" stroke="#0b4f8a" stroke-width="3"/><path d="M44 15h14v42H0v30" fill="none" stroke="#495057" stroke-width="7"/><rect x="-9" y="86" width="18" height="80" rx="8" fill="#e8590c" stroke="#8a3600" stroke-width="3"/></g>`;

/** `pintando`: último azulejo que o rolo acabou de pintar, durante a animação. */
export function cenaMalha(malha: boolean[], mostrar: ReadonlySet<string>, pintando?: number) {
  const p = contar(malha);
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#ffe8cc"/>
    <path d="M-2000 560H3000V3000H-2000z" fill="#a9744f"/><path d="M-2000 560H3000" stroke="#6b4327" stroke-width="6"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${-560 + i * 260} -2000V560" stroke="#ffdcb3" stroke-width="26"/>`).join('')}
    ${balde(196, 496)}${pintando === undefined ? rolo(196, 300) : ''}
    <rect x="${G.x - 14}" y="${G.y - 14}" width="468" height="468" rx="12" fill="#8a5a22"/>
    <rect x="${G.x - 4}" y="${G.y - 4}" width="448" height="448" fill="#ced4da"/>`;
  for (let c = 0; c < 10; c++)
    for (let l = 0; l < 10; l++) {
      const { x, y } = posicaoDaCelula(c, l);
      const sim = malha[celula(c, l)];
      s += `<rect x="${x + 2}" y="${y + 2}" width="40" height="40" rx="5" fill="${sim ? '#1c7ed6' : '#fff'}"/>`;
      // Brilho e um traço no azulejo pintado: a cor não é a única pista.
      if (sim) s += `<path d="M${x + 7} ${y + 18}v-11h11" fill="none" stroke="#a5d8ff" stroke-width="4"/><path d="M${x + 14} ${y + 32}l18-18" stroke="#fff" stroke-width="3" opacity=".55"/>`;
    }
  if (pintando !== undefined && pintando >= 0) { const { x, y } = posicaoDaCelula(Math.floor(pintando / 10), pintando % 10); s += rolo(x + 22, y + 4); }
  if (mostrar.has('colunas')) {
    for (let c = 0; c < 10; c++) {
      const n = malha.slice(c * 10, c * 10 + 10).filter(Boolean).length;
      s += tx(n, G.x + c * G.lado + 22, G.y + 470, 'p halo');
      if (c) s += `<path d="M${G.x + c * G.lado} ${G.y - 4}v448" stroke="#e8590c" stroke-width="3"/>`;
    }
  }
  const cartao = (y: number, titulo: string, corpo: string, cor: string) =>
    `<rect x="748" y="${y}" width="112" height="120" rx="14" fill="#fff" stroke="${cor}" stroke-width="4"/>${tx(titulo, 804, y + 26, 'p', cor)}${corpo}`;
  const [n, d] = fracao(p);
  if (mostrar.has('fracao'))
    s += cartao(30, 'Fração', fracaoSvg(p, 100, 804, y1(30), 'g'), '#6b21a8') + (p && d !== 100 ? tx(`= ${n}/${d}`, 804, 172, 'p halo', '#6b21a8') : '');
  if (mostrar.has('decimal')) s += cartao(190, 'Decimal', tx(decimal(p), 804, 275, 'g'), '#a84300');
  if (mostrar.has('porcentagem')) s += cartao(340, 'Porcento', tx(`${p}%`, 804, 425, 'g'), '#1864ab');
  return s;
}
const y1 = (y: number) => y + 70;

/* ---------- Pomar: uma quantidade dividida em 10 caixas de 10% ---------- */
export const BARRA = { x0: 180, x1: 820, y: 470 };

const laranja = (x: number, y: number, r = 9) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#ff922b" stroke="#b35309" stroke-width="1.5"/><circle cx="${x - r / 3}" cy="${y - r / 3}" r="${r / 4}" fill="#ffe8cc"/><path d="M${x} ${y - r}q5-6 9-2-4 5-9 2" fill="#2f9e44"/>`;

/** Tempo de voo de uma laranja, na mesma unidade do relógio. */
export const VOO = 7;
/** `t` é quanto já foi colhido, em pontos percentuais. */
export function cenaPomar(total: number, p: number, t: number, mostrar: ReadonlySet<string>) {
  // Cada laranja sai da caixa e leva um tempinho para chegar ao carrinho.
  const saiu = Math.min(p, Math.ceil(t));
  const colhido = Math.min(p, Math.max(0, Math.floor(t - VOO + 1e-6)));
  let s = paisagem(240);
  let voando = '';
  for (let k = 0; k < 10; k++) {
    const x = 175 + (k % 5) * 132;
    const y = k < 5 ? 100 : 230;
    s += `<rect x="${x}" y="${y}" width="120" height="100" rx="8" fill="#e8b36b" stroke="#8a5a22" stroke-width="4"/><path d="M${x} ${y + 34}h120M${x} ${y + 67}h120" stroke="#8a5a22" stroke-width="3"/>`;
    // Cada laranja desenhada é 1% do total.
    for (let i = 0; i < 10; i++) {
      const indice = k * 10 + i;
      const ox = x + 16 + (i % 5) * 22;
      const oy = y + (i < 5 ? 42 : 74);
      if (indice < saiu && indice >= colhido) { const q = suave(trecho(t, indice, indice + VOO)); voando += laranja(ox + (255 - ox) * q, oy + (24 - oy) * q - 70 * 4 * q * (1 - q)); }
      s += indice < saiu ? `<circle cx="${ox}" cy="${oy}" r="9" fill="none" stroke="#6b4327" stroke-width="2" stroke-dasharray="3 3"/>` : laranja(ox, oy);
    }
    s += tx(mostrar.has('cem') ? numero(total / 10) : '10%', x + 60, y + 23, 'p halo');
  }
  // Carrinho que recebe o que foi colhido.
  const enche = colhido / 100;
  s += `<rect x="180" y="24" width="150" height="54" rx="8" fill="#c92a2a" stroke="#7a0b0b" stroke-width="4"/>
    ${Array.from({ length: Math.ceil(enche * 14) }, (_, i) => laranja(195 + (i % 7) * 20, 22 - Math.floor(i / 7) * 16)).join('')}
    <circle cx="212" cy="80" r="13" fill="#343a40"/><circle cx="298" cy="80" r="13" fill="#343a40"/>
    ${tx(mostrar.has('valor') ? numero(parte(colhido, total)) : `${colhido}%`, 255, 61, 'g', '#fff')}`;
  s += voando;
  const x = (v: number) => BARRA.x0 + (v / 100) * (BARRA.x1 - BARRA.x0);
  s += `<rect x="150" y="392" width="700" height="182" rx="16" fill="#fff" opacity=".94"/>
    <rect x="${BARRA.x0}" y="${BARRA.y - 20}" width="${BARRA.x1 - BARRA.x0}" height="40" fill="#f1f3f5" stroke="#495057" stroke-width="2"/>
    <rect x="${BARRA.x0}" y="${BARRA.y - 20}" width="${x(p) - BARRA.x0}" height="40" fill="#ffa94d"/>`;
  for (let k = 0; k <= 10; k++) {
    s += `<path d="M${x(k * 10)} ${BARRA.y - 28}v56" stroke="#495057" stroke-width="2"/>`;
    if (k % 2 === 0) s += tx(`${k * 10}%`, x(k * 10), BARRA.y - 40, 'p') + tx(k === 0 || k === 10 || mostrar.has('cem') ? numero((total * k) / 10) : '·', x(k * 10), BARRA.y + 52, 'p');
  }
  s += `<path d="M${x(p)} ${BARRA.y - 30}v60" stroke="#c92a2a" stroke-width="5"/><circle cx="${x(p)}" cy="${BARRA.y}" r="17" fill="#ffd43b" stroke="#14182b" stroke-width="4"/>`;
  if (mostrar.has('estrategia')) {
    const blocos = compor(p);
    // Os mesmos pedaços da conta, em cima da barra, com o valor de cada um.
    let de = 0;
    blocos.forEach((b, i) => { s += `<rect x="${x(de)}" y="${BARRA.y - 20}" width="${x(b) - x(0)}" height="40" fill="${i % 2 ? '#e5dbff' : '#d0bfff'}" stroke="#6b21a8" stroke-width="3"/>${b >= 5 ? tx(numero(parte(b, total)), x(de + b / 2) - (de + b === p ? 8 : 0), BARRA.y + 7, 'p', '#4a148c') : ''}`; de += b; });
    s += `<path d="M${x(p)} ${BARRA.y - 30}v60" stroke="#c92a2a" stroke-width="5"/><circle cx="${x(p)}" cy="${BARRA.y}" r="17" fill="#ffd43b" stroke="#14182b" stroke-width="4"/>`;
    s += tx(p ? `${p}% = ${blocos.map((b) => `${b}%`).join(' + ')}` : '0% = nada', 500, 560, 'p', '#6b21a8');
  }
  if (mostrar.has('valor')) s += `<rect x="520" y="22" width="300" height="56" rx="14" fill="#fff" stroke="#2b3fb8" stroke-width="4"/>${tx(`${p}% de ${total} = ${numero(parte(p, total))}`, 670, 60, '', '#14182b')}`;
  return s;
}

/* ---------- Loja ---------- */
export const PRODUTOS = [
  { nome: 'Mochila', preco: 8000 },
  { nome: 'Fone de ouvido', preco: 12000 },
  { nome: 'Skate', preco: 20000 },
  { nome: 'Luminária', preco: 6000 },
];

const DESENHOS = [
  `<path d="M-48-52q0-52 48-52t48 52" fill="none" stroke="#5f3dc4" stroke-width="14"/><rect x="-78" y="-66" width="156" height="166" rx="48" fill="#7048e8" stroke="#3b2a8a" stroke-width="5"/><rect x="-52" y="18" width="104" height="62" rx="18" fill="#9775fa" stroke="#3b2a8a" stroke-width="4"/><path d="M-52 38h104M-70-14q70-26 140 0" fill="none" stroke="#ffd43b" stroke-width="6"/><circle cx="0" cy="38" r="9" fill="#ffd43b"/>`,
  `<path d="M-72 30v-30a72 76 0 0 1 144 0v30" fill="none" stroke="#343a40" stroke-width="20"/><path d="M-58-32a62 62 0 0 1 116 0" fill="none" stroke="#adb5bd" stroke-width="6"/><rect x="-98" y="8" width="52" height="86" rx="24" fill="#0ca678" stroke="#05533c" stroke-width="5"/><rect x="46" y="8" width="52" height="86" rx="24" fill="#0ca678" stroke="#05533c" stroke-width="5"/><circle cx="-72" cy="50" r="13" fill="#c3fae8"/><circle cx="72" cy="50" r="13" fill="#c3fae8"/>`,
  `<g transform="rotate(-8)"><path d="M-112 6q-6 30 30 34H82q36-4 30-34-20 16-40 16H-72q-20 0-40-16z" fill="#f76707" stroke="#8a3600" stroke-width="5"/><path d="M-40 30l24-8-6 18 30-12" fill="none" stroke="#fff" stroke-width="6"/><path d="M-66 40v18M66 40v18" stroke="#495057" stroke-width="12"/><circle cx="-80" cy="68" r="17" fill="#ffd43b" stroke="#14182b" stroke-width="5"/><circle cx="-52" cy="68" r="17" fill="#ffd43b" stroke="#14182b" stroke-width="5"/><circle cx="52" cy="68" r="17" fill="#ffd43b" stroke="#14182b" stroke-width="5"/><circle cx="80" cy="68" r="17" fill="#ffd43b" stroke="#14182b" stroke-width="5"/></g>`,
  `<ellipse cx="-20" cy="96" rx="62" ry="14" fill="#495057"/><path d="M-20 90l-28-80 62-58" fill="none" stroke="#495057" stroke-width="12" stroke-linejoin="round"/><path d="M-4-78l78 46-62 46q-44-34-16-92z" fill="#f03e3e" stroke="#7a0b0b" stroke-width="5"/><path d="M14 16l62-46 30 118H20z" fill="#ffe066" opacity=".5"/><circle cx="-48" cy="10" r="10" fill="#adb5bd"/>`,
];

/** `t` de 0 a 1: a etiqueta aparece e o pedaço da porcentagem sai (ou chega) na barra. */
export function cenaLoja(produto: number, p: number, tipo: Tipo, t: number, mostrar: ReadonlySet<string>) {
  const { nome, preco: original } = PRODUTOS[produto];
  const { variacao, final } = preco(original, p, tipo);
  const desconto = tipo === 'desconto';
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#f4d9b8"/><path d="${Array.from({ length: 14 }, (_, l) => Array.from({ length: 24 }, (_, c) => `M${-500 + c * 90 + (l % 2) * 45} ${-60 + l * 30}h84`).join('')).join('')}" stroke="#e6bd8f" stroke-width="4"/><path d="M-2000 330H3000V3000H-2000z" fill="#ced4da"/><path d="M-2000 330H3000v14H-2000z" fill="#868e96"/><g transform="translate(790 330)"><path d="M-26-40h52l-8 42h-36z" fill="#c2693a" stroke="#5c2e12" stroke-width="4"/><g fill="#37b24d" stroke="#1b6b2c" stroke-width="3"><path d="M0-40q-46-22-40-62 38 14 40 62z"/><path d="M0-40q46-22 40-62-38 14-40 62z"/><path d="M0-40q-22-50 0-84 22 34 0 84z"/></g></g>
    <rect x="170" y="56" width="360" height="274" rx="14" fill="#fff" stroke="#495057" stroke-width="8"/>
    <path d="M186 72l110 0-110 130z" fill="#e7f5ff"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${170 + i * 40} 20h40v34q-20 22-40 0z" fill="${i % 2 ? '#fff' : '#f03e3e'}" stroke="#a61e1e" stroke-width="2"/>`).join('')}
    <rect x="200" y="306" width="300" height="24" rx="6" fill="#adb5bd"/>
    <g transform="translate(350 200)">${DESENHOS[produto]}</g>`;
  // Etiqueta balançando.
  const giro = Math.sin(t * Math.PI * 6) * 10 * (1 - t);
  s += `<g transform="translate(640 60) rotate(${giro})"><path d="M0 0v30" stroke="#495057" stroke-width="3"/><path d="M-100 60L0 28l100 32v92a10 10 0 0 1-10 10H-90a10 10 0 0 1-10-10z" fill="${desconto ? '#ffe066' : '#ffc9c9'}" stroke="#14182b" stroke-width="4"/><circle cx="0" cy="52" r="9" fill="#d0ebff" stroke="#14182b" stroke-width="3"/>
    ${tx(`${desconto ? '−' : '+'}${p}%`, 0, 112, 'gg', desconto ? '#146c2e' : '#a61e1e')}${tx(desconto ? 'de desconto' : 'de aumento', 0, 146, 'p')}</g>`;
  s += `<rect x="540" y="246" width="200" height="40" rx="10" fill="#fff"/>` + tx(`${nome.split(' ')[0]}: ${reais(original)}`, 640, 274, 'p', '#14182b') + (t > 0.4 && mostrar.has('final') ? `<path d="M556 270L556 270L${556 + 168 * trecho(t, 0.4, 0.7)} 262" stroke="#c92a2a" stroke-width="5" stroke-linecap="round"/>` : '');
  if (mostrar.has('variacao')) s += tx(`${desconto ? 'Desconto' : 'Aumento'}: ${reais(variacao)}`, 640, 310, 'halo', desconto ? '#146c2e' : '#a61e1e');
  if (mostrar.has('final')) s += `<rect x="540" y="328" width="200" height="54" rx="12" fill="#fff" stroke="#2b3fb8" stroke-width="4"/>${tx(reais(Math.round(original + (final - original) * suave(t))), 640, 365, 'g', '#2b3fb8')}`;
  // Barra do preço original em 10 pedaços de 10%.
  const x0 = 180;
  s += `<rect x="150" y="404" width="700" height="180" rx="16" fill="#fff"/>` + tx('Preço original = 100%', x0, 434, 'p', '#14182b', 'start');
  const fica = desconto ? 100 - p : 100;
  // Com aumento, a barra precisa caber até 190%.
  const larg = (v: number) => v * (desconto ? 6.4 : 3.4);
  s += `<rect x="${x0}" y="450" width="${larg(fica)}" height="50" fill="#74c0fc" stroke="#1864ab" stroke-width="3"/>`;
  if (desconto) s += `<rect x="${x0 + larg(fica)}" y="${450 + 62 * t}" width="${larg(p)}" height="50" fill="#b2f2bb" stroke="#146c2e" stroke-width="3" stroke-dasharray="8 5" opacity="${1 - t * 0.35}"/>`;
  else s += `<rect x="${x0 + larg(100) + (1 - t) * 40}" y="450" width="${larg(p)}" height="50" fill="#ffc9c9" stroke="#a61e1e" stroke-width="3" stroke-dasharray="8 5" opacity="${0.35 + t * 0.65}"/>`;
  if (mostrar.has('pedacos'))
    for (let k = 0; k <= 10; k++) s += `<path d="M${x0 + larg(k * 10)} 446v58" stroke="#14182b" stroke-width="2"/>` + (k < 10 ? tx(numero(parte(10, original / 100)), x0 + larg(k * 10 + 5), 481, 'p halo') : '');
  s += tx(desconto ? `paga ${100 - p}%` : `paga ${100 + p}%`, x0, 572, 'p', '#14182b', 'start');
  return s;
}
