/** Osmose (Ensino Médio): células em soluções e tubo com membrana semipermeável. */
import { svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, numero as num, placa } from '../laboratorio';
import { lista, previsao } from '../mat8/ui';
import { estadoHemacia, estadoVegetal, hemacia, meio, RUPTURA, tubo, vegetal } from './calculos';
import './estilo.css';

type Cena = 'celulas' | 'tubo';
type Tela = Cena | 'desafio';
const inicial = () => ({ c: 0.9, e1: 1, e2: 3 });
let e = inicial();
let aba: Tela = 'celulas';
let bancada: Cena = 'celulas';
const cenaAtual = (): Cena => (aba === 'desafio' ? bancada : aba);
const relogio = { duracao: 10, porSegundo: 1, passo: 0.25 };
const ver: Array<[string, string]> = [['agua', 'Movimento da água'], ['volumes', 'Volume das células'], ['nomes', 'Nomes das partes']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'osmose.html',
  titulo: 'Osmose',
  descricao: 'Células animal e vegetal mergulhadas em água com sal, e tubo com membrana',
  roteiro: {
    objetivo: 'Explicar a osmose como a passagem de água para o lado mais concentrado e prever o que acontece com células animais e vegetais.',
    perguntas: ['Por que o soro na veia tem 0,9% de sal, e não é água pura?', 'Por que a célula vegetal não estoura?', 'O que acontece com a alface temperada com sal?', 'Por que beber água do mar desidrata?'],
    atividade: 'A turma corta palitos de batata do mesmo tamanho e deixa meia hora em água pura, água com um pouco de sal e água com muito sal. Mede, dobra os palitos e compara com a tela. O volume das células é calculado por um modelo simples; na célula real, bombas e poros também controlam a água.',
  },
  abas: [
    { id: 'celulas', rotulo: 'Células', relogio, mostrar: ver },
    { id: 'tubo', rotulo: 'Membrana', relogio, mostrar: [['agua', 'Movimento da água'], ['valores', 'Concentrações']] },
    { id: 'desafio', rotulo: 'Desafio', relogio, mostrar: [...ver, ['valores', 'Concentrações']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; e = inicial(); r.voltar(); if (nova === 'desafio') trilha.abrir(); r.tocar(); },
  aoReiniciar: () => { e = inicial(); bancada = 'celulas'; palco.marcar('agua'); [p1, p2].forEach((p) => p.reiniciar()); trilha.reiniciar(); if (aba === 'desafio') trilha.abrir(); r.tocar(); },
});
const r = palco.relogio;
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); r.voltar(); r.tocar(); palco.atualizar(); };
const fundo = svg('g');
palco.mundo.append(fundo);
const SOLUCOES: Array<[string, string]> = [['0', 'Água pura (0%)'], ['0.9', 'Soro fisiológico (0,9%)'], ['3', 'Água do mar (cerca de 3%)'], ['', 'Outra']];
function controles(c: Cena) {
  const s = lista('Solução', SOLUCOES, (v) => { if (v) mudar({ c: Number(v) }); });
  const k = deslizante('Sal na água', { min: 0, max: 3, passo: 0.1 }, (v) => `${num(v, 1)}%`, (v) => mudar({ c: v }));
  const a = deslizante('Sal do lado A', { min: 0.5, max: 5, passo: 0.5 }, (v) => `${num(v, 1)}%`, (v) => mudar({ e1: v }));
  const b = deslizante('Sal do lado B', { min: 0.5, max: 5, passo: 0.5 }, (v) => `${num(v, 1)}%`, (v) => mudar({ e2: v }));
  return { nos: c === 'celulas' ? [s.caixa, k.caixa] : [a.caixa, b.caixa], atualizar() { s.definir(SOLUCOES.some(([v]) => v && Number(v) === e.c) ? String(e.c) : ''); k.definir(e.c); a.definir(e.e1); b.definir(e.e2); } };
}
const cs = [controles('celulas'), controles('tubo'), controles('celulas'), controles('tubo')];
palco.painel('celulas').append(...cs[0].nos);
palco.painel('tubo').append(...cs[1].nos);
const p1 = previsao({ pergunta: 'Uma hemácia e uma célula de planta caem em água pura. O que acontece?', opcoes: ['As duas estouram', 'Só a hemácia estoura', 'As duas murcham'], certa: 1, explicacao: 'Entra água nas duas. A parede celular segura a célula vegetal; a hemácia só tem a membrana.' }, () => mudar({ c: 0 }), 'Pôr em água pura');
const p2 = previsao({ pergunta: 'O lado A tem 1% de sal e o B tem 3%. Só a água atravessa. O nível sobe…', opcoes: ['no lado A', 'no lado B', 'em nenhum'], certa: 1, explicacao: 'A água passa para o lado mais concentrado, até as concentrações se igualarem.' }, () => mudar({ e1: 1, e2: 3 }), 'Esperar');
palco.rodape('celulas').append(p1.caixa);
palco.rodape('tubo').append(p2.caixa);
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; r.voltar(); r.tocar(); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Escolha a solução que pode ir na veia sem mudar as hemácias.', explicacao: 'O soro fisiológico, com 0,9% de sal, é isotônico em relação ao sangue.', conferir: () => Math.abs(e.c - 0.9) < 0.01, preparar: em('celulas', { c: 2 }) },
  { enunciado: 'Faça a hemácia inchar sem estourar.', explicacao: 'Uma solução um pouco menos salgada que o soro faz entrar só um pouco de água.', conferir: () => hemacia(e.c) > 1.05 && hemacia(e.c) <= RUPTURA, preparar: em('celulas') },
  { enunciado: 'Faça a célula vegetal sofrer plasmólise: a membrana deve se soltar da parede.', explicacao: 'Em meio hipertônico, a água sai do vacúolo e o conteúdo encolhe.', conferir: () => vegetal(e.c) < 0.8, preparar: em('celulas') },
  { enunciado: 'Ajuste os lados para que o nível não mude.', explicacao: 'Com concentrações iguais, passa a mesma quantidade de água para os dois lados.', conferir: () => e.e1 === e.e2, preparar: em('tubo') },
  { enunciado: 'A alface murcha depois de temperada com sal porque…', opcoes: ['o sal entra nas folhas', 'a água sai das células', 'o sal queima a folha'], certa: 1, explicacao: 'O tempero é hipertônico: a água sai das células por osmose.', preparar: em('celulas', { c: 3 }) },
]));
palco.painel('desafio').append(trilha.caixa, ...cs[2].nos, ...cs[3].nos);

