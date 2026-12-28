/** Pilhas e eletrólise (Ensino Médio): potenciais, elétrons e lei de Faraday. */
import { botao } from '../../base/controles';
import { svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { bancadaDeMadeira, letra, parede, placa } from '../laboratorio';
import { lista, num, previsao } from '../mat8/ui';
import { deposito, global, metal, METAIS, pilha, type Metal } from './calculos';
import './estilo.css';

type Cena = 'pilha' | 'eletrolise';
type Tela = Cena | 'desafio';
const inicial = () => ({ a: 'Zn', b: 'Cu', banho: 'Cu', i: 2 });
let e = inicial();
let aba: Tela = 'pilha';
let bancada: Cena = 'pilha';
const relPilha = { duracao: 60, porSegundo: 2, passo: 5 };
const relBanho = { duracao: 60, porSegundo: 6, passo: 5 };
const palco = montarPalco<Tela>(document.body, {
  pagina: 'pilhas.html',
  titulo: 'Pilhas e eletrólise',
  descricao: 'Pilha com dois metais e ponte salina, e banho para cobrir uma colher com metal',
  roteiro: {
    objetivo: 'Prever o sentido dos elétrons e a tensão de uma pilha pelos potenciais de redução e calcular a massa depositada em uma eletrólise.',
    perguntas: ['De que lado saem os elétrons? Que metal se desgasta?', 'Para que serve a ponte salina?', 'Por que se prende zinco no casco de navios de ferro?', 'Qual é a diferença entre a pilha e a eletrólise quanto à energia?'],
    atividade: 'Os grupos escolhem três pares de metais, calculam a tensão com a tabela de potenciais e conferem no voltímetro. Depois calculam a massa de cobre depositada em 30 minutos com 2 A. Se houver material, montam uma pilha de limão com prego galvanizado e fio de cobre; os limões vão para o lixo no fim, não para o suco. Os potenciais são os padrões (25 °C, 1 mol/L), e a pilha é ideal. O desgaste dos eletrodos foi exagerado para dar para ver. No banho, o rendimento é de 100%, e as soluções reais de prata e níquel são tóxicas.',
  },
  abas: [
    { id: 'pilha', rotulo: 'Pilha', relogio: relPilha, mostrar: [['valores', 'Potenciais'], ['equacao', 'Equação global'], ['nomes', 'Ânodo e cátodo']] },
    { id: 'eletrolise', rotulo: 'Eletrólise', relogio: relBanho, mostrar: [['massa', 'Massa depositada'], ['conta', 'Cálculo']], cronometro: (t) => `${t.toFixed(0)} min` },
    { id: 'desafio', rotulo: 'Desafio', relogio: relPilha, mostrar: [['valores', 'Potenciais'], ['nomes', 'Ânodo e cátodo'], ['massa', 'Massa depositada']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); if (nova === 'pilha' && !semMovimento()) palco.relogio.tocar(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'pilha';
    [p1, p2].forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const r = palco.relogio;
const correr = (parte: Partial<typeof e> = {}) => { Object.assign(e, parte); r.voltar(); if (!semMovimento()) r.tocar(); else palco.atualizar(); };
const fundo = svg('g');
palco.mundo.append(fundo);

const bequer = (x: number, l: number, cor: string) => `<path d="M${x + 4} 335h${l - 8}v163h${8 - l}z" fill="${cor}"/><path d="M${x} 280V502h${l}V280" fill="none" stroke="#5c7c99" stroke-width="7" stroke-linejoin="round"/>`;
const eletrodo = (x: number, m: Metal, esp: number) => `<rect x="${x - esp / 2}" y="225" width="${esp}" height="240" rx="3" fill="${m.cor}" stroke="#14182b" stroke-width="4"/>${letra(m.id, x, 262, 22)}`;
const eletrons = (pts: Array<[number, number]>, t: number, sentido: number, n: number) => {
  const tr = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]));
  const total = tr.reduce((a, b) => a + b, 0);
  return Array.from({ length: n }, (_, k) => {
    let d = ((((k / n) * total + sentido * t * 22) % total) + total) % total;
    let j = 0;
    while (j < tr.length - 1 && d > tr[j]) d -= tr[j++];
    const f = d / tr[j];
    const [x, y] = [pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f];
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="#ffd43b" stroke="#7a5b00" stroke-width="2"/><path d="M${(x - 5).toFixed(1)} ${y.toFixed(1)}h10" stroke="#14182b" stroke-width="3"/>`;
  }).join('');
};
/** Íons que saem do ânodo (longe = true) ou chegam ao cátodo. */
const ions = (x: number, t: number, saindo: boolean, cor: string, n = 6) => Array.from({ length: n }, (_, k) => { const f = (t * 0.12 + k / n) % 1; const d = 14 + (saindo ? f : 1 - f) * 62; const lado = k % 2 ? 1 : -1; return `<circle cx="${(x + lado * d).toFixed(1)}" cy="${355 + ((k * 41) % 105)}" r="9" fill="${cor}" stroke="#14182b" stroke-width="2"/><path d="M${(x + lado * d - 4).toFixed(1)} ${355 + ((k * 41) % 105)}h8m-4-4v8" stroke="#14182b" stroke-width="2"/>`; }).join('');
function cenaPilha(t: number, ver: ReadonlySet<string>) {
  const [a, b] = [metal(e.a), metal(e.b)];
  const p = pilha(a, b);
  const viva = p.ddp > 0;
  const esqEhAnodo = p.anodo === a;
  const g = viva ? t / 60 : 0;
  const esp = (anodo: boolean) => 44 + (anodo ? -24 : 20) * g;
  const caminho: Array<[number, number]> = [[285, 225], [285, 120], [715, 120], [715, 225]];
  const papel = (esq: boolean) => (!viva ? 'sem reação' : esq === esqEhAnodo ? 'ânodo (−): oxida' : 'cátodo (+): reduz');
  let s = parede() + bancadaDeMadeira(505) + bequer(165, 240, a.solucao) + bequer(595, 240, b.solucao);
  s += `<path d="M365 420V318q0-24 24-24h222q24 0 24 24V420" fill="none" stroke="#5c7c99" stroke-width="38"/><path d="M365 420V318q0-24 24-24h222q24 0 24 24V420" fill="none" stroke="#fff3bf" stroke-width="28"/>${letra('ponte salina', 500, 301, 20)}`;
  s += eletrodo(285, a, esp(esqEhAnodo)) + eletrodo(715, b, esp(!esqEhAnodo));
  if (viva) s += ions(285, t, esqEhAnodo, a.cor) + ions(715, t, !esqEhAnodo, b.cor);
  s += `<path d="M285 225V120H715V225" fill="none" stroke="#343a40" stroke-width="7" stroke-linejoin="round"/>${viva ? eletrons(caminho, t, esqEhAnodo ? 1 : -1, 12) : ''}`;
  s += `<rect x="418" y="60" width="164" height="112" rx="12" fill="#364fc7" stroke="#14182b" stroke-width="4"/><rect x="434" y="76" width="132" height="54" rx="6" fill="#0b1f17"/>${letra(`${p.ddp.toFixed(2).replace('.', ',')} V`, 500, 114, 30, '#8ce99a')}${letra('voltímetro', 500, 156, 20, '#fff')}`;
  if (viva) s += letra(esqEhAnodo ? 'elétrons →' : '← elétrons', 645, 98, 21, '#7a5b00');
  [[285, a, true], [715, b, false]].forEach(([x, m, esq]) => { const q = m as Metal; const linhas = [`${q.nome} em ${q.ion}`, ...(ver.has('nomes') ? [papel(esq as boolean)] : []), ...(ver.has('valores') ? [`E° = ${num(q.e0, 2).replace('-', '−')} V`] : [])].slice(0, 3); s += placa((x as number) - 125, 508, 250, 12 + linhas.length * 25) + linhas.map((l, k) => letra(l, x as number, 531 + k * 25, 20, k ? '#364fc7' : '#14182b')).join(''); });
  if (ver.has('equacao')) s += placa(290, 8, 420, 42) + letra(viva ? global(p) : 'mesmo metal: não há reação', 500, 37, 22);
  return s;
}
function cenaBanho(t: number, ver: ReadonlySet<string>) {
  const m = metal(e.banho);
  const g = deposito(m, e.i, t);
  const f = Math.min(1, g / 1.2);
  const colher = (cor: string, op: number, extra = 0) => `<g opacity="${op}"><ellipse cx="640" cy="438" rx="${27 + extra}" ry="${40 + extra}" fill="${cor}" stroke="#14182b" stroke-width="4"/><rect x="${632 - extra / 2}" y="225" width="${16 + extra}" height="178" rx="7" fill="${cor}" stroke="#14182b" stroke-width="4"/></g>`;
  let s = parede() + bancadaDeMadeira(505) + bequer(210, 580, m.solucao) + eletrodo(360, m, 50 - 22 * Math.min(1, g / 6)) + colher('#868e96', 1) + `<clipPath id="agua"><path d="M560 335h160v170H560z"/></clipPath><g clip-path="url(#agua)">${colher(m.cor, f, Math.min(6, g * 1.2))}</g>`;
  if (t > 0) s += Array.from({ length: 10 }, (_, k) => { const q = (t * 0.1 * e.i * 0.5 + k / 10) % 1; return `<circle cx="${(395 + q * 210).toFixed(1)}" cy="${360 + ((k * 37) % 110)}" r="9" fill="${m.cor}" stroke="#14182b" stroke-width="2"/><path d="M${(391 + q * 210).toFixed(1)} ${360 + ((k * 37) % 110)}h8m-4-4v8" stroke="#14182b" stroke-width="2"/>`; }).join('');
  s += `<path d="M360 225V110H640V225" fill="none" stroke="#343a40" stroke-width="7" stroke-linejoin="round"/>${eletrons([[360, 225], [360, 110], [640, 110], [640, 225]], t * e.i * 0.5, 1, 10)}<rect x="420" y="55" width="160" height="108" rx="12" fill="#c92a2a" stroke="#14182b" stroke-width="4"/>${letra('fonte', 500, 86, 20, '#fff')}${letra(`${num(e.i, 1)} A`, 500, 121, 28, '#fff')}${letra('+', 436, 152, 26, '#fff')}${letra('−', 564, 152, 26, '#fff')}`;
  s += letra(`ânodo de ${m.nome.toLowerCase()}`, 330, 256, 20, '#14182b', 'end') + letra('colher (cátodo)', 665, 256, 20, '#14182b', 'start');
  const linhas = [...(ver.has('massa') ? [`${num(t, 0)} min: ${num(g, 2)} g de ${m.nome.toLowerCase()} na colher`] : [`${num(t, 0)} min de banho`]), ...(ver.has('conta') ? [`m = i · t · M ÷ (n · 96 485) = ${num(e.i, 1)} · ${num(t * 60, 0)} · ${num(m.massa, 2)} ÷ (${m.n} · 96 485)`] : [])];
  return s + placa(150, 518, 700, 14 + linhas.length * 32) + linhas.map((l, k) => letra(l, 500, 545 + k * 30, k ? 19 : 23, k ? '#364fc7' : '#a33407')).join('');
}

/* ---------- Controles ---------- */
const nomes = METAIS.map((m) => [m.id, m.nome] as [string, string]);
const ctrlPilha = () => { const a = lista('Metal da esquerda', nomes, (x) => correr({ a: x })); const b = lista('Metal da direita', nomes, (x) => correr({ b: x })); return { nos: [a.caixa, b.caixa], atualizar() { a.definir(e.a); b.definir(e.b); } }; };
const ctrlBanho = () => {
  const m = lista('Metal do banho', nomes.filter(([id]) => ['Ni', 'Cu', 'Ag'].includes(id)), (banho) => correr({ banho }));
  const i = deslizante('Corrente', { min: 0.5, max: 5, passo: 0.5 }, (v) => `${num(v, 1)} A`, (v) => { e.i = v; palco.atualizar(); });
  const t = deslizante('Tempo', { min: 0, max: 60, passo: 5 }, (v) => `${v} min`, (v) => { r.pausar(); r.irPara(v); });
  return { nos: [m.caixa, i.caixa, t.caixa], atualizar(tempo: number) { m.definir(e.banho); i.definir(e.i); t.definir(Math.min(60, Math.round(tempo / 5) * 5)); } };
};
const [a1, a2, b1, b2] = [ctrlPilha(), ctrlPilha(), ctrlBanho(), ctrlBanho()];
palco.painel('pilha').append(...a1.nos);
palco.painel('eletrolise').append(...b1.nos, botao('Ligar a fonte', () => correr()));
const p1 = previsao({ pergunta: 'Na pilha de zinco e cobre, que metal perde elétrons e se desgasta?', opcoes: ['O zinco', 'O cobre', 'Os dois'], certa: 0, explicacao: 'O zinco tem o menor potencial de redução (−0,76 V contra +0,34 V): ele oxida, e os elétrons vão pelo fio até o cobre. A tensão é 0,34 − (−0,76) = 1,10 V.' }, () => { palco.marcar('nomes'); palco.marcar('valores'); correr({ a: 'Zn', b: 'Cu' }); });
const p2 = previsao({ pergunta: 'Com a mesma corrente e o mesmo tempo, de que metal se deposita mais massa?', opcoes: ['Cobre (Cu²⁺)', 'Prata (Ag⁺)', 'É igual'], certa: 1, explicacao: 'Cada íon Ag⁺ precisa de um só elétron, e o de cobre precisa de dois. Além disso, a prata tem massa molar maior.' }, () => { palco.marcar('massa'); e.banho = 'Ag'; e.i = 2; r.pausar(); r.irPara(30); });
palco.rodape('pilha').append(p1.caixa);
palco.rodape('eletrolise').append(p2.caixa);
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; r.pausar(); r.configurar(c === 'pilha' ? relPilha : relBanho); if (c === 'pilha' && !semMovimento()) r.tocar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Monte a pilha de maior tensão com esses metais.', explicacao: 'Magnésio e prata: 0,80 − (−2,37) = 3,17 V. São os extremos da tabela.', conferir: () => pilha(metal(e.a), metal(e.b)).ddp > 3.1, preparar: em('pilha') },
  { enunciado: 'Monte uma pilha em que o cobre seja o ânodo.', explicacao: 'O cobre só perde elétrons para um metal de potencial maior: aqui, a prata.', conferir: () => { const p = pilha(metal(e.a), metal(e.b)); return p.ddp > 0 && p.anodo.id === 'Cu'; }, preparar: em('pilha') },
  { enunciado: 'Deposite entre 1,9 g e 2,1 g de cobre na colher.', explicacao: 'Por exemplo, 2,5 A durante 40 min dão 1,98 g.', conferir: () => { const g = deposito(metal(e.banho), e.i, r.tempo); return e.banho === 'Cu' && g >= 1.9 && g <= 2.1; }, preparar: em('eletrolise') },
  { enunciado: 'Prende-se zinco no casco de um navio de ferro porque o zinco…', opcoes: ['é mais pesado', 'oxida no lugar do ferro', 'não reage com nada'], certa: 1, explicacao: 'O zinco tem potencial menor: ele perde elétrons primeiro e protege o ferro. É o metal de sacrifício.', preparar: em('pilha', { a: 'Zn', b: 'Fe' }) },
  { enunciado: 'Na eletrólise, a energia…', opcoes: ['elétrica provoca a reação', 'química vira elétrica', 'não participa'], certa: 0, explicacao: 'É o contrário da pilha: a fonte força uma reação que não aconteceria sozinha.', preparar: em('eletrolise') },
]));
palco.painel('desafio').append(trilha.caixa, ...a2.nos, ...b2.nos);

function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena: Cena = tela === 'desafio' ? bancada : tela;
  fundo.innerHTML = cena === 'pilha' ? cenaPilha(tempo, mostrar) : cenaBanho(Math.min(60, tempo), mostrar);
  for (const c of [a1, a2]) c.atualizar();
  for (const c of [b1, b2]) c.atualizar(tempo);
  a2.nos.forEach((n) => (n.hidden = bancada !== 'pilha'));
  b2.nos.forEach((n) => (n.hidden = bancada !== 'eletrolise'));
}
palco.iniciar();
if (!semMovimento()) r.tocar();
