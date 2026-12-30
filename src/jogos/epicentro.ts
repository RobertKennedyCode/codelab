/** Caça ao epicentro: três estações dizem a distância; o lugar é onde os círculos se encontram. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto } from './arena';
import { acertoDoMapa, epicentro, kmAte, MAPA, num, POSTOS, type Nivel, type Ponto } from './regras';

const E = 2; // unidades do desenho por quilômetro

montarJogo({
  pagina: 'jogo-epicentro.html',
  comoJogar: ['Três estações sentiram o terremoto. Cada uma sabe só a que distância ele foi.', 'Toque no mapa para marcar onde você acha que foi o epicentro. Pode mudar quantas vezes quiser.', 'Toque em Confirmar. Quanto mais perto, mais pontos: até 15 km de erro vale tudo.'],
  niveis: ['Os círculos de distância já aparecem no mapa.', 'Você recebe as distâncias e usa a régua do mapa.', 'Você recebe só o atraso entre as ondas P e S: cada 1 s vale 8,4 km.'],
  tempo: [30, 60, 90],
  rodadas: 5,
  roteiro: {
    objetivo: 'Entender que o epicentro é achado cruzando as distâncias medidas por pelo menos três estações.',
    perguntas: ['Com uma estação só, em quantos lugares o terremoto pode ter sido?', 'E com duas estações, quantos lugares sobram?', 'Por que a onda S chega cada vez mais atrasada em relação à P quando a estação está longe?', 'Por que terremotos fortes são raros no Brasil?'],
    atividade: 'No nível fácil, a turma acha o ponto pelos círculos. Depois, no nível difícil, os grupos calculam no caderno a distância de cada estação (atraso × 8,4 km), desenham os três círculos com compasso em papel quadriculado e só então marcam no jogo. O mapa é inventado e as ondas têm velocidade constante: na Terra real, a velocidade muda com a rocha e a profundidade.',
  },
  criar(c) {
    const cena = tela('Mapa com três estações. Toque para marcar o epicentro; com o teclado, use as setas.', '#9fd3ee');
    cena.setAttribute('tabindex', '0');
    cena.append(svg('path', { d: 'M0 60 Q110 10 260 34 T560 26 T860 40 Q960 60 1000 130 V430 Q960 540 820 552 Q700 540 600 580 T300 574 Q120 590 60 500 Q10 420 0 400 Z', fill: '#e6dfb8', stroke: '#b9ad78', 'stroke-width': 4 }));
    for (let km = 50; km < MAPA.largura; km += 50) cena.append(svg('line', { x1: km * E, x2: km * E, y1: 0, y2: 600, stroke: '#14182b', opacity: 0.13, 'stroke-width': 2 }));
    for (let km = 50; km < MAPA.altura; km += 50) cena.append(svg('line', { y1: km * E, y2: km * E, x1: 0, x2: 1000, stroke: '#14182b', opacity: 0.13, 'stroke-width': 2 }));
    const circulos = svg('g');
    const solucao = svg('g');
    const marca = svg('g', { class: 'marca' }, svg('circle', { r: 26, fill: '#ffffffaa', stroke: '#b3261e', 'stroke-width': 6 }), svg('path', { d: 'M-40 0 H40 M0 -40 V40', stroke: '#b3261e', 'stroke-width': 6 }));
    const reguas = svg('g');
    cena.append(circulos, reguas, ...POSTOS.map((p) => svg('g', { transform: `translate(${p.x * E} ${p.y * E})` }, svg('path', { d: 'M0 -34 L32 24 H-32 Z', fill: p.cor, stroke: '#fff', 'stroke-width': 4 }), texto(0, 17, p.nome, 32, { fill: '#fff' }))), solucao, marca,
      svg('path', { d: 'M850 560 V572 H950 V560', fill: 'none', stroke: '#14182b', 'stroke-width': 5 }), texto(900, 548, '50 km', 30));
    const missao = el('p', { class: 'missao' });
    const corpo = el('tbody');
    const cabeca = el('tr');
    const aviso = el('p');
    const confirmar = botao('Confirmar', responder, 'grande');
    const controles = el('div', { class: 'jogo-controles' }, missao, el('table', { class: 'leituras' }, el('thead', {}, cabeca), corpo), aviso, confirmar);
    let nivel: Nivel = 0;
    let q = epicentro(Math.random);
    let palpite: Ponto | null = null;

    function anel(i: number) {
      const p = POSTOS[i];
      return svg('circle', { cx: p.x * E, cy: p.y * E, r: q.km[i] * E, fill: 'none', stroke: p.cor, 'stroke-width': 7, 'stroke-dasharray': '18 9' });
    }
    function pintar() {
      marca.style.display = palpite ? '' : 'none';
      confirmar.disabled = !palpite;
      const comRegua = nivel > 0;
      reguas.replaceChildren();
      if (palpite) {
        marca.setAttribute('transform', `translate(${palpite.x * E} ${palpite.y * E})`);
        if (comRegua) reguas.append(...POSTOS.map((p) => svg('line', { x1: p.x * E, y1: p.y * E, x2: palpite!.x * E, y2: palpite!.y * E, stroke: p.cor, 'stroke-width': 4 })));
      }
      cabeca.replaceChildren(...['Estação', nivel === 2 ? 'Atraso da S' : 'Distância', ...(comRegua ? ['Régua'] : [])].map((t) => el('th', { scope: 'col' }, t)));
      corpo.replaceChildren(...POSTOS.map((p, i) => {
        const nome = el('th', { scope: 'row' }, p.nome);
        nome.style.color = p.cor;
        return el('tr', {}, nome, el('td', {}, nivel === 2 ? `${num(q.atrasos[i])} s` : `${q.km[i]} km`), ...(comRegua ? [el('td', {}, palpite ? `${Math.round(kmAte(p, palpite))} km` : '–')] : []));
      }));
    }
    function marcar(x: number, y: number) {
      if (!c.valendo()) return;
      palpite = { x: Math.min(MAPA.largura, Math.max(0, x)), y: Math.min(MAPA.altura, Math.max(0, y)) };
      pintar();
    }
    const doEvento = (e: PointerEvent) => {
      const m = (cena as SVGSVGElement).getScreenCTM()!.inverse();
      const ponto = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
      marcar(ponto.x / E, ponto.y / E);
    };
    let segurando = false;
    cena.addEventListener('pointerdown', (e) => { segurando = true; doEvento(e as PointerEvent); });
    cena.addEventListener('pointermove', (e) => { if (segurando) doEvento(e as PointerEvent); });
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) cena.addEventListener(t, () => { segurando = false; });
    (cena as SVGSVGElement).style.touchAction = 'none';
    cena.addEventListener('keydown', (e) => {
      const passo = ({ ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] } as Record<string, number[]>)[(e as KeyboardEvent).key];
      if (!passo) return;
      e.preventDefault();
      const de = palpite ?? { x: MAPA.largura / 2, y: MAPA.altura / 2 };
      marcar(de.x + passo[0], de.y + passo[1]);
    });
    function revelar() {
      circulos.replaceChildren(...POSTOS.map((_, i) => anel(i)));
      solucao.replaceChildren(svg('path', { d: 'M0 -36 L9 -11 L35 -11 L14 5 L22 31 L0 15 L-22 31 L-14 5 L-35 -11 L-9 -11 Z', transform: `translate(${q.foco.x * E} ${q.foco.y * E})`, fill: '#ffd43b', stroke: '#14182b', 'stroke-width': 4, class: 'estrela' }));
    }
    const contas = () => (nivel === 2 ? ` Distâncias: ${POSTOS.map((p, i) => `${p.nome}, ${num(q.atrasos[i])} × 8,4 ≈ ${q.km[i]} km`).join('; ')}.` : '');
    function responder() {
      if (!c.valendo() || !palpite) return;
      const erro = Math.round(kmAte(palpite, q.foco));
      revelar();
      c.terminar(acertoDoMapa(erro), `Você marcou a ${erro} km do epicentro. Ele fica na estrela, onde os três círculos se encontram.${contas()}`);
    }
    return {
      cena,
      controles,
      nova(n) {
        nivel = n;
        q = epicentro(Math.random);
        palpite = null;
        solucao.replaceChildren();
        circulos.replaceChildren(...(n === 0 ? POSTOS.map((_, i) => anel(i)) : []));
        missao.textContent = 'Onde foi o terremoto?';
        aviso.textContent = ['Toque onde os três círculos se encontram.', 'A régua mostra a distância da sua marca até cada estação. Faça os números combinarem.', 'Distância = atraso × 8,4 km. Depois, faça a régua combinar.'][n];
        pintar();
      },
      esgotou: () => { revelar(); return `O epicentro fica na estrela, onde os três círculos se encontram.${contas()}`; },
    };
  },
});