const gota = (x: number, y: number, k = 1, op = 1) => `<path d="M0-13Q12 4 0 9Q-12 4 0-13z" fill="#1c7ed6" stroke="#fff" stroke-width="2" opacity="${op.toFixed(2)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})"/>`;
/** Gotas que entram (`sentido` 1) ou saem (−1) da célula. */
function fluxo(cx: number, cy: number, raio: number, forca: number, t: number) {
  if (Math.abs(forca) < 0.02) return [0, 1, 2, 3, 4, 5].map((i) => { const f = (t * 0.6 + i / 6) % 1; const d = (i % 2 ? 1 : -1) * (f - 0.5) * 70; const a = (i * Math.PI) / 3; return gota(cx + (raio + d) * Math.cos(a), cy + (raio + d) * Math.sin(a), 0.9, 1 - Math.abs(f - 0.5) * 1.6); }).join('');
  const n = Math.round(6 + Math.min(8, Math.abs(forca) * 12));
  return Array.from({ length: n }, (_, i) => { const f = (t * 0.7 + i * 0.618) % 1; const d = (forca > 0 ? 1 : -1) * (0.5 - f) * 110; const a = (i / n) * 2 * Math.PI; return gota(cx + (raio + d) * Math.cos(a), cy + (raio + d) * Math.sin(a), 1, 1 - Math.abs(f - 0.5) * 1.4); }).join('');
}
function cenaCelulas(t: number, ver: ReadonlySet<string>) {
  const chega = 1 - Math.exp(-t / 1.8);
  const [vh, vv] = [1 + (hemacia(e.c) - 1) * chega, 1 + (vegetal(e.c) - 1) * chega];
  const rompeu = vh > RUPTURA;
  const sal = Array.from({ length: Math.round(e.c * 42) }, (_, i) => `<rect x="${(i * 173.3) % 1000}" y="${86 + ((i * 97.7) % 400)}" width="8" height="8" fill="#fff" stroke="#868e96" stroke-width="2" transform="rotate(${i * 20} ${(i * 173.3) % 1000} ${86 + ((i * 97.7) % 400)})"/>`).join('');
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#bfe3f7"/>${sal}`;
  const [xh, xv, y] = [310, 690, 270];
  const R = 92 * Math.cbrt(vh);
  if (rompeu) s += `<path d="M${xh - 112} ${y - 34}Q${xh - 90} ${y - 112} ${xh - 8} ${y - 116}M${xh + 34} ${y - 112}Q${xh + 116} ${y - 80} ${xh + 112} ${y + 8}M${xh + 96} ${y + 62}Q${xh + 30} ${y + 126} ${xh - 52} ${y + 102}M${xh - 92} ${y + 72}Q${xh - 116} ${y + 40} ${xh - 116} ${y + 4}" fill="none" stroke="#a51111" stroke-width="9" stroke-linecap="round"/>${Array.from({ length: 34 }, (_, i) => { const a = i * 2.4; const d = (28 + ((i * 31) % 100)) * Math.min(1.5, 0.6 + t * 0.12); return `<circle cx="${xh + d * Math.cos(a)}" cy="${y + d * Math.sin(a)}" r="7" fill="#e03131" opacity=".75"/>`; }).join('')}`;
  else if (vh < 0.9) {
    // Hemácia murcha: contorno com pontas.
    const p = Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * 2 * Math.PI; const q = R * (1 + (0.95 - vh) * 0.34 * Math.cos(a * 12)); return `${(xh + q * Math.cos(a)).toFixed(1)} ${(y + q * Math.sin(a)).toFixed(1)}`; });
    s += `<path d="M${p.join('L')}z" fill="#e03131" stroke="#a51111" stroke-width="6" stroke-linejoin="round"/><circle cx="${xh}" cy="${y}" r="${R * 0.42}" fill="#a51111" opacity=".35"/>`;
  } else s += `<circle cx="${xh}" cy="${y}" r="${R}" fill="#e03131" stroke="#a51111" stroke-width="7"/><circle cx="${xh}" cy="${y}" r="${R * Math.max(0.05, 0.5 - (vh - 1) * 0.7)}" fill="#a51111" opacity=".3"/>`;
  // Célula vegetal: a parede quase não muda; o conteúdo encolhe dentro dela.
  const k = Math.min(1, Math.sqrt(vv));
  const folga = vv > 1 ? (vv - 1) * 70 : 0;
  const [l, h] = [264, 216];
  s += `<path d="M${xv - l / 2} ${y - h / 2}Q${xv} ${y - h / 2 - folga * 2} ${xv + l / 2} ${y - h / 2}Q${xv + l / 2 + folga * 2} ${y} ${xv + l / 2} ${y + h / 2}Q${xv} ${y + h / 2 + folga * 2} ${xv - l / 2} ${y + h / 2}Q${xv - l / 2 - folga * 2} ${y} ${xv - l / 2} ${y - h / 2}z" fill="#dff3c8" stroke="#5c940d" stroke-width="13" stroke-linejoin="round"/>`;
  const [pl, ph] = [(l - 18) * k, (h - 18) * k];
  s += `<rect x="${xv - pl / 2}" y="${y - ph / 2}" width="${pl}" height="${ph}" rx="${14 + (1 - k) * 170}" fill="#a9e34b" stroke="#2b8a3e" stroke-width="5"/><rect x="${xv - pl * 0.3}" y="${y - ph * 0.33}" width="${pl * 0.68}" height="${ph * 0.66}" rx="26" fill="#74c0fc" stroke="#1c7ed6" stroke-width="4"/><circle cx="${xv - pl * 0.39}" cy="${y - ph * 0.26}" r="${17 * k}" fill="#7048e8" stroke="#3b1fa3" stroke-width="3"/>${[[-0.4, 0.2], [-0.12, 0.42], [0.2, 0.42], [0.02, -0.42], [0.3, -0.42]].map(([a, b]) => `<ellipse cx="${xv + a * pl}" cy="${y + b * ph}" rx="${15 * k}" ry="${8 * k}" fill="#2f9e44" stroke="#14532d" stroke-width="2"/>`).join('')}`;
  const passando = 1 - chega;
  if (ver.has('agua')) s += (rompeu ? '' : fluxo(xh, y, R, meio(e.c) === 'isotônico' ? 0 : (hemacia(e.c) - 1) * passando + (hemacia(e.c) > 1 ? 0.03 : -0.03), t)) + fluxo(xv, y, 112, meio(e.c) === 'isotônico' ? 0 : (e.c < 0.9 ? 0.5 : vegetal(e.c) - 1) * passando + (e.c < 0.9 ? 0.03 : -0.03), t);
  if (ver.has('nomes')) s += placa(576, 408, 266, 34) + letra('parede, membrana e vacúolo', 709, 432, 18, '#2b5c0a') + placa(206, 408, 208, 34) + letra('só a membrana', 310, 432, 18, '#a51111');
  s += placa(140, 14, 720, 48) + letra(`Meio ${meio(e.c)}: ${num(e.c, 1)}% de sal (dentro da célula: 0,9%)`, 500, 46, 22, '#364fc7');
  s += placa(140, 470, 352, ver.has('volumes') ? 112 : 76) + letra('Hemácia', 316, 500, 21, '#a51111') + letra(estadoHemacia(e.c), 316, 530, 19) + placa(508, 470, 352, ver.has('volumes') ? 112 : 76) + letra('Célula vegetal', 684, 500, 21, '#2b5c0a') + letra(estadoVegetal(e.c), 684, 530, 17.5);
  if (ver.has('volumes')) s += letra(rompeu ? 'volume: passou do limite' : `volume: ${num(vh * 100, 0)}%`, 316, 566, 20, '#364fc7') + letra(`volume: ${num(vv * 100, 0)}%`, 684, 566, 20, '#364fc7');
  return s;
}
function cenaTubo(t: number, ver: ReadonlySet<string>) {
  const q = tubo(e.e1, e.e2, t);
  const BASE = 500;
  const y = (v: number) => BASE - 30 - v * 170;
  const [xa, xb, l] = [230, 510, 260];
  const forte = (c: number) => `rgb(${Math.round(190 - c * 24)},${Math.round(226 - c * 16)},${Math.round(247 - c * 6)})`;
  const lado = (x: number, v: number, c: number, n: number, s0: number) => `<rect x="${x}" y="${y(v)}" width="${l}" height="${BASE - y(v)}" fill="${forte(c)}"/>${Array.from({ length: Math.round(n * 12) }, (_, i) => { const h = BASE - y(v) - 26; const px = x + 14 + ((i * 61.8 + s0 + 8 * Math.sin(t + i)) % (l - 34)); const py = BASE - 16 - (((i * 38.2) % 100) / 100) * h; return `<rect x="${px}" y="${py}" width="11" height="11" fill="#fff" stroke="#495057" stroke-width="2.500"/>`; }).join('')}<path d="M${x} ${y(v)}h${l}" stroke="#1864ab" stroke-width="3"/>`;
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3ecf7"/>` + lado(xa, q.v1, q.c1, e.e1, 0) + lado(xb, q.v2, q.c2, e.e2, 13);
  s += `<path d="M${xa - 5} 96V${BASE + 5}H${xb + l + 5}V96" fill="none" stroke="#5c7c99" stroke-width="11" stroke-linejoin="round"/><path d="M500 86V${BASE}" stroke="#e8590c" stroke-width="12" stroke-dasharray="16 9"/><path d="M${xa - 20} ${y(1)}H${xb + l + 20}" stroke="#868e96" stroke-width="3" stroke-dasharray="7 7"/>`;
  if (ver.has('agua')) {
    const saldo = (e.e2 / (e.e1 + e.e2) - 0.5) * Math.exp(-t / 2.5);
    for (let i = 0; i < 10; i++) { const f = (t * 0.5 + i * 0.618) % 1; const dir = i / 10 < 0.5 + saldo * 2 ? 1 : -1; s += gota(500 + dir * (f - 0.5) * 130, BASE - 40 - ((i * 53) % 210), 1.1, 1 - Math.abs(f - 0.5) * 1.5); }
  }
  s += placa(140, 14, 720, 48) + letra(e.e1 === e.e2 ? 'Concentrações iguais: o nível não muda' : `A água passa mais para o lado ${e.e2 > e.e1 ? 'B' : 'A'}, que é mais concentrado`, 500, 46, 22, '#364fc7');
  s += letra('A', 180, 300, 40) + letra('B', 822, 300, 40);
  s += placa(140, 522, 720, 62) + (ver.has('valores') ? letra(`A: ${num(q.c1, 2)}% em ${num(q.v1 * 100, 0)} mL`, 320, 561, 21) + letra(`B: ${num(q.c2, 2)}% em ${num(q.v2 * 100, 0)} mL`, 680, 561, 21) : letra('A membrana (laranja) deixa passar a água, mas não o sal.', 500, 561, 21));
  return s;
}
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const c = cenaAtual();
  fundo.innerHTML = c === 'celulas' ? cenaCelulas(tempo, mostrar) : cenaTubo(tempo, mostrar);
  cs.forEach((x) => x.atualizar());
  cs[2].nos.forEach((n) => (n.hidden = bancada !== 'celulas'));
  cs[3].nos.forEach((n) => (n.hidden = bancada !== 'tubo'));
}
palco.marcar('agua');
palco.iniciar();
