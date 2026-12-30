/** Ondas e radiações (9º ano): onda na corda, espectro eletromagnético e usos. */
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { comprimento, E_MAX, E_MIN, EXEMPLOS, faixaDe, USOS, type Uso } from './calculos';
import { altura, criarMao, L, NOME_PERDA, PERDAS, type Modo, type Ponta } from './corda';
import { aplicacao, cenarioDaCorda, corda, espectro, expoenteEm, icones, marcador, PX, X0, xEspectro, Y0 } from './desenho';
import './estilo.css';

type Tela = 'corda' | 'espectro' | 'usos' | 'desafio';
const INICIAL = { amp: 0.6, f: 1, v: 2, e: 8, modo: 'onda' as Modo, ponta: 'infinita' as Ponta, perda: 0, conta: 3 };
let { amp, f, v, e, modo, ponta, perda, conta } = INICIAL;
/** Altura para onde a mão vai, no modo manual. */
let alvo = 0;
const mao = criarMao();
/** Último instante gravado; voltar no tempo recomeça a corda. */
let ultimo = 0;
let uso: Uso['id'] = 'radio';
let aba: Tela = 'corda';
let vista: 'corda' | 'espectro' | 'usos' = 'corda';

const relogio = { duracao: 1e7, porSegundo: 1, passo: 0.1 };
const mostrarCorda: Array<[string, string]> = [['lambda', 'Comprimento de onda'], ['amplitude', 'Amplitude'], ['dados', 'f, T e v'], ['conta', 'Gráfico da conta']];
const mostrarEsp: Array<[string, string]> = [['numeros', 'f e λ'], ['ficha', 'Fontes e usos'], ['tamanho', 'Tamanho de λ'], ['ionizante', 'Ionizante ou não']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'ondas.html',
  titulo: 'Ondas e radiações',
  descricao: 'Corda que vibra, espectro eletromagnético e aplicações das ondas',
  roteiro: {
    objetivo: 'Relacionar frequência e comprimento de onda, classificar as radiações eletromagnéticas e discutir usos e cuidados na comunicação e na saúde.',
    perguntas: [
      'A conta vermelha se desloca para a direita junto com a onda? O que a onda transporta?',
      'Um pulso volta igual quando a ponta está presa e quando está solta?',
      'Se a frequência dobra e a velocidade não muda, o que acontece com λ?',
      'Por que raios X exigem proteção e ondas de rádio não?',
      'Que diferença há entre um ultrassom e uma radiografia?',
    ],
    atividade: 'Na corda sem fim, meçam λ com a régua ou a fita para três frequências, meçam o período com o cronômetro ou com o gráfico da conta e calculem v = λ·f. Em seguida, enviem um pulso e comparem a volta na ponta presa e na solta. Com a ponta presa ou solta e onda contínua, a ida e a volta se somam: em algumas frequências a corda balança muito (ressonância), e convém começar com amplitude de 10 cm. Depois, cada grupo pesquisa um uso das radiações e apresenta onda, fonte, benefício e cuidado. No espectro, a escala é logarítmica (cada passo multiplica a frequência) e o desenho da onda é apenas esquemático; os limites entre faixas são aproximados. O limite entre radiação ionizante e não ionizante fica dentro do ultravioleta e também é aproximado. Nas cenas de aplicação, tamanhos, velocidades e comprimentos de onda estão fora de escala.',
  },
  abas: [
    { id: 'corda', rotulo: 'Corda', relogio, mostrar: mostrarCorda, fita: { x: 1 / PX, y: 1 / PX, unidade: 'm' }, cronometro: (t) => `${t.toFixed(2)} s`, cronometroADireita: true },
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
    ({ amp, f, v, e, modo, ponta, perda, conta } = INICIAL);
    recomecar();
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
const parado = svg('g');
parado.innerHTML = cenarioDaCorda();
const fundo = svg('g');
const exemplos = svg('g');
exemplos.innerHTML = icones();
const contaVermelha = svg('g');
contaVermelha.innerHTML = '<circle r="14" fill="#e03131" stroke="#14182b" stroke-width="3"/><ellipse cx="-4" cy="-6" rx="5" ry="3" fill="#fff" opacity=".6"/><circle class="pega" r="30"/>';
const fonte = svg('g');
fonte.innerHTML = `<rect x="-34" y="-20" width="40" height="40" rx="8" fill="#ffd43b" stroke="#14182b" stroke-width="4"/><path d="M-14-13l7 9h-14zM-14 13l7-9h-14z" fill="#14182b"/><circle class="pega" cx="-14" r="34"/>`;
const ponteiro = svg('g');
ponteiro.innerHTML = marcador;
mundo.append(parado, fundo, exemplos, contaVermelha, fonte, ponteiro);

const limitar = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const comando = () => ({ modo, amp, f, alvo });
/** Sem outra ponta, a onda contínua já aparece pronta em toda a corda. */
const jaPronta = () => modo === 'onda' && ponta === 'infinita';
/** Corda parada e reta, ou já ondulando quando não há o que esperar. */
function recomecar() {
  mao.zerar(ultimo);
  alvo = 0;
  if (jaPronta()) mao.completar(comando(), 16);
}
/** Muda a corda; na corda sem fim a forma nova vale na hora, nas outras ela viaja. */
function ajustar(mudar: () => void) {
  mudar();
  if (jaPronta()) mao.completar(comando(), 16);
  palco.atualizar();
}
const definirAmp = (x: number) => ajustar(() => { amp = limitar(Math.round(x * 20) / 20, 0.05, 1.2); });
const definirAlvo = (y: number) => {
  alvo = limitar(y, -1.2, 1.2);
  if (!r.tocando) r.tocar();
};
const definirConta = (x: number) => { conta = limitar(Math.round(x * 10) / 10, 0.3, L - 0.3); palco.atualizar(); };
function trocarCorda(novo: Modo, nova: Ponta) {
  // Com volta e onda contínua a corda pode balançar muito: começa com pouca amplitude.
  if (novo === 'onda' && nova !== 'infinita') amp = Math.min(amp, 0.1);
  else if (novo === 'pulso' || modo === 'onda') amp = Math.max(amp, INICIAL.amp);
  modo = novo;
  ponta = nova;
  recomecar();
  if (!semMovimento() && novo === 'onda') r.tocar();
  palco.atualizar();
}
function enviarPulso(sinal: 1 | -1) {
  mao.pulsar(sinal * amp);
  // Quem pede menos movimento vê o pulso já no meio da corda e avança pelos passos.
  if (semMovimento()) r.irPara(r.tempo + 1);
  else r.tocar();
}
const definirE = (x: number) => { e = limitar(Math.round(x * 10) / 10, E_MIN, E_MAX); palco.atualizar(); };
const rotularFonte = arrastavel(palco.cena, fonte, {
  rotulo: 'Fonte da onda',
  aoArrastar: (p) => (modo === 'mao' ? definirAlvo((Y0 - p.y) / PX) : definirAmp(Math.abs(p.y - Y0) / PX)),
  aoMover: (dx, dy) => (modo === 'mao' ? definirAlvo(alvo + (dx - dy) * 0.2) : definirAmp(amp + (dx - dy) * 0.05)),
});
const rotularConta = arrastavel(palco.cena, contaVermelha, {
  rotulo: 'Conta vermelha',
  aoArrastar: (p) => definirConta((p.x - X0) / PX),
  aoMover: (dx, dy) => definirConta(conta + (dx - dy) * 0.1),
});
const rotularPonteiro = arrastavel(palco.cena, ponteiro, {
  rotulo: 'Ponteiro do espectro',
  aoArrastar: (p) => definirE(expoenteEm(p.x)),
  aoMover: (dx, dy) => definirE(e + (dx - dy) * 0.5),
});

/* ---------- Painéis ---------- */
function controlesCorda(tela: string) {
  const modos = escolha<Modo>('Como mover a corda', `tres modo-${tela}`, [['onda', 'Onda'], ['pulso', 'Pulso'], ['mao', 'À mão']], (m) => trocarCorda(m, ponta));
  const pontas = escolha<Ponta>('Outra ponta', `tres ponta-${tela}`, [['infinita', 'Sem fim'], ['presa', 'Presa'], ['solta', 'Solta']], (p) => trocarCorda(modo, p));
  const pulsos = el('div', { class: 'pulsos' }, botao('Pulso para cima', () => enviarPulso(1)), botao('Pulso para baixo', () => enviarPulso(-1), 'opcional'));
  const manual = el('p', { class: 'observacao' }, 'Arraste o quadrado amarelo para cima e para baixo.');
  const amplitude = deslizante('Amplitude', { min: 0.05, max: 1.2, passo: 0.05 }, (x) => `${Math.round(x * 100)} cm`, definirAmp);
  const freq = deslizante('Frequência', { min: 0.5, max: 2.5, passo: 0.25 }, (x) => `${String(x).replace('.', ',')} Hz`, (x) => ajustar(() => { f = x; }));
  const veloz = deslizante('Velocidade na corda', { min: 1, max: 3 }, (x) => `${x} m/s`, (x) => ajustar(() => { v = x; }));
  const perdas = deslizante('Amortecimento', { min: 0, max: 2 }, (x) => NOME_PERDA[x], (x) => ajustar(() => { perda = x; }));
  const caixa = el('div', { class: 'controles-corda' }, modos.grupo, pontas.grupo, pulsos, manual, amplitude.caixa, freq.caixa, veloz.caixa, perdas.caixa);
  return {
    caixa,
    atualizar() {
      modos.marcar(modo);
      pontas.marcar(ponta);
      pulsos.hidden = modo !== 'pulso';
      manual.hidden = modo !== 'mao';
      amplitude.caixa.hidden = modo === 'mao';
      freq.caixa.hidden = modo !== 'onda';
      amplitude.definir(amp);
      freq.definir(f);
      veloz.definir(v);
      perdas.definir(perda);
    },
  };
}
function controleEspectro() {
  const d = deslizante('Frequência: 10ˣ Hz', { min: E_MIN, max: E_MAX, passo: 0.1 }, (x) => `x = ${x.toFixed(1).replace('.', ',')}`, definirE);
  const ficha = el('p', { class: 'explicacao', 'aria-live': 'polite' });
  let vazia = true;
  return {
    nos: [d.caixa, ficha],
    /** Mostra o controle quando a cena é o espectro; a ficha só quando tem texto. */
    exibir(sim: boolean) {
      d.caixa.hidden = !sim;
      ficha.hidden = !sim || vazia;
    },
    atualizar(ver: ReadonlySet<string>) {
      d.definir(e);
      const fx = faixaDe(e);
      const t = ver.has('ficha') ? `Fontes: ${fx.fontes}. Usos: ${fx.usos}. ${fx.cuidado}` : '';
      if (ficha.textContent !== t) ficha.textContent = t;
      vazia = !t;
    },
  };
}
const cCorda = controlesCorda('corda');
const cDes = controlesCorda('desafio');
const cEsp = controleEspectro();
const cEspDes = controleEspectro();
palco.painel('corda').append(cCorda.caixa);
const poeCorda = preverObservarExplicar('Enviar o pulso e observar', () => {
  amp = INICIAL.amp;
  v = INICIAL.v;
  perda = 0;
  trocarCorda('pulso', 'presa');
  mao.pulsar(amp);
  // Parado, já mostra a volta: o pulso chega à ponta em 3 s.
  if (semMovimento()) r.irPara(r.tempo + 4.5);
  else r.tocar();
});
const previsaoCorda = () => poeCorda.definir({
  pergunta: 'Um pulso para cima corre por uma corda presa na outra ponta. Como ele volta?',
  opcoes: ['Para cima, igual', 'Para baixo, invertido', 'Não volta'],
  certa: 1,
  explicacao: 'A corda puxa a ponta presa para cima, e ela puxa a corda para baixo (ação e reação): o pulso volta invertido. Troque para a ponta solta e compare: ele volta para cima.',
});
palco.rodape('corda').append(secao('Investigar: prever e observar', false, poeCorda.caixa));
palco.painel('espectro').append(...cEsp.nos);

const menuUso = escolha<Uso['id']>('Aplicação', 'uso', USOS.map((u) => [u.id, u.nome]), (id) => { uso = id; r.voltar(); if (!semMovimento()) r.tocar(); });
const comoFunciona = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.painel('usos').append(menuUso.grupo);
palco.rodape('usos').append(secao('Como funciona', true, comoFunciona));

const poe = preverObservarExplicar('Observar no espectro', () => { e = 8; palco.atualizar(); if (!semMovimento()) r.tocar(); });
function previsao() {
  previsaoCorda();
  poe.definir({
    pergunta: 'No vácuo, qual viaja mais depressa: uma onda de rádio ou um raio X?',
    opcoes: ['A onda de rádio', 'O raio X', 'As duas têm a mesma velocidade'],
    certa: 2,
    explicacao: 'Toda radiação eletromagnética anda a cerca de 300 000 km/s no vácuo. O que muda é a frequência (e, com ela, o comprimento de onda e a energia).',
  });
}
// Tocar em um objeto da cena leva o ponteiro ao exemplo dele; o controle deslizante faz o mesmo.
exemplos.addEventListener('click', (ev) => {
  const id = (ev.target as Element).closest('[data-exemplo]')?.getAttribute('data-exemplo');
  if (!id) return;
  // Sem arredondar: a faixa da luz visível é estreita demais para isso.
  e = EXEMPLOS[id][0];
  palco.atualizar();
});
palco.rodape('espectro').append(secao('Investigar: prever e observar', false, poe.caixa));

/* ---------- Desafios ---------- */
const emCorda = () => { vista = 'corda'; ({ amp, f, v, modo, ponta, perda } = INICIAL); recomecar(); if (!semMovimento()) r.tocar(); palco.atualizar(); };
/** O pulso mais antigo já foi e voltou pelo menos um pouco. */
const pulsoVoltou = () => mao.pulsos.some((p) => r.tempo - p.inicio > L / v + 0.5);
const emEspectro = () => { vista = 'espectro'; e = 5; palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Ajuste a corda para o comprimento de onda ficar com 4 m.', explicacao: 'λ = v / f. Há mais de um jeito: 2 m/s com 0,5 Hz, por exemplo.', conferir: () => Math.abs(comprimento(v, f) - 4) < 0.01, preparar: emCorda },
  { enunciado: 'Envie um pulso que volte do mesmo lado em que foi, sem inverter. Espere ele voltar e confira.', explicacao: 'Na ponta solta, a argola sobe e desce livre e devolve o pulso sem inverter.', conferir: () => modo === 'pulso' && ponta === 'solta' && pulsoVoltou(), preparar: emCorda },
  { enunciado: 'Leve o ponteiro até a radiação usada no controle remoto da TV.', explicacao: 'O controle remoto usa infravermelho.', conferir: () => faixaDe(e).id === 'iv', preparar: emEspectro },
  { enunciado: 'Leve o ponteiro até a radiação usada na radiografia.', explicacao: 'Raios X atravessam tecidos moles e são mais absorvidos pelos ossos.', conferir: () => faixaDe(e).id === 'x', preparar: emEspectro },
  { enunciado: 'A frequência da corda dobra e a velocidade continua igual. O comprimento de onda…', opcoes: ['dobra', 'cai pela metade', 'não muda'], certa: 1, explicacao: 'λ e f são inversamente proporcionais quando v é fixa.', preparar: emCorda },
  { enunciado: 'Enquanto a onda passa para a direita, a conta vermelha…', opcoes: ['vai junto para a direita', 'só sobe e desce', 'fica parada'], certa: 1, explicacao: 'A onda leva energia, não leva a corda: cada ponto só oscila em torno do seu lugar.', preparar: emCorda },
  { enunciado: 'Qual exame usa uma onda que não é eletromagnética?', opcoes: ['Radiografia', 'Ultrassonografia', 'Ressonância magnética'], certa: 1, explicacao: 'O ultrassom é som, uma onda mecânica.', preparar: emEspectro },
  { enunciado: 'Qual destas radiações é ionizante?', opcoes: ['Micro-ondas', 'Infravermelho', 'Raios gama'], certa: 2, explicacao: 'Os raios gama têm energia para arrancar elétrons de átomos e danificar o DNA.', preparar: emEspectro },
]));
palco.painel('desafio').append(trilha.caixa, cDes.caixa, ...cEspDes.nos);

