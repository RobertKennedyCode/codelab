/** Portas lógicas (Ensino Médio): conectivos, circuitos de duas portas e o meio somador. */
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { lista, nota, previsao } from '../mat8/ui';
import { calcular, cumpre, LINHAS2, LINHAS3, meioSomador, PORTAS, saida, SITUACOES, type Circuito, type DuasEntradas, type Porta } from './calculos';
import './estilo.css';

type Cena = 'porta' | 'circuito' | 'soma';
type Tela = Cena | 'desafio';
const inicial = () => ({ porta: 'e' as Porta, a: false, b: false, c: false, circ: { p1: 'e', p2: 'e', naoC: false } as Circuito, qual: 0, testadas: new Set<number>() });
let e = inicial();
let aba: Tela = 'porta';
let bancada: Cena = 'porta';
const cenaAtual = (): Cena => (aba === 'desafio' ? bancada : aba);
const palco = montarPalco<Tela>(document.body, {
  pagina: 'portas-logicas.html',
  titulo: 'Portas lógicas',
  descricao: 'Chaves ligadas a portas lógicas que acendem uma lâmpada',
  roteiro: {
    objetivo: 'Usar os conectivos e, ou e não, preencher tabelas-verdade e montar circuitos que tomam decisões, como os de um computador.',
    perguntas: ['Qual é a diferença entre o ou da lógica e o ou da frase "sobremesa ou café"?', 'Com três chaves, por que a tabela tem 8 linhas? E com quatro?', 'Negar "chove e venta" é o mesmo que dizer "não chove e não venta"?', 'Como duas portas conseguem somar?'],
    atividade: 'Cada grupo escolhe uma situação do dia a dia (portão, elevador, semáforo), escreve a regra em uma frase, faz a tabela-verdade no caderno e só depois monta o circuito. Em seguida, troca a frase com outro grupo e confere se o circuito obedece à tabela. Os códigos da BNCC do Ensino Médio serão incluídos depois de conferidos.',
  },
  abas: [
    { id: 'porta', rotulo: 'Uma porta', mostrar: [['tabela', 'Tabela-verdade'], ['regra', 'Regra em palavras']] },
    { id: 'circuito', rotulo: 'Duas portas', mostrar: [['tabela', 'Tabela-verdade'], ['pedido', 'O que deveria dar']] },
    { id: 'soma', rotulo: 'Circuito que soma', mostrar: [['tabela', 'Tabela-verdade'], ['decimal', 'Conta em decimal']] },
    { id: 'desafio', rotulo: 'Desafio' },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'porta';
    [p1, p2].forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };

/* ---------- Chaves: criadas uma vez, para não perder o foco ---------- */
const fundo = svg('g');
const chaves = (['a', 'b', 'c'] as const).map((nome) => {
  const g = svg('g', { role: 'switch', tabindex: '0', style: 'cursor:pointer' },
    svg('rect', { x: -46, y: -27, width: 92, height: 54, rx: 27, class: 'trilho', stroke: '#14182b', 'stroke-width': 4 }), svg('circle', { r: 20, fill: '#fff', stroke: '#14182b', 'stroke-width': 4 }));
  const virar = () => mudar({ [nome]: !e[nome] });
  g.addEventListener('click', virar);
  g.addEventListener('keydown', (ev) => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); virar(); } });
  return { nome, g };
});
palco.mundo.append(fundo, ...chaves.map((c) => c.g));

