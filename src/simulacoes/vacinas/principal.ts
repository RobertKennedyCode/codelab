/** Vacinas e saúde pública (7º ano). */
import { animador, suave } from '../../base/animar';
import { botao, escolha } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { arrastavel, deslizante, preverObservarExplicar, trilhaDeDesafios, type Pergunta } from '../../base/interacao';
import { montarPalco, secao, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { adoeceram, ANOS_CIDADE, CIDADES, coberturaNecessaria, DIAS, DOENCAS, INDICADORES, limiar, MARCOS, RODADAS, surto, type Doenca, type Indicador } from './calculos';
import { anoDeX, cenaCidades, cenaCorpo, cenaHistoria, cenaPopulacao, xAno } from './desenho';
import './estilo.css';

type Id = 'corpo' | 'populacao' | 'cidades' | 'historia' | 'desafio';
const inicial = () => ({ vacinado: false, doenca: 'sarampo' as Doenca, cobertura: 50, semente: 1, indicador: 'diarreia' as Indicador, ano: 2000, anoHistoria: 1796 });
let s = inicial();
let abaAtual: Id = 'corpo';

const rodadas = { duracao: RODADAS, porSegundo: 0.7, passo: 1 };
const abas: Aba<Id>[] = [
  { id: 'corpo', rotulo: 'No corpo', relogio: { duracao: DIAS, porSegundo: 4, passo: 2 }, mostrar: [['grafico', 'Gráfico'], ['nomes', 'Legenda'], ['sintomas', 'Sintomas']] },
  { id: 'populacao', rotulo: 'Contágio', relogio: rodadas, mostrar: [['contagem', 'Contagem de casos']] },
  { id: 'cidades', rotulo: 'Cidades', mostrar: [] },
  { id: 'historia', rotulo: 'História', mostrar: [] },
  { id: 'desafio', rotulo: 'Desafios', relogio: rodadas, mostrar: [['contagem', 'Contagem de casos']] },
];

const palco = montarPalco<Id>(document.body, {
  pagina: 'vacinas.html',
  titulo: 'Vacinas e saúde pública',
  descricao: 'Defesa do corpo, contágio em uma população, indicadores de saúde e história das vacinas',
  roteiro: {
    objetivo: 'Explicar como a vacina prepara o sistema imunitário, argumentar sobre sua importância individual e coletiva e interpretar indicadores de saúde.',
    perguntas: [
      'Qual é a diferença entre o primeiro contato com o vírus em quem se vacinou e em quem não se vacinou?',
      'Por que pessoas que não podem se vacinar dependem da vacinação das outras?',
      'Que indicadores mostram o efeito do saneamento? E o da vacinação?',
      'Por que doenças que quase sumiram podem voltar?',
    ],
    atividade: 'Conferir, com a família, a caderneta de vacinação (sem expor dados de colegas). Em grupos, preparar uma campanha com informações de fontes oficiais (Ministério da Saúde, OMS). Fatos para a conversa: vacinas passam por testes e são monitoradas; efeitos comuns são leves (dor no local, febre baixa) e reações graves são raras; vacinas não causam autismo. Simplificações: curvas e prazos ilustrativos; na população, contatos ao acaso, vacina “tudo ou nada” e só 240 pessoas. A simulação não substitui orientação de profissionais de saúde.',
  },
  abas,
  aoDesenhar: desenhar,
  aoTrocarAba: (aba) => {
    anima.parar();
    abaAtual = aba;
    if (aba === 'desafio') trilha.abrir();
  },
  aoReiniciar: () => {
    anima.parar();
    s = inicial();
    for (const p of previsoes) p();
    trilha.reiniciar();
    if (abaAtual === 'desafio') trilha.abrir();
  },
});
const { cena, mundo } = palco;
/** Barras das cidades mudando de altura. */
const anima = animador(() => palco.atualizar());
let barrasAntes: number[] = [];
function trocarBarras(mudar: () => void) {
  const alturas = () => CIDADES.map((c) => c.dados[s.indicador][ANOS_CIDADE.indexOf(s.ano)] / INDICADORES[s.indicador].max);
  const antes = alturas();
  mudar();
  barrasAntes = antes;
  anima.tocar(1000);
}
const desenhoMundo = svg('g');
mundo.append(desenhoMundo);

const mudar = () => palco.relogio.voltar();
const nota = () => el('p', { class: 'medida', 'aria-live': 'polite' });
const paragrafo = () => el('p', { class: 'explicacao' });
const dizer = (alvo: HTMLElement, t: string) => {
  if (alvo.textContent !== t) alvo.textContent = t;
};

/* ---------- No corpo ---------- */
const escVacina = escolha<'sim' | 'nao'>('A pessoa', 'vacinado', [['nao', 'Não se vacinou'], ['sim', 'Vacinou-se no dia 0']], (v) => {
  s.vacinado = v === 'sim';
  mudar();
});
const fase = nota();
palco.painel('corpo').append(escVacina.grupo, el('p', { class: 'observacao' }, 'No dia 30, o vírus entra no corpo.'), fase);

/* ---------- Na população ---------- */
const itensDoenca = Object.entries(DOENCAS).map(([id, d]) => [id as Doenca, d.nome] as [Doenca, string]);
function controlesSurto(sufixo: string) {
  const doenca = escolha<Doenca>('Doença', `doenca${sufixo}`, itensDoenca, (v) => {
    s.doenca = v;
    mudar();
  });
  const cobertura = deslizante('Vacinados na população', { min: 0, max: 100 }, (v) => `${v}%`, (v) => {
    s.cobertura = v;
    mudar();
  });
  const outro = botao('Sortear outra população', () => {
    s.semente++;
    mudar();
  }, 'opcional');
  return { nos: [doenca.grupo, cobertura.caixa, outro], marcar: () => { doenca.marcar(s.doenca); cobertura.definir(s.cobertura); } };
}
const surtoLivre = controlesSurto('');
const surtoDesafio = controlesSurto('-d');
const sobre = paragrafo();
palco.painel('populacao').append(...surtoLivre.nos);
palco.rodape('populacao').append(sobre);

/* ---------- Indicadores ---------- */
const escIndicador = escolha<Indicador>('Indicador', 'indicador', Object.entries(INDICADORES).map(([id, d]) => [id as Indicador, d.nome]), (v) => {
  trocarBarras(() => { s.indicador = v; });
});
const escAno = escolha<string>('Ano', 'ano', ANOS_CIDADE.map((a) => [String(a), String(a)]), (v) => {
  trocarBarras(() => { s.ano = Number(v); });
});
palco.painel('cidades').append(escIndicador.grupo, escAno.grupo);
palco.rodape('cidades').append(el('p', { class: 'explicacao' }, 'Indicadores resumem as condições de saúde. Saneamento reduz doenças transmitidas pela água; vacinação reduz doenças imunopreveníveis; poluição do ar pesa nas doenças respiratórias. Um só número não explica tudo: compare vários e veja como mudam no tempo.'));

/* ---------- História ---------- */
const moverAno = (ano: number) => {
  s.anoHistoria = Math.max(1790, Math.min(2030, ano));
  palco.atualizar();
};
const ctrlAno = deslizante('Ano', { min: 1790, max: 2030 }, String, moverAno);
const marco = paragrafo();
palco.painel('historia').append(ctrlAno.caixa, marco);
const marcador = svg('g', {}, svg('path', { d: 'M0 6L-22 46H22z', fill: '#c92a2a', stroke: '#fff', 'stroke-width': 3 }), svg('circle', { cy: 36, r: 26, fill: '#fff', 'fill-opacity': 0.001 }));
const rotularMarcador = arrastavel(cena, marcador, { rotulo: 'Ano na linha do tempo', aoArrastar: (p) => moverAno(anoDeX(p.x)), aoMover: (dx, dy) => moverAno(s.anoHistoria + (dx || -dy) * 3) });
mundo.append(marcador);

/* ---------- Prever, observar, explicar ---------- */
function previsao(aba: Id, pergunta: Pergunta, preparar: () => void) {
  const poe = preverObservarExplicar('▶ Observar', () => {
    preparar();
    mudar();
    for (const c of document.querySelectorAll<HTMLInputElement>('.tela-mostrar input')) if (!c.checked) c.click();
    // Quem pede menos movimento vê o fim direto; nas cenas sem fim, a cena fica parada.
    if (!semMovimento()) palco.relogio.tocar();
    else if (palco.relogio.duracao < 3600) palco.relogio.irPara(palco.relogio.duracao);
  });
  poe.definir(pergunta);
  palco.rodape(aba).append(secao('Investigar: prever e observar', false, poe.caixa));
  return () => poe.definir(pergunta);
}
const previsoes = [
  previsao('corpo', { pergunta: 'Depois da vacina, o que acontece quando o vírus de verdade chega?', opcoes: ['Os anticorpos sobem mais rápido e em maior quantidade', 'O corpo reage como se nunca o tivesse visto', 'O vírus nem consegue entrar no corpo'], certa: 0, explicacao: 'As células de memória reconhecem o antígeno. A vacina não é uma barreira na entrada: ela deixa a defesa pronta.' },
    () => (s.vacinado = true)),
  previsao('populacao', { pergunta: 'Sarampo, com metade da população vacinada: o que acontece?', opcoes: ['Quase todos os não imunes adoecem', 'Só metade dos não vacinados adoece', 'O surto não começa'], certa: 0, explicacao: 'O sarampo é tão contagioso que 50% não bastam. É preciso cerca de 95% de vacinados para interromper a transmissão.' },
    () => Object.assign(s, { doenca: 'sarampo', cobertura: 50 })),
];

/* ---------- Desafios ---------- */
const montar = (extra: Partial<ReturnType<typeof inicial>>) => () => {
  s = { ...inicial(), ...extra };
  mudar();
};
const casosFinais = () => adoeceram(surto(s.doenca, s.cobertura / 100, s.semente)[RODADAS]);
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Sarampo: ajuste a vacinação para que menos de 10 pessoas adoeçam.', explicacao: 'Com cerca de 95% ou mais, o vírus quase não encontra quem contagiar: é a imunidade coletiva.', preparar: montar({ doenca: 'sarampo', cobertura: 40 }), conferir: () => s.doenca === 'sarampo' && casosFinais() < 10 },
  { enunciado: 'Poliomielite: ache uma cobertura que deixe menos de 10 doentes SEM vacinar todo mundo (máximo 95%).', explicacao: 'Quem não pôde se vacinar fica protegido porque o vírus não consegue circular.', preparar: montar({ doenca: 'polio', cobertura: 40 }), conferir: () => s.doenca === 'polio' && s.cobertura <= 95 && casosFinais() < 10 },
  { enunciado: 'O que a vacina coloca no corpo?', opcoes: ['Algo que ensina o sistema imunitário a reconhecer o germe, sem causar a doença como o germe natural', 'Anticorpos prontos que duram a vida toda', 'Um antibiótico que mata vírus'], certa: 0, explicacao: 'Pode ser o germe enfraquecido ou morto, um pedaço dele ou a instrução para o corpo fabricar esse pedaço. Quem produz a defesa é o próprio corpo. Anticorpos prontos são o soro, que age depressa e dura pouco.' },
  { enunciado: 'Qual doença humana foi erradicada do planeta graças à vacinação?', opcoes: ['Varíola', 'Sarampo', 'Gripe'], certa: 0, explicacao: 'O último caso natural foi em 1977 e a erradicação foi declarada em 1980.' },
  { enunciado: 'As internações por diarreia caíram muito numa cidade. Que política mais provavelmente ajudou?', opcoes: ['Água tratada e coleta de esgoto', 'Mais antenas de celular', 'Asfaltar as avenidas'], certa: 0, explicacao: 'Muitas diarreias são transmitidas por água e alimentos contaminados. A vacina contra o rotavírus também ajuda.' },
]));
palco.painel('desafio').append(trilha.caixa, ...surtoDesafio.nos);