/* ---------- Desenho ---------- */
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena = tela === 'desafio' ? vista : tela;
  if (tempo < ultimo) {
    ultimo = tempo;
    recomecar();
  }
  mao.avancar(tempo, comando());
  ultimo = tempo;

  const naCorda = cena === 'corda';
  for (const peca of [parado, fonte, contaVermelha]) peca.setAttribute('display', naCorda ? 'inline' : 'none');
  for (const peca of [exemplos, ponteiro]) peca.setAttribute('display', cena === 'espectro' ? 'inline' : 'none');
  if (naCorda) {
    const meio = { v, ponta, alfa: PERDAS[perda] };
    const y = (x: number, antes = 0) => altura(x, (atraso) => mao.em(atraso + antes), meio);
    fundo.innerHTML = corda({ modo, ponta, amp, f, v, fase: mao.fase, mao: mao.posicao, y, conta }, mostrar);
    fonte.setAttribute('transform', `translate(${X0} ${Y0 - mao.posicao * PX})`);
    contaVermelha.setAttribute('transform', `translate(${X0 + conta * PX} ${Y0 - y(conta) * PX})`);
    rotularFonte(modo === 'mao' ? 'Mão que segura a corda. Setas para cima e para baixo movem.' : `Fonte da onda, amplitude ${Math.round(amp * 100)} centímetros. Setas mudam a amplitude.`);
    rotularConta(`Conta vermelha a ${String(conta).replace('.', ',')} metros da fonte. Setas mudam o lugar.`);
  } else if (cena === 'espectro') {
    fundo.innerHTML = '<rect x="-2000" y="-2000" width="5000" height="5000" fill="#dfe8f5"/>' + espectro(e, tempo, mostrar);
    ponteiro.setAttribute('transform', `translate(${xEspectro(e)} 0)`);
    rotularPonteiro(`Ponteiro do espectro em ${faixaDe(e).nome}. Setas mudam a frequência.`);
  } else fundo.innerHTML = aplicacao(USOS.find((u) => u.id === uso)!, tempo, mostrar);

  cCorda.atualizar();
  cDes.atualizar();
  cEsp.atualizar(mostrar);
  cEspDes.atualizar(mostrar);
  cDes.caixa.hidden = vista !== 'corda';
  cEsp.exibir(true);
  cEspDes.exibir(vista === 'espectro');
  menuUso.marcar(uso);
  const como = USOS.find((u) => u.id === uso)!.como;
  if (comoFunciona.textContent !== como) comoFunciona.textContent = como;
}

previsao();
recomecar();
palco.iniciar();