/* ---------- Controles ---------- */
const itensPorta = (Object.keys(PORTAS) as Porta[]).map((p) => [p, PORTAS[p].nome] as [Porta, string]);
const itens2 = itensPorta.filter(([p]) => p !== 'nao') as Array<[DuasEntradas, string]>;
const qualPorta = lista('Porta', itensPorta, (porta) => mudar({ porta, testadas: new Set() }));
palco.painel('porta').append(qualPorta.caixa, nota('Toque nas chaves para ligar e desligar.'));
function controlesCircuito() {
  const situacao = lista('Situação', SITUACOES.map((s, i) => [String(i), s.titulo] as [string, string]), (v) => mudar({ qual: Number(v), testadas: new Set() }));
  const g1 = lista('Primeira porta (A com B)', itens2, (p) => mudar({ circ: { ...e.circ, p1: p }, testadas: new Set() }));
  const g2 = lista('Segunda porta (com C)', itens2, (p) => mudar({ circ: { ...e.circ, p2: p }, testadas: new Set() }));
  const nao = el('input', { type: 'checkbox' });
  nao.addEventListener('change', () => mudar({ circ: { ...e.circ, naoC: nao.checked }, testadas: new Set() }));
  const caixaNao = el('label', { class: 'opcao' }, nao, el('span', {}, 'Pôr um NÃO na entrada C'));
  return { situacao: situacao.caixa, nos: [g1.caixa, g2.caixa, caixaNao], atualizar() { situacao.definir(String(e.qual)); g1.definir(e.circ.p1); g2.definir(e.circ.p2); nao.checked = e.circ.naoC; } };
}
const c1 = controlesCircuito();
const c2 = controlesCircuito();
palco.painel('circuito').append(c1.situacao, ...c1.nos);
palco.painel('soma').append(nota('A porta OU exclusivo dá a soma. A porta E avisa quando sobra 1 para a próxima casa.'));
const qualD = lista('Porta', itensPorta, (porta) => mudar({ porta, testadas: new Set() }));
const p1 = previsao({ pergunta: 'Duas chaves e uma porta OU. Em quantas das 4 combinações a lâmpada acende?', opcoes: ['1', '2', '3'], certa: 2, explicacao: 'Só fica apagada com as duas desligadas. O ou da lógica inclui o caso em que as duas estão ligadas.' }, () => { mudar({ porta: 'ou' }); palco.marcar('tabela'); }, 'Ver a tabela');
const p2 = previsao({ pergunta: 'Quanto é 1 + 1 em binário?', opcoes: ['2', '10', '11'], certa: 1, explicacao: 'Em binário só há 0 e 1. A soma dá 0 e vai 1 para a próxima casa: 10, que vale 2.' }, () => { mudar({ a: true, b: true }); palco.marcar('decimal'); }, 'Ligar as duas');
palco.rodape('porta').append(p1.caixa);
palco.rodape('soma').append(p2.caixa);

const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; palco.atualizar(); };
const monta = (i: number, porque: string) => ({ enunciado: `${SITUACOES[i].titulo}: ${SITUACOES[i].pedido.charAt(0).toLowerCase()}${SITUACOES[i].pedido.slice(1)}`, explicacao: porque, conferir: () => cumpre(SITUACOES[i], e.circ), preparar: em('circuito', { qual: i }) });
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Escolha uma porta em que a lâmpada acende só quando uma das chaves está ligada e a outra não.', explicacao: 'É o OU exclusivo: com as duas iguais, a lâmpada apaga.', conferir: () => e.porta === 'xou', preparar: em('porta') },
  monta(0, 'Porta ou janela: OU. O resultado com o alarme armado: E.'),
  monta(1, 'Botão e timer: E. A porta precisa estar fechada, por isso o NÃO antes do segundo E.'),
  { enunciado: 'A frase "não é verdade que chove e venta" é o mesmo que…', opcoes: ['não chove e não venta', 'não chove ou não venta', 'chove ou venta'], certa: 1, explicacao: 'Basta uma das duas coisas não acontecer. É uma das leis de De Morgan.', preparar: em('porta', { porta: 'nae' }) },
  monta(3, 'NÃO-OU acende só com solo seco e sem chuva. Depois, E com a caixa que não está vazia.'),
  { enunciado: 'Com 4 chaves, quantas linhas tem a tabela-verdade?', opcoes: ['8', '12', '16'], certa: 2, explicacao: 'Cada chave dobra o número de casos: 2 · 2 · 2 · 2 = 16.', preparar: em('circuito') },
]));
palco.painel('desafio').append(trilha.caixa, qualD.caixa, ...c2.nos, botao('Desligar todas as chaves', () => mudar({ a: false, b: false, c: false }), 'opcional'));

