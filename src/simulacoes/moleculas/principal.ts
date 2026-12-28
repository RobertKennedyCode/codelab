/** Ligações e geometria molecular (Ensino Médio): tipos de ligação, forma e polaridade. */
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { limitar, lista, num, previsao } from '../mat8/ui';
import { dipolos, ELEMENTOS, girar, LIGAVEIS, ligacao, MOLECULAS, type V3 } from './calculos';
import './estilo.css';

type Cena = 'ligar' | 'forma' | 'polar';
type Tela = Cena | 'desafio';
const inicial = () => ({ a: 'H', b: 'Cl', mol: 'h2o', yaw: 0.5, pitch: 0.25 });
let e = inicial();
let aba: Tela = 'ligar';
let bancada: Cena = 'ligar';
const rel = { duracao: 1e6, porSegundo: 1, passo: 0.25 };
const palco = montarPalco<Tela>(document.body, {
  pagina: 'moleculas.html',
  titulo: 'Ligações e forma das moléculas',
  descricao: 'Dois átomos que se ligam e modelos de moléculas que giram',
  roteiro: {
    objetivo: 'Classificar ligações pela natureza e pela eletronegatividade dos átomos e prever a forma e a polaridade de moléculas simples.',
    perguntas: ['Por que o sódio e o cloro formam íons, e dois átomos de cloro dividem elétrons?', 'Por que a água é angular e o gás carbônico é linear?', 'Uma molécula com ligações polares pode ser apolar?', 'Por que o óleo não se mistura com a água?'],
    atividade: 'Com massinha e palitos, os grupos montam CO₂, H₂O, NH₃ e CH₄, medem os ângulos com transferidor e comparam com a simulação. Com balões amarrados pelo bico, veem os pares de elétrons se afastarem sozinhos. Depois testam o que se dissolve em água. Os tamanhos dos átomos e as distâncias não estão em escala, e as cores são só uma convenção. O corte de 0,5 na diferença de eletronegatividade é uma regra prática de livro: na natureza, a mudança de apolar para polar e para iônica é gradual.',
  },
  abas: [
    { id: 'ligar', rotulo: 'Ligações', relogio: rel, mostrar: [['en', 'Eletronegatividade'], ['cargas', 'Cargas'], ['tipo', 'Tipo de ligação']] },
    { id: 'forma', rotulo: 'Forma', relogio: rel, mostrar: [['pares', 'Pares de elétrons livres'], ['angulo', 'Ângulo'], ['geometria', 'Nome da geometria']] },
    { id: 'polar', rotulo: 'Polaridade', relogio: rel, mostrar: [['dipolos', 'Dipolo de cada ligação'], ['soma', 'Soma dos dipolos'], ['resposta', 'Polar ou apolar']] },
    { id: 'desafio', rotulo: 'Desafio', relogio: rel, mostrar: [['en', 'Eletronegatividade'], ['pares', 'Pares de elétrons livres'], ['angulo', 'Ângulo']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); if (!semMovimento()) palco.relogio.tocar(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'ligar';
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
    if (!semMovimento()) palco.relogio.tocar();
  },
});
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const cena = (): Cena => (aba === 'desafio' ? bancada : aba);
const fundo = svg('g');
const giro = svg('g', {}, svg('circle', { class: 'pega', cx: 420, cy: 300, r: 215 }));
palco.mundo.append(fundo, giro);
/** Arrastar em volta do centro gira a molécula. */
const rotular = arrastavel(palco.cena, giro, {
  rotulo: 'Girar a molécula',
  aoArrastar: (p) => mudar({ yaw: ((p.x - 420) / 215) * 2.4, pitch: limitar(((p.y - 300) / 215) * 1.4, -1.5, 1.5) }),
  aoMover: (dx, dy) => mudar({ yaw: e.yaw + dx * 0.2, pitch: limitar(e.pitch + dy * 0.2, -1.5, 1.5) }),
});
const base = '<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e8eef8"/>';
const escuro = (el: string) => ['H', 'F', 'S', 'B', 'Mg', 'Na', 'K'].includes(el);
const atomo = (el: string, x: number, y: number, r: number) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${ELEMENTOS[el].cor}" stroke="#14182b" stroke-width="3"/><ellipse cx="${(x - r * 0.32).toFixed(1)}" cy="${(y - r * 0.38).toFixed(1)}" rx="${(r * 0.26).toFixed(1)}" ry="${(r * 0.17).toFixed(1)}" fill="#fff" opacity=".6"/>${letra(el, x, y + r * 0.3, Math.max(20, r * 0.75), escuro(el) ? '#14182b' : '#fff')}`;
const seta = (x: number, y: number, dx: number, dy: number, cor: string, w = 6) => { if (Math.hypot(dx, dy) < 6) return ''; const a = Math.atan2(dy, dx); const [fx, fy] = [x + dx, y + dy]; return `<path d="M${x} ${y}L${fx} ${fy}M${fx} ${fy}l${-15 * Math.cos(a - 0.5)} ${-15 * Math.sin(a - 0.5)}M${fx} ${fy}l${-15 * Math.cos(a + 0.5)} ${-15 * Math.sin(a + 0.5)}" stroke="#fff" stroke-width="${w + 5}" stroke-linecap="round" fill="none"/><path d="M${x} ${y}L${fx} ${fy}M${fx} ${fy}l${-15 * Math.cos(a - 0.5)} ${-15 * Math.sin(a - 0.5)}M${fx} ${fy}l${-15 * Math.cos(a + 0.5)} ${-15 * Math.sin(a + 0.5)}" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`; };

const DIZ = { 'iônica': 'O metal entrega elétrons, e os íons de cargas opostas se atraem.', 'covalente polar': 'Dividem elétrons, mas um deles puxa mais.', 'covalente apolar': 'Dividem os elétrons quase por igual.', 'metálica': 'Os elétrons ficam livres entre os átomos do metal.' };
function cenaLigar(t: number, ver: ReadonlySet<string>) {
  const [A, B] = [ELEMENTOS[e.a], ELEMENTOS[e.b]];
  const tipo = ligacao(e.a, e.b);
  const y = 270;
  const ion = tipo === 'iônica';
  const [ra, rb] = [A.raio * 2.1, B.raio * 2.1];
  const d = ion ? ra + rb + 34 : (ra + rb) * 0.82;
  const [xa, xb] = [500 - d / 2, 500 + d / 2];
  const puxa = limitar((B.en - A.en) / 1.8, -1, 1); // positivo: para B
  let s = base;
  if (tipo === 'metálica') s += Array.from({ length: 14 }, (_, i) => `<circle cx="${300 + ((i * 97 + t * 40 * (1 + (i % 3))) % 400)}" cy="${y - 110 + ((i * 53) % 220) + 12 * Math.sin(t * 3 + i)}" r="7" fill="#ffd43b" stroke="#7a5b00" stroke-width="2"/>`).join('');
  s += atomo(e.a, xa, y, ra) + atomo(e.b, xb, y, rb);
  if (tipo.startsWith('covalente')) {
    // Par compartilhado: passa mais tempo perto do átomo que puxa mais.
    const cx = 500 + puxa * d * 0.3;
    s += `<ellipse cx="${500 + puxa * d * 0.18}" cy="${y}" rx="${d * 0.5 + 40}" ry="${Math.max(ra, rb) + 24}" fill="#ffd43b" opacity=".22"/>` + [0, Math.PI].map((f) => `<circle cx="${(cx + 34 * Math.cos(t * 3 + f)).toFixed(1)}" cy="${(y + 40 * Math.sin(t * 3 + f)).toFixed(1)}" r="9" fill="#ffd43b" stroke="#7a5b00" stroke-width="3"/>`).join('');
  }
  if (ion) { const deA = A.metal; const f = Math.min(1, (t % 5) / 2); const [x0, x1] = deA ? [xa, xb] : [xb, xa]; s += `<circle cx="${(x0 + (x1 - x0) * f).toFixed(1)}" cy="${(y - Math.sin(Math.PI * f) * 110 - 8).toFixed(1)}" r="10" fill="#ffd43b" stroke="#7a5b00" stroke-width="3"/>`; }
  if (ver.has('cargas') && tipo !== 'metálica' && tipo !== 'covalente apolar') { const [sa, sb] = puxa > 0 ? ['+', '−'] : ['−', '+']; const p = ion ? '' : 'δ'; s += letra(p + sa, xa - ra - 8, y - ra + 6, 32, puxa > 0 ? '#c92a2a' : '#1864ab', 'end') + letra(p + sb, xb + rb + 8, y - rb + 6, 32, puxa > 0 ? '#1864ab' : '#c92a2a', 'start'); }
  if (ver.has('en')) s += placa(200, 400, 600, 50) + letra(`${e.a}: ${num(A.en, 2)} · ${e.b}: ${num(B.en, 2)} · diferença: ${num(Math.abs(A.en - B.en), 2)}`, 500, 433, 22, '#364fc7');
  return s + placa(160, 24, 680, 52) + letra(`${A.nome} + ${B.nome}`, 500, 58, 24) + placa(150, 470, 700, ver.has('tipo') ? 96 : 56) + (ver.has('tipo') ? letra(`ligação ${tipo}`, 500, 506, 25, '#a33407') : '') + letra(DIZ[tipo], 500, ver.has('tipo') ? 544 : 505, 21);
}
const O = { x: 420, y: 300 };
const L = 135;
function modelo(ver: ReadonlySet<string>) {
  const m = MOLECULAS.find((x) => x.id === e.mol)!;
  const { ligacoes, soma } = dipolos(m);
  const p = (v: V3) => { const [x, y, z] = girar(v, e.yaw, e.pitch); const k = 1 + z * 0.16; return { x: O.x + x * L * k, y: O.y - y * L * k, z, k }; };
  const itens: Array<[number, string]> = [];
  const c = p([0, 0, 0]);
  for (const { el, v, dupla } of m.pontas) {
    const q = p(v);
    const [dx, dy] = [q.y - c.y, c.x - q.x];
    const n = Math.hypot(dx, dy) || 1;
    const linha = (o: number) => `<path d="M${c.x + (dx / n) * o} ${c.y + (dy / n) * o}L${q.x + (dx / n) * o} ${q.y + (dy / n) * o}" stroke="#14182b" stroke-width="15"/><path d="M${c.x + (dx / n) * o} ${c.y + (dy / n) * o}L${q.x + (dx / n) * o} ${q.y + (dy / n) * o}" stroke="#ced4da" stroke-width="9"/>`;
    itens.push([q.z / 2 - 0.01, dupla ? linha(-11) + linha(11) : linha(0)], [q.z, atomo(el, q.x, q.y, ELEMENTOS[el].raio * 1.25 * q.k)]);
  }
  itens.push([0, atomo(m.centro, c.x, c.y, ELEMENTOS[m.centro].raio * 1.6)]);
  if (ver.has('pares')) for (const v of m.pares) { const q = p(v.map((x) => x * 0.62) as V3); const a = (Math.atan2(q.y - c.y, q.x - c.x) * 180) / Math.PI; itens.push([q.z * 0.9, `<g transform="translate(${q.x} ${q.y}) rotate(${a})"><ellipse rx="46" ry="30" fill="#ffe066" fill-opacity=".75" stroke="#b08900" stroke-width="3"/><circle cx="4" cy="-9" r="6" fill="#14182b"/><circle cx="4" cy="9" r="6" fill="#14182b"/></g>`]); }
  let s = itens.sort((a, b) => a[0] - b[0]).map((i) => i[1]).join('');
  if (ver.has('dipolos')) m.pontas.forEach(({ v }, i) => { const k = Math.sign(ligacoes[i].reduce((a, x, j) => a + x * v[j], 0)); if (!k) return; const [a, b] = [p(v.map((x) => x * (k > 0 ? 0.35 : 0.8)) as V3), p(v.map((x) => x * (k > 0 ? 0.8 : 0.35)) as V3)]; s += seta(a.x, a.y, b.x - a.x, b.y - a.y, '#e8590c', 5); });
  if (ver.has('soma')) { const f = p(soma.map((x) => x * 0.95) as V3); s += seta(c.x, c.y, f.x - c.x, f.y - c.y, '#7048e8', 9); }
  return { m, s };
}
function cenaForma(ver: ReadonlySet<string>) {
  const { m, s } = modelo(ver);
  const linhas: Array<[string, string]> = [[m.formula, '#14182b'], [m.nome, '#495057']];
  if (ver.has('geometria')) linhas.push([m.geometria, '#a33407']);
  if (ver.has('angulo')) linhas.push([m.angulo ? `${num(m.angulo, 1)}°` : 'perto de 109,5°', '#364fc7']);
  if (ver.has('pares')) linhas.push([m.pares.length ? `${m.pares.length} ${m.pares.length > 1 ? 'pares livres' : 'par livre'}` : 'sem par livre', '#7a5b00']);
  return base + s + placa(650, 90, 214, 24 + linhas.length * 46) + linhas.map(([t, c], i) => letra(t, 757, 130 + i * 46, i ? 21 : 32, c)).join('') + placa(150, 528, 700, 52) + letra('Os pares de elétrons do centro se afastam o máximo possível.', 500, 562, 21, '#364fc7');
}
function cenaPolar(ver: ReadonlySet<string>) {
  const { m, s } = modelo(ver);
  const polar = dipolos(m).polar;
  const l: Array<[string, string]> = [[m.formula, '#14182b']];
  if (ver.has('resposta')) l.push([polar ? 'molécula polar' : 'molécula apolar', '#a33407'], [polar ? 'mistura-se com água' : 'não se mistura bem', '#495057'], [polar ? '' : 'com água', '#495057']);
  return base + s + placa(620, 90, 246, l.length > 1 ? 172 : 66) + l.map(([t, c], i) => letra(t, 743, 134 + i * 38, i ? 19 : 32, c)).join('') + placa(150, 528, 700, 52) + letra(ver.has('soma') ? (polar ? 'As setas não se cancelam: sobra um dipolo (roxo).' : 'As setas se cancelam: a soma é zero.') : 'As setas apontam para o átomo que puxa mais os elétrons.', 500, 562, 21, '#364fc7');
}

/* ---------- Controles ---------- */
const nomes = LIGAVEIS.map((k) => [k, `${ELEMENTOS[k].nome} (${k})`] as [string, string]);
const ctrlLig = () => { const a = lista('Átomo da esquerda', nomes, (v) => mudar({ a: v })); const b = lista('Átomo da direita', nomes, (v) => mudar({ b: v })); return { nos: [a.caixa, b.caixa], atualizar() { a.definir(e.a); b.definir(e.b); } }; };
const ctrlMol = () => {
  const m = lista('Molécula', MOLECULAS.map((x) => [x.id, `${x.formula} (${x.nome})`] as [string, string]), (mol) => mudar({ mol }));
  const g = deslizante('Girar para o lado', { min: -180, max: 180, passo: 10 }, (v) => `${v}°`.replace('-', '−'), (v) => mudar({ yaw: (v * Math.PI) / 180 }));
  const i = deslizante('Inclinar', { min: -80, max: 80, passo: 10 }, (v) => `${v}°`.replace('-', '−'), (v) => mudar({ pitch: (v * Math.PI) / 180 }));
  return { nos: [m.caixa, g.caixa, i.caixa], atualizar() { m.definir(e.mol); g.definir(Math.round((((((e.yaw * 180) / Math.PI + 180) % 360) + 360) % 360) - 180)); i.definir(Math.round((e.pitch * 180) / Math.PI)); } };
};
const [l1, l2, m1, m2, m3] = [ctrlLig(), ctrlLig(), ctrlMol(), ctrlMol(), ctrlMol()];
palco.painel('ligar').append(...l1.nos);
palco.painel('forma').append(...m1.nos);
palco.painel('polar').append(...m2.nos);
const previsoes = [
  previsao({ pergunta: 'Sódio (metal) e cloro (não metal) se juntam. O que acontece com o elétron?', opcoes: ['O sódio entrega um ao cloro', 'Os dois dividem por igual', 'Nada muda'], certa: 0, explicacao: 'O sódio vira Na⁺ e o cloro vira Cl⁻. As cargas opostas se atraem: é a ligação iônica do sal de cozinha.' }, () => { mudar({ a: 'Na', b: 'Cl' }); palco.marcar('cargas'); palco.marcar('tipo'); }),
  previsao({ pergunta: 'CO₂ e H₂O têm três átomos. Por que só a água é angular?', opcoes: ['Porque o hidrogênio é pequeno', 'Porque o oxigênio do centro tem pares livres', 'Porque a água é líquida'], certa: 1, explicacao: 'Os dois pares livres do oxigênio ocupam espaço e empurram as ligações. No CO₂, o carbono não tem par livre, e as ligações ficam opostas.' }, () => { mudar({ mol: 'h2o' }); palco.marcar('pares'); palco.marcar('angulo'); }),
  previsao({ pergunta: 'No CO₂, cada ligação é polar. E a molécula inteira?', opcoes: ['É polar', 'É apolar'], certa: 1, explicacao: 'Os dois dipolos são iguais e opostos, e a soma dá zero. A forma da molécula importa tanto quanto as ligações.' }, () => { mudar({ mol: 'co2', yaw: 0.3, pitch: 0.2 }); for (const o of ['dipolos', 'soma', 'resposta']) palco.marcar(o); }),
];
(['ligar', 'forma', 'polar'] as const).forEach((id, i) => palco.rodape(id).append(previsoes[i].caixa));
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Escolha dois átomos diferentes que formem uma ligação covalente apolar.', explicacao: 'Carbono e hidrogênio: a diferença de eletronegatividade é só 0,35. Nitrogênio e cloro, ou nitrogênio e oxigênio, também passam por essa regra.', conferir: () => e.a !== e.b && ligacao(e.a, e.b) === 'covalente apolar', preparar: em('ligar') },
  { enunciado: 'Monte a ligação com a maior diferença de eletronegatividade.', explicacao: 'Potássio e flúor: 3,98 − 0,82 = 3,16. É uma ligação iônica.', conferir: () => [e.a, e.b].sort().join() === 'F,K', preparar: em('ligar') },
  { enunciado: 'Encontre a molécula de geometria trigonal plana.', explicacao: 'BF₃: três ligações, nenhum par livre no boro e ângulos de 120°.', conferir: () => e.mol === 'bf3', preparar: em('forma') },
  { enunciado: 'O metano, CH₄, tem geometria…', opcoes: ['quadrada plana', 'tetraédrica', 'linear'], certa: 1, explicacao: 'Quatro ligações se afastam ao máximo no espaço, e não no papel: 109,5° entre elas.', preparar: em('forma', { mol: 'ch4' }) },
  { enunciado: 'Qual destas moléculas é polar?', opcoes: ['CH₄', 'CO₂', 'NH₃'], certa: 2, explicacao: 'Na amônia, a pirâmide tem o nitrogênio em uma ponta, e os dipolos não se cancelam.', preparar: em('forma', { mol: 'nh3' }) },
]));
palco.painel('desafio').append(trilha.caixa, ...l2.nos, ...m3.nos);

function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const c = cena();
  fundo.innerHTML = c === 'ligar' ? cenaLigar(tempo, mostrar) : c === 'forma' ? cenaForma(mostrar) : cenaPolar(mostrar);
  giro.setAttribute('display', c === 'ligar' ? 'none' : 'inline');
  rotular('Molécula. Setas giram o modelo.');
  for (const x of [l1, l2, m1, m2, m3]) x.atualizar();
  l2.nos.forEach((n) => (n.hidden = bancada !== 'ligar'));
  m3.nos.forEach((n) => (n.hidden = bancada === 'ligar'));
}
palco.iniciar();
if (!semMovimento()) palco.relogio.tocar();
