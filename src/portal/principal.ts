/** Página inicial: as quatro áreas (6º ao 9º ano), busca e filtro. */
import { escolha } from '../base/controles';
import { el } from '../base/dom';
import { barraDaMarca, linkPular } from '../base/marca';
import { CATALOGO } from '../dados/catalogo';
import type { ItemCatalogo } from '../dados/tipos';
import { ANOS, filtrar, materia, type Materia } from './filtro';
import '../base/moldura.css';
import './portal.css';
import './animacoes.css';
import { arte, HEROI } from './artes';

const ICONES: Record<string, string> = {
  fracoes: '🍕', misturas: '🧪', inteiros: '🌊', 'placas-tectonicas': '🌋',
  'reta-equacao': '📈', sistemas: '✖️', circuitos: '💡', pitagoras: '📐', 'luz-cores': '🔦',
  'reta-numerica': '📏', porcentagem: '🧱', probabilidade: '🎲', angulos: '📐', 'perimetro-area': '🌱',
  'operacoes-fracoes': '➕', 'valor-posicional': '🔢', 'multiplos-primos': '🧩', estimativa: '🫙', 'balanca-igualdade': '⚖️', partilha: '🤝',
  'prismas-piramides': '🔺', poligonos: '⬡', medidas: '🧴', 'planta-baixa': '🏠', graficos: '📊', fluxogramas: '🔀',
  'transformacoes-quimicas': '🧫', celulas: '🦠', 'corpo-movimento': '💪', 'rochas-fosseis': '🪨', 'terra-redonda': '⛵',
  'plano-ampliacao': '🗺️', 'olho-lentes': '👁️', 'camadas-terra': '🌍', gnomon: '☀️',
};

let componente: Materia | 'Todos' = 'Todos';

function cartao(item: ItemCatalogo) {
  const pronta = Boolean(item.pagina);
  const titulo = el('h3', {}, pronta ? el('a', { href: `./${item.pagina}` }, item.titulo) : item.titulo);
  return el(
    'li',
    { class: `cartao ${item.componente === 'Ciências' ? 'ciencias' : 'matematica'}${pronta ? '' : ' em-obra'}` },
    arte(item.id) ?? el('span', { class: 'icone', 'aria-hidden': 'true' }, pronta ? (ICONES[item.id] ?? '🔭') : '🚧'),
    el('p', { class: 'etiquetas' }, el('span', { class: 'componente' }, materia(item)), ...(pronta ? [] : [el('span', { class: 'selo-obra' }, 'em construção')])),
    titulo,
    el('p', {}, item.resumo),
    el('p', { class: 'codigos' }, `BNCC: ${item.habilidades.join(', ')}`),
  );
}

const areas = el('div', { class: 'areas' });
const contagem = el('p', { class: 'contagem', role: 'status' });
const busca = el('input', { type: 'search', id: 'busca', placeholder: 'Ex.: frações ou EF07MA03', autocomplete: 'off' });

function desenhar() {
  const achados = filtrar(CATALOGO, componente, busca.value);
  const prontas = achados.filter((i) => i.pagina).length;
  contagem.textContent = `${achados.length} ${achados.length === 1 ? 'simulação' : 'simulações'} no mapa, ${prontas} ${prontas === 1 ? 'disponível' : 'disponíveis'}.`;
  areas.replaceChildren(
    ...ANOS.map((ano) => {
      const doAno = achados.filter((i) => i.ano === ano).sort((a, b) => Number(Boolean(b.pagina)) - Number(Boolean(a.pagina)));
      return el(
        'section',
        { class: `area-ano ano-${ano}`, id: `ano-${ano}`, 'aria-labelledby': `titulo-${ano}` },
        el('h2', { id: `titulo-${ano}` }, `${ano}º ano`),
        doAno.length ? el('ul', { class: 'cartoes' }, ...doAno.map(cartao)) : el('p', {}, 'Nenhuma simulação com esse filtro.'),
      );
    }),
  );
}

busca.addEventListener('input', desenhar);
const filtro = escolha<Materia | 'Todos'>('Matéria', 'abas', [['Todos', 'Todos'], ['Matemática', '➗ Matemática'], ['Ciências', '🔬 Ciências (6º ao 8º)'], ['Física', '⚡ Física (9º)'], ['Química', '⚗️ Química (9º)'], ['Biologia', '🧬 Biologia (9º)']], (valor) => {
  componente = valor;
  desenhar();
});
filtro.marcar('Todos');

const cabecalho = el(
  'header',
  { class: 'capa' },
  el('p', {}, 'CodeLab · by The Code Academy'),
  el('h1', {}, 'Mexa, teste e descubra.'),
  el('p', {}, 'Simulações interativas do 6º ao 9º ano, alinhadas à BNCC. Sem login e sem coleta de dados de alunos.'),
  el('nav', { 'aria-label': 'Anos' }, el('ul', {}, ...ANOS.map((ano) => el('li', {}, el('a', { href: `#ano-${ano}` }, `${ano}º ano`))))),
);

const heroi = el('div', { class: 'heroi', 'aria-hidden': 'true' });
heroi.innerHTML = HEROI;
cabecalho.append(heroi);

const principal = el(
  'main',
  { id: 'conteudo', tabindex: '-1' },
  el('search', { class: 'filtros' }, el('label', { for: 'busca' }, 'Buscar por título ou código BNCC', busca), filtro.grupo),
  contagem,
  areas,
);

// Referência no formato da ABNT NBR 6023.
const rodape = el(
  'footer',
  { class: 'rodape' },
  el('h2', {}, 'Referências'),
  el(
    'p',
    {},
    'BRASIL. Ministério da Educação. ',
    el('strong', {}, 'Base Nacional Comum Curricular'),
    ': educação é a base. Brasília, DF: MEC, 2018. Disponível em: ',
    el('a', { href: 'https://cdn.mec.gov.br/basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf' }, 'https://cdn.mec.gov.br/basenacionalcomum.mec.gov.br/images/BNCC_EI_EF_110518_versaofinal_site.pdf'),
    '. Acesso em: 26 dez. 2026.',
  ),
  el('p', {}, 'O agrupamento das simulações é uma proposta do CodeLab e não faz parte da BNCC. Projeto do Prof. Robert Kennedy.'),
);

document.body.replaceChildren(linkPular(), el('div', { class: 'moldura' }, barraDaMarca(false), cabecalho, principal, rodape));
desenhar();
