/** Página inicial institucional: catálogo por ano, orientação ao professor e referências. */
import { el } from '../base/dom';
import { linkPular } from '../base/marca';
import { HABILIDADES } from '../dados/bncc';
import { CATALOGO } from '../dados/catalogo';
import type { Ano, ItemCatalogo } from '../dados/tipos';
import { ANOS, filtrar, materia, type Materia } from './filtro';
import { MINIATURAS } from './miniaturas';
import './portal.css';

const BNCC_PDF = 'https://cdn.mec.gov.br/basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf';
const miniatura = (pagina: string) => MINIATURAS[pagina];
const prontas = CATALOGO.filter((i) => i.pagina);

let ano: Ano = 6;
let escolhida: Materia | 'Todos' = 'Todos';

function logo(arquivo: string, nome: string, classe: string) {
  return el('span', { class: `selo-marca ${classe}` }, el('img', { src: `./logos/${arquivo}`, alt: nome }));
}

/* ---------- Cabeçalho ---------- */
const cabecalho = el(
  'header',
  {},
  el('p', { class: 'faixa' }, 'Colégio CPI · The Code Academy'),
  el(
    'div',
    { class: 'barra largura' },
    el(
      'div',
      { class: 'marcas' },
      logo('colegio-cpi.png', 'Colégio CPI', 'cpi'),
      logo('the-code-academy.png', 'The Code Academy', 'tca'),
      el('p', { class: 'nome' }, el('strong', {}, 'CodeLab'), el('span', {}, 'Laboratório virtual de Ciências e Matemática')),
    ),
    el(
      'nav',
      { 'aria-label': 'Seções' },
      el(
        'ul',
        {},
        ...[['#catalogo', 'Simulações'], ['#professor', 'Para o professor'], ['#privacidade', 'Privacidade'], ['#referencias', 'Referências']].map(
          ([destino, texto]) => el('li', {}, el('a', { href: destino }, texto)),
        ),
      ),
    ),
  ),
);

/* ---------- Abertura ---------- */
const destaque = prontas.find((i) => i.id === 'camadas-terra') ?? prontas[0];
const abertura = el(
  'div',
  { class: 'abertura' },
  el(
    'div',
    { class: 'largura colunas' },
    el(
      'div',
      {},
      el('p', { class: 'sobretitulo' }, 'Ensino Fundamental · Anos finais'),
      el('h1', {}, 'Laboratório virtual de Ciências e Matemática'),
      el('p', {}, 'Simulações para demonstrar conteúdos em sala de aula, do 6º ao 9º ano, cada uma ligada a habilidades da Base Nacional Comum Curricular.'),
      el('p', { class: 'acoes' }, el('a', { class: 'botao', href: '#catalogo' }, 'Ver simulações'), el('a', { class: 'botao claro', href: '#professor' }, 'Orientações ao professor')),
    ),
    el(
      'figure',
      { class: 'destaque' },
      el('img', { src: miniatura(destaque.pagina!), alt: `Tela da simulação ${destaque.titulo}`, width: '560', height: '350' }),
      el('figcaption', {}, `${destaque.titulo} · ${destaque.habilidades.join(', ')}`),
    ),
  ),
);

/** Número que conta até o valor (só CSS). O texto real fica disponível para leitores de tela. */
function numero(valor: number, legenda: string) {
  return el(
    'li',
    {},
    el('span', { class: 'contador', style: `--alvo:${valor}`, 'aria-hidden': 'true' }),
    el('span', { class: 'so-leitor' }, String(valor)),
    el('span', {}, legenda),
  );
}
const numeros = el(
  'ul',
  { class: 'numeros largura' },
  numero(prontas.length, 'simulações disponíveis'),
  numero(CATALOGO.length, 'temas no plano do catálogo'),
  numero(HABILIDADES.length, 'habilidades da BNCC consultadas'),
  numero(ANOS.length, 'anos do Ensino Fundamental'),
);

/* ---------- Catálogo ---------- */
function cartao(item: ItemCatalogo) {
  return el(
    'li',
    { class: 'cartao' },
    el('img', { src: miniatura(item.pagina!), alt: '', width: '560', height: '350', loading: 'lazy' }),
    el(
      'div',
      {},
      el('p', { class: 'materia' }, materia(item)),
      el('h3', {}, el('a', { href: `./${item.pagina}` }, item.titulo)),
      el('p', {}, item.resumo),
      el('p', { class: 'codigos' }, item.habilidades.join(' · ')),
    ),
  );
}

const abasAno = el('div', { class: 'anos', role: 'group', 'aria-label': 'Ano escolar' });
const botoesAno = ANOS.map((n) => {
  const b = el('button', { type: 'button' }, `${n}º ano`);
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
const lista = el('div');

function desenhar() {
  const doAno = CATALOGO.filter((i) => i.ano === ano);
  const nomes = [...new Set(doAno.map(materia))];
  materias.replaceChildren(el('option', { value: 'Todos' }, 'Todas as matérias'), ...nomes.map((n) => el('option', { value: n }, n)));
  materias.value = escolhida;
  botoesAno.forEach((b, i) => b.setAttribute('aria-pressed', String(ANOS[i] === ano)));

  // A busca olha os quatro anos; sem busca, mostra o ano escolhido.
  const achados = filtrar(busca.value.trim() ? CATALOGO : doAno, escolhida, busca.value);
  const disponiveis = achados.filter((i) => i.pagina);
  const emPreparo = achados.filter((i) => !i.pagina);
  contagem.textContent = busca.value.trim()
    ? `${disponiveis.length} disponíveis na busca, em todos os anos`
    : `${disponiveis.length} simulações disponíveis no ${ano}º ano`;
  lista.replaceChildren(
    el('ul', { class: 'cartoes' }, ...disponiveis.map(cartao)),
    ...(emPreparo.length
      ? [
          el(
            'details',
            { class: 'preparo' },
            el('summary', {}, `Em preparação (${emPreparo.length})`),
            el('ul', {}, ...emPreparo.map((i) => el('li', {}, `${i.titulo} (${materia(i)}, ${i.ano}º ano) · ${i.habilidades.join(', ')}`))),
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
  lista,
);

/* ---------- Informações ---------- */
const passo = (titulo: string, texto: string) => el('li', {}, el('h3', {}, titulo), el('p', {}, texto));
const professor = el(
  'section',
  { id: 'professor', class: 'faixa-clara', 'aria-labelledby': 't-professor' },
  el(
    'div',
    { class: 'largura' },
    el('h2', { id: 't-professor' }, 'Para o professor'),
    el(
      'ol',
      { class: 'passos' },
      passo('Escolha pela habilidade', 'Selecione o ano ou busque o código da BNCC previsto no seu planejamento.'),
      passo('Peça a previsão', 'Antes de mostrar o resultado, peça à turma que registre o que acha que vai acontecer.'),
      passo('Demonstre e discuta', 'Projete em tela cheia e use o roteiro da própria simulação, com objetivo, perguntas e atividade.'),
    ),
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
  el('main', { id: 'conteudo', tabindex: '-1' }, abertura, numeros, catalogo, professor, privacidade),
  rodape,
);
desenhar();
