/** Cenas: vitrine com etiqueta e barras de preço; duas mudanças seguidas. */
import { tx } from '../mat6/svg';
import { aplicar, fator, nomeDaMudanca, numero, reais, sinal, total } from './calculos';

/** 1% do preço original ocupa 3 unidades; a barra vai até 200%. */
export const BARRA = { x0: 200, por: 3 };
const VERDE = '#146c2e';
const VERMELHO = '#a61e1e';
const corDe = (p: number) => (p < 0 ? VERDE : p > 0 ? VERMELHO : '#14182b');

const tenis = `<g stroke-linejoin="round"><path d="M-108 34q-6-58 18-78l40 14q14 12 34 2l34 36q50 8 82 20 16 8 12 26z" fill="#4263eb" stroke="#1c2f8a" stroke-width="5"/><path d="M-110 34h222q8 30-20 32H-94q-22-4-16-32z" fill="#fff" stroke="#495057" stroke-width="5"/><path d="M-92 66h176" stroke="#495057" stroke-width="8" stroke-dasharray="16 8"/><path d="M-30-14l-18 20M-10-6L-28 16M12 4L-6 26" stroke="#fff" stroke-width="6"/><path d="M-96 8q52 8 96-2" fill="none" stroke="#ffd43b" stroke-width="7"/></g>`;

