/** Do DNA à proteína (Ensino Médio): transcrição, tradução e mutação. */
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { semMovimento } from '../../base/efeitos';
import { deslizante, trilhaDeDesafios } from '../../base/interacao';
import { montarPalco, type Aba, type Quadro } from '../../base/palco/palco';
import { misturar } from '../desafios';
import { letra, placa } from '../laboratorio';
import { lista, previsao } from '../mat8/ui';
import { aminoacido, codons, efeito, MOLDE, PAR_DNA, PAR_RNA, traduzir, transcrever, trocar, type Dna, type Rna } from './calculos';
import './estilo.css';

type Cena = 'transcrever' | 'traduzir' | 'mutacao';
type Tela = Cena | 'desafio';
const inicial = () => ({ feitas: 0, aviso: '', molde: [...MOLDE], pos: 10 });
let e = inicial();
let aba: Tela = 'transcrever';
let bancada: Cena = 'transcrever';
const N = MOLDE.length;
const relTraduzir = { duracao: 8, porSegundo: 0.6, passo: 1 };
const palco = montarPalco<Tela>(document.body, {
  pagina: 'dna-proteina.html',
  titulo: 'Do DNA à proteína',
  descricao: 'Fitas de DNA e RNA, ribossomo e cadeia de aminoácidos',
  roteiro: {
    objetivo: 'Explicar como a sequência de bases do DNA determina a sequência de aminoácidos de uma proteína e prever o efeito de trocar uma base.',
    perguntas: ['Por que o RNA mensageiro usa U no lugar de T?', 'Quantas bases são necessárias para escolher um aminoácido? Por que não bastam duas?', 'Uma mutação sempre muda a proteína?', 'Por que uma parada antes da hora costuma ser grave?'],
    atividade: 'Cada dupla recebe uma sequência de 12 bases do molde, escreve o RNA mensageiro e a cadeia de aminoácidos com a tabela do código genético e troca com outra dupla para conferir. Depois provoca uma mutação na simulação e classifica o efeito. O gene é inventado e muito curto: genes reais têm centenas ou milhares de bases. O desenho omite o processamento do RNA, as subunidades do ribossomo e as enzimas auxiliares, e as cores são convenção.',
  },
  abas: [
    { id: 'transcrever', rotulo: 'Transcrever', mostrar: [['dica', 'Regra dos pares']] },
    { id: 'traduzir', rotulo: 'Traduzir', relogio: relTraduzir, mostrar: [['nomes', 'Nome do aminoácido'], ['tabela', 'Códons do gene']] },
    { id: 'mutacao', rotulo: 'Mutação', mostrar: [['efeito', 'Efeito da mutação']] },
    { id: 'desafio', rotulo: 'Desafio', mostrar: [['dica', 'Regra dos pares']] },
  ] satisfies Aba<Tela>[],
  aoDesenhar: desenhar,
  aoTrocarAba: (nova) => { aba = nova; if (nova === 'desafio') trilha.abrir(); if (nova === 'traduzir' && !semMovimento()) palco.relogio.tocar(); },
  aoReiniciar: () => {
    e = inicial();
    bancada = 'transcrever';
    previsoes.forEach((p) => p.reiniciar());
    trilha.reiniciar();
    if (aba === 'desafio') trilha.abrir();
  },
});
const mudar = (parte: Partial<typeof e>) => { Object.assign(e, parte); palco.atualizar(); };
const fundo = svg('g');
const toques = svg('g');
palco.mundo.append(fundo, toques);

