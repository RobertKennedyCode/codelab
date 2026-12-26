/** Reta numérica: liga o desenho do alimento ao número. */
import type { Fracao } from './calculos';
import { svg } from '../base/dom';

interface Marca extends Fracao {
  rotulo: string;
  classe: string;
}

/** Desenha a reta de 0 até o inteiro que cabe todas as marcas, dividida em `partes` por inteiro. */
export function retaNumerica(marcas: Marca[], partes: number): SVGSVGElement {
  const fim = Math.max(1, ...marcas.map((m) => Math.ceil(m.num / m.den)));
  const x = (valor: number) => 20 + (valor / fim) * 360;
  const descricao = marcas.map((m) => `${m.rotulo}: ${m.num} sobre ${m.den}`).join('; ');
  const reta = svg(
    'svg',
    { viewBox: '0 0 400 78', class: 'reta', role: 'img', 'aria-label': `Reta numérica de 0 a ${fim}. ${descricao}` },
    svg('line', { x1: 20, y1: 40, x2: 380, y2: 40, class: 'eixo' }),
  ) as SVGSVGElement;

  const texto = (conteudo: string, posicao: number, y: number, classe: string) => {
    const t = svg('text', { x: posicao, y, class: classe });
    t.textContent = conteudo;
    return t;
  };
  for (let i = 0; i <= fim * partes; i++) {
    const inteiro = i % partes === 0;
    const px = x(i / partes);
    reta.append(svg('line', { x1: px, x2: px, y1: inteiro ? 30 : 35, y2: inteiro ? 50 : 45, class: 'eixo' }));
    if (inteiro) reta.append(texto(String(i / partes), px, 66, 'numero'));
  }
  // A primeira marca fica acima da reta; a segunda, abaixo, para não se cobrirem.
  marcas.forEach((m, i) => {
    const px = x(m.num / m.den);
    reta.append(
      svg('circle', { cx: px, cy: 40, r: i === 0 ? 8 : 5, class: m.classe }),
      texto(`${m.rotulo} ${m.num}/${m.den}`, Math.min(365, Math.max(35, px)), i === 0 ? 20 : 76, `numero ${m.classe}`),
    );
  });
  return reta;
}
