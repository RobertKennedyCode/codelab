/** Empuxo (Ensino Médio): corpos em líquidos, forças e o barco carregado. */
import { svg } from '../../base/dom';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { bancadaDeMadeira, letra, parede, placa, seta } from '../laboratorio';
import { limitar, lista, num as numero, previsao } from '../mat8/ui';
import { aparente, calado, empuxo, LIQUIDOS, peso, SOLIDOS, submersa } from './calculos';
import './estilo.css';

/** Número com o sinal de menos tipográfico e sem "−0". */
const num = (v: number, casas = 2) => { const t = numero(v, casas); return /^-0(,0*)?$/.test(t) ? t.slice(1) : t.replace('-', '−'); };

type Cena = 'bloco' | 'barco';
type Tela = Cena | 'desafio';
const inicial = () => ({ s: 'madeira', l: 'agua', v: 4, carga: 0, casco: 6, alto: 0 });
let e = inicial();
let aba: Tela = 'bloco';
let bancada: Cena = 'bloco';
const cenaAtual = (): Cena => (aba === 'desafio' ? bancada : aba);
const solido = () => SOLIDOS.find((s) => s.id === e.s)!;
const liquido = () => LIQUIDOS.find((l) => l.id === e.l)!;
const relogio = { duracao: 5, porSegundo: 1, passo: 0.25 };
const ver: Array<[string, string]> = [['forcas', 'Forças'], ['valores', 'Valores'], ['densidades', 'Densidades']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'empuxo.html',
  titulo: 'Empuxo: boia ou afunda?',
  descricao: 'Tanque com líquido, blocos de vários materiais e um barco',
  roteiro: {
    objetivo: 'Comparar peso e empuxo para prever se um corpo boia ou afunda e relacionar a fração submersa com as densidades.',
    perguntas: ['Um prego afunda e um navio de aço boia. Como pode?', 'Um bloco maior do mesmo material muda de "boia" para "afunda"?', 'Por que é mais fácil boiar no mar do que na piscina?', 'O que acontece com o nível da água quando o corpo entra?'],
    atividade: 'Antes de soltar cada bloco, a turma vota: boia ou afunda? Depois, com massa de modelar e uma bacia, cada grupo faz uma bolinha e um barquinho com a mesma quantidade de massa, compara e tenta levar o maior número de clipes. As densidades são valores aproximados, e o movimento até o equilíbrio está simplificado.',
  },
  abas: [
    { id: 'bloco', rotulo: 'Bloco', relogio, mostrar: ver },
    { id: 'barco', rotulo: 'Barco', relogio, mostrar: ver },
    { id: 'desafio', rotulo: 'Desafio', relogio, mostrar: ver },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; e = inicial(); r.voltar(); if (nova === 'desafio') trilha.abrir(); r.tocar(); },
  aoReiniciar: () => { e = inicial(); bancada = 'bloco'; palco.marcar('forcas'); [p1, p2].forEach((p) => p.reiniciar()); trilha.reiniciar(); if (aba === 'desafio') trilha.abrir(); r.tocar(); },
});
const r = palco.relogio;
/** Muda e solta de novo da superfície. */
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte, { alto: 0 }); r.voltar(); r.tocar(); palco.atualizar(); };

const NIVEL = 250;
const FUNDO = 505;
const [ESQ, DIR] = [300, 700];
const fundo = svg('g');
const alca = svg('g', {}, svg('rect', { class: 'pega', x: -80, y: -80, width: 160, height: 160 }));
palco.mundo.append(fundo, alca);
/** Quanto o corpo foi puxado para cima ou para baixo pela mão. */
const rotular = arrastavel(palco.cena, alca, { rotulo: 'Bloco', aoArrastar: (p) => { e.alto = limitar(centroFinal() - p.y, -260, 330); r.pausar(); r.voltar(); palco.atualizar(); }, aoMover: (_, dy) => { e.alto = limitar(e.alto - dy * 20, -260, 330); r.pausar(); r.voltar(); palco.atualizar(); } });
alca.addEventListener('pointerup', () => { if (e.alto) r.tocar(); });

const lado = () => 58 * Math.cbrt(e.v);
const fracao = () => (cenaAtual() === 'bloco' ? submersa(solido().d, liquido().d) : Math.min(1.2, calado(1, e.carga, e.casco, liquido().d)));
const altoCasco = () => 40 + e.casco * 9;
function centroFinal() {
  if (cenaAtual() === 'bloco') { const f = fracao(); return f < 1 ? NIVEL + lado() * (f - 0.5) : FUNDO - lado() / 2; }
  return fracao() <= 1 ? NIVEL + altoCasco() * (fracao() - 0.5) : FUNDO - altoCasco() / 2;
}

