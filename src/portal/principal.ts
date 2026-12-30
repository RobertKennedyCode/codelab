/** Página inicial institucional: catálogo por ano, orientação ao professor e referências. */
import { el } from '../base/dom';
import { linkPular } from '../base/marca';
import { CATALOGO } from '../dados/catalogo';
import { JOGOS } from '../dados/jogos';
import type { Ano, ItemCatalogo } from '../dados/tipos';
import { ANOS, filtrar, materia, nomeDoAno, type Materia } from './filtro';
import { MINIATURAS } from './miniaturas';
import { sistemaSolar } from './solar';
import './portal.css';

const BNCC_PDF = 'https://cdn.mec.gov.br/basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf';
const miniatura = (pagina: string) => MINIATURAS[pagina];

let ano: Ano = 6;
let escolhida: Materia | 'Todos' = 'Todos';

function logo(arquivo: string, nome: string, classe: string) {
  return el('span', { class: `selo-marca ${classe}` }, el('img', { src: `./logos/${arquivo}`, alt: nome }));
}

/* ---------- Cabeçalho ---------- */
const cabecalho = el(
  'header',
  {},
  el(
    'div',
    { class: 'barra largura' },
    // O nome da plataforma em destaque; os logos, pequenos, no canto direito.
    el('p', { class: 'nome' }, el('strong', {}, 'CodeLab'), el('span', {}, 'Matemática, Ciências, Física, Química e Biologia')),
    el('div', { class: 'marcas' }, logo('colegio-cpi.png', 'Colégio CPI', 'cpi'), logo('the-code-academy.png', 'The Code Academy', 'tca')),
  ),
  el(
    'nav',
    { 'aria-label': 'Seções' },
    el(
      'ul',
      { class: 'largura' },
      ...[['#catalogo', 'Simulações'], ['#jogos', 'Jogos'], ['#professor', 'Para o professor'], ['#privacidade', 'Privacidade'], ['#referencias', 'Referências']].map(
        ([destino, texto]) => el('li', {}, el('a', { href: destino }, texto)),
      ),
    ),
  ),
);

/* ---------- Abertura ---------- */
const abertura = el(
  'div',
  { class: 'abertura' },
  el(
    'div',
    { class: 'largura colunas' },
    el(
      'div',
      {},
      el('h1', {}, 'Laboratório virtual de ensino'),
      el('p', {}, 'Simulações de Matemática, Ciências, Física, Química e Biologia para demonstrar conteúdos em sala de aula, do 6º ano ao Ensino Médio, organizadas pela Base Nacional Comum Curricular.'),
      el('p', { class: 'acoes' }, el('a', { class: 'botao', href: '#catalogo' }, 'Ver simulações'), el('a', { class: 'botao claro', href: '#professor' }, 'Orientações ao professor')),
    ),
    sistemaSolar(),
  ),
);

/* ---------- Catálogo ---------- */
function cartao(item: ItemCatalogo, comAno: boolean) {
  return el(
    'li',
    { class: 'cartao' },
    el('img', { src: miniatura(item.pagina!), alt: '', width: '560', height: '350', loading: 'lazy' }),
    el(
      'div',
      {},
      el('p', { class: 'materia' }, comAno ? `${materia(item)} · ${nomeDoAno(item.ano)}` : materia(item)),
      el('h3', {}, el('a', { href: `./${item.pagina}` }, item.titulo)),
      el('p', {}, item.resumo),
      el('p', { class: 'codigos' }, item.habilidades.join(' · ') || 'Habilidades da BNCC em conferência'),
    ),
  );
}

const abasAno = el('div', { class: 'anos', role: 'group', 'aria-label': 'Ano escolar' });
const botoesAno = ANOS.map((n) => {
  const b = el('button', { type: 'button' }, nomeDoAno(n));
  b.addEventListener('click', () => {
    ano = n;
    escolhida = 'Todos';
    desenhar();
  });
  abasAno.append(b);
  return b;
});
const busca = el('input', { type: 'search', id: 'busca', placeholder: 'Título ou código, ex.: EF06CI11', autocomplete: 'off' });
const materias = el('select', { id: 'materia' });
const contagem = el('p', { class: 'contagem', role: 'status' });
const verTodas = el('button', { type: 'button', class: 'ver-todas' });
verTodas.addEventListener('click', () => {
  escolhida = 'Todos';
  desenhar();
  busca.focus();
});
const lista = el('div');