/* ---------- Bases ---------- */
const L = 28;
const X = (i: number) => 164 + i * L;
const COR: Record<Dna | Rna, string> = { A: '#2f9e44', T: '#e8590c', U: '#c2255c', C: '#1864ab', G: '#7a5200' };
/** Base como peça de encaixe; `acima` põe o suporte da fita em cima. */
const base = (b: Dna | Rna, x: number, y: number, acima: boolean, forte = false) => `<rect x="${x + 2}" y="${acima ? y - 12 : y + 34}" width="${L - 4}" height="12" fill="${acima ? '#5c7cfa' : b === 'U' || forte ? '#f783ac' : '#5c7cfa'}"/><rect x="${x + 2}" y="${y}" width="${L - 4}" height="34" rx="4" fill="${COR[b]}" stroke="${forte ? '#ffd43b' : '#fff'}" stroke-width="${forte ? 4 : 1.5}"/>${letra(b, x + L / 2, y + 24, 21, '#fff')}`;
const fita = (bases: Array<Dna | Rna>, y: number, acima: boolean, rna = false, x0 = 0) => `<rect x="${X(x0) - 4}" y="${acima ? y - 14 : y + 33}" width="${bases.length * L + 8}" height="15" rx="7" fill="${rna ? '#f783ac' : '#5c7cfa'}"/>` + bases.map((b, i) => base(b, X(x0 + i), y, acima).replace(/<rect[^>]*height="12"[^>]*\/>/, '')).join('');
const conta = (sigla: string, x: number, y: number, destaque = false) => `<circle cx="${x}" cy="${y}" r="29" fill="${destaque ? '#ffd43b' : '#d3f9d8'}" stroke="#14182b" stroke-width="3"/>${letra(sigla, x, y + 7, 20)}`;
/** Interior da célula, com o núcleo ao fundo na transcrição. */
const celula = (nucleo: boolean) => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${nucleo ? '#e5dbff' : '#fff4e6'}"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 173) % 1200 - 100}" cy="${(i * 89) % 640 - 20}" r="${5 + (i % 4) * 4}" fill="${nucleo ? '#d0bfff' : '#ffe0bd'}"/>`).join('')}${nucleo ? '' : '<ellipse cx="1010" cy="60" rx="170" ry="130" fill="#d0bfff" stroke="#9775fa" stroke-width="6"/>'}`;