const fundoLoja = () => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e5dbff"/>
  <path d="M-2000 300H3000V3000H-2000z" fill="#f1dfc0"/>
  ${Array.from({ length: 18 }, (_, i) => `<path d="M${-220 + i * 80} -10h80v30q-40 40-80 0z" fill="${i % 2 ? '#fff' : '#7048e8'}" stroke="#3b2a8a" stroke-width="2"/>`).join('')}`;

const barra = (y: number, p: number, rotulo: string, valor: string) => {
  const larg = (100 + p) * BARRA.por;
  const cem = 100 * BARRA.por;
  let s = `<rect x="${BARRA.x0}" y="${y}" width="${larg}" height="46" fill="${p < 0 ? '#b2f2bb' : p > 0 ? '#ffc9c9' : '#a5d8ff'}" stroke="#14182b" stroke-width="3"/>`;
  // O que saiu (tracejado) ou o que entrou (listrado) em relação aos 100%.
  if (p < 0) s += `<rect x="${BARRA.x0 + larg}" y="${y}" width="${cem - larg}" height="46" fill="none" stroke="${VERDE}" stroke-width="3" stroke-dasharray="9 6"/>`;
  if (p > 0) s += `<path d="M${BARRA.x0 + cem} ${y}v46" stroke="#14182b" stroke-width="4"/>${Array.from({ length: Math.floor((larg - cem) / 14) }, (_, i) => `<path d="M${BARRA.x0 + cem + i * 14 + 2} ${y + 44}l10-42" stroke="${VERMELHO}" stroke-width="2"/>`).join('')}`;
  return s + tx(rotulo, BARRA.x0, y - 9, 'p halo', '#14182b', 'start') + tx(valor, BARRA.x0 + 8, y + 31, 'p halo', '#14182b', 'start');
};

export function cenaPreco(preco: number, p: number, mostrar: ReadonlySet<string>) {
  const original = preco * 100;
  const novo = aplicar(original, p);
  let s = fundoLoja();
  s += `<rect x="180" y="62" width="320" height="200" rx="16" fill="#fff" stroke="#495057" stroke-width="6"/><g transform="translate(340 164)">${tenis}</g><rect x="210" y="236" width="260" height="14" rx="6" fill="#adb5bd"/>`;
  s += `<g transform="translate(660 66)"><path d="M0-30v26" stroke="#495057" stroke-width="3"/><path d="M-130 36L0-6l130 42v146a12 12 0 0 1-12 12H-118a12 12 0 0 1-12-12z" fill="${p < 0 ? '#d3f9d8' : p > 0 ? '#ffe3e3' : '#fff'}" stroke="#14182b" stroke-width="4"/><circle cy="20" r="9" fill="#e5dbff" stroke="#14182b" stroke-width="3"/>
    ${tx(`de ${reais(original)}`, 0, 64, 'p')}${tx(sinal(p), 0, 120, 'gg', corDe(p))}${tx(nomeDaMudanca(p), 0, 150, 'p')}${tx(mostrar.has('final') ? `por ${reais(novo)}` : 'por R$ ?', 0, 184, '', '#2b3fb8')}</g>`;
  s += `<rect x="150" y="316" width="700" height="270" rx="18" fill="#fff" opacity=".95"/>`;
  s += barra(354, 0, 'Preço original: 100%', reais(original));
  s += barra(442, p, `Preço novo: ${100 + p}%`, mostrar.has('final') ? reais(novo) : '?');
  for (let k = 0; k <= 200; k += 25) s += `<path d="M${BARRA.x0 + k * BARRA.por} 492v10" stroke="#495057" stroke-width="2"/>` + (k % 50 === 0 ? tx(`${k}%`, BARRA.x0 + k * BARRA.por, 524, 'p') : '');
  if (mostrar.has('reais')) s += tx(p ? `${p < 0 ? 'Desconto' : 'Acréscimo'} de ${reais(Math.abs(novo - original))}` : 'O preço não mudou', 500, 551, 'p', corDe(p));
  if (mostrar.has('fator')) s += tx(`Novo = original × ${numero(fator(p))}`, 500, 578, 'p', '#5f3dc4');
  return s;
}

/** `t` de 0 a 2: primeiro aparece a 1ª mudança, depois a 2ª. */
export function cenaDupla(preco: number, p: number, q: number, t: number, mostrar: ReadonlySet<string>) {
  const original = preco * 100;
  const meio = aplicar(original, p);
  const fim = aplicar(meio, q);
  const andou = Math.min(1, t);
  const andou2 = Math.max(0, Math.min(1, t - 1));
  // Larguras proporcionais ao preço, na mesma escala (100% = 260).
  const L = (c: number) => (260 * c) / original;
  const nome = (v: number) => (mostrar.has('valores') ? reais(v) : '?');
  let s = fundoLoja() + `<rect x="150" y="62" width="700" height="522" rx="18" fill="#fff" opacity=".96"/>`;
  const linha = (y: number, rotulo: string, larg: number, cor: string, valor: string, base: number) => {
    s += tx(rotulo, 180, y - 12, 'p', '#14182b', 'start');
    s += `<rect x="180" y="${y}" width="${L(base)}" height="56" fill="none" stroke="#495057" stroke-width="2" stroke-dasharray="8 6"/><rect x="180" y="${y}" width="${larg}" height="56" fill="${cor}" stroke="#14182b" stroke-width="3"/>` + tx(valor, 190, y + 37, 'p halo', '#14182b', 'start');
  };
  linha(108, 'Começo', 260, '#a5d8ff', reais(original), original);
  linha(220, `1ª mudança: ${sinal(p)} sobre ${reais(original)}`, L(original + (meio - original) * andou), '#ffd8a8', t >= 1 ? nome(meio) : '', original);
  linha(332, `2ª mudança: ${sinal(q)} sobre o novo preço`, andou2 || t >= 1 ? L(meio + (fim - meio) * andou2) : 0, '#eebefa', t >= 2 ? nome(fim) : '', meio);
  s += `<path d="M440 96v308" stroke="#e8590c" stroke-width="3" stroke-dasharray="4 6"/>` + tx('preço do começo', 440, 420, 'p halo', '#a84300');
  if (mostrar.has('fator')) s += tx(`× ${numero(fator(p))} × ${numero(fator(q))} = × ${numero(fator(p) * fator(q))}`, 500, 478, '', '#5f3dc4');
  if (mostrar.has('total')) s += tx(`No total: ${sinal(total(p, q))}`, 500, 524, 'g', corDe(total(p, q)));
  if (t < 2) s += tx('Toque ▶ para ver as mudanças.', 500, 566, 'p', '#495057');
  return s;
}
