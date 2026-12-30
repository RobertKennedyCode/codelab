/** Farol: girar o feixe até o ângulo pedido para achar o barco na neblina. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto } from './arena';
import { giro, porErro } from './regras3';

const [CX, CY, R] = [500, 520, 400];
const em = (a: number, d: number) => [CX + d * Math.cos((a * Math.PI) / 180), CY - d * Math.sin((a * Math.PI) / 180)];

montarJogo({
  pagina: 'jogo-farol.html',
  comoJogar: ['Um barco se perdeu na neblina. O rádio informa em que ângulo ele está.', 'Arraste a luz ou use os botões para girar o farol. O zero fica à direita.', 'Toque em Iluminar. Até 3° de erro valem a nota cheia.'],
  niveis: ['O transferidor mostra os números de 10 em 10 graus.', 'Só aparecem 0°, 90° e 180°: estime o resto.', 'Calcule o ângulo: complemento, suplemento, triângulo e volta.'],
  tempo: [25, 25, 45],
  rodadas: 8,
  roteiro: {
    objetivo: 'Reconhecer a abertura do ângulo como medida, estimar ângulos a partir do reto e do raso e calcular ângulos que faltam.',
    perguntas: ['Como o ângulo de 90° ajuda a estimar o de 60°?', '130° é agudo ou obtuso? Como você sabe sem medir?', 'O tamanho da luz muda o ângulo?', 'Quanto falta a 35° para formar um ângulo reto?'],
    atividade: 'No pátio, uma pessoa é o farol: com o braço esticado, gira até o ângulo que a turma pedir, e outra confere com um transferidor grande de papelão. Na tela, a equipe diz antes se o ângulo é agudo, reto ou obtuso e só depois gira.',
  },
  criar(c) {
    const cena = tela('Farol visto de cima, com um transferidor em volta. Arraste para girar; com o teclado, use as setas.', '#12305c');
    cena.setAttribute('tabindex', '0');
    const marcas = svg('g');
    const luz = svg('path', { fill: '#ffe066', opacity: 0.55 });
    const eixo = svg('path', { stroke: '#fff3bf', 'stroke-width': 5, 'stroke-linecap': 'round' });
    const extra = svg('g');
    const pega = svg('circle', { r: 20, fill: '#ffd43b', stroke: '#fff', 'stroke-width': 5, class: 'tocavel' });
    cena.append(...[180, 270, 360, 440].map((r) => svg('path', { d: `M${CX - r} ${CY}A${r} ${r} 0 0 1 ${CX + r} ${CY}`, fill: 'none', stroke: '#1c4a86', 'stroke-width': 4 })), luz, eixo, marcas, extra, pega,
      svg('rect', { x: -1000, y: CY, width: 3000, height: 900, fill: '#c9a66b' }), svg('circle', { cx: CX, cy: CY, r: 46, fill: '#e03131', stroke: '#fff', 'stroke-width': 8 }), svg('circle', { cx: CX, cy: CY, r: 20, fill: '#fff3bf' }));
    const pedido = el('p', { class: 'numerao pedido' });
    const leitura = el('p', { class: 'missao' });
    const passos = ([[10, '◀◀ 10°'], [1, '◀ 1°'], [-1, '1° ▶'], [-10, '10° ▶▶']] as const).map(([d, t]) => botao(t, () => girar(angulo + d), 'claro'));
    const controles = el('div', { class: 'jogo-controles' }, el('p', { class: 'missao' }, 'Mensagem do rádio'), pedido, leitura, el('div', { class: 'quatro' }, ...passos), botao('Iluminar', conferir, 'grande'));
    let q = giro(0, Math.random);
    let nivel = 0;
    let angulo = 90;
    function pintar() {
      const [a, b] = [em(angulo - 3, 470), em(angulo + 3, 470)];
      luz.setAttribute('d', `M${CX} ${CY}L${a[0]} ${a[1]}L${b[0]} ${b[1]}Z`);
      eixo.setAttribute('d', `M${CX} ${CY}L${em(angulo, 470).join(' ')}`);
      const [x, y] = em(angulo, 300);
      pega.setAttribute('cx', String(x));
      pega.setAttribute('cy', String(y));
      // No nível de estimar, o jogo não entrega a medida.
      leitura.textContent = nivel === 1 ? 'Estime pela abertura.' : nivel === 0 ? 'Leia no transferidor.' : 'Faça a conta e gire.';
    }
    const girar = (a: number) => { if (!c.valendo()) return; angulo = Math.round(Math.min(180, Math.max(0, a))); pintar(); };
    const seguir = (ev: Event) => {
      const e = ev as PointerEvent;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform((cena as SVGSVGElement).getScreenCTM()!.inverse());
      const a = (Math.atan2(CY - p.y, p.x - CX) * 180) / Math.PI;
      girar(a < -90 ? 180 : a);
    };
    (cena as SVGSVGElement).style.touchAction = 'none';
    cena.addEventListener('pointerdown', (e) => { cena.setPointerCapture((e as PointerEvent).pointerId); seguir(e); });
    cena.addEventListener('pointermove', (e) => { if (cena.hasPointerCapture((e as PointerEvent).pointerId)) seguir(e); });
    cena.addEventListener('keydown', (ev) => {
      const e = ev as KeyboardEvent;
      const d = ({ ArrowLeft: 1, ArrowUp: 1, ArrowRight: -1, ArrowDown: -1 } as Record<string, number>)[e.key];
      if (d) { e.preventDefault(); girar(angulo + d * (e.shiftKey ? 10 : 1)); }
      if (e.key === 'Enter') { e.preventDefault(); conferir(); }
    });
    function mostrarBarco() {
      const [x, y] = em(q.angulo, 390);
      const arco = em(q.angulo, 120);
      extra.replaceChildren(svg('path', { d: `M${CX} ${CY}L${em(q.angulo, 470).join(' ')}`, stroke: '#69db7c', 'stroke-width': 5, 'stroke-dasharray': '14 9' }), svg('path', { d: `M${CX + 120} ${CY}A120 120 0 0 0 ${arco[0]} ${arco[1]}`, fill: 'none', stroke: '#69db7c', 'stroke-width': 8 }),
        svg('g', { transform: `translate(${x} ${y})` }, svg('path', { d: 'M-34 6H34L22 26H-22Z', fill: '#e8590c', stroke: '#fff', 'stroke-width': 4 }), svg('path', { d: 'M0 4V-38L26 -4H0', fill: '#fff', stroke: '#14182b', 'stroke-width': 3 })), texto(...(em(q.angulo, 200) as [number, number]), `${q.angulo}°`, 44, { fill: '#b2f2bb', stroke: '#12305c', 'stroke-width': 9, 'paint-order': 'stroke' }));
    }
    function conferir() {
      if (!c.valendo()) return;
      const erro = Math.abs(angulo - q.angulo);
      mostrarBarco();
      c.terminar(porErro(erro, 3, 20), `Você mirou em ${angulo}°${erro ? ` e errou por ${erro}°` : ', na mosca'}. ${q.porque}`);
    }
    return {
      cena,
      controles,
      nova(n) {
        nivel = n;
        q = giro(n, Math.random);
        // Começa longe do alvo.
        angulo = Math.abs(q.angulo - 90) < 20 ? 30 : 90;
        extra.replaceChildren();
        marcas.replaceChildren(...Array.from({ length: 19 }, (_, i) => i * 10).flatMap((a) => {
          const grande = a % 90 === 0;
          const mostra = n !== 1 || grande;
          const [p, t, u] = [em(a, R), em(a, R + (grande ? 34 : 20)), em(a, R + 58)];
          return mostra ? [svg('path', { d: `M${p.join(' ')}L${t.join(' ')}`, stroke: '#fff', 'stroke-width': grande ? 7 : 4 }), ...(a === 0 || a === 180 ? [texto(a ? 58 : 942, 508, `${a}°`, 30, { fill: '#fff' })] : [texto(u[0], u[1] + 10, `${a}°`, grande ? 32 : 26, { fill: '#fff' })])] : [];
        }));
        pedido.textContent = q.texto;
        pintar();
      },
      esgotou: () => { mostrarBarco(); return `O barco estava em ${q.angulo}°. ${q.porque}`; },
    };
  },
});
