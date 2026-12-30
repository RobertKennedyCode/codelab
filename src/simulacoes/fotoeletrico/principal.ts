/** Efeito fotoelétrico (Ensino Médio): fótons, função trabalho e potencial de corte. */
import { svg } from '../../base/dom';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { grafico, letra, numero as num, placa } from '../laboratorio';
import { lista, previsao } from '../mat8/ui';
import { cinetica, corDaLuz, corrente, faixa, foton, frequencia, HC, limiar, METAIS } from './calculos';
import './estilo.css';

type Cena = 'luz' | 'grafico';
type Tela = Cena | 'desafio';
const inicial = () => ({ metal: 'sodio' as string, nm: 420, luz: 60, u: 0 });
let e = inicial();
let aba: Tela = 'luz';
const metal = () => METAIS.find((m) => m.id === e.metal)!;
const relogio = { duracao: 600, porSegundo: 1, passo: 0.25 };
const ver: Array<[string, string]> = [['energia', 'Conta de energia'], ['fotons', 'Fótons'], ['corrente', 'Corrente × tensão']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'fotoeletrico.html',
  titulo: 'Efeito fotoelétrico',
  descricao: 'Luz batendo em uma placa de metal dentro de um tubo de vidro sem ar',
  roteiro: {
    objetivo: 'Entender que a luz entrega energia em pacotes (fótons) e que a cor, e não a intensidade, decide se os elétrons saem do metal.',
    perguntas: ['Luz vermelha muito forte arranca elétrons do sódio?', 'O que muda quando aumento a intensidade? E quando mudo a cor?', 'Por que uma tensão contrária consegue zerar a corrente?', 'Onde esse efeito é usado hoje?'],
    atividade: 'Para cada metal, os grupos procuram o maior comprimento de onda que ainda arranca elétrons e calculam a função trabalho com E = 1240 ÷ λ. Depois comparam com a tabela. Fale da explicação de Einstein, de 1905, e dos painéis solares e sensores de porta. As funções trabalho são valores aproximados e a velocidade dos elétrons está em câmera lentíssima.',
  },
  abas: [
    { id: 'luz', rotulo: 'Luz no metal', relogio, mostrar: ver },
    { id: 'grafico', rotulo: 'Energia × frequência' },
    { id: 'desafio', rotulo: 'Desafio', relogio, mostrar: ver },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; e = inicial(); if (nova === 'desafio') trilha.abrir(); },
  aoReiniciar: () => { e = inicial(); palco.marcar('energia'); [p1, p2].forEach((p) => p.reiniciar()); trilha.reiniciar(); if (aba === 'desafio') trilha.abrir(); },
});
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const fundo = svg('g');
palco.mundo.append(fundo);

