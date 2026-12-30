/** Pouso na Lua: usar o motor contra a gravidade e chegar devagar à base. */
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto } from './arena';
import { num } from './regras';
import { andarNave, avaliarPouso, missao, SUAVE, type Comando } from './regras2';

const K = 6.25;
const X = (x: number) => x * K;
const CHAO = 540;
const Y = (y: number) => CHAO - y * 5.6;
const uma = (v: number) => num(Math.round(v * 10) / 10);

montarJogo({
  pagina: 'jogo-pouso.html',
  comoJogar: ['Segure ▲ para ligar o motor e frear a queda. Use ◀ e ▶ para ir para os lados.', `Encoste no chão com no máximo ${SUAVE.vertical} m/s para baixo e ${SUAVE.lateral} m/s para o lado.`, 'O combustível é pouco: desligar o motor e deixar cair um pouco economiza.'],
  niveis: ['Na Lua, bem em cima da base.', 'Na Lua, a base está longe.', 'Em Marte, com gravidade maior e base menor.'],
  tempo: [60, 75, 75],
  rodadas: 3,
  roteiro: {
    objetivo: 'Perceber que a força muda a velocidade, e não a posição, e que a resultante entre motor e peso define a aceleração.',
    perguntas: ['Com o motor desligado, a nave para de se mover? O que acontece com a velocidade?', 'Quando motor e peso se equilibram, a nave está parada ou com velocidade constante?', 'Por que é preciso frear antes de chegar perto do chão?', 'No espaço, o que é preciso fazer para parar de andar para o lado?'],
    atividade: 'Uma pessoa pilota e outra narra a aceleração: "para cima", "para baixo" ou "zero". Depois a turma desenha o gráfico da velocidade vertical pelo tempo de um bom pouso. No modelo não há ar, a massa da nave não muda e ela não gira.',
  },
  criar(c) {
    const cena = tela('Nave descendo sobre o solo, com uma base de pouso', '#0b1026');
    for (let i = 0; i < 70; i++) cena.append(svg('circle', { cx: (i * 179) % 1000, cy: (i * 107) % 470, r: 1 + (i % 3) * 0.6, fill: '#fff', opacity: 0.7 }));
    const solo = svg('g');
    const nave = svg('g');
    const fogo = svg('path', { d: 'M-9 4L0 44L9 4Z', fill: '#ffa94d' });
    const lados = [svg('path', { d: 'M-22 -14L-46 -9L-22 -4Z', fill: '#ffa94d' }), svg('path', { d: 'M22 -14L46 -9L22 -4Z', fill: '#ffa94d' })];
    nave.append(fogo, ...lados, svg('path', { d: 'M-14 0L-26 14M14 0L26 14M-32 14H-20M20 14H32', stroke: '#dee2e6', 'stroke-width': 5, 'stroke-linecap': 'round' }), svg('path', { d: 'M-22 0V-22Q0 -52 22 -22V0Z', fill: '#e9ecef', stroke: '#495057', 'stroke-width': 4 }), svg('circle', { cy: -20, r: 9, fill: '#74c0fc', stroke: '#495057', 'stroke-width': 3 }));
    const setas = svg('g');
    const quadro = svg('g');
    cena.append(solo, setas, nave, quadro);
    const comando: Comando = { cima: false, esquerda: false, direita: false };
    /** Botão de segurar: vale para mouse, dedo e teclado. */
    const segurar = (rotulo: string, nome: string, k: keyof Comando) => {
      const b = el('button', { type: 'button', class: `seta-${k}`, 'aria-label': nome }, rotulo);
      b.style.touchAction = 'none';
      const muda = (sim: boolean) => (ev: Event) => { ev.preventDefault(); comando[k] = sim; };
      b.addEventListener('pointerdown', (ev) => { b.setPointerCapture(ev.pointerId); muda(true)(ev); });
      for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, muda(false));
      b.addEventListener('keydown', (ev) => { if (ev.key === ' ' || ev.key === 'Enter') muda(true)(ev); });
      b.addEventListener('keyup', muda(false));
      b.addEventListener('contextmenu', (ev) => ev.preventDefault());
      return b;
    };
    const leitura = el('p', { class: 'missao' });
    const barra = el('div', { class: 'tanque' }, el('div'));
    const controles = el('div', { class: 'jogo-controles' }, leitura, el('div', { class: 'setas' }, segurar('▲', 'Motor principal', 'cima'), segurar('◀', 'Ir para a esquerda', 'esquerda'), segurar('▶', 'Ir para a direita', 'direita')), el('p', {}, 'Combustível'), barra);
    controles.querySelector<HTMLElement>('.seta-direita')!.style.gridColumn = '3';
    let m = missao(0, Math.random);
    let n = m.inicio;
    let antes = 0;
    const TECLAS: Record<string, keyof Comando> = { ArrowUp: 'cima', ArrowLeft: 'esquerda', ArrowRight: 'direita' };
    for (const [tipo, sim] of [['keydown', true], ['keyup', false]] as const) document.addEventListener(tipo, (ev) => { const k = TECLAS[ev.key]; if (!k || !c.valendo()) return; ev.preventDefault(); comando[k] = sim; });
    window.addEventListener('blur', () => { comando.cima = comando.esquerda = comando.direita = false; });

    function pintar(quebrou = false) {
      const [x, y] = [X(n.x), Y(n.y) - 14];
      nave.setAttribute('transform', `translate(${x} ${y})${quebrou ? ' rotate(38)' : ''}`);
      const ligado = n.combustivel > 0;
      fogo.setAttribute('opacity', comando.cima && ligado ? '1' : '0');
      lados[0].setAttribute('opacity', comando.direita && ligado ? '1' : '0');
      lados[1].setAttribute('opacity', comando.esquerda && ligado ? '1' : '0');
      const seta = (dx: number, dy: number, cor: string) => {
        if (Math.hypot(dx, dy) < 8) return svg('g');
        const a = Math.atan2(dy, dx);
        return svg('path', { d: `M${x} ${y - 14}l${dx} ${dy}m0 0l${-13 * Math.cos(a - 0.5)} ${-13 * Math.sin(a - 0.5)}m${13 * Math.cos(a - 0.5)} ${13 * Math.sin(a - 0.5)}l${-13 * Math.cos(a + 0.5)} ${-13 * Math.sin(a + 0.5)}`, stroke: cor, 'stroke-width': 6, 'stroke-linecap': 'round', fill: 'none' });
      };
      const k = Math.min(9, 95 / (Math.hypot(n.vx, n.vy) || 1));
      setas.replaceChildren(quebrou || n.y <= 0 ? svg('g') : seta(n.vx * k, -n.vy * k, '#69db7c'));
      const [okV, okL] = [Math.abs(n.vy) <= SUAVE.vertical, Math.abs(n.vx) <= SUAVE.lateral];
      quadro.replaceChildren(svg('rect', { x: 16, y: 14, width: 330, height: 132, rx: 12, fill: '#141b40', stroke: '#5c6bc0', 'stroke-width': 3 }),
        ...([[`altura: ${num(Math.round(n.y))} m`, '#fff'], [`para ${n.vy > 0 ? 'cima' : 'baixo'}: ${uma(Math.abs(n.vy))} m/s ${okV ? '✔' : ''}`, okV ? '#8ce99a' : '#ffa8a8'], [`para o lado: ${uma(Math.abs(n.vx))} m/s ${okL ? '✔' : ''}`, okL ? '#8ce99a' : '#ffa8a8']] as const).map(([t, cor], i) => texto(34, 48 + i * 38, t, 28, { fill: cor, 'text-anchor': 'start' })));
      (barra.firstElementChild as HTMLElement).style.transform = `scaleX(${n.combustivel / m.inicio.combustivel})`;
      barra.setAttribute('aria-label', `Combustível para ${uma(n.combustivel)} segundos de motor`);
    }
    function fim() {
      const r = avaliarPouso(n, m);
      comando.cima = comando.esquerda = comando.direita = false;
      pintar(!r.suave);
      const como = `Você tocou o chão a ${uma(Math.abs(n.vy))} m/s para baixo e ${uma(Math.abs(n.vx))} m/s para o lado.`;
      c.terminar(r.acerto, r.acerto === 1 ? `Pouso perfeito! ${como}` : r.suave ? `Pouso suave, mas fora da base. ${como}` : `${como} O limite é ${SUAVE.vertical} e ${SUAVE.lateral} m/s. Ligue o motor mais cedo: ele só freia ${uma(m.motor - m.g)} m/s a cada segundo.`);
    }
    return {
      cena,
      controles,
      nova(nivel) {
        m = missao(nivel, Math.random);
        n = m.inicio;
        antes = 0;
        comando.cima = comando.esquerda = comando.direita = false;
        const marte = m.lugar === 'Marte';
        cena.setAttribute('style', `background:${marte ? '#4a1f12' : '#0b1026'}`);
        solo.replaceChildren(svg('rect', { x: -1000, y: CHAO, width: 3000, height: 900, fill: marte ? '#b5562f' : '#9aa0ac' }), ...[70, 260, 480, 640, 900].map((x, i) => svg('ellipse', { cx: x, cy: CHAO + 30 + (i % 2) * 12, rx: 42 - i * 3, ry: 9, fill: '#000', opacity: 0.18 })),
          svg('rect', { x: X(m.alvo - m.meia), y: CHAO - 5, width: 2 * m.meia * K, height: 12, rx: 5, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 3 }), texto(X(m.alvo), CHAO + 46, 'BASE', 28, { fill: '#14182b' }));
        leitura.textContent = `${m.lugar}: g = ${num(m.g)} m/s². O motor dá ${num(m.motor)} m/s² para cima.`;
        pintar();
      },
      quadro(_, agora) {
        const dt = antes ? Math.min(0.1, (agora - antes) / 1000) : 0;
        antes = agora;
        if (!dt) return;
        n = andarNave(n, comando, m, dt);
        pintar();
        if (n.y <= 0) fim();
      },
      esgotou: () => 'A nave precisa descer: desligue o motor por mais tempo e freie só no fim.',
    };
  },
});