function controlesBloco() {
  const s = lista('Material do bloco', SOLIDOS.map((x) => [x.id, x.nome] as [string, string]), (v) => mudar({ s: v }));
  const l = lista('Líquido', LIQUIDOS.map((x) => [x.id, x.nome] as [string, string]), (v) => mudar({ l: v }));
  const v = deslizante('Volume', { min: 1, max: 10 }, (x) => `${x} L`, (x) => mudar({ v: x }));
  return { nos: [s.caixa, l.caixa, v.caixa], atualizar() { s.definir(e.s as (typeof SOLIDOS)[number]['id']); l.definir(e.l); v.definir(e.v); } };
}
function controlesBarco() {
  const c = deslizante('Tamanho do casco', { min: 2, max: 12 }, (x) => `${x} L`, (x) => mudar({ casco: x }));
  const m = deslizante('Carga', { min: 0, max: 12, passo: 0.5 }, (x) => `${num(x, 1)} kg`, (x) => mudar({ carga: x }));
  const l = lista('Líquido', LIQUIDOS.map((x) => [x.id, x.nome] as [string, string]), (v) => mudar({ l: v }));
  return { nos: [c.caixa, m.caixa, l.caixa], atualizar() { c.definir(e.casco); m.definir(e.carga); l.definir(e.l); } };
}
const [b1, b2] = [controlesBloco(), controlesBloco()];
const [n1, n2] = [controlesBarco(), controlesBarco()];
palco.painel('bloco').append(...b1.nos);
palco.painel('barco').append(...n1.nos);
const p1 = previsao({ pergunta: 'Um bloco de madeira de 1 L boia. E um de 10 L, da mesma madeira?', opcoes: ['Afunda, porque é mais pesado', 'Boia, com a mesma fração para fora', 'Boia, mas fica quase todo dentro'], certa: 1, explicacao: 'O peso cresce 10 vezes, e o empuxo também. O que decide é a densidade: 0,6 da madeira contra 1,0 da água.' }, () => { mudar({ s: 'madeira', l: 'agua', v: 10 }); palco.marcar('densidades'); }, 'Soltar o de 10 L');
const p2 = previsao({ pergunta: 'O mesmo barco, com a mesma carga, sai do rio e entra no mar. Ele…', opcoes: ['afunda um pouco mais', 'sobe um pouco', 'fica igual'], certa: 1, explicacao: 'A água do mar é mais densa. Para o mesmo empuxo, basta deslocar um volume menor.' }, () => { mudar({ l: 'mar', carga: 4, casco: 6 }); palco.marcar('valores'); }, 'Entrar no mar');
palco.rodape('bloco').append(p1.caixa);
palco.rodape('barco').append(p2.caixa);

const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; r.voltar(); r.tocar(); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Faça um bloco de ferro boiar.', explicacao: 'O ferro (7,9 kg/L) é menos denso que o mercúrio (13,6 kg/L).', conferir: () => e.s === 'ferro' && e.l === 'mercurio', preparar: em('bloco', { s: 'ferro' }) },
  { enunciado: 'Escolha um material que boia na água doce, mas afunda no óleo.', explicacao: 'O gelo (0,92) fica entre o óleo (0,9) e a água (1,0).', conferir: () => solido().d < 1 && solido().d > 0.9 && e.l === 'oleo', preparar: em('bloco') },
  { enunciado: 'Com o casco de 6 L em água doce, ponha a maior carga que o barco leva sem afundar.', explicacao: 'O casco desloca no máximo 6 kg de água. O barco tem 1 kg, então cabem 5 kg de carga.', conferir: () => e.casco === 6 && e.l === 'agua' && e.carga === 5, preparar: em('barco', { carga: 1 }) },
  { enunciado: 'Um corpo boia parado. O empuxo sobre ele é…', opcoes: ['maior que o peso', 'igual ao peso', 'menor que o peso'], certa: 1, explicacao: 'Parado, a resultante é zero: empuxo = peso.', preparar: em('bloco') },
  { enunciado: 'Faça o bloco ficar com exatamente 60% do volume dentro do líquido.', explicacao: 'A fração submersa é a densidade do corpo dividida pela do líquido: 0,6 ÷ 1,0.', conferir: () => Math.abs(submersa(solido().d, liquido().d) - 0.6) < 0.005, preparar: em('bloco', { s: 'gelo' }) },
]));
palco.painel('desafio').append(trilha.caixa, ...b2.nos, ...n2.nos);