function cenaTranscrever(ver: ReadonlySet<string>) {
  const rna = transcrever(e.molde);
  const k = e.feitas;
  // A outra fita do DNA se afasta onde a enzima já abriu.
  const outra = e.molde.map((b, i) => { const d = Math.max(0, 1 - Math.abs(i - k) / 4); return `<g transform="translate(0 ${-26 - 60 * d})">${base(PAR_DNA[b], X(i), 118, true)}</g>`; }).join('');
  const prox = k < N ? `<rect x="${X(k)}" y="214" width="${L}" height="36" rx="4" fill="#fff" stroke="#14182b" stroke-width="3" stroke-dasharray="6 5"/>` : '';
  return `${celula(true)}<ellipse cx="${X(Math.min(k, N - 1)) + L / 2}" cy="215" rx="98" ry="112" fill="#b2f2bb" opacity=".7" stroke="#2b8a3e" stroke-width="4"/>${outra}${fita(e.molde, 158, true).replace(/<rect[^>]*height="15"[^>]*\/>/, '')}<path d="M${X(0) - 4} 150H${X(N) + 4}" stroke="#5c7cfa" stroke-width="12" stroke-linecap="round"/>
    ${k ? fita(rna.slice(0, k), 216, false, true) : ''}${prox}${letra('RNA polimerase', X(Math.min(Math.max(k, 3), N - 4)) + L / 2, 316, 20, '#1b5e2a')}
    ${placa(150, 350, 700, 100)}${letra('DNA molde (em cima) → RNA mensageiro (embaixo)', 500, 386, 22)}${letra(k >= N ? 'Transcrição completa: o RNA sai do núcleo.' : `${k} de ${N} bases. Próxima do molde: ${e.molde[k]}`, 500, 424, 22, '#364fc7')}
    ${ver.has('dica') ? placa(230, 470, 540, 54) + letra('molde A→U · T→A · C→G · G→C', 500, 505, 23) : ''}${e.aviso ? letra(e.aviso, 500, 566, 22, '#a51111') : ''}`;
}
function cenaTraduzir(t: number, ver: ReadonlySet<string>) {
  const rna = transcrever(e.molde);
  const lista8 = codons(rna);
  const cadeia = traduzir(rna);
  const k = Math.min(7, Math.floor(t));
  const x = X(k * 3);
  const feitos = Math.min(cadeia.length, k + (t % 1 > 0.5 || t >= 8 ? 1 : 0));
  const parada = k >= cadeia.length;
  const { sigla, nome } = aminoacido(lista8[k]);
  const anti = [...lista8[k]].map((b) => PAR_RNA[b as Rna]);
  const chega = Math.min(1, (t % 1) * 2);
  const trna = parada ? '' : `<g transform="translate(${(1 - chega) * 120} ${-(1 - chega) * 90})"><path d="M${x + 42} 214v-52M${x + 4} 224q0-30 38-30t38 30" fill="none" stroke="#e8590c" stroke-width="10" stroke-linecap="round"/>${anti.map((b, i) => base(b, x + i * L, 224, true).replace(/<rect[^>]*height="12"[^>]*\/>/, '')).join('')}${feitos > k ? '' : conta(sigla, x + 42, 138, true)}</g>`;
  return `${celula(false)}<path d="M${x - 40} 236q0-116 82-116t82 116v34H${x - 40}z" fill="#ffe066" fill-opacity=".75" stroke="#b08900" stroke-width="4"/>${trna}${fita(rna, 270, false, true)}<path d="M${x - 52} 322h188q0 50-94 50t-94-50z" fill="#ffd43b" fill-opacity=".8" stroke="#b08900" stroke-width="4"/>
    <rect x="${x - 1}" y="266" width="${L * 3 + 2}" height="42" rx="6" fill="none" stroke="#14182b" stroke-width="4"/>
    ${placa(150, 400, 700, 100)}${letra('cadeia de aminoácidos', 166, 428, 20, '#14182b', 'start')}<path d="M200 466H${200 + Math.max(0, feitos - 1) * 88}" stroke="#14182b" stroke-width="6"/>${cadeia.slice(0, feitos).map((a, i) => conta(a, 200 + i * 88, 466)).join('')}
    ${placa(230, 516, 540, 70)}${letra(parada ? `${lista8[k]}: códon de parada, a proteína se solta` : `códon ${lista8[k]} → ${ver.has('nomes') ? nome : sigla}`, 500, 560, 24)}${letra('ribossomo', x + 42, 108, 20, '#6b5000')}
    ${ver.has('tabela') ? placa(150, 14, 700, 66) + [...new Set(lista8)].map((c, i) => letra(c, 192 + i * 88, 40, 20, '#364fc7') + letra(aminoacido(c).sigla, 192 + i * 88, 67, 20)).join('') : ''}`;
}
function cenaMutacao(ver: ReadonlySet<string>) {
  const linha = (molde: Dna[], y: number, nome: string, marca: boolean) => {
    const rna = transcrever(molde);
    const cadeia = traduzir(rna);
    return letra(nome, 164, y - 24, 21, '#14182b', 'start') + molde.map((b, i) => base(b, X(i), y, true, marca && i === e.pos)).join('') + rna.map((b, i) => base(b, X(i), y + 38, false, marca && i === e.pos)).join('') + cadeia.map((a, i) => conta(a, X(i * 3) + 42, y + 124, marca && a !== traduzir(transcrever(MOLDE))[i])).join('');
  };
  return `${celula(false)}${linha(MOLDE, 66, 'original: molde, RNA e proteína', false)}<path d="M150 236H850" stroke="#ced4da" stroke-width="3"/>${linha(e.molde, 292, 'com a mutação', true)}${placa(130, 480, 740, 92)}${letra(`posição ${e.pos + 1}: ${MOLDE[e.pos]} → ${e.molde[e.pos]}`, 500, 516, 24)}${letra(ver.has('efeito') ? efeito(e.molde) : 'Qual é o efeito na proteína?', 500, 550, 19, '#364fc7')}`;
}

