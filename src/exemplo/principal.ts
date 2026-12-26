/**
 * Exemplo provisório, só para testar a moldura.
 * Será substituído pela simulação de Frações na etapa 2.
 */
import { el } from '../base/dom';
import { criarEstado } from '../base/estado';
import { montarMoldura } from '../base/moldura';
import './exemplo.css';

const estado = criarEstado({ valor: 5 });

const { palco, controles } = montarMoldura(document.body, {
  titulo: 'Exemplo da moldura',
  aoReiniciar: estado.reiniciar,
  bncc: {
    etapa: 'Ensino Fundamental',
    ano: '6º ano',
    componente: 'Matemática',
    unidadeTematica: 'Números',
    objeto: 'Frações: significados, equivalência, comparação, adição e subtração (resumido)',
    habilidades: [
      {
        codigo: 'EF06MA07',
        texto:
          'Compreender, comparar e ordenar frações associadas às ideias de partes de inteiros e resultado de divisão, identificando frações equivalentes.',
      },
    ],
  },
  roteiro: {
    objetivo: 'Testar os controles da plataforma antes da primeira simulação.',
    perguntas: ['O que muda no desenho quando o valor aumenta?'],
    atividade: 'Mude o valor, aperte Reiniciar e experimente a tela cheia.',
  },
});

const barra = el('div', { class: 'barra' });
const trilho = el('div', { class: 'trilho', role: 'img' }, barra);
palco.append(trilho);

const saida = el('output', { for: 'valor' });
const campo = el('input', { id: 'valor', type: 'range', min: '0', max: '10', step: '1' });
campo.addEventListener('input', () => estado.mudar({ valor: Number(campo.value) }));
controles.append(el('label', { for: 'valor' }, 'Valor: ', saida), campo);

// Redesenha a cada mudança.
estado.observar(({ valor }) => {
  campo.value = String(valor);
  saida.textContent = `${valor} de 10`;
  barra.style.width = `${valor * 10}%`;
  trilho.setAttribute('aria-label', `Barra preenchida: ${valor} de 10`);
});