function desenhar({ aba: tela, tempo: t, mostrar }: Quadro<Tela>) {
  aba = tela;
  const qual = cenaAtual();
  const bloco = qual === 'bloco';
  const l = liquido();
  const s0 = solido();
  const meta = centroFinal();
  const h = bloco ? lado() : altoCasco();
  const boia = fracao() <= (bloco ? 0.9999 : 1);
  // Sai de cima da superfície (ou de onde a mão deixou) e chega ao equilíbrio com um balanço que diminui.
  const saida = e.alto ? -e.alto : 175 - meta;
  const y = Math.min(FUNDO - h / 2, meta + (boia ? saida * Math.exp(-1.5 * t) * Math.cos(4.2 * t) : saida * Math.exp(-2.2 * t) * (1 + 2.2 * t)));
  const dentro = limitar((y + h / 2 - NIVEL) / h, 0, 1);
  const vol = bloco ? e.v : e.casco;
  const massa = bloco ? e.v * s0.d : 1 + e.carga;
  const P = bloco ? peso(e.v, s0.d) : massa * 9.8;
  const Emp = empuxo(vol * dentro, l.d);
  // O nível sobe um pouco com o volume deslocado.
  const nivel = NIVEL - vol * dentro * 2.2;
  let s = parede() + bancadaDeMadeira(FUNDO + 12) + `<rect x="${ESQ}" y="${nivel}" width="${DIR - ESQ}" height="${FUNDO - nivel}" fill="${l.cor}" opacity=".55"/>`;
  if (bloco) s += `<rect x="${500 - h / 2}" y="${y - h / 2}" width="${h}" height="${h}" rx="5" fill="${s0.cor}" stroke="#14182b" stroke-width="4"/>${letra(s0.nome.split(' ')[0], 500, y - h / 2 + 22, Math.min(19, h / 5 + 5))}`;
  else {
    const w = 110 + e.casco * 13;
    const naufragou = !boia && dentro === 1;
    s += `<g transform="translate(500 ${y}) rotate(${naufragou ? 14 : 0})">${Array.from({ length: Math.ceil(e.carga) }, (_, i) => `<rect x="${-66 + (i % 6) * 22}" y="${h / 2 - 28 - Math.floor(i / 6) * 22}" width="20" height="20" fill="#d9a066" stroke="#7a4a21" stroke-width="2"/>`).join('')}<path d="M${-w / 2} ${-h / 2}H${-w / 2 + 12}L${-w / 2 + 28} ${h / 2 - 8}H${w / 2 - 28}L${w / 2 - 12} ${-h / 2}H${w / 2}L${w / 2 - 20} ${h / 2}H${-w / 2 + 20}Z" fill="#c92a2a" stroke="#14182b" stroke-width="4" stroke-linejoin="round"/></g>`;
  }
  s += `<path d="M${ESQ} ${nivel}H${DIR}" stroke="${l.id === 'oleo' ? '#e0a800' : '#1864ab'}" stroke-width="3"/><path d="M${ESQ} 130V${FUNDO + 6}H${DIR}V130" fill="none" stroke="#5c7c99" stroke-width="9" stroke-linejoin="round"/>`;
  if (mostrar.has('forcas')) {
    const k = 120 / Math.max(P, empuxo(vol, l.d) * Math.min(1, fracao()), 1);
    s += seta(500 - 14, y, 0, P * k, '#c92a2a', '', 7) + letra('peso', 474, y + P * k, 20, '#a51111', 'end').replace('<text', '<text stroke="#fff" stroke-width="6" paint-order="stroke"') + (Emp > 0.3 ? seta(500 + 14, y, 0, -Emp * k, '#1864ab', 'empuxo', 7) : '');
  }
  s += placa(140, 14, 720, 48) + letra(bloco ? (boia ? `Boia com ${num(fracao() * 100, 0)}% do volume dentro do líquido` : `Afunda: ${s0.nome.toLowerCase()} é mais denso que ${l.nome.toLowerCase()}`) : boia ? `O barco flutua: ${num(fracao() * 100, 0)}% do casco dentro do líquido` : 'Carga demais: o barco afundou', 500, 46, 22, boia ? '#1b6b2c' : '#a33407');
  if (mostrar.has('valores')) s += placa(140, 78, 146, 148) + ([['peso', P, '#a51111'], ['empuxo', Emp, '#1864ab'], ['no fundo', bloco ? aparente(e.v, s0.d, l.d) : Math.max(0, P - empuxo(vol, l.d)), '#495057']] as const).map(([n, v, c], i) => letra(n, 213, 100 + i * 46, 17, c) + letra(`${num(v, 1)} N`, 213, 122 + i * 46, 21, c)).join('');
  if (mostrar.has('densidades')) {
    const dc = bloco ? s0.d : massa / e.casco;
    const max = Math.max(dc, l.d);
    s += placa(714, 78, 146, 214) + ([[bloco ? 'corpo' : 'barco', dc, bloco ? s0.cor : '#c92a2a'], ['líquido', l.d, l.cor]] as const).map(([n, d, c], i) => `<rect x="${734 + i * 62}" y="${250 - (d / max) * 118}" width="44" height="${(d / max) * 118}" fill="${c}" stroke="#14182b" stroke-width="2"/>${letra(n, 756 + i * 62, 272, 16)}${letra(num(d, 2), 756 + i * 62, 242 - (d / max) * 118, 17)}`).join('') + letra('kg/L', 787, 98, 16, '#495057');
  }
  fundo.innerHTML = s;
  alca.setAttribute('transform', `translate(500 ${y})`);
  rotular(`${bloco ? `Bloco de ${s0.nome.toLowerCase()}` : 'Barco'}. Setas empurram; aperte tocar para soltar.`);
  for (const c of [b1, b2, n1, n2]) c.atualizar();
  b2.nos.forEach((n) => (n.hidden = bancada !== 'bloco'));
  n2.nos.forEach((n) => (n.hidden = bancada !== 'barco'));
}
palco.marcar('forcas');
palco.iniciar();
