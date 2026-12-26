/** Identidade comum: logos, link "voltar ao início" e "pular para o conteúdo". */
import { el } from './dom';
import './marca.css';

/** Os logos aparecem sobre branco, sem distorção nem recoloração; o CSS só recorta a margem. */
export function logos() {
  const logo = (classe: string, arquivo: string, nome: string) =>
    el('span', { class: `logo ${classe}` }, el('img', { src: `./logos/${arquivo}`, alt: nome }));
  return el(
    'div',
    { class: 'logos' },
    logo('logo-codeacademy', 'the-code-academy.png', 'The Code Academy'),
    logo('logo-cpi', 'colegio-cpi.png', 'Colégio CPI'),
  );
}

export function barraDaMarca(comVolta: boolean) {
  const barra = el('nav', { class: 'barra-marca', 'aria-label': 'CodeLab' });
  if (comVolta) barra.append(el('a', { class: 'voltar', href: './index.html' }, '← Voltar ao início'));
  barra.append(logos());
  return barra;
}

export function linkPular() {
  const link = el('a', { class: 'pular', href: '#conteudo' }, 'Pular para o conteúdo');
  link.addEventListener('click', (evento) => {
    evento.preventDefault();
    const alvo = document.getElementById('conteudo');
    alvo?.focus();
    alvo?.scrollIntoView();
  });
  return link;
}
