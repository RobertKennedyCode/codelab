/** Mitose e meiose (Ensino Médio): fases, permuta e segregação dos cromossomos. */
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { previsao } from '../mat8/ui';
import { celulasFinais, combinacoes, CROMATIDES, MEIOSE, MITOSE, type Cromatide, type Fase } from './calculos';
import './estilo.css';

type Cena = 'mitose' | 'meiose';
type Tela = Cena | 'comparar' | 'desafio';
const inicial = () => ({ permuta: false, trocado: false });
let e = inicial();
let aba: Tela = 'mitose';
let bancada: Cena = 'mitose';
/** Cada fase dura 2 unidades: metade parada, metade indo para a seguinte. */
const D = 2;
const rel = (f: Fase[]) => ({ duracao: (f.length - 1) * D, porSegundo: 0.8, passo: D });
const [relMit, relMei] = [rel(MITOSE), rel(MEIOSE)];
const ver: Array<[string, string]> = [['nomes', 'Nome da fase'], ['contagem', 'Contar cromossomos'], ['fuso', 'Fibras do fuso']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'divisao-celular.html',
  titulo: 'Mitose e meiose',
  descricao: 'Célula com dois pares de cromossomos em divisão',
  roteiro: {
    objetivo: 'Descrever o que acontece com os cromossomos na mitose e na meiose e relacionar as duas divisões ao crescimento, à reprodução e à variabilidade.',
    perguntas: ['Por que o DNA é duplicado antes da divisão?', 'Em que etapa o número de cromossomos por célula cai à metade?', 'Como a meiose produz gametas diferentes entre si?', 'O que aconteceria com a espécie se os gametas fossem feitos por mitose?'],
    atividade: 'Com massinha ou canudos de duas cores, cada grupo monta uma célula com 2n = 4, representa as fases das duas divisões e fotografa. Depois compara a ordem com a simulação e conta os gametas diferentes. A célula tem só dois pares de cromossomos; a humana tem 23. As cores indicam a origem de cada cromossomo (materna ou paterna) e não existem na célula real. A prometáfase, os centríolos e a organização detalhada da meiose II foram simplificados, e a permuta aparece em um só lugar.',
  },
  abas: [
    { id: 'mitose', rotulo: 'Mitose', relogio: relMit, mostrar: ver },
    { id: 'meiose', rotulo: 'Meiose', relogio: relMei, mostrar: ver },
    { id: 'comparar', rotulo: 'Comparar', mostrar: [['respostas', 'Preencher o quadro']] },
    { id: 'desafio', rotulo: 'Desafio', relogio: relMei, mostrar: ver },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'mitose';
    palco.marcar('nomes');
    [p1, p2].forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const r = palco.relogio;
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const fundo = svg('g');
const marcador = svg('g', {}, svg('circle', { r: 15, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('circle', { class: 'pega', r: 30 }));
palco.mundo.append(fundo, marcador);
const fases = (): Fase[] => ((aba === 'desafio' ? bancada : aba) === 'meiose' ? MEIOSE : MITOSE);
const xDe = (t: number, n: number) => 190 + (t / ((n - 1) * D)) * 620;
const irFase = (i: number) => r.irPara(Math.max(0, Math.min(fases().length - 1, i)) * D);
const rotular = arrastavel(palco.cena, marcador, {
  rotulo: 'Marcador da fase',
  aoArrastar: (p) => r.irPara(((p.x - 190) / 620) * (fases().length - 1) * D),
  aoMover: (dx, dy) => irFase(Math.round(r.tempo / D) + (dx - dy > 0 ? 1 : -1)),
});

const COR = { m: '#e03131', p: '#1c7ed6' };
/** Cromátide: bastão com centrômero; na permuta, a ponta troca de cor. */
function cromatide(c: Cromatide, x: number, y: number, fina: number, permutada: boolean, k = 1) {
  const h = (c.par ? 24 : 38) * k;
  const l = (5 + 7 * (1 - fina)) * k;
  const outra = COR[c.origem === 'm' ? 'p' : 'm'];
  const curva = (c.copia ? 1 : -1) * 7 * (1 - fina);
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M${curva} ${-h}Q0 ${-h * 0.4} 0 0T${curva} ${h}" fill="none" stroke="#14182b" stroke-width="${l + 4}" stroke-linecap="round"/><path d="M${curva} ${-h}Q0 ${-h * 0.4} 0 0T${curva} ${h}" fill="none" stroke="${COR[c.origem]}" stroke-width="${l}" stroke-linecap="round"/>${permutada ? `<path d="M${curva} ${-h}Q${curva * 0.4} ${-h * 0.7} ${curva * 0.25} ${-h * 0.5}" fill="none" stroke="${outra}" stroke-width="${l}" stroke-linecap="round"/>` : ''}<circle r="${5 * k}" fill="#fff" stroke="#14182b" stroke-width="2"/></g>`;
}
/** Só as cromátides vizinhas dos homólogos trocam pedaços. */
const trocou = (c: Cromatide) => c.par === 0 && (c.origem === 'm') === (c.copia === 1);
const suave = (f: number) => f * f * (3 - 2 * f);
function celulas(n: number, sep: number) {
  // De 1 para 2: afastam na horizontal; de 2 para 4, na vertical.
  const forma = (x: number, y: number, rx: number, ry: number) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff4e6" stroke="#e8a15c" stroke-width="6"/>`;
  if (n < 2) return forma(500, 270, 255 + sep * 40, 215 - sep * 30);
  if (n === 2) return forma(315, 270, 168, 205) + forma(685, 270, 168, 205);
  return [315, 685].flatMap((x) => [145, 395].map((y) => forma(x, y, 140, 100))).join('');
}
function cena(f: Fase[], t: number, m: ReadonlySet<string>) {
  const i = Math.min(f.length - 1, Math.floor(t / D));
  const q = suave(Math.max(0, Math.min(1, ((t / D - i) * 2 - 1))));
  const [a, b] = [f[i], f[Math.min(f.length - 1, i + 1)]];
  const mostra = q > 0.5 ? b : a;
  const permuta = f === MEIOSE && e.permuta && t / D > 1.2;
  // Finos na interfase, grossos quando condensados.
  const fina = i === 0 ? 1 - q : 0;
  const lugar = (c: Cromatide) => { const [p, s] = [a.lugar(c, e.trocado), b.lugar(c, e.trocado)]; return { x: p.x + (s.x - p.x) * q, y: p.y + (s.y - p.y) * q }; };
  const nucleo = i === 0 ? `<circle cx="500" cy="270" r="150" fill="#e5dbff" stroke="#9775fa" stroke-width="5" stroke-dasharray="${q > 0 ? '14 10' : 'none'}" opacity="${1 - q}"/>` : '';
  const polos = mostra.celulas === 1 ? [[265, 270], [735, 270]] : ['Metáfase II', 'Anáfase II'].includes(mostra.nome) ? [[315, 85], [315, 455], [685, 85], [685, 455]] : [];
  const fuso = m.has('fuso') && i > 1 && polos.length ? CROMATIDES.map((c) => { const p = lugar(c); const [px, py] = polos.reduce((o, n) => (Math.hypot(n[0] - p.x, n[1] - p.y) < Math.hypot(o[0] - p.x, o[1] - p.y) ? n : o)); return `<path d="M${p.x} ${p.y}L${px} ${py}" stroke="#2f9e44" stroke-width="2" opacity=".7"/>`; }).join('') + polos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#2f9e44"/>`).join('') : '';
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#d3e9f5"/>${celulas(mostra.celulas, i > 0 && mostra.nome.startsWith('Aná') ? 1 : 0)}${nucleo}${fuso}${CROMATIDES.map((c) => { const p = lugar(c); return cromatide(c, p.x, p.y, fina, permuta && trocou(c)); }).join('')}
    ${m.has('nomes') ? `${placa(m.has('contagem') ? 140 : 335, 6, 330, 44)}${letra(mostra.nome, m.has('contagem') ? 305 : 500, 37, 25)}` : ''}${m.has('contagem') ? placa(484, 6, 376, 44) + letra(`${mostra.celulas > 1 ? `${mostra.celulas} células, ${mostra.cromossomos} cromossomos em cada` : `1 célula, ${mostra.cromossomos} cromossomos`}`, 672, 36, 20, '#364fc7') : ''}
    <path d="M190 545H810" stroke="#495057" stroke-width="5"/>${f.map((_, k) => `<circle cx="${xDe(k * D, f.length)}" cy="545" r="9" fill="${k * D <= t ? '#ffd43b' : '#fff'}" stroke="#14182b" stroke-width="3"/>`).join('')}`;
}
function cenaComparar(cheio: boolean) {
  const linhas: Array<[string, string, string]> = [['Divisões', '1', '2'], ['Células formadas', '2', '4'], ['Cromossomos (2n = 4)', '4', '2'], ['Células entre si', 'iguais', 'diferentes'], ['Homólogos em pares', 'não', 'sim'], ['Onde ocorre', 'corpo todo', 'gônadas']];
  const mini = (f: Fase[], x: number) => celulasFinais(f, false).map((l, i, t) => { const cx = x + (i - (t.length - 1) / 2) * 62; return `<ellipse cx="${cx}" cy="104" rx="29" ry="31" fill="#fff4e6" stroke="#e8a15c" stroke-width="3"/>${l.map((c, k) => cromatide(c, cx - 15 + (k * 30) / Math.max(1, l.length - 1), 104, 0, false, l.length > 2 ? 0.3 : 0.42)).join('')}`; }).join('');
  return `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#d3e9f5"/><rect x="130" y="16" width="740" height="568" rx="12" fill="#fff" stroke="#495057" stroke-width="4"/>${letra('Mitose', 510, 56, 26, '#1b5e2a')}${letra('Meiose', 735, 56, 26, '#5f3dc4')}${mini(MITOSE, 510)}${mini(MEIOSE, 735)}${linhas.map(([n, a, b], i) => { const y = 188 + i * 66; return `<path d="M140 ${y - 40}H860" stroke="#dee2e6" stroke-width="2"/>${letra(n, 156, y, 21, '#14182b', 'start')}${letra(cheio ? a : '?', 510, y, 22, '#1b5e2a')}${letra(cheio ? b : '?', 735, y, 22, '#5f3dc4')}`; }).join('')}`;
}

/* ---------- Controles ---------- */
const tocar = (texto: string) => botao(texto, () => { r.voltar(); if (semMovimento()) r.irPara(r.duracao); else r.tocar(); });
const fase = (f: Fase[]) => deslizante('Fase', { min: 1, max: f.length }, (v) => `${v} de ${f.length}`, (v) => irFase(v - 1));
const caixa = (rotulo: string, ler: () => boolean, mudarPara: (v: boolean) => void) => { const m = el('input', { type: 'checkbox' }); m.addEventListener('change', () => mudarPara(m.checked)); return { no: el('label', { class: 'opcao' }, m, el('span', {}, rotulo)), atualizar: () => (m.checked = ler()) }; };
const texto = () => el('p', { class: 'explicacao', 'aria-live': 'polite' });
const [f1, f2, t1, t2] = [fase(MITOSE), fase(MEIOSE), texto(), texto()];
const opcoes = () => [caixa('Permuta', () => e.permuta, (permuta) => mudar({ permuta })), caixa('Inverter o 2º par', () => e.trocado, (trocado) => mudar({ trocado }))];
const [o1, o2] = [opcoes(), opcoes()];
palco.painel('mitose').append(tocar('Dividir a célula'), f1.caixa, t1);
palco.painel('meiose').append(tocar('Dividir a célula'), f2.caixa, ...o1.map((o) => o.no), t2);
palco.rodape('comparar').append(el('p', { class: 'explicacao' }, 'Preencha o quadro no caderno antes de marcar "Preencher o quadro". Gônadas são os testículos e os ovários.'));
const p1 = previsao({ pergunta: 'Uma célula com 4 cromossomos passa por mitose. Com quantos fica cada célula-filha?', opcoes: ['2', '4', '8'], certa: 1, explicacao: 'O DNA foi duplicado antes, e cada célula recebe uma cópia de cada cromossomo. As duas ficam iguais à original.' }, () => { palco.marcar('contagem'); r.voltar(); if (semMovimento()) r.irPara(r.duracao); else r.tocar(); }, 'Dividir e observar');
const p2 = previsao({ pergunta: 'Em que momento os cromossomos homólogos se separam?', opcoes: ['Na anáfase I', 'Na anáfase II', 'Na interfase'], certa: 0, explicacao: 'Na anáfase I vão os homólogos, um para cada lado. As cromátides-irmãs só se separam na anáfase II.' }, () => { palco.marcar('contagem'); irFase(3); }, 'Ir até lá');
palco.rodape('mitose').append(p1.caixa);
palco.rodape('meiose').append(p2.caixa);
const em = (c: Cena, f = 0) => () => { bancada = c; e = inicial(); r.pausar(); r.configurar(c === 'mitose' ? relMit : relMei); r.irPara(f * D); };
const atual = () => fases()[Math.round(r.tempo / D)];
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Leve a mitose até a fase em que os cromossomos ficam alinhados no meio.', explicacao: 'É a metáfase, boa para fotografar e contar cromossomos.', conferir: () => bancada === 'mitose' && atual().nome === 'Metáfase', preparar: em('mitose') },
  { enunciado: 'Leve a meiose até o momento em que as cromátides-irmãs se separam.', explicacao: 'Anáfase II. Na anáfase I separam-se os homólogos.', conferir: () => bancada === 'meiose' && atual().nome === 'Anáfase II', preparar: em('meiose') },
  { enunciado: 'Obtenha gametas com um cromossomo de cada cor.', explicacao: 'Com o 2º par invertido na metáfase I, vermelho e azul vão juntos. Essa orientação é ao acaso na célula.', conferir: () => e.trocado && atual().nome === 'Fim da meiose II', preparar: em('meiose') },
  { enunciado: `Sem permuta, quantas combinações de gametas são possíveis com 3 pares de cromossomos?`, opcoes: ['3', '6', '8'], certa: 2, explicacao: `São 2 × 2 × 2 = 8. Com os 23 pares humanos, passam de ${Math.floor(combinacoes(23) / 1e6)} milhões.`, preparar: em('meiose', 2) },
  { enunciado: 'Um corte na pele cicatriza graças à…', opcoes: ['mitose', 'meiose', 'permuta'], certa: 0, explicacao: 'O corpo repõe células iguais por mitose. A meiose só forma gametas.', preparar: em('mitose', 4) },
]));
const ladoALado = o2.map((o) => o.no);
palco.painel('desafio').append(trilha.caixa, ...ladoALado);

function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const f = fases();
  const comparar = tela === 'comparar';
  fundo.innerHTML = comparar ? cenaComparar(mostrar.has('respostas')) : cena(f, tempo, mostrar);
  marcador.setAttribute('display', comparar ? 'none' : 'inline');
  marcador.setAttribute('transform', `translate(${xDe(tempo, f.length)} 545)`);
  const n = Math.min(f.length - 1, Math.round(tempo / D));
  rotular(`Fase ${n + 1} de ${f.length}: ${f[n].nome}. Setas mudam de fase.`);
  f1.definir(Math.min(MITOSE.length, n + 1));
  f2.definir(Math.min(MEIOSE.length, n + 1));
  for (const t of [t1, t2]) if (t.textContent !== f[n].texto) t.textContent = f[n].texto;
  [...o1, ...o2].forEach((o) => o.atualizar());
  ladoALado.forEach((x) => (x.hidden = bancada !== 'meiose'));
}
palco.marcar('nomes');
palco.iniciar();
r.pausar();