function controles(tudo: boolean) {
  const m = lista('Metal da placa', METAIS.map((x) => [x.id, x.nome] as [string, string]), (v) => mudar({ metal: v }));
  const nm = deslizante('Comprimento de onda', { min: 200, max: 800, passo: 10 }, (v) => `${v} nm (${faixa(v)})`, (v) => mudar({ nm: v }));
  const luz = deslizante('Intensidade da luz', { min: 0, max: 100, passo: 10 }, (v) => `${v}%`, (v) => mudar({ luz: v }));
  const u = deslizante('Tensão da pilha', { min: -4, max: 4, passo: 0.1 }, (v) => `${num(v, 1)} V`, (v) => mudar({ u: v }));
  return { nos: tudo ? [m.caixa, nm.caixa, luz.caixa, u.caixa] : [m.caixa, nm.caixa], atualizar() { m.definir(e.metal); nm.definir(e.nm); luz.definir(e.luz); u.definir(e.u); } };
}
const cs = [controles(true), controles(false), controles(true)];
palco.painel('luz').append(...cs[0].nos);
palco.painel('grafico').append(...cs[1].nos);
const p1 = previsao({ pergunta: 'A luz vermelha fraca não arranca elétrons do sódio. E se ela ficar 10 vezes mais forte?', opcoes: ['Arranca poucos elétrons', 'Arranca muitos elétrons', 'Continua sem arrancar nenhum'], certa: 2, explicacao: 'Luz mais forte tem mais fótons, mas cada um continua com pouca energia. Um fóton sozinho precisa vencer a função trabalho.' }, () => mudar({ metal: 'sodio', nm: 680, luz: 100, u: 0 }), 'Ligar a luz forte');
const p2 = previsao({ pergunta: 'No gráfico, as retas dos vários metais têm…', opcoes: ['a mesma inclinação', 'inclinações diferentes'], certa: 0, explicacao: 'A inclinação é a constante de Planck, a mesma para todos. O metal só muda o ponto em que a reta começa.' });
palco.rodape('luz').append(p1.caixa);
palco.rodape('grafico').append(p2.caixa);
const em = (parte: Partial<typeof e>) => () => { e = { ...inicial(), ...parte }; palco.atualizar(); };
const I = () => corrente(e.luz, e.nm, metal().w, e.u);
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'O zinco não solta elétrons com luz visível. Ache uma luz que funcione.', explicacao: 'O zinco pede 4,3 eV. Só o ultravioleta, com λ menor que 288 nm, tem fótons assim.', conferir: () => e.metal === 'zinco' && I() > 0, preparar: em({ metal: 'zinco', nm: 450 }) },
  { enunciado: 'Dobre a corrente sem mudar a cor da luz nem a pilha.', explicacao: 'O dobro da intensidade tem o dobro de fótons, e sai o dobro de elétrons.', conferir: () => e.nm === 400 && e.u === 0 && e.luz === 80 && e.metal === 'sodio', preparar: em({ nm: 400, luz: 40 }) },
  { enunciado: 'Com luz de 300 nm no césio, use a pilha para zerar a corrente, com a menor tensão contrária que der.', explicacao: 'K = 4,13 − 2,1 ≈ 2,03 eV. O potencial de corte é de cerca de −2,1 V.', conferir: () => e.metal === 'cesio' && e.nm === 300 && e.luz > 0 && Math.abs(e.u + 2.1) < 0.01, preparar: em({ metal: 'cesio', nm: 300 }) },
  { enunciado: 'Qual luz tem fótons com mais energia?', opcoes: ['Vermelha', 'Verde', 'Ultravioleta'], certa: 2, explicacao: 'E = h · f: quanto maior a frequência (menor o comprimento de onda), maior a energia.', preparar: em({}) },
  { enunciado: 'Deixe os elétrons do sódio saírem com energia cinética entre 1,9 e 2,1 eV.', explicacao: 'O fóton precisa ter 2,3 + 2 = 4,3 eV: λ ≈ 1240 ÷ 4,3 ≈ 288 nm.', conferir: () => e.metal === 'sodio' && cinetica(e.nm, 2.3) >= 1.9 && cinetica(e.nm, 2.3) <= 2.1, preparar: em({ nm: 500 }) },
]));
palco.painel('desafio').append(trilha.caixa, ...cs[2].nos);

