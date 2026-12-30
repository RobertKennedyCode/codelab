/** Controle de número: arrastar ou usar os botões de menos e mais. */
import { botao } from '../base/controles';
import { el } from '../base/dom';

export function campo(nome: string, min: number, max: number, unidade: string, aoMudar: () => void) {
  const id = `campo-${nome.toLowerCase().replace(/\P{L}/gu, '')}`;
  const barra = el('input', { type: 'range', id, min: String(min), max: String(max), step: '1' });
  const valor = el('output', { for: id });
  const passo = (d: number) => { api.valor = api.valor + d; aoMudar(); };
  const menos = botao('−', () => passo(-1), 'claro');
  menos.setAttribute('aria-label', `Diminuir ${nome}`);
  const mais = botao('+', () => passo(1), 'claro');
  mais.setAttribute('aria-label', `Aumentar ${nome}`);
  const caixa = el('div', { class: 'passo-campo' }, el('label', { for: id }, nome, valor), menos, barra, mais);
  const mostrar = () => { valor.textContent = `${barra.value}${unidade}`; };
  barra.addEventListener('input', () => { mostrar(); aoMudar(); });
  const api = {
    caixa,
    get valor() { return Number(barra.value); },
    set valor(v: number) { barra.value = String(v); mostrar(); },
    travar(sim: boolean) { barra.disabled = menos.disabled = mais.disabled = sim; },
  };
  return api;
}