/* ---------- Desenho ---------- */
function desenhar({ aba, tempo, mostrar }: Quadro<Id>) {
  abaAtual = aba;
  if (aba === 'corpo') {
    desenhoMundo.innerHTML = cenaCorpo({ dia: tempo, vacinado: s.vacinado, mostrar });
    dizer(fase, tempo === 0 ? 'Toque ▶ para os dias passarem.'
      : tempo < 30 ? (s.vacinado ? 'A vacina apresenta o antígeno: o corpo aprende a reconhecê-lo.' : 'Ainda não houve contato com o germe.')
        : tempo < 45 ? (s.vacinado ? 'O vírus chegou e a memória imunitária responde depressa.' : 'O vírus se multiplica enquanto o corpo ainda aprende a combatê-lo.')
          : 'A infecção passou. Restam anticorpos e células de memória.');
  } else if (aba === 'populacao' || aba === 'desafio') {
    const rodada = Math.floor(tempo);
    const filme = surto(s.doenca, s.cobertura / 100, s.semente);
    const quadro = filme[rodada];
    desenhoMundo.innerHTML = cenaPopulacao({ quadro, rodada, casos: adoeceram(quadro), mostrar, depois: filme[rodada + 1], f: tempo - rodada });
    dizer(sobre, `${DOENCAS[s.doenca].nota}${mostrar.has('contagem') ? ` Cada doente, sem ninguém imune, passaria para cerca de ${String(DOENCAS[s.doenca].r0).replace('.', ',')}. É preciso ${Math.round(limiar(s.doenca) * 100)}% de imunes (cerca de ${Math.round(coberturaNecessaria(s.doenca) * 100)}% de vacinados) para o surto perder força.` : ''}`);
  } else if (aba === 'cidades') desenhoMundo.innerHTML = cenaCidades({ indicador: s.indicador, ano: s.ano, antes: anima.ativo ? barrasAntes : undefined, f: suave(anima.f) });
  else desenhoMundo.innerHTML = cenaHistoria({ ano: s.anoHistoria });

  marcador.setAttribute('display', aba === 'historia' ? 'inline' : 'none');
  marcador.setAttribute('transform', `translate(${xAno(s.anoHistoria)} 448)`);
  rotularMarcador(`Ano na linha do tempo: ${s.anoHistoria}. Setas andam de 3 em 3 anos.`);
  escVacina.marcar(s.vacinado ? 'sim' : 'nao');
  surtoLivre.marcar();
  surtoDesafio.marcar();
  escIndicador.marcar(s.indicador);
  escAno.marcar(String(s.ano));
  ctrlAno.definir(s.anoHistoria);
  dizer(marco, [...MARCOS].reverse().find((m) => m[0] <= s.anoHistoria)?.[2] ?? 'A varíola deixava marcas e matava cerca de um em cada três doentes.');
}

palco.iniciar();
palco.relogio.pausar();