const [PLACA, COLETOR] = [232, 768];
const CONTAS = Array.from({ length: 24 }, (_, i) => ({ f: ((i * 0.618) % 1), y: 158 + ((i * 47) % 150), q: 1 - ((i * 0.38) % 1) * 0.92 }));
/** Posição do elétron `s` segundos depois de sair, com a força da pilha; null se já chegou ou voltou. */
function eletron(s: number, k: number, u: number) {
  const L = COLETOR - PLACA - 16;
  const v0 = 190 * Math.sqrt(k);
  const a = (u * 190 * 190) / (2 * L);
  const x = v0 * s + (a * s * s) / 2;
  return x < 0 || x > L ? null : x;
}
function cenaLuz(t: number, ver: ReadonlySet<string>) {
  const w = metal().w;
  const K = cinetica(e.nm, w);
  const cor = corDaLuz(e.nm);
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#1b2140"/><path d="M430 62L${PLACA + 6} 140V324L560 62z" fill="${cor}" opacity="${0.06 + e.luz / 180}"/><g transform="translate(495 62) rotate(35)"><rect x="-60" y="-34" width="120" height="50" rx="10" fill="#495057" stroke="#fff" stroke-width="3"/><rect x="-52" y="12" width="104" height="10" fill="${cor}"/></g>`;
  if (ver.has('fotons')) for (let i = 0; i < Math.round(e.luz / 5); i++) {
    const f = (t * 0.7 + i * 0.618) % 1;
    const alvo = 150 + ((i * 53) % 166);
    const [x, y] = [470 + (PLACA + 8 - 470) * f, 84 + (alvo - 84) * f];
    const g = (Math.atan2(alvo - 84, PLACA + 8 - 470) * 180) / Math.PI;
    // A ondinha é mais apertada quando a frequência é maior.
    const p = e.nm / 40;
    s += `<path d="M-16 0${Array.from({ length: 17 }, (_, j) => `L${-16 + j * 2} ${(6 * Math.sin((j * 2 * Math.PI * 2) / p)).toFixed(1)}`).join('')}" fill="none" stroke="#fff" stroke-width="2.500" transform="translate(${x} ${y}) rotate(${g})"/>`;
  }
  s += `<rect x="170" y="118" width="660" height="230" rx="108" fill="#a5d8ff" fill-opacity=".12" stroke="#a5d8ff" stroke-width="4"/><rect x="${PLACA - 18}" y="140" width="22" height="186" rx="4" fill="${metal().cor}" stroke="#fff" stroke-width="3"/><rect x="${COLETOR - 4}" y="140" width="18" height="186" rx="4" fill="#adb5bd" stroke="#fff" stroke-width="3"/>${letra(metal().nome, PLACA + 14, 340, 18, '#fff', 'start')}`;
  if (K > 0) CONTAS.slice(0, Math.round((e.luz / 100) * 24)).forEach(({ f, y, q }) => {
    const vida = 4;
    const x = eletron(((t / vida + f) % 1) * vida * 1.6, K * q, e.u);
    if (x !== null) s += `<circle cx="${PLACA + 10 + x}" cy="${y}" r="8" fill="#4dabf7" stroke="#fff" stroke-width="2"/><path d="M${PLACA + 6 + x} ${y}h8" stroke="#fff" stroke-width="2.500"/>`;
  });
  const i = I();
  s += `<path d="M${PLACA - 7} 326V396H436M564 396H${COLETOR + 5}V326" fill="none" stroke="#e9ecef" stroke-width="5"/>${placa(436, 366, 128, 60)}${letra(`${num(i, 0)} µA`, 500, 404, 25, i ? '#1b6b2c' : '#a51111')}${letra('corrente', 500, 420, 14, '#495057')}${placa(604, 366, 116, 60)}${letra(`${num(e.u, 1)} V`, 662, 404, 23)}${letra('pilha', 662, 420, 14, '#495057')}`;
  s += placa(140, 10, 270, 46) + letra(K > 0 ? 'Os elétrons saem do metal' : 'Nenhum elétron sai', 275, 40, 20, K > 0 ? '#1b6b2c' : '#a51111');
  if (ver.has('energia')) {
    const esc = 34;
    const E = foton(e.nm);
    s += placa(140, 440, 350, 146) + `<rect x="156" y="456" width="${E * esc}" height="26" fill="${cor}" stroke="#14182b" stroke-width="2"/><rect x="156" y="490" width="${w * esc}" height="26" fill="${metal().cor}" stroke="#14182b" stroke-width="2"/>${K > 0 ? `<rect x="${156 + w * esc}" y="490" width="${K * esc}" height="26" fill="#4dabf7" stroke="#14182b" stroke-width="2"/>` : ''}${letra(`fóton: ${num(E, 2)} eV`, 156, 542, 18, '#14182b', 'start')}${letra(`metal pede ${num(w, 1)} eV`, 474, 542, 18, '#14182b', 'end')}${letra(K > 0 ? `sobra para o movimento: ${num(K, 2)} eV` : 'falta energia', 315, 570, 18, '#1864ab')}`;
  }
  if (ver.has('corrente')) {
    const g = grafico(502, 440, 358, 146, { x: [-4, 4], y: [0, 105], nomeX: 'tensão (V)', nomeY: 'corrente' });
    s += g.quadro + `<path d="M${g.X(0)} ${g.Y(0)}V${g.Y(100)}" stroke="#adb5bd" stroke-width="2"/>` + g.linha(Array.from({ length: 81 }, (_, j) => -4 + j / 10).map((u) => [u, corrente(e.luz, e.nm, w, u)] as const), '#e8590c') + `<circle cx="${g.X(e.u)}" cy="${g.Y(i)}" r="8" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>`;
  }
  return s;
}
function cenaGrafico() {
  const g = grafico(140, 76, 720, 500, { x: [0, 16], y: [-5, 5], nomeX: 'frequência (10¹⁴ Hz)', nomeY: 'energia cinética máxima (eV)', marcasX: [0, 4, 8, 12, 16].map((v) => [v, String(v)]), marcasY: [-4, -2, 0, 2, 4].map((v) => [v, num(v)]) });
  const h = HC / 2997.92;
  const f = frequencia(e.nm);
  let s = `<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e3ecf7"/>` + g.quadro + `<rect x="${g.X(4)}" y="${g.Y(0) - 7}" width="${g.X(7.9) - g.X(4)}" height="14" fill="url(#arco)"/><defs><linearGradient id="arco"><stop offset="0" stop-color="#e03131"/><stop offset=".35" stop-color="#ffd43b"/><stop offset=".55" stop-color="#2f9e44"/><stop offset=".8" stop-color="#1c7ed6"/><stop offset="1" stop-color="#7048e8"/></linearGradient></defs>`;
  for (const m of METAIS) {
    const on = m.id === e.metal;
    const fim = Math.min(16, (5 + m.w) / h);
    s += g.linha([[m.w / h, 0], [fim, h * fim - m.w]], on ? '#e8590c' : '#adb5bd', on ? 6 : 3);
    if (on) s += g.linha([[0, -m.w], [m.w / h, 0]], '#e8590c', 3, 'stroke-dasharray="8 7"') + letra(`−${num(m.w, 1)} eV: função trabalho do ${m.nome.toLowerCase()}`, g.X(0) + 14, g.Y(-m.w) + 30, 19, '#a33407', 'start');
  }
  const K = cinetica(e.nm, metal().w);
  s += `<path d="M${g.X(f)} ${g.Y(-5)}V${g.Y(5)}" stroke="${corDaLuz(e.nm)}" stroke-width="5" opacity=".7"/><circle cx="${g.X(f)}" cy="${g.Y(K)}" r="10" fill="#ffd43b" stroke="#14182b" stroke-width="3"/>`;
  return s + placa(140, 14, 720, 48) + letra(K > 0 ? `K = h · f − W = ${num(foton(e.nm), 2)} − ${num(metal().w, 1)} = ${num(K, 2)} eV` : `Abaixo do limiar: ${metal().nome.toLowerCase()} pede λ menor que ${num(limiar(metal().w), 0)} nm`, 500, 46, 22, '#364fc7');
}
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  fundo.innerHTML = tela === 'grafico' ? cenaGrafico() : cenaLuz(tempo, mostrar);
  cs.forEach((c) => c.atualizar());
}
palco.marcar('energia');
palco.iniciar();
