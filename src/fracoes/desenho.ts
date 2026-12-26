import { INTEIROS_MAXIMO, type Fracao } from './calculos';

export type Forma = 'barra' | 'circulo';

const SVG = 'http://www.w3.org/2000/svg';

function criar(nome: string, atributos: Record<string, string | number>): SVGElement {
  const elemento = document.createElementNS(SVG, nome);
  for (const [chave, valor] of Object.entries(atributos)) elemento.setAttribute(chave, String(valor));
  return elemento;
}

/** Fatia de círculo de raio 46, começando no alto e girando no sentido horário. */
function fatia(cx: number, parte: number, partes: number): SVGElement {
  if (partes === 1) return criar('circle', { cx, cy: 50, r: 46 });
  const ponto = (i: number) => {
    const angulo = (i / partes) * 2 * Math.PI - Math.PI / 2;
    return `${cx + 46 * Math.cos(angulo)} ${50 + 46 * Math.sin(angulo)}`;
  };
  return criar('path', { d: `M ${cx} 50 L ${ponto(parte)} A 46 46 0 0 1 ${ponto(parte + 1)} Z` });
}

/**
 * Desenha uma pizza cortada em uma fatia por amigo. O número em cada fatia
 * diz de quem ela é, e a fatia do amigo 1 é destacada.
 */
export function desenharPizza(numero: number, amigos: number): SVGSVGElement {
  const svg = criar('svg', { viewBox: '0 0 100 100', class: 'pizza' }) as SVGSVGElement;
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Pizza ${numero}, cortada em ${amigos} partes iguais, uma para cada amigo`);

  for (let parte = 0; parte < amigos; parte++) {
    const pedaco = fatia(50, parte, amigos);
    pedaco.setAttribute('class', parte === 0 ? 'fatia minha' : 'fatia');
    const angulo = ((parte + 0.5) / amigos) * 2 * Math.PI - Math.PI / 2;
    const raio = amigos === 1 ? 0 : 29;
    const rotulo = criar('text', {
      x: 50 + raio * Math.cos(angulo),
      y: 50 + raio * Math.sin(angulo),
      class: parte === 0 ? 'dono meu' : 'dono',
    });
    rotulo.textContent = String(parte + 1);
    svg.append(pedaco, rotulo);
  }
  return svg;
}

/**
 * Desenha um ou dois inteiros divididos em partes iguais.
 * Os dois espaços são sempre reservados: assim o tamanho do inteiro não muda
 * e as frações A e B podem ser comparadas a olho.
 */
export function desenhar({ num, den }: Fracao, forma: Forma): SVGSVGElement {
  const largura = forma === 'barra' ? 408 : 200;
  const svg = criar('svg', { viewBox: `0 0 ${largura} 100`, class: `desenho ${forma}` }) as SVGSVGElement;
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `${num} partes pintadas; cada inteiro tem ${den} partes iguais`);

  const inteiros = Math.min(INTEIROS_MAXIMO, Math.max(1, Math.ceil(num / den)));
  for (let inteiro = 0; inteiro < inteiros; inteiro++) {
    for (let parte = 0; parte < den; parte++) {
      const pedaco =
        forma === 'barra'
          ? criar('rect', { x: inteiro * 208 + (parte * 200) / den, y: 20, width: 200 / den, height: 60 })
          : fatia(inteiro * 100 + 50, parte, den);
      pedaco.setAttribute('class', inteiro * den + parte < num ? 'parte pintada' : 'parte');
      svg.append(pedaco);
    }
  }
  return svg;
}
