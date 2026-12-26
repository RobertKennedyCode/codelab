/** Oficina de algoritmos: fluxograma, chão do robô e mapa de cidades. */
import { tx } from '../mat6/svg';
import { algoritmo, CHEGADA, CIDADES, comprimento, ESTRADAS, executar, MALHA, NOMES, PEDRAS, type Comando, type Forma, type No, type Problema } from './calculos';

const fundo = (cor: string) => {
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${cor}"/>`;
  for (let x = 0; x <= 1000; x += 50) s += `<path d="M${x} -2000V3000" stroke="#fff" stroke-width="1.5" opacity=".6"/>`;
  for (let y = 0; y <= 600; y += 50) s += `<path d="M-2000 ${y}H3000" stroke="#fff" stroke-width="1.5" opacity=".6"/>`;
  return s;
};

/** Cada tipo de passo tem sua forma; a cor só reforça. */
export function forma(tipo: Forma, x: number, y: number, w: number, h: number, ativo = false) {
  const cor = { inicio: '#b2f2bb', entrada: '#a5d8ff', processo: '#ffe8a3', decisao: '#ffc9c9', saida: '#d0bfff' }[tipo];
  const a = `fill="${cor}" stroke="${ativo ? '#c92a2a' : '#14182b'}" stroke-width="${ativo ? 8 : 3}"`;
  const [l, t] = [x - w / 2, y - h / 2];
  if (tipo === 'inicio') return `<rect x="${l}" y="${t}" width="${w}" height="${h}" rx="${h / 2}" ${a}/>`;
  if (tipo === 'processo') return `<rect x="${l}" y="${t}" width="${w}" height="${h}" ${a}/>`;
  if (tipo === 'decisao') return `<path d="M${x} ${t}L${l + w} ${y}L${x} ${t + h}L${l} ${y}Z" ${a}/>`;
  return `<path d="M${l + 22} ${t}H${l + w}L${l + w - 22} ${t + h}H${l}Z" ${a}/>`;
}

const POSICOES = [[420, 42, 160, 44], [420, 114, 280, 46], [420, 194, 420, 54], [420, 294, 290, 92], [283, 424, 272, 54], [697, 424, 272, 54], [420, 540, 160, 46]];
const ligar = (d: string, ativo: boolean) => `<path d="${d}" fill="none" stroke="${ativo ? '#c92a2a' : '#495057'}" stroke-width="${ativo ? 7 : 4}" marker-end="url(#flx-seta)"/>`;

export function cenaDecisao(problema: Problema, n: number, tempo: number, mostrar: ReadonlySet<string>) {
  const { nos, caminho, sim, conta } = algoritmo(problema, n);
  const passo = Math.floor(tempo + 1e-6);
  const feito = (a: number, b: number) => caminho.indexOf(a) >= 0 && caminho.indexOf(b) === caminho.indexOf(a) + 1 && passo >= caminho.indexOf(b);
  let s = fundo('#e7f5ff') + `<defs><marker id="flx-seta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#343a40"/></marker></defs>`;
  s += ligar('M420 64V89', feito(0, 1)) + ligar('M420 137V165', feito(1, 2)) + ligar('M420 221V246', feito(2, 3));
  s += ligar('M275 294H265V395', feito(3, 4)) + ligar('M565 294H697V395', feito(3, 5));
  s += ligar('M283 451V540H338', feito(4, 6)) + ligar('M697 451V540H502', feito(5, 6));
  s += tx('Sim', 232, 340, 'halo', '#146c2e') + tx('Não', 738, 340, 'halo', '#a61e1e');
  nos.forEach((no: No, i) => {
    const [x, y, w, h] = POSICOES[i];
    s += forma(no.forma, x, y, w, h, caminho[passo] === i) + tx(no.texto, x, y + 6, 'p');
  });
  if (passo >= 1) s += `<rect x="640" y="20" width="200" height="44" rx="10" fill="#fff" stroke="#1864ab" stroke-width="3"/>${tx(`n = ${n}`, 740, 50)}`;
  if (mostrar.has('conta') && passo >= 2) s += `<rect x="640" y="164" width="214" height="60" rx="10" fill="#fff"/>${tx(conta, 747, 201, 'p')}`;
  if (passo >= 4) s += `<rect x="640" y="510" width="214" height="60" rx="12" fill="#14182b"/>${tx(sim ? (problema === 'par' ? `${n} é par` : `${n} é múltiplo de 3`) : problema === 'par' ? `${n} é ímpar` : `${n}: não é`, 747, 548, 'p', '#fff')}`;
  return s;
}

const C = 66;
const O = { x: 160, y: 96 };
const centro = (x: number, y: number) => [O.x + (x + 0.5) * C, O.y + (y + 0.5) * C];