function desenhar() {
  const doAno = CATALOGO.filter((i) => i.ano === ano);
  // A busca olha todos os anos; sem busca, mostra o ano escolhido.
  const buscando = busca.value.trim() !== '';
  const base = buscando ? CATALOGO : doAno;
  const nomes = [...new Set(base.map(materia))];
  if (escolhida !== 'Todos' && !nomes.includes(escolhida)) escolhida = 'Todos';
  materias.replaceChildren(el('option', { value: 'Todos' }, 'Todas as matérias'), ...nomes.map((n) => el('option', { value: n }, n)));
  materias.value = escolhida;
  botoesAno.forEach((b, i) => b.setAttribute('aria-pressed', String(ANOS[i] === ano)));

  const achados = filtrar(base, escolhida, busca.value);
  const disponiveis = achados.filter((i) => i.pagina);
  const emPreparo = achados.filter((i) => !i.pagina);
  const quantas = disponiveis.length === 1 ? '1 simulação' : `${disponiveis.length} simulações`;
  const onde = escolhida === 'Todos' ? '' : ` em ${escolhida}`;
  contagem.textContent = !disponiveis.length
    ? `Nenhuma simulação encontrada${onde}. Confira a grafia ou tente outro termo.`
    : `${quantas}${onde}, ${buscando ? 'em todos os anos' : `no ${nomeDoAno(ano)}`}`;
  // O filtro de matéria pode estar escondendo o que a pessoa procura.
  const fora = escolhida === 'Todos' ? 0 : filtrar(base, 'Todos', busca.value).length - achados.length;
  verTodas.hidden = !(buscando && fora > 0);
  verTodas.textContent = fora === 1 ? 'Ver mais 1 em outra matéria' : `Ver mais ${fora} em outras matérias`;
  lista.replaceChildren(
    el('ul', { class: 'cartoes' }, ...disponiveis.map((i) => cartao(i, buscando))),
    ...(emPreparo.length
      ? [
          el(
            'details',
            { class: 'preparo' },
            el('summary', {}, `Em preparação (${emPreparo.length})`),
            el('ul', {}, ...emPreparo.map((i) => el('li', {}, `${i.titulo} (${materia(i)}, ${nomeDoAno(i.ano)}) · ${i.habilidades.join(', ')}`))),
          ),
        ]
      : []),
  );
}
busca.addEventListener('input', desenhar);
materias.addEventListener('change', () => {
  escolhida = materias.value as Materia | 'Todos';
  desenhar();
});

const catalogo = el(
  'section',
  { id: 'catalogo', class: 'largura', 'aria-labelledby': 't-catalogo' },
  el('h2', { id: 't-catalogo' }, 'Simulações'),
  abasAno,
  el('search', { class: 'filtros' }, el('label', { for: 'busca' }, 'Buscar', busca), el('label', { for: 'materia' }, 'Matéria', materias)),
  contagem,
  verTodas,
  lista,
);

const jogos = el(
  'section',
  { id: 'jogos', class: 'faixa-clara', 'aria-labelledby': 't-jogos' },
  el(
    'div',
    { class: 'largura' },
    el('h2', { id: 't-jogos' }, 'Jogos'),
    el('p', {}, 'Para revisar a matéria sozinho ou em duas equipes na lousa. Cada jogo tem três níveis, pode ser usado com ou sem tempo e explica a resposta de cada rodada.'),
    el('ul', { class: 'cartoes' }, ...ANOS.flatMap((n) => JOGOS.filter((j) => j.ano === n)).map((j) => cartao(j, true))),
  ),
);

/* ---------- Informações ---------- */
const professor = el(
  'section',
  { id: 'professor', class: 'secao', 'aria-labelledby': 't-professor' },
  el(
    'div',
    { class: 'largura' },
    el('h2', { id: 't-professor' }, 'Para o professor'),
    el('p', {}, 'Escolha o ano ou busque o código da BNCC do seu planejamento. Antes de mostrar o resultado, peça à turma que registre o que acha que vai acontecer. Em sala, projete em tela cheia e use o roteiro da própria simulação, com objetivo, perguntas e atividade.'),
  ),
);

const privacidade = el(
  'section',
  { id: 'privacidade', class: 'largura', 'aria-labelledby': 't-privacidade' },
  el('h2', { id: 't-privacidade' }, 'Privacidade e acessibilidade'),
  el('p', {}, 'O CodeLab não tem cadastro nem login e não coleta dados de alunos. As páginas podem ser usadas com teclado e reduzem as animações quando o aparelho pede. Ainda não passaram por auditoria formal de acessibilidade.'),
);

// Referência no formato da ABNT NBR 6023.
const rodape = el(
  'footer',
  { id: 'referencias' },
  el(
    'div',
    { class: 'largura' },
    el('h2', {}, 'Referências'),
    el(
      'p',
      {},
      'BRASIL. Ministério da Educação. ',
      el('strong', {}, 'Base Nacional Comum Curricular'),
      ': educação é a base. Brasília, DF: MEC, 2018. Disponível em: ',
      el('a', { href: BNCC_PDF }, BNCC_PDF),
      '. Acesso em: 26 dez. 2026.',
    ),
    el('p', {}, 'O agrupamento das simulações é uma proposta do CodeLab e não faz parte da BNCC. Projeto do Prof. Robert Kennedy.'),
  ),
);

document.body.replaceChildren(
  linkPular(),
  cabecalho,
  el('main', { id: 'conteudo', tabindex: '-1' }, abertura, catalogo, jogos, professor, privacidade),
  rodape,
);
desenhar();
