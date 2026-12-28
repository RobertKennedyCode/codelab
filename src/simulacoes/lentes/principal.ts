/** Lentes e espelhos (Ensino Médio): raios principais, posição e tamanho da imagem. */
import { svg } from '../../base/dom';
import { arrastavel, deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { limitar, lista, num, previsao } from '../mat8/ui';
import { ehEspelho, foco, imagem, vergencia, type Tipo } from './calculos';
import './estilo.css';

type Cena = 'lente' | 'espelho';
type Tela = Cena | 'desafio';
const inicial = () => ({ lente: 'convergente' as Tipo, espelho: 'concavo' as Tipo, f: 10, p: 25 });
let e = inicial();
let aba: Tela = 'lente';
let bancada: Cena = 'lente';
const ver: Array<[string, string]> = [['raios', 'Raios de luz'], ['dados', 'Distância e aumento'], ['nome', 'Tipo da imagem']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'lentes-espelhos.html',
  titulo: 'Lentes e espelhos',
  descricao: 'Vela diante de uma lente ou de um espelho, com os raios que formam a imagem',
  roteiro: {
    objetivo: 'Prever a posição, o tamanho e o tipo da imagem em lentes e espelhos esféricos, pelo desenho dos raios e pela equação dos pontos conjugados.',
    perguntas: ['Quando uma lente convergente funciona como lupa?', 'Por que a imagem no projetor precisa ser real?', 'Por que o retrovisor do lado do passageiro costuma ser convexo?', 'O que acontece com a imagem quando o objeto está no foco?'],
    atividade: 'Com uma lupa e uma vela, ou a tela de um celular em sala escura, os grupos projetam a imagem em um papel, medem as distâncias até a lente e calculam o foco com a equação. Depois comparam com a simulação. Ninguém deve olhar para o Sol através da lente nem concentrar a luz dele. O modelo é o de lentes finas e raios próximos ao eixo, sem defeitos de imagem. As medidas na vertical estão ampliadas para dar para ver.',
  },
  abas: [
    { id: 'lente', rotulo: 'Lentes', mostrar: ver },
    { id: 'espelho', rotulo: 'Espelhos', mostrar: ver },
    { id: 'desafio', rotulo: 'Desafio', mostrar: ver },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'lente';
    palco.marcar('raios');
    [p1, p2].forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const cena = (): Cena => (aba === 'desafio' ? bancada : aba);
const tipo = (): Tipo => (cena() === 'lente' ? e.lente : e.espelho);
const S = 8.4; // pixels por centímetro, na horizontal
const Y = 300;
const H = 78; // altura do objeto na tela
const cx = () => (cena() === 'lente' ? 500 : 620);
const mover = (p: number) => mudar({ p: limitar(Math.round(p), 2, 40) });
const fundo = svg('g');
const alca = svg('g', {}, svg('circle', { r: 13, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4 }), svg('circle', { class: 'pega', r: 30 }));
palco.mundo.append(fundo, alca);
const rotular = arrastavel(palco.cena, alca, { rotulo: 'Objeto', aoArrastar: (q) => mover((cx() - q.x) / S), aoMover: (dx, dy) => mover(e.p - dx + dy) });

/** Vela com a base no eixo; `h` negativo vira de cabeça para baixo. */
const vela = (x: number, h: number, op = 1) => `<g transform="translate(${x.toFixed(1)} ${Y}) scale(${(Math.abs(h) / H).toFixed(3)} ${(h / H).toFixed(3)})" opacity="${op}"><rect x="-11" y="-50" width="22" height="50" fill="#74c0fc" stroke="#14182b" stroke-width="3"/><path d="M0-50v-6" stroke="#14182b" stroke-width="3"/><path d="M0-${H}q13 15 0 24q-13-9 0-24z" fill="#ff922b" stroke="#c2410c" stroke-width="2"/></g>`;
function aparelho(t: Tipo, x: number) {
  const [a, b] = [Y - 190, Y + 190];
  if (t === 'convergente') return `<path d="M${x} ${a}Q${x + 38} ${Y} ${x} ${b}Q${x - 38} ${Y} ${x} ${a}z" fill="#a5d8ff" fill-opacity=".6" stroke="#1864ab" stroke-width="4"/>`;
  if (t === 'divergente') return `<path d="M${x - 24} ${a}H${x + 24}Q${x} ${Y} ${x + 24} ${b}H${x - 24}Q${x} ${Y} ${x - 24} ${a}z" fill="#a5d8ff" fill-opacity=".6" stroke="#1864ab" stroke-width="4"/>`;
  const c = t === 'concavo' ? 34 : t === 'convexo' ? -34 : 0;
  const arco = `M${x - c} ${a}Q${x + c} ${Y} ${x - c} ${b}`;
  const riscos = Array.from({ length: 15 }, (_, i) => { const f = i / 14; const xx = x - c + 4 * c * f * (1 - f); return `M${xx} ${a + 380 * f}l14 12`; }).join('');
  return `<path d="${riscos}" stroke="#868e96" stroke-width="3"/><path d="${arco}" fill="none" stroke="#1864ab" stroke-width="8" stroke-linecap="round"/>`;
}
const EX: Record<Tipo, string> = { convergente: 'como na lupa e na câmera', divergente: 'como nos óculos de míope', concavo: 'como no espelho de maquiagem', convexo: 'como no retrovisor de motos', plano: 'como no espelho do banheiro' };
function desenharCena(ver: ReadonlySet<string>) {
  const t = tipo();
  const x0 = cx();
  const im = imagem(t, e.f, e.p);
  const F = foco(t, e.f);
  const lado = ehEspelho(t) ? -1 : 1; // para onde a luz segue depois do aparelho
  const xo = x0 - e.p * S;
  const xi = x0 + lado * im.d * S;
  const hi = im.aumento * H; // altura da imagem, positiva para cima
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#eef4fb"/><path d="M-2000 ${Y}H3000" stroke="#495057" stroke-width="3"/>`;
  if (ehEspelho(t)) s += `<rect x="${x0 + 6}" y="-2000" width="3000" height="5000" fill="#dee2e6" opacity=".55"/>`;
  if (Number.isFinite(F)) s += (ehEspelho(t) ? [[Math.sign(F) * -1, 'F'], [Math.sign(F) * -2, 'C']] : [[-1, 'F'], [1, 'F'], [-2, '2F'], [2, '2F']]).map(([k, n]) => { const x = x0 + Number(k) * e.f * S; return `<circle cx="${x}" cy="${Y}" r="6" fill="#c92a2a"/>${letra(String(n), x, Y + 30, 20, '#c92a2a')}`; }).join('');
  if (ver.has('raios')) {
    // Alturas em que os três raios principais cruzam o aparelho.
    const alturas: Array<[number, string]> = [[H, '#e8590c'], [0, '#2b8a3e']];
    if (Number.isFinite(hi) && Math.abs(hi) < 190 && Number.isFinite(F)) alturas.push([hi, '#7048e8']);
    for (const [h, cor] of alturas) {
      s += `<path d="M${xo} ${Y - H}L${x0} ${Y - h}" stroke="${cor}" stroke-width="4"/>`;
      // Direção de saída: passa pela imagem (ou parece vir dela).
      let [dx, dy] = Number.isFinite(im.d) ? [lado * im.d * S, h - hi] : [lado * e.p * S, H];
      if (im.d < 0) [dx, dy] = [-dx, -dy];
      const k = 900 / Math.abs(dx);
      s += `<path d="M${x0} ${Y - h}l${dx * k} ${dy * k}" stroke="${cor}" stroke-width="4"/>`;
      if (im.d < 0) s += `<path d="M${x0} ${Y - h}L${xi} ${Y - hi}" stroke="${cor}" stroke-width="3" stroke-dasharray="7 7" opacity=".75"/>`;
    }
  }
  s += aparelho(t, x0) + vela(xo, H);
  if (Number.isFinite(im.d) && Math.abs(hi) < 1500) s += vela(xi, hi, im.real ? 0.85 : 0.5);
  s += placa(140, 14, 720, 48) + letra(`${{ convergente: 'Lente convergente', divergente: 'Lente divergente', concavo: 'Espelho côncavo', convexo: 'Espelho convexo', plano: 'Espelho plano' }[t]}, ${EX[t]}`, 500, 46, 22);
  const linhas: Array<[string, string]> = [];
  if (ver.has('dados')) linhas.push([Number.isFinite(im.d) ? `imagem a ${num(Math.abs(im.d), 1)} cm (p' = ${num(im.d, 1).replace('-', '−')}) · aumento ${num(im.aumento, 2).replace('-', '−')}` : 'os raios saem paralelos: a imagem não se forma', '#364fc7']);
  if (ver.has('nome') && Number.isFinite(im.d)) { const g = Math.abs(im.aumento); linhas.push([`${im.real ? 'real' : 'virtual'}, ${im.direita ? 'direita' : 'invertida'} e ${Math.abs(g - 1) < 1e-6 ? 'do mesmo tamanho' : g > 1 ? 'maior' : 'menor'}`, '#a33407']); }
  return s + (linhas.length ? placa(170, 582 - linhas.length * 32 - 12, 660, linhas.length * 32 + 12) + linhas.map(([l, c], i) => letra(l, 500, 582 - linhas.length * 32 + 15 + i * 32, 21, c)).join('') : '');
}

/* ---------- Controles ---------- */
const TIPOS = { lente: [['convergente', 'Convergente'], ['divergente', 'Divergente']], espelho: [['concavo', 'Côncavo'], ['convexo', 'Convexo'], ['plano', 'Plano']] } as Record<Cena, Array<[Tipo, string]>>;
const controles = (c: Cena) => {
  const t = lista(c === 'lente' ? 'Lente' : 'Espelho', TIPOS[c], (v) => mudar({ [c]: v }));
  const f = deslizante('Distância do foco', { min: 5, max: 20, passo: 5 }, (v) => `${v} cm`, (v) => mudar({ f: v }));
  const p = deslizante('Distância do objeto', { min: 2, max: 40 }, (v) => `${v} cm`, mover);
  return { nos: [t.caixa, f.caixa, p.caixa], atualizar() { t.definir(e[c]); f.definir(e.f); p.definir(e.p); f.caixa.querySelector('input')!.disabled = e[c] === 'plano'; } };
};
const [l1, l2, m1, m2] = [controles('lente'), controles('lente'), controles('espelho'), controles('espelho')];
palco.painel('lente').append(...l1.nos);
palco.painel('espelho').append(...m1.nos);
const p1 = previsao({ pergunta: 'O foco da lente convergente está a 10 cm. O objeto fica a 5 cm dela. A imagem é…', opcoes: ['invertida e menor', 'direita e maior', 'invertida e maior'], certa: 1, explicacao: 'Entre o foco e a lente, os raios saem abertos e parecem vir de uma imagem virtual, direita e, aqui, duas vezes maior. É a lupa.' }, () => { mudar({ lente: 'convergente', f: 10, p: 5 }); palco.marcar('dados'); palco.marcar('nome'); });
const p2 = previsao({ pergunta: 'O espelho convexo mostra as coisas…', opcoes: ['menores, com campo de visão maior', 'maiores', 'de cabeça para baixo'], certa: 0, explicacao: 'A imagem é sempre virtual, direita e menor. Cabe mais cena no espelho, mas os carros parecem mais longe do que estão.' }, () => { mudar({ espelho: 'convexo', f: 10, p: 20 }); palco.marcar('nome'); });
palco.rodape('lente').append(p1.caixa);
palco.rodape('espelho').append(p2.caixa);
const em = (c: Cena, parte: Partial<typeof e> = {}) => () => { bancada = c; e = { ...inicial(), ...parte }; palco.atualizar(); };
const im = () => imagem(tipo(), e.f, e.p);
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Com a lente convergente, forme uma imagem real do mesmo tamanho do objeto.', explicacao: 'O objeto fica a duas vezes a distância do foco. Com f = 10 cm, a 20 cm.', conferir: () => im().real && Math.abs(im().aumento + 1) < 1e-6, preparar: em('lente', { p: 32 }) },
  { enunciado: 'Use a lente como lupa, com aumento de exatamente 2 vezes.', explicacao: 'O objeto fica na metade da distância do foco, como 5 cm para f = 10 cm.', conferir: () => Math.abs(im().aumento - 2) < 1e-6, preparar: em('lente', { p: 25 }) },
  { enunciado: 'Com um espelho curvo, forme uma imagem direita e maior que o objeto.', explicacao: 'Só o côncavo faz isso, com o rosto entre o foco e o espelho.', conferir: () => im().direita && im().aumento > 1 + 1e-6 && ehEspelho(tipo()), preparar: em('espelho', { espelho: 'convexo', p: 20 }) },
  { enunciado: 'Um objeto está a 30 cm de uma lente convergente de foco 10 cm. A imagem se forma a…', opcoes: ['15 cm', '20 cm', '7,5 cm'], certa: 0, explicacao: '1/10 = 1/30 + 1/p\', então 1/p\' = 2/30 e p\' = 15 cm.', preparar: em('lente', { p: 25 }) },
  { enunciado: 'Uma lente de óculos tem +2 graus (dioptrias). O foco dela fica a…', opcoes: ['2 cm', '50 cm', '200 cm'], certa: 1, explicacao: `A vergência é o inverso do foco em metros: 1 ÷ 0,5 m = ${vergencia(50)} dioptrias.`, preparar: em('lente') },
]));
palco.painel('desafio').append(trilha.caixa, ...l2.nos, ...m2.nos);

function desenhar({ aba: tela, mostrar }: Quadro<Tela>) {
  aba = tela;
  fundo.innerHTML = desenharCena(mostrar);
  alca.setAttribute('transform', `translate(${cx() - e.p * S} ${Y})`);
  rotular(`Objeto a ${e.p} centímetros. Setas movem.`);
  for (const c of [l1, l2, m1, m2]) c.atualizar();
  l2.nos.forEach((n) => (n.hidden = bancada !== 'lente'));
  m2.nos.forEach((n) => (n.hidden = bancada !== 'espelho'));
}
palco.marcar('raios');
palco.iniciar();