export function cenaRobo(comandos: Comando[], tempo: number, mostrar: ReadonlySet<string>) {
  const estados = executar(comandos);
  const feitos = Math.min(comandos.length, Math.floor(tempo + 1e-6));
  const a = estados[feitos];
  const b = estados[Math.min(comandos.length, feitos + 1)];
  const f = tempo - feitos;
  let giro = ((b.direcao - a.direcao + 5) % 4) - 1;
  if (feitos >= comandos.length) giro = 0;
  const [rx, ry] = centro(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f);
  let s = fundo('#e6fcf5');
  for (let x = 0; x < MALHA.colunas; x++)
    for (let y = 0; y < MALHA.linhas; y++) s += `<rect x="${O.x + x * C}" y="${O.y + y * C}" width="${C}" height="${C}" fill="${(x + y) % 2 ? '#f1f3f5' : '#fff'}" stroke="#adb5bd" stroke-width="2"/>`;
  for (const p of PEDRAS) {
    const [x, y] = centro(p.x, p.y);
    s += `<path d="M${x - 26} ${y + 20}q-4-30 18-38t30 8q16 24 4 30z" fill="#868e96" stroke="#343a40" stroke-width="3"/>`;
  }
  const [ex, ey] = centro(CHEGADA.x, CHEGADA.y);
  s += `<path transform="translate(${ex} ${ey})" d="M0-28L8-9L28-8L12 5L18 25L0 13L-18 25L-12 5L-28-8L-8-9Z" fill="#ffd43b" stroke="#a06a00" stroke-width="3"/>`;
  if (mostrar.has('rastro')) s += `<path d="M${estados.slice(0, feitos + 1).map((e) => centro(e.x, e.y).join(' ')).join('L')}L${rx} ${ry}" fill="none" stroke="#e8590c" stroke-width="7" stroke-dasharray="12 8"/>`;
  s += `<g transform="translate(${rx} ${ry}) rotate(${(a.direcao + giro * f - 1) * 90})"><rect x="-24" y="-22" width="44" height="44" rx="10" fill="#4263eb" stroke="#14182b" stroke-width="3"/><path d="M20-14L32 0L20 14Z" fill="#ff922b" stroke="#14182b" stroke-width="3"/><circle cx="6" cy="-9" r="6" fill="#fff"/><circle cx="6" cy="9" r="6" fill="#fff"/><circle cx="8" cy="-9" r="2.5"/><circle cx="8" cy="9" r="2.5"/><rect x="-18" y="-30" width="30" height="8" rx="3"/><rect x="-18" y="22" width="30" height="8" rx="3"/></g>`;
  if (mostrar.has('posicao')) s += `<rect x="160" y="500" width="396" height="44" rx="10" fill="#fff"/>${tx(`coluna ${a.x + 1}, linha ${6 - a.y}, olhando para ${['o norte', 'o leste', 'o sul', 'o oeste'][a.direcao]}`, 358, 529, 'p')}`;
  if (a.bateu) s += `<rect x="180" y="30" width="360" height="46" rx="10" fill="#ffe3e3" stroke="#c92a2a" stroke-width="3"/>${tx('Opa! Caminho bloqueado.', 360, 60, 'p', '#a61e1e')}`;
  else if (feitos === comandos.length && comandos.length && a.x === CHEGADA.x && a.y === CHEGADA.y) s += `<rect x="180" y="30" width="360" height="46" rx="10" fill="#d3f9d8"/>${tx('Chegou à estrela!', 360, 60, '', '#146c2e')}`;
  // O algoritmo como fluxograma, em duas colunas.
  const textos = ['Início', ...comandos.map((c) => NOMES[c].replace('Virar à ', 'Virar ')), 'Fim'];
  textos.forEach((t, i) => {
    const col = Math.floor(i / 7);
    const x = 646 + col * 138;
    const y = 50 + (i % 7) * 76;
    if (i + 1 < textos.length && i % 7 < 6) s += `<path d="M${x} ${y + 22}v30l-6-9m6 9l6-9" fill="none" stroke="#495057" stroke-width="3"/>`;
    const ativo = tempo > 0 && i === Math.min(textos.length - 1, feitos + 1);
    s += forma(i === 0 || i === textos.length - 1 ? 'inicio' : 'processo', x, y, 130, 44, ativo) + tx(t.replace('direita', 'dir.').replace('esquerda', 'esq.'), x, y + 6, 'p');
  });
  return s;
}

export function cenaMapa(rota: number[], mostrar: ReadonlySet<string>) {
  let s = fundo('#d8f5a2') + `<path d="M-2000 560C200 500 300 620 520 540S800 560 3000 500" fill="none" stroke="#74c0fc" stroke-width="34"/>`;
  for (const [a, b, km] of ESTRADAS) {
    const [p, q] = [CIDADES[a], CIDADES[b]];
    const usada = rota.some((c, i) => i && ((rota[i - 1] === a && c === b) || (rota[i - 1] === b && c === a)));
    s += `<path d="M${p.x} ${p.y}L${q.x} ${q.y}" stroke="${usada ? '#e8590c' : '#868e96'}" stroke-width="${usada ? 16 : 11}" stroke-linecap="round"/><path d="M${p.x} ${p.y}L${q.x} ${q.y}" stroke="#fff" stroke-width="2" stroke-dasharray="10 10"/>`;
    const [x, y] = [(p.x + q.x) / 2, (p.y + q.y) / 2];
    s += `<rect x="${x - 36}" y="${y - 16}" width="72" height="30" rx="8" fill="#fff" stroke="#495057"/>${tx(`${km} km`, x, y + 6, 'p')}`;
  }
  // Cidade já escolhida ganha um anel: o toque responde mesmo antes de formar uma estrada.
  for (const i of new Set(rota)) s += `<circle cx="${CIDADES[i].x}" cy="${CIDADES[i].y}" r="39" fill="none" stroke="#e8590c" stroke-width="9"/>`;
  if (mostrar.has('rota')) s += `<rect x="160" y="14" width="680" height="44" rx="10" fill="#fff"/>${tx(rota.length ? rota.map((c) => CIDADES[c].nome).join(' → ') : 'Toque nas cidades para traçar a rota', 500, 43, 'p')}`;
  if (mostrar.has('soma')) s += `<rect x="300" y="540" width="400" height="44" rx="10" fill="#14182b"/>${tx(`Distância: ${comprimento(rota)} km`, 500, 570, '', '#fff')}`;
  return s;
}
