/** Controles comuns às simulações. */
import { el } from './dom';
import './comum.css';

export function botao(texto: string, aoClicar: () => void, classe = '') {
  const b = el('button', { type: 'button', class: classe }, texto);
  b.addEventListener('click', aoClicar);
  return b;
}

/** Grupo de opções em que só uma fica marcada. */
export function escolha<T extends string>(titulo: string, nome: string, itens: Array<[T, string]>, aoEscolher: (valor: T) => void) {
  const grupo = el('fieldset', { class: nome }, el('legend', {}, titulo));
  const opcoes = itens.map(([valor, rotulo]) => {
    const opcao = el('input', { type: 'radio', name: nome, value: valor });
    opcao.addEventListener('change', () => aoEscolher(valor));
    grupo.append(el('label', { class: 'opcao' }, opcao, el('span', {}, rotulo)));
    return opcao;
  });
  return { grupo, marcar: (valor: T) => opcoes.forEach((o) => (o.checked = o.value === valor)) };
}
