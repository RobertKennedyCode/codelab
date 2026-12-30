/** Canhão no alvo: escolher ângulo e velocidade para a bola cair no alvo. */
import { animador } from '../base/animar';
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { em } from '../simulacoes/projeteis/calculos';
import { montarJogo, tela, texto } from './arena';
import { campo } from './passos';
import { alvoDoCanhao, atirar, num, VALOR_DO_TIRO, type Tiro } from './regras';

const [X0, CHAO] = [90, 505];
const CEUS = { terra: ['#bfe3fb', '#6fae5a'], marte: ['#e9b68f', '#b5562f'], lua: ['#0d1430', '#9aa0ac'] };

montarJogo({
  pagina: 'jogo-canhao.html',
  comoJogar: ['Veja a que distância está o alvo.', 'Escolha o ângulo e a velocidade e toque em Atirar.', 'São três tiros por rodada: acertar de primeira vale mais. O rastro de cada tiro fica na tela para você corrigir o próximo.'],
  niveis: ['Na Terra, a velocidade é dada: você escolhe só o ângulo.', 'Na Terra, com um muro no meio do caminho.', 'Em Marte ou na Lua, onde a gravidade é menor.'],
  tempo: [60, 75, 90],
  rodadas: 4,
  roteiro: {
    objetivo: 'Relacionar o ângulo, a velocidade e a gravidade com o alcance de um lançamento.',
    perguntas: ['Com a mesma velocidade, por que existem dois ângulos que acertam o mesmo alvo?', 'Qual ângulo leva mais longe quando a bola sai do chão?', 'Por que a mesma bola vai mais longe na Lua?'],
    atividade: 'Antes de atirar, a equipe calcula o alcance com R = v² · sen(2θ) ÷ g e anota a previsão. Depois do tiro, compara o valor previsto com a marca no chão. O jogo não considera a resistência do ar.',
  },
  criar(c) {
    const cena = tela('Campo de tiro com canhão à esquerda e alvo à direita', '#bfe3fb');
    const fundo = svg('g');
    const rastros = svg('g');
    const cano = svg('rect', { x: -12, y: -17, width: 92, height: 34, rx: 10, fill: '#343a46', stroke: '#fff', 'stroke-width': 3 });
    const canhao = svg('g', { transform: `translate(${X0} ${CHAO - 18})` });
    const giro = svg('g', {}, cano);
    canhao.append(giro, svg('circle', { r: 26, fill: '#8a5230', stroke: '#fff', 'stroke-width': 3 }), svg('circle', { r: 7, fill: '#fff' }));
    const bola = svg('circle', { r: 12, fill: '#14182b', stroke: '#fff', 'stroke-width': 3 });
    cena.append(fundo, rastros, canhao, bola);
    const angulo = campo('Ângulo', 10, 80, '°', mirar);
    const forca = campo('Velocidade', 10, 35, ' m/s', mirar);
    const missao = el('p', { class: 'missao' });
    const aviso = el('p', { role: 'status' });
    const fogo = botao('Atirar', disparar, 'grande');
    const controles = el('div', { class: 'jogo-controles' }, missao, angulo.caixa, forca.caixa, fogo, aviso);
    let t: Tiro = alvoDoCanhao(0, Math.random);
    let tiros = 0;
    let escala = 1;
    let voo: { v: number; ang: number; fim: number; linha: SVGElement } | null = null;
    const anim = animador(desenharVoo);
    const px = (m: number) => X0 + m * escala;
    const py = (m: number) => CHAO - m * escala;

    function mirar() { giro.setAttribute('transform', `rotate(${-angulo.valor})`); }
    function caminho(v: number, ang: number, fim: number, ate = 1) {
      return Array.from({ length: 41 }, (_, i) => {
        const p = em(v, ang, t.lugar.g, (fim * ate * i) / 40);
        return `${i ? 'L' : 'M'}${px(p.x).toFixed(1)} ${py(p.y).toFixed(1)}`;
      }).join('');
    }
    function desenharVoo() {
      if (!voo) return;
      const p = em(voo.v, voo.ang, t.lugar.g, voo.fim * anim.f);
      bola.setAttribute('cx', String(px(p.x)));
      bola.setAttribute('cy', String(py(p.y)));
      voo.linha.setAttribute('d', caminho(voo.v, voo.ang, voo.fim, anim.f));
    }
    function rastro(v: number, ang: number, fim: number, cor: string) {
      const linha = svg('path', { d: caminho(v, ang, fim), fill: 'none', stroke: cor, 'stroke-width': 5, 'stroke-dasharray': '4 12', 'stroke-linecap': 'round' });
      rastros.append(linha);
      return linha;
    }
    const conta = (v: number, ang: number) => `R = v² · sen(2θ) ÷ g = ${v}² · sen(${2 * ang}°) ÷ ${num(t.lugar.g)} ≈ ${num(Math.round(t.alvo * 10) / 10)} m`;
    const solucao = () => `Um jeito de acertar: ${t.exemplo.ang}° e ${t.exemplo.v} m/s. ${conta(t.exemplo.v, t.exemplo.ang)}.`;
    function disparar() {
      if (!c.valendo()) return;
      const [v, ang] = [forca.valor, angulo.valor];
      const r = atirar(t, v, ang);
      voo = { v, ang, fim: r.fim, linha: rastro(v, ang, r.fim, t.lugar.id === 'lua' ? '#ffd43b' : '#14182b') };
      bola.setAttribute('opacity', '1');
      c.som('tiro');
      c.congelar(true);
      fogo.disabled = true;
      anim.tocar(1300, () => {
        c.congelar(false);
        fogo.disabled = false;
        const valor = VALOR_DO_TIRO[tiros];
        tiros++;
        if (r.resultado === 'acertou') return c.terminar(valor, `No alvo, no ${tiros}º tiro, com ${ang}° e ${v} m/s! Alcance: ${num(Math.round(r.onde * 10) / 10)} m.`);
        const falta = Math.max(1, Math.round(Math.abs(r.onde - t.alvo)));
        const erro = r.resultado === 'muro' ? 'A bola bateu no muro. Tente um ângulo maior.' : `Caiu ${falta} m ${r.resultado === 'curto' ? 'antes' : 'depois'} do alvo.`;
        if (tiros === 3) {
          rastro(t.exemplo.v, t.exemplo.ang, atirar(t, t.exemplo.v, t.exemplo.ang).fim, t.lugar.id === 'lua' ? '#69db7c' : '#0b6b2b');
          return c.terminar(0, `${erro} ${solucao()}`);
        }
        c.som('errado');
        aviso.textContent = `${erro} ${tiros === 2 ? 'Resta 1 tiro.' : 'Restam 2 tiros.'}`;
      });
    }
    return {
      cena,
      controles,
      nova(nivel) {
        anim.parar();
        voo = null;
        t = alvoDoCanhao(nivel, Math.random);
        tiros = 0;
        escala = 720 / t.alvo;
        const [ceu, solo] = CEUS[t.lugar.id];
        cena.setAttribute('style', `background:${ceu}`);
        const cor = t.lugar.id === 'lua' ? '#fff' : '#14182b';
        const alvoX = px(t.alvo);
        const marcas: SVGElement[] = [];
        const passo = [5, 10, 20, 50, 100, 200].find((k) => t.alvo / k <= 8)!;
        for (let m = 0; px(m) < 980; m += passo) marcas.push(svg('rect', { x: px(m) - 2, y: CHAO, width: 4, height: 16, fill: '#fff' }), texto(px(m), CHAO + 48, String(m), 28, { fill: '#fff', stroke: '#14182b', 'stroke-width': 6, 'paint-order': 'stroke' }));
        fundo.replaceChildren(
          ...(t.lugar.id === 'lua' ? Array.from({ length: 40 }, (_, i) => svg('circle', { cx: (i * 177) % 1000, cy: (i * 83) % 420, r: 2, fill: '#fff' })) : []),
          svg('path', { d: 'M0 505 L170 400 L330 505 L480 380 L680 505 L850 420 L1000 505 Z', fill: solo, opacity: 0.45 }),
          svg('rect', { x: -1000, y: CHAO, width: 3000, height: 900, fill: solo }), ...marcas,
          texto(500, 50, `${t.lugar.nome} · g = ${num(t.lugar.g)} m/s²`, 34, { fill: cor }),
          svg('rect', { x: alvoX - t.folga * escala, y: CHAO - 10, width: 2 * t.folga * escala, height: 20, rx: 6, fill: '#e03131', stroke: '#fff', 'stroke-width': 3 }),
          svg('path', { d: `M${alvoX} ${CHAO - 10} V${CHAO - 92} L${alvoX + 48} ${CHAO - 72} L${alvoX} ${CHAO - 52}`, fill: '#e03131', stroke: cor, 'stroke-width': 4 }),
          texto(alvoX, CHAO - 108, `${num(Math.round(t.alvo * 10) / 10)} m`, 34, { fill: cor }),
          ...(t.muro ? [svg('rect', { x: px(t.muro.x) - 12, y: py(t.muro.h), width: 24, height: t.muro.h * escala, fill: '#b5533c', stroke: '#6d2c1e', 'stroke-width': 3 }), texto(px(t.muro.x), py(t.muro.h) - 14, `${num(Math.round(t.muro.h * 10) / 10)} m`, 30)] : []));
        rastros.replaceChildren();
        bola.setAttribute('opacity', '0');
        fogo.disabled = false;
        angulo.valor = 20;
        forca.valor = t.vFixa ?? 20;
        forca.travar(t.vFixa !== null);
        missao.textContent = `Alvo a ${num(Math.round(t.alvo * 10) / 10)} m${t.muro ? `. No meio do caminho, um muro de ${num(Math.round(t.muro.h * 10) / 10)} m` : ''}`;
        aviso.textContent = 'Você tem 3 tiros.';
        mirar();
      },
      esgotou: () => { anim.parar(); rastro(t.exemplo.v, t.exemplo.ang, atirar(t, t.exemplo.v, t.exemplo.ang).fim, t.lugar.id === 'lua' ? '#69db7c' : '#0b6b2b'); return solucao(); },
    };
  },
});
