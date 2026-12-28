/** Ondas e radiações (9º ano): onda na corda, espectro eletromagnético e usos. */
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { comprimento, E_MAX, E_MIN, faixaDe, USOS, type Uso } from './calculos';
import { aplicacao, corda, espectro, expoenteEm, marcador, PX, X0, xEspectro, Y0 } from './desenho';
import './estilo.css';

type Tela = 'corda' | 'espectro' | 'usos' | 'desafio';
const INICIAL = { amp: 0.6, f: 1, v: 2, e: 8 };
let { amp, f, v, e } = INICIAL;
let uso: Uso['id'] = 'radio';
let aba: Tela = 'corda';
let vista: 'corda' | 'espectro' | 'usos' = 'corda';

const relogio = { duracao: 1e7, porSegundo: 1, passo: 0.1 };
const mostrarCorda: Array<[string, string]> = [['lambda', 'Comprimento de onda'], ['amplitude', 'Amplitude'], ['dados', 'f, T e v']];
const mostrarEsp: Array<[string, string]> = [['numeros', 'f e λ'], ['ficha', 'Fontes e usos']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'ondas.html',
  titulo: 'Ondas e radiações',
  descricao: 'Corda que vibra, espectro eletromagnético e aplicações das ondas',
  roteiro: {
    objetivo: 'Relacionar frequência e comprimento de onda, classificar as radiações eletromagnéticas e discutir usos e cuidados na comunicação e na saúde.',
    perguntas: [
      'A conta vermelha se desloca para a direita junto com a onda? O que a onda transporta?',
      'Se a frequência dobra e a velocidade não muda, o que acontece com λ?',
      'Por que raios X exigem proteção e ondas de rádio não?',
      'Que diferença há entre um ultrassom e uma radiografia?',
    ],
    atividade: 'Na corda, meçam λ com a fita para três frequências, meçam o período com o cronômetro e calculem v = λ·f. Depois, cada grupo pesquisa um uso das radiações e apresenta onda, fonte, benefício e cuidado. No espectro, a escala é logarítmica (cada passo multiplica a frequência) e o desenho da onda é apenas esquemático; os limites entre faixas são aproximados. Nas cenas de aplicação, tamanhos, velocidades e comprimentos de onda estão fora de escala.',
  },
  abas: [
    { id: 'corda', rotulo: 'Corda', relogio, mostrar: mostrarCorda, fita: { x: 1 / PX, y: 1 / PX, unidade: 'm' }, cronometro: (t) => `${t.toFixed(2)} s` },
    { id: 'espectro', rotulo: 'Espectro', relogio, mostrar: mostrarEsp },
    { id: 'usos', rotulo: 'Usos', relogio, mostrar: [['tipo', 'Tipo de onda'], ['modulacao', 'AM e FM (no rádio)']] },
    { id: 'desafio', rotulo: 'Desafio', relogio, mostrar: [...mostrarCorda, ...mostrarEsp] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    aba = nova;
    if (nova === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    ({ amp, f, v, e } = INICIAL);
    uso = 'radio';
    vista = 'corda';
    previsao();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { mundo } = palco;
const r = palco.relogio;

/* ---------- Peças arrastáveis ---------- */
const fundo = svg('g');
const fonte = svg('g');
fonte.innerHTML = `<rect x="-34" y="-20" width="40" height="40" rx="8" fill="#ffd43b" stroke="#14182b" stroke-width="4"/><path d="M-14-13l7 9h-14zM-14 13l7-9h-14z" fill="#14182b"/><circle class="pega" cx="-14" r="34"/>`;
const ponteiro = svg('g');
ponteiro.innerHTML = marcador;
mundo.append(fundo, fonte, ponteiro);

const limitar = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const definirAmp = (x: number) => { amp = limitar(Math.round(x * 20) / 20, 0.1, 1.2); palco.atualizar(); };
const definirE = (x: number) => { e = limitar(Math.round(x * 10) / 10, E_MIN, E_MAX); palco.atualizar(); };
const rotularFonte = arrastavel(palco.cena, fonte, {
  rotulo: 'Fonte da onda',
  aoArrastar: (p) => definirAmp(Math.abs(p.y - Y0) / PX),
  aoMover: (dx, dy) => definirAmp(amp + (dx - dy) * 0.05),
});
const rotularPonteiro = arrastavel(palco.cena, ponteiro, {
  rotulo: 'Ponteiro do espectro',
  aoArrastar: (p) => definirE(expoenteEm(p.x)),
  aoMover: (dx, dy) => definirE(e + (dx - dy) * 0.5),
});

/* ---------- Painéis ---------- */
function controlesCorda(tela: string) {
  const amplitude = deslizante('Amplitude', { min: 0.1, max: 1.2, passo: 0.05 }, (x) => `${Math.round(x * 100)} cm`, definirAmp);
  const freq = deslizante('Frequência', { min: 0.5, max: 2.5, passo: 0.25 }, (x) => `${String(x).replace('.', ',')} Hz`, (x) => { f = x; palco.atualizar(); });
  const meio = escolha<'1' | '2' | '3'>('Velocidade na corda', `meio-${tela}`, [['1', '1 m/s'], ['2', '2 m/s'], ['3', '3 m/s']], (x) => { v = Number(x); palco.atualizar(); });
  return {
    nos: [amplitude.caixa, freq.caixa, meio.grupo],
    atualizar() {
      amplitude.definir(amp);
      freq.definir(f);
      meio.marcar(String(v) as '1');
    },
  };
}
function controleEspectro() {
  const d = deslizante('Frequência (expoente de 10 Hz)', { min: E_MIN, max: E_MAX, passo: 0.1 }, (x) => `${x.toFixed(1).replace('.', ',')}`, definirE);
  const ficha = el('p', { class: 'explicacao', 'aria-live': 'polite' });
  return {
    nos: [d.caixa, ficha],
    atualizar(ver: ReadonlySet<string>) {
      d.definir(e);
      const fx = faixaDe(e);
      const t = ver.has('ficha') ? `Fontes: ${fx.fontes}. Usos: ${fx.usos}. ${fx.cuidado}` : '';
      if (ficha.textContent !== t) ficha.textContent = t;
    },
  };
}
const cCorda = controlesCorda('corda');
const cDes = controlesCorda('desafio');
const cEsp = controleEspectro();
const cEspDes = controleEspectro();
palco.painel('corda').append(...cCorda.nos);
palco.painel('espectro').append(...cEsp.nos);

const menuUso = escolha<Uso['id']>('Aplicação', 'uso', USOS.map((u) => [u.id, u.nome]), (id) => { uso = id; r.voltar(); if (!semMovimento()) r.tocar(); });
const comoFunciona = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.painel('usos').append(menuUso.grupo);
palco.rodape('usos').append(secao('Como funciona', true, comoFunciona));

const poe = preverObservarExplicar('Observar no espectro', () => { e = 8; palco.atualizar(); if (!semMovimento()) r.tocar(); });
function previsao() {
  poe.definir({
    pergunta: 'No vácuo, qual viaja mais depressa: uma onda de rádio ou um raio X?',
    opcoes: ['A onda de rádio', 'O raio X', 'As duas têm a mesma velocidade'],
    certa: 2,
    explicacao: 'Toda radiação eletromagnética anda a cerca de 300 000 km/s no vácuo. O que muda é a frequência (e, com ela, o comprimento de onda e a energia).',
  });
}
palco.rodape('espectro').append(secao('Investigar: prever e observar', false, poe.caixa));

/* ---------- Desafios ---------- */
const emCorda = () => { vista = 'corda'; ({ amp, f, v } = INICIAL); palco.atualizar(); };
const emEspectro = () => { vista = 'espectro'; e = 5; palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Ajuste a corda para o comprimento de onda ficar com 4 m.', explicacao: 'λ = v / f. Há mais de um jeito: 2 m/s com 0,5 Hz, por exemplo.', conferir: () => Math.abs(comprimento(v, f) - 4) < 0.01, preparar: emCorda },
  { enunciado: 'Leve o ponteiro até a radiação usada no controle remoto da TV.', explicacao: 'O controle remoto usa infravermelho.', conferir: () => faixaDe(e).id === 'iv', preparar: emEspectro },
  { enunciado: 'Leve o ponteiro até a radiação usada na radiografia.', explicacao: 'Raios X atravessam tecidos moles e são mais absorvidos pelos ossos.', conferir: () => faixaDe(e).id === 'x', preparar: emEspectro },
  { enunciado: 'A frequência da corda dobra e a velocidade continua igual. O comprimento de onda…', opcoes: ['dobra', 'cai pela metade', 'não muda'], certa: 1, explicacao: 'λ e f são inversamente proporcionais quando v é fixa.', preparar: emCorda },
  { enunciado: 'Qual exame usa uma onda que não é eletromagnética?', opcoes: ['Radiografia', 'Ultrassonografia', 'Ressonância magnética'], certa: 1, explicacao: 'O ultrassom é som, uma onda mecânica.', preparar: emEspectro },
  { enunciado: 'Qual destas radiações é ionizante?', opcoes: ['Micro-ondas', 'Infravermelho', 'Raios gama'], certa: 2, explicacao: 'Os raios gama têm energia para arrancar elétrons de átomos e danificar o DNA.', preparar: emEspectro },
]));
palco.painel('desafio').append(trilha.caixa, ...cDes.nos, ...cEspDes.nos);

/* ---------- Desenho ---------- */
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena = tela === 'desafio' ? vista : tela;
  fonte.setAttribute('display', cena === 'corda' ? 'inline' : 'none');
  ponteiro.setAttribute('display', cena === 'espectro' ? 'inline' : 'none');
  let g = '<rect x="-2000" y="-2000" width="5000" height="5000" fill="#e7f0fb"/>';
  if (cena === 'corda') {
    g += corda(amp, f, v, tempo, mostrar);
    fonte.setAttribute('transform', `translate(${X0} ${Y0 + amp * PX * Math.sin(2 * Math.PI * f * tempo)})`);
    rotularFonte(`Fonte da onda, amplitude ${Math.round(amp * 100)} centímetros. Setas mudam a amplitude.`);
  } else if (cena === 'espectro') {
    g += espectro(e, tempo, mostrar);
    ponteiro.setAttribute('transform', `translate(${xEspectro(e)} 0)`);
    rotularPonteiro(`Ponteiro do espectro em ${faixaDe(e).nome}. Setas mudam a frequência.`);
  } else g += aplicacao(USOS.find((u) => u.id === uso)!, tempo, mostrar);
  fundo.innerHTML = g;
  cCorda.atualizar();
  cDes.atualizar();
  cEsp.atualizar(mostrar);
  cEspDes.atualizar(mostrar);
  cDes.nos.forEach((n) => (n.hidden = vista !== 'corda'));
  cEspDes.nos.forEach((n) => (n.hidden = vista !== 'espectro'));
  menuUso.marcar(uso);
  const como = USOS.find((u) => u.id === uso)!.como;
  if (comoFunciona.textContent !== como) comoFunciona.textContent = como;
}

previsao();
palco.iniciar();
r.pausar();