/* ---------- Controles ---------- */
function encaixar(b: Rna) {
  if (e.feitas >= N) return;
  const certa = transcrever(e.molde)[e.feitas];
  mudar(b === certa ? { feitas: e.feitas + 1, aviso: '' } : { aviso: `${b} não faz par com ${e.molde[e.feitas]}. Tente outra.` });
}
const teclado = () => el('div', { class: 'numeros' }, ...(['A', 'U', 'C', 'G'] as Rna[]).map((b) => botao(b, () => encaixar(b))));
const completar = botao('Completar sozinho', () => mudar({ feitas: N, aviso: '' }), 'opcional');
palco.painel('transcrever').append(teclado(), completar);
const mutar = (pos: number, b: Dna) => mudar({ pos, molde: trocar(MOLDE, pos, b) });
const ctrlMutacao = () => {
  const pos = deslizante('Posição no molde', { min: 1, max: N }, String, (v) => mutar(v - 1, MOLDE[v - 1]));
  const nova = lista('Base nessa posição', (['A', 'T', 'C', 'G'] as Dna[]).map((b) => [b, b] as [Dna, string]), (b) => mutar(e.pos, b));
  return { nos: [pos.caixa, nova.caixa], atualizar() { pos.definir(e.pos + 1); nova.definir(e.molde[e.pos]); } };
};
const [u1, u2] = [ctrlMutacao(), ctrlMutacao()];
palco.painel('mutacao').append(...u1.nos);
const previsoes = [
  previsao({ pergunta: 'O molde de DNA tem a sequência T A C. Qual trecho de RNA mensageiro se forma?', opcoes: ['A U G', 'A T G', 'T A C'], certa: 0, explicacao: 'T pareia com A, A pareia com U e C pareia com G. No RNA não existe T: entra a uracila.' }, () => { palco.marcar('dica'); mudar({ feitas: 3, aviso: '' }); }),
  previsao({ pergunta: 'O gene tem 24 bases. Quantos aminoácidos terá a proteína?', opcoes: ['24', '8', '7'], certa: 2, explicacao: 'São 8 códons de 3 bases, mas o último é de parada e não coloca aminoácido.' }, () => { palco.relogio.voltar(); if (semMovimento()) palco.relogio.irPara(8); else palco.relogio.tocar(); }, 'Traduzir e observar'),
  previsao({ pergunta: 'Na posição 6, A vira G no molde. O que muda na proteína?', opcoes: ['Nada', 'Um aminoácido é trocado', 'A proteína para antes'], certa: 0, explicacao: 'O códon passa de GCU para GCC, e os dois significam alanina. O código tem sinônimos: é a mutação silenciosa.' }, () => { mutar(5, 'G'); palco.marcar('efeito'); }, 'Trocar e observar'),
];
(['transcrever', 'traduzir', 'mutacao'] as const).forEach((id, i) => palco.rodape(id).append(previsoes[i].caixa));

const emCena = (c: Cena, f: () => void = () => {}) => () => { bancada = c; e = inicial(); f(); palco.atualizar(); };
const trilha = trilhaDeDesafios(misturar([
  { enunciado: 'Transcreva as 6 primeiras bases do molde.', explicacao: 'TACCGA forma AUGGCU: dois códons.', conferir: () => e.feitas >= 6, preparar: emCena('transcrever') },
  { enunciado: 'Provoque uma mutação que encurte a proteína.', explicacao: 'Troque uma base que transforme um códon em UAA, UAG ou UGA. Um exemplo é a posição 10, de C para A.', conferir: () => efeito(e.molde).startsWith('Sem sentido'), preparar: emCena('mutacao') },
  { enunciado: 'Provoque uma mutação silenciosa.', explicacao: 'Mudar a terceira base do códon muitas vezes mantém o aminoácido.', conferir: () => efeito(e.molde).startsWith('Silenciosa'), preparar: emCena('mutacao') },
  { enunciado: 'Qual molécula leva a informação do núcleo ao ribossomo?', opcoes: ['RNA mensageiro', 'RNA transportador', 'DNA polimerase'], certa: 0, explicacao: 'O RNA transportador leva os aminoácidos até o ribossomo.', preparar: emCena('transcrever') },
  { enunciado: 'Quantos códons diferentes existem com 4 bases, 3 a 3?', opcoes: ['12', '20', '64'], certa: 2, explicacao: '4 × 4 × 4 = 64, para 20 aminoácidos e a parada: por isso há sinônimos.', preparar: emCena('mutacao') },
]));
const teclas = teclado();
palco.painel('desafio').append(trilha.caixa, teclas, ...u2.nos);

function desenhar({ aba: tela, tempo, mostrar }: Quadro<Tela>) {
  aba = tela;
  const cena: Cena = tela === 'desafio' ? bancada : tela;
  // A tradução mostra sempre o gene original; a mutação tem a sua própria aba.
  fundo.innerHTML = cena === 'transcrever' ? cenaTranscrever(mostrar) : cena === 'traduzir' ? cenaTraduzir(tempo, mostrar) : cenaMutacao(mostrar);
  u1.atualizar();
  u2.atualizar();
  completar.disabled = e.feitas >= N;
  teclas.hidden = bancada !== 'transcrever';
  u2.nos.forEach((n) => (n.hidden = bancada !== 'mutacao'));
}
palco.iniciar();
