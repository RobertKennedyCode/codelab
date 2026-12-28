/** Sistema Solar e estrelas (9º ano): órbitas, tamanhos, viagens, galáxia e vida das estrelas. */
import { escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { DESTINOS, ESTRELAS, estrela, horas, indiceFase, PLANETAS, POR_FASE, porId, tempoPorExtenso, VELOCIDADES, type Estrela } from './calculos';
import { DEFS } from './astros';
import { ceu, dePerto, estrelas, galaxia, LINHA_DOS_PLANETAS, naVista, orbitas, posicao, tamanhoNaOrbita, tamanhos, viagem, xLinha, type Camera, type Modo } from './desenho';
import './estilo.css';

type Tela = 'orbitas' | 'planetas' | 'viagem' | 'galaxia' | 'estrelas' | 'desafio';
type Vista = Exclude<Tela, 'desafio'>;
const DURACAO_VIAGEM = 5;

let aba: Tela = 'orbitas';
let vistaDesafio: Vista = 'orbitas';
let escolhido = 'terra';
let destino = 'marte';
let velocidade = 'sonda';
let nivel = 0;
let tipo: Estrela['id'] = 'sol';
const CAMERA: Camera = { modo: 'todo', inclina: 55, real: false };
let camera = { ...CAMERA };

const tempoOrbita = { duracao: 1e5, porSegundo: 0.2, passo: 0.1 };
const tempoLivre = { duracao: 1e7, porSegundo: 1, passo: 0.5 };
const tempoEstrela = { duracao: 6 * POR_FASE - 0.01, porSegundo: 0.6, passo: POR_FASE };
const mostrarOrbitas: Array<[string, string]> = [['nomes', 'Nomes'], ['orbitas', 'Órbitas'], ['cinturao', 'Corpos menores'], ['real', 'Distâncias em escala']];
const mostrarEstrela: Array<[string, string]> = [['nome', 'Nome da fase'], ['duracao', 'Duração real']];
const palco = montarPalco<Tela>(document.body, {
  pagina: 'sistema-solar.html',
  titulo: 'Sistema Solar e estrelas',
  descricao: 'Planetas em órbita, comparação de tamanhos, viagens, galáxia e evolução de estrelas',
  roteiro: {
    objetivo: 'Descrever o Sistema Solar e sua localização na galáxia, avaliar a viabilidade de viver fora da Terra e analisar o ciclo de vida das estrelas.',
    perguntas: [
      'Por que um ano em Netuno é tão mais longo que na Terra?',
      'O que mudaria no desenho se distâncias e tamanhos estivessem na mesma escala?',
      'Que condições um lugar precisaria ter para pessoas viverem lá? Algum destino atende?',
      'O que vai acontecer com a Terra enquanto o Sol envelhece?',
    ],
    atividade: 'Construam no pátio um modelo do Sistema Solar em que 1 UA valha 1 metro: Netuno ficará a 30 m. Depois, cada grupo defende ou rejeita a ideia de morar em um destino, usando temperatura, ar, água, gravidade e tempo de viagem. No desenho, as órbitas são círculos vistos de lado (por isso parecem ovais), as cores e texturas são ilustrativas, os planetas aparecem ampliados e a contagem de luas muda com novas descobertas. Os tempos de viagem são em linha reta, na menor distância média; viagens reais seguem rotas curvas e levam mais.',
  },
  abas: [
    { id: 'orbitas', rotulo: 'Órbitas', relogio: tempoOrbita, mostrar: mostrarOrbitas },
    { id: 'planetas', rotulo: 'Planetas', relogio: tempoLivre, mostrar: [['ficha', 'Ficha do planeta']] },
    { id: 'viagem', rotulo: 'Viagem', relogio: { duracao: DURACAO_VIAGEM, porSegundo: 1, passo: 1 }, mostrar: [['distancia', 'Distância']] },
    { id: 'galaxia', rotulo: 'Galáxia', relogio: tempoLivre },
    { id: 'estrelas', rotulo: 'Estrelas', relogio: tempoEstrela, mostrar: mostrarEstrela },
    { id: 'desafio', rotulo: 'Desafio', relogio: tempoOrbita, mostrar: [...mostrarOrbitas, ...mostrarEstrela] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => {
    aba = nova;
    if (nova === 'desafio') trilha.abrir();
    // O espaço está sempre em movimento; só a viagem espera o botão de partir.
    if (nova !== 'viagem' && !semMovimento()) r.tocar();
  },
  aoReiniciar: () => {
    escolhido = 'terra';
    destino = 'marte';
    velocidade = 'sonda';
    nivel = 0;
    tipo = 'sol';
    vistaDesafio = 'orbitas';
    camera = { ...CAMERA };
    comecar();
    previsao();
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const { mundo } = palco;
const r = palco.relogio;

/* ---------- Peças arrastáveis ---------- */
const defs = svg('defs');
defs.innerHTML = DEFS;
palco.cena.prepend(defs);
const espaco = svg('g');
espaco.innerHTML = ceu;
const fundo = svg('g');
// Tocar no planeta o escolhe; o menu ao lado faz o mesmo pelo teclado.
const toques = PLANETAS.map((p) => {
  const c = svg('circle', { class: 'pega tocavel' });
  c.addEventListener('click', () => escolherPlaneta(p.id));
  return c;
});
const anel = svg('circle', { r: 17, fill: 'none', stroke: '#ffd43b', 'stroke-width': 3, 'stroke-dasharray': '8 5' });
const mira = svg('g', {}, anel, svg('circle', { class: 'pega', r: 30 }));
const cursor = svg('g', {}, svg('circle', { r: 17, fill: '#fff', stroke: '#e8590c', 'stroke-width': 6 }), svg('circle', { class: 'pega', r: 30 }));
mundo.append(espaco, fundo, ...toques, mira, cursor);

const escolherPlaneta = (id: string) => {
  escolhido = id;
  if (camera.modo === 'rochosos' && !naVista(camera).some((p) => p.id === id)) camera = { ...camera, modo: 'todo' };
  palco.atualizar();
};
const rotularMira = arrastavel(palco.cena, mira, {
  rotulo: 'Marcador de planeta',
  aoArrastar: (p) => {
    const perto = naVista(camera).map((q) => ({ q, d: Math.hypot(posicao(q, r.tempo, camera).x - p.x, posicao(q, r.tempo, camera).y - p.y) })).sort((a, b) => a.d - b.d)[0];
    escolherPlaneta(perto.q.id);
  },
  aoMover: (dx, dy) => {
    const i = PLANETAS.findIndex((q) => q.id === escolhido);
    escolherPlaneta(PLANETAS[Math.min(7, Math.max(0, i + (dx - dy > 0 ? 1 : -1)))].id);
  },
});
const rotularCursor = arrastavel(palco.cena, cursor, {
  rotulo: 'Marcador do tempo da estrela',
  aoArrastar: (p) => {
    const e = estrela(tipo);
    r.irPara(Math.max(0, ((p.x - 190) / 620) * (e.fases.length * POR_FASE - POR_FASE / 2)));
  },
  aoMover: (dx, dy) => {
    const e = estrela(tipo);
    const i = Math.min(e.fases.length - 1, Math.max(0, indiceFase(e, r.tempo) + (dx - dy > 0 ? 1 : -1)));
    r.irPara(i * POR_FASE);
  },
});

/* ---------- Painéis ---------- */
function menuPlaneta(nome: string) {
  return escolha<string>('Planeta', nome, PLANETAS.map((p) => [p.id, p.nome]), escolherPlaneta);
}
const menuVista = escolha<Modo>('Vista', 'duas vista', [['todo', 'Todos'], ['rochosos', 'Rochosos'], ['perto', 'De perto']], (modo) => {
  camera = { ...camera, modo };
  if (modo === 'rochosos' && !naVista(camera).some((p) => p.id === escolhido)) escolhido = 'terra';
  palco.atualizar();
});
const ctrlInclina = deslizante('Inclinar a vista', { min: 0, max: 75, passo: 5 }, (v) => (v === 0 ? 'de cima' : `${v}°`), (inclina) => { camera = { ...camera, inclina }; palco.atualizar(); });
const menuOrbita = menuPlaneta('planeta-orbita');
const menuTamanho = menuPlaneta('planeta-tamanho');
const menuDes = menuPlaneta('planeta-desafio');
const notaOrbita = el('p', { class: 'medida' });
palco.painel('orbitas').append(menuVista.grupo, menuOrbita.grupo, ctrlInclina.caixa, notaOrbita);
const vida = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.painel('planetas').append(menuTamanho.grupo);
palco.rodape('planetas').append(secao('Dá para viver lá?', false, vida));

const menuDestino = escolha<string>('Destino', 'destino', DESTINOS.map((d) => [d.id, d.nome]), (id) => { destino = id; r.voltar(); });
const menuVel = escolha<string>('Velocidade', 'velocidade-nave', VELOCIDADES.map((v) => [v.id, v.nome]), (id) => { velocidade = id; r.voltar(); });
const partir = el('button', { type: 'button' }, 'Partir');
partir.addEventListener('click', viajar);
function viajar() {
  r.voltar();
  if (semMovimento()) r.irPara(DURACAO_VIAGEM);
  else r.tocar();
}
const notaViagem = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.painel('viagem').append(menuDestino.grupo, menuVel.grupo, partir, notaViagem);

const poe = preverObservarExplicar('Partir e observar', () => {
  destino = 'marte';
  velocidade = 'sonda';
  viajar();
});
function previsao() {
  poe.definir({
    pergunta: 'Uma sonda a 60 000 km/h vai da Terra a Marte pelo caminho mais curto. Quanto tempo leva?',
    opcoes: ['Menos de 1 dia', 'Cerca de 2 meses', 'Cerca de 20 anos'],
    certa: 1,
    explicacao: 'São cerca de 78 milhões de km: perto de 54 dias. Missões reais levam de 6 a 9 meses, porque seguem uma órbita curva em volta do Sol.',
  });
}
palco.rodape('viagem').append(secao('Investigar: prever e observar', false, poe.caixa));

const escala = deslizante('Aproximação', { min: 0, max: 2 }, (v) => ['Sistema Solar', 'Via Láctea', 'Universo'][v], (v) => { nivel = v; palco.atualizar(); });
const notaGalaxia = el('p', { class: 'explicacao' }, 'O Sol é uma entre centenas de bilhões de estrelas da Via Láctea, e a Via Láctea é uma entre bilhões de galáxias.');
palco.painel('galaxia').append(escala.caixa, notaGalaxia);

function menuEstrela(nome: string) {
  return escolha<Estrela['id']>('Massa da estrela', nome, ESTRELAS.map((e) => [e.id, e.nome]), (id) => { tipo = id; r.voltar(); });
}
const menuMassa = menuEstrela('massa');
const menuMassaDes = menuEstrela('massa-desafio');
const notaEstrela = el('p', { class: 'explicacao', 'aria-live': 'polite' });
palco.painel('estrelas').append(menuMassa.grupo, notaEstrela);

/* ---------- Desafios ---------- */
const ver = (v: Vista) => () => {
  vistaDesafio = v;
  r.configurar(v === 'estrelas' ? tempoEstrela : tempoOrbita);
};
const noDesafio = () => indiceFase(estrela(tipo), r.tempo);
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Marque o maior planeta do Sistema Solar.', explicacao: 'Júpiter tem cerca de 11 vezes o diâmetro da Terra.', conferir: () => escolhido === 'jupiter', preparar: () => { escolhido = 'terra'; ver('orbitas')(); } },
  { enunciado: 'Deixe o tempo passar até a Terra completar 2 voltas.', explicacao: 'Cada volta da Terra é 1 ano. Nesse tempo, Mercúrio deu mais de 8.', conferir: () => r.tempo >= 2, preparar: ver('orbitas') },
  { enunciado: 'Leve uma estrela como o Sol até a fase de gigante vermelha.', explicacao: 'O Sol vai inchar quando o hidrogênio do centro acabar.', conferir: () => tipo === 'sol' && estrela(tipo).fases[noDesafio()].forma === 'gigante', preparar: () => { tipo = 'sol'; ver('estrelas')(); } },
  { enunciado: 'Encontre uma estrela que termina como buraco negro e vá até o fim.', explicacao: 'Só as estrelas muito massivas podem formar buracos negros.', conferir: () => estrela(tipo).fases[noDesafio()].forma === 'buraco', preparar: () => { tipo = 'sol'; ver('estrelas')(); } },
  { enunciado: 'Qual grupo tem só planetas rochosos?', opcoes: ['Mercúrio, Vênus, Terra e Marte', 'Júpiter, Saturno, Urano e Netuno', 'Terra, Marte, Júpiter e Saturno'], certa: 0, explicacao: 'Os quatro mais próximos do Sol são rochosos.', preparar: ver('orbitas') },
  { enunciado: 'Onde o Sistema Solar está?', opcoes: ['No centro do Universo', 'No centro da Via Láctea', 'Em um braço da Via Láctea, longe do centro'], certa: 2, explicacao: 'Estamos a cerca de 26 mil anos-luz do centro da galáxia.', preparar: ver('orbitas') },
]));
palco.painel('desafio').append(trilha.caixa, menuDes.grupo, menuMassaDes.grupo);

/* ---------- Desenho ---------- */
function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const vista: Vista = tela === 'desafio' ? vistaDesafio : tela;
  camera = { ...camera, real: mostrar.has('real') };
  if (tela === 'desafio' && camera.modo !== 'todo') camera = { ...camera, modo: 'todo' };
  const perto = camera.modo === 'perto';
  mira.setAttribute('display', vista === 'orbitas' && !perto ? 'inline' : 'none');
  cursor.setAttribute('display', vista === 'estrelas' ? 'inline' : 'none');
  let g = '';
  const p = porId(escolhido);
  if (vista === 'orbitas') {
    // No desafio as órbitas aparecem sempre.
    g += perto ? dePerto(p, tempo * 5, mostrar.has('nomes')) : orbitas(tempo, escolhido, camera, tela === 'desafio' ? new Set([...mostrar, 'orbitas']) : mostrar);
    const pos = posicao(p, tempo, camera);
    anel.setAttribute('r', String(tamanhoNaOrbita(p, camera) * (p.id === 'saturno' ? 2.1 : 1.2) + 8));
    mira.setAttribute('transform', `translate(${pos.x} ${pos.y})`);
    rotularMira(`Marcador em ${p.nome}. Setas trocam de planeta.`);
  } else if (vista === 'planetas') g += tamanhos(escolhido, tempo, mostrar.has('ficha'), p);
  else if (vista === 'viagem') {
    const d = DESTINOS.find((x) => x.id === destino)!;
    const v = VELOCIDADES.find((x) => x.id === velocidade)!;
    const total = tempoPorExtenso(horas(d.km, v.kmh));
    g += viagem(d, tempo / DURACAO_VIAGEM, mostrar, total, tempoPorExtenso((horas(d.km, v.kmh) * tempo) / DURACAO_VIAGEM));
    const t = tempo >= DURACAO_VIAGEM ? `Chegou a ${d.nome} depois de ${total}. ${d.nota}` : tempo > 0 ? 'Viajando…' : 'A animação tem sempre a mesma duração; o tempo real aparece na chegada.';
    if (notaViagem.textContent !== t) notaViagem.textContent = t;
  } else if (vista === 'galaxia') g += galaxia(nivel, tempo);
  else {
    const e = estrela(tipo);
    const t = Math.min(tempo, e.fases.length * POR_FASE - 0.01);
    g += estrelas(e, t, mostrar);
    cursor.setAttribute('transform', `translate(${xLinha(e, t)} 535)`);
    const fase = e.fases[indiceFase(e, t)];
    rotularCursor(`Fase: ${fase.nome}. Setas mudam de fase.`);
    const s = `${fase.nome}. ${fase.texto}`;
    if (notaEstrela.textContent !== s) notaEstrela.textContent = s;
    // Estrelas com menos fases terminam antes do fim do relógio.
    if (r.tocando && tempo >= e.fases.length * POR_FASE - 0.01) r.pausar();
  }
  fundo.innerHTML = g;
  toques.forEach((c, i) => {
    const q = PLANETAS[i];
    const naLinha = vista === 'planetas';
    const existe = naLinha || (vista === 'orbitas' && !perto && naVista(camera).includes(q));
    c.setAttribute('display', existe ? 'inline' : 'none');
    if (!existe) return;
    const { x, y } = naLinha ? { x: LINHA_DOS_PLANETAS.xs[i], y: LINHA_DOS_PLANETAS.y } : posicao(q, tempo, camera);
    c.setAttribute('cx', x.toFixed(1));
    c.setAttribute('cy', y.toFixed(1));
    c.setAttribute('r', String(naLinha ? Math.max(18, q.diametro / 3600) : Math.max(24, tamanhoNaOrbita(q, camera) + 6)));
  });
  menuVista.marcar(camera.modo);
  ctrlInclina.definir(camera.inclina);
  ctrlInclina.caixa.hidden = perto;
  for (const m of [menuOrbita, menuTamanho, menuDes]) m.marcar(escolhido);
  menuDes.grupo.hidden = vista !== 'orbitas';
  menuMassaDes.grupo.hidden = vista !== 'estrelas';
  menuMassa.marcar(tipo);
  menuMassaDes.marcar(tipo);
  menuDestino.marcar(destino);
  menuVel.marcar(velocidade);
  escala.definir(nivel);
  const nota = `${p.nome}: uma volta em torno do Sol leva ${p.periodo < 1 ? `${Math.round(p.periodo * 365)} dias` : `${String(p.periodo).replace('.', ',')} ${p.periodo < 2 ? 'ano' : 'anos'}`}.`;
  if (notaOrbita.textContent !== nota) notaOrbita.textContent = nota;
  const lugar = `${p.nome}: ${p.vida}`;
  if (vida.textContent !== lugar) vida.textContent = lugar;
}

/** Nomes e órbitas já aparecem: aqui eles orientam, não entregam resposta. */
function comecar() {
  palco.marcar('orbitas');
  palco.marcar('nomes');
}
previsao();
comecar();
palco.iniciar();
