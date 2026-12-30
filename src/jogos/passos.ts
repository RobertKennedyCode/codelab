/** Controle de número: arrastar ou usar os botões de menos e mais. */
import { botao } from '../base/controles';
import { el } from '../base/dom';

export function campo(nome: string, min: number, max: number, unidade: string, aoMudar: () => void, passoDe = 1) {
  const id = `campo-${nome.toLowerCase().replace(/\P{L}/gu, '')}`;
  const barra = el('input', { type: 'range', id, min: String(min), max: String(max), step: String(passoDe) });
  const valor = el('output', { for: id });
  const titulo = el('span', {}, nome);
  const passo = (d: number) => { api.valor = api.valor + d * Number(barra.step); aoMudar(); };
  const menos = botao('−', () => passo(-1), 'claro');
  const mais = botao('+', () => passo(1), 'claro');
  const caixa = el('div', { class: 'passo-campo' }, el('label', { for: id }, titulo, valor), menos, barra, mais);
  const mostrar = () => { valor.textContent = `${barra.value.replace('-', '−').replace('.', ',')}${unidade}`; };
  barra.addEventListener('input', () => { mostrar(); aoMudar(); });
  const api = {
    caixa,
    get valor() { return Number(barra.value); },
    set valor(v: number) { barra.value = String(v); mostrar(); },
    travar(sim: boolean) { barra.disabled = menos.disabled = mais.disabled = sim; },
    nome(n: string) {
      titulo.textContent = n;
      menos.setAttribute('aria-label', `Diminuir ${n}`);
      mais.setAttribute('aria-label', `Aumentar ${n}`);
    },
  };
  api.nome(nome);
  return api;
}