/* ---------- Desenho ---------- */
const VERDE = '#2b8a3e';
const fio = (d: string, ligado: boolean) => `<path d="${d}" fill="none" stroke="#14182b" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${ligado ? '#69db7c' : '#868e96'}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`;
/** Porta desenhada com corpo de 110 × 96, centrada em (x, y). */
function desenhoPorta(p: Porta, x: number, y: number, ligada: boolean) {
  const cor = ligada ? '#d3f9d8' : '#fff';
  const l = `fill="${cor}" stroke="#14182b" stroke-width="5" stroke-linejoin="round"`;
  const corpo = p === 'e' || p === 'nae' ? `<path d="M-52-48H0A48 48 0 0 1 0 48H-52z" ${l}/>` : p === 'nao' ? `<path d="M-46-42L44 0L-46 42z" ${l}/>` : `<path d="M-56-48Q20-52 54 0Q20 52-56 48Q-32 0-56-48z" ${l}/>${p === 'xou' ? '<path d="M-70-48Q-46 0-70 48" fill="none" stroke="#14182b" stroke-width="5"/>' : ''}`;
  const bola = p === 'nae' ? 58 : p === 'nou' ? 64 : p === 'nao' ? 54 : 0;
  const nome = p === 'xou' ? 'OU excl.' : p === 'nae' ? 'NÃO-E' : p === 'nou' ? 'NÃO-OU' : PORTAS[p].nome;
  return `<g transform="translate(${x} ${y})">${corpo}${bola ? `<circle cx="${bola}" r="10" ${l}/>` : ''}${letra(nome, p === 'nao' ? -16 : -6, 7, nome.length > 5 ? 15 : 22)}</g>`;
}
const lampada = (x: number, y: number, acesa: boolean, nome = '') => `${acesa ? `<circle cx="${x}" cy="${y}" r="72" fill="#ffd43b" opacity=".35"/>` : ''}<circle cx="${x}" cy="${y}" r="40" fill="${acesa ? '#ffd43b' : '#f1f3f5'}" stroke="#14182b" stroke-width="5"/><path d="M${x - 14} ${y + 6}l8-18 6 14 6-14 8 18" fill="none" stroke="${acesa ? '#a33407' : '#868e96'}" stroke-width="4" stroke-linejoin="round"/>${letra(nome || (acesa ? 'acesa (1)' : 'apagada (0)'), x, y + 78, 21, acesa ? VERDE : '#495057')}`;
const papel = '<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3ecf7"/><path d="M-2000 0" />';
const bit = (v: boolean) => (v ? '1' : '0');
/** Tabela com a linha atual em destaque; as linhas que a turma ainda não testou ficam com "?". */
function quadro(x: number, y: number, titulos: string[], linhas: string[][], atual: number, larg: number, alt = 30) {
  const col = larg / titulos.length;
  return placa(x, y, larg, (linhas.length + 1) * alt + 14) + titulos.map((t, i) => letra(t, x + col * (i + 0.5), y + alt - 4, 19, '#364fc7')).join('') + `<path d="M${x + 10} ${y + alt + 5}h${larg - 20}" stroke="#495057" stroke-width="2"/>`
    + linhas.map((l, k) => (k === atual ? `<rect x="${x + 6}" y="${y + 8 + alt * (k + 1)}" width="${larg - 12}" height="${alt - 2}" rx="6" fill="#fff3bf"/>` : '') + l.map((v, i) => letra(v, x + col * (i + 0.5), y + alt * (k + 2) - 1, 20, v === '✘' ? '#c92a2a' : '#14182b')).join('')).join('');
}
function cenaPorta(ver: ReadonlySet<string>) {
  const { porta: p, a, b } = e;
  const um = p === 'nao';
  const s = calcular(p, a, b);
  const [ya, yb] = um ? [250, 0] : [170, 330];
  let d = papel + fio(um ? 'M236 250H394' : 'M236 170H330V226H392', a) + (um ? '' : fio('M236 330H330V274H392', b)) + fio('M500 250H690', s) + desenhoPorta(p, 440, 250, s) + lampada(730, 250, s);
  const atual = LINHAS2.findIndex(([x, y]) => x === a && (um || y === b));
  e.testadas.add(atual);
  if (um) e.testadas.add(atual + 1);
  const usadas = um ? [0, 2] : [0, 1, 2, 3];
  if (ver.has('tabela')) d += quadro(560, 384, um ? ['A', 'lâmpada'] : ['A', 'B', 'lâmpada'], usadas.map((i) => [bit(LINHAS2[i][0]), ...(um ? [] : [bit(LINHAS2[i][1])]), e.testadas.has(i) ? bit(calcular(p, ...LINHAS2[i])) : '?']), usadas.indexOf(atual), 300);
  d += placa(140, 20, 720, 56) + letra(ver.has('regra') ? PORTAS[p].regra : `Porta ${PORTAS[p].nome}: quando a lâmpada acende?`, 500, 56, 23, '#364fc7');
  if (ver.has('tabela') && !usadas.every((i) => e.testadas.has(i))) d += letra('Mexa nas chaves para', 350, 480, 21, '#495057') + letra('completar a tabela.', 350, 508, 21, '#495057');
  return { d, y: { a: ya, b: um ? null : yb, c: null } };
}
function cenaCircuito(ver: ReadonlySet<string>) {
  const { circ, a, b, c } = e;
  const sit = SITUACOES[e.qual];
  const meio = calcular(circ.p1, a, b);
  const s = saida(circ, a, b, c);
  let d = papel + fio('M236 152H286V206H322', a) + fio('M236 252H286V230H322', b) + fio('M430 218H470V256H512', meio) + (circ.naoC ? fio('M236 356H300', c) + fio('M392 356H470V294H512', !c) : fio('M236 356H470V294H512', c)) + fio('M622 275H716', s)
    + desenhoPorta(circ.p1, 378, 218, meio) + desenhoPorta(circ.p2, 566, 275, s) + (circ.naoC ? `<g transform="translate(346 356) scale(.72)">${desenhoPorta('nao', 0, 0, !c)}</g>` : '') + lampada(756, 275, s);
  sit.entradas.forEach((t, i) => { d += letra(t, 190, [152, 252, 356][i] - 36, 17, '#495057'); });
  d += placa(140, 14, 720, 74) + letra(sit.titulo, 500, 42, 22) + letra(sit.pedido, 500, 72, 19, '#364fc7');
  if (ver.has('tabela')) {
    const atual = LINHAS3.findIndex((l) => l[0] === a && l[1] === b && l[2] === c);
    const comPedido = ver.has('pedido');
    // Tabela deitada: uma coluna para cada combinação.
    const x0 = 250;
    const col = 610 / 8;
    const nomes = ['A', 'B', 'C', 'lâmpada', ...(comPedido ? ['pedido'] : [])];
    d += placa(140, 412, 720, 20 + nomes.length * 31) + `<rect x="${x0 + col * atual + 4}" y="417" width="${col - 8}" height="${10 + nomes.length * 31}" rx="6" fill="#fff3bf"/>`
      + nomes.map((n, i) => letra(n, 156, 442 + i * 31, 19, '#364fc7', 'start')).join('')
      + LINHAS3.map((l, k) => { const v = saida(circ, ...l); const q = sit.deve(...l); return [...l.map(bit), bit(v), ...(comPedido ? [`${bit(q)}${q === v ? ' ✔' : ' ✘'}`] : [])].map((t, i) => letra(t, x0 + col * (k + 0.5), 442 + i * 31, 19, t.includes('✘') ? '#c92a2a' : t.includes('✔') ? VERDE : '#14182b')).join(''); }).join('');
  } else d += letra(`(A ${PORTAS[circ.p1].nome} B) ${PORTAS[circ.p2].nome} ${circ.naoC ? '(NÃO C)' : 'C'}`, 500, 470, 25);
  return { d, y: { a: 152, b: 252, c: 356 } };
}
function cenaSoma(ver: ReadonlySet<string>) {
  const { a, b } = e;
  const { soma, vaiUm } = meioSomador(a, b);
  let d = papel + fio('M236 150H330V146H402', a) + fio('M236 310H280V194H402', b) + fio('M330 150V336H408', a) + fio('M280 310V384H408', b) + fio('M506 170H690', soma) + fio('M508 360H690', vaiUm)
    + `<circle cx="330" cy="150" r="9" fill="#14182b"/><circle cx="280" cy="310" r="9" fill="#14182b"/>` + desenhoPorta('xou', 456, 170, soma) + desenhoPorta('e', 460, 360, vaiUm) + lampada(730, 170, soma, `soma: ${bit(soma)}`) + lampada(730, 360, vaiUm, `vai um: ${bit(vaiUm)}`);
  d += placa(140, 20, 720, 56) + letra(`${bit(a)} + ${bit(b)} = ${vaiUm ? '1' : ''}${bit(soma)} em binário${ver.has('decimal') ? `, que vale ${Number(a) + Number(b)}` : ''}`, 500, 57, 25, '#364fc7');
  if (ver.has('tabela')) d += LINHAS2.map(([x, y], i) => { const r = meioSomador(x, y); const on = x === a && y === b; return `<rect x="${140 + i * 183}" y="478" width="171" height="96" rx="8" fill="${on ? '#fff3bf' : '#fff'}" stroke="#495057" stroke-width="3"/>${letra(`${bit(x)} + ${bit(y)}`, 225 + i * 183, 512, 22)}${letra(`vai ${bit(r.vaiUm)}, soma ${bit(r.soma)}`, 225 + i * 183, 550, 19, '#364fc7')}`; }).join('');
  return { d, y: { a: 150, b: 310, c: null } };
}
function desenhar({ aba: tela, mostrar }: Quadro<Tela>) {
  aba = tela;
  const qual = cenaAtual();
  const ver = tela === 'desafio' ? new Set(['tabela', 'regra']) : mostrar;
  const { d, y } = qual === 'porta' ? cenaPorta(ver) : qual === 'circuito' ? cenaCircuito(ver) : cenaSoma(ver);
  const nomes = chaves.map(({ nome }) => (y[nome] === null ? '' : `${letra(nome.toUpperCase(), 262, y[nome]! - 14, 21, '#364fc7')}`)).join('');
  fundo.innerHTML = d + nomes;
  for (const { nome, g } of chaves) {
    const ligada = e[nome];
    g.setAttribute('display', y[nome] === null ? 'none' : 'inline');
    g.setAttribute('transform', `translate(190 ${y[nome] ?? 0})`);
    g.setAttribute('aria-checked', String(ligada));
    g.setAttribute('aria-label', `Chave ${nome.toUpperCase()}${qual === 'circuito' ? `, ${SITUACOES[e.qual].entradas['abc'.indexOf(nome)]}` : ''}`);
    g.querySelector('.trilho')!.setAttribute('fill', ligada ? '#69db7c' : '#ced4da');
    g.querySelector('circle')!.setAttribute('cx', ligada ? '19' : '-19');
  }
  qualPorta.definir(e.porta);
  qualD.definir(e.porta);
  c1.atualizar();
  c2.atualizar();
  qualD.caixa.hidden = bancada !== 'porta';
  c2.nos.forEach((n) => (n.hidden = bancada !== 'circuito'));
}
palco.iniciar();
