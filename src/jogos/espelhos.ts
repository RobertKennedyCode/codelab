/** Labirinto de luz: virar espelhos a 45° para o laser chegar ao alvo. */
import { animador } from '../base/animar';
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, tocavel } from './arena';
import { labirinto, raioDeLuz, SALA, VALOR_DO_TIRO, type Labirinto, type Ponto } from './regras';

const L = 104;
const X = (x: number) => 500 + (x - (SALA.colunas - 1) / 2) * L;
const Y = (y: number) => 300 + (y - (SALA.linhas - 1) / 2) * L;

montarJogo({
  pagina: 'jogo-espelhos.html',
  comoJogar: ['O laser entra pela esquerda. Os espelhos estão sempre inclinados a 45°.', 'Toque em um espelho para virar o lado da inclinação.', 'Pense no caminho todo antes de ligar: são três tentativas.'],
  niveis: ['Dois espelhos.', 'Quatro espelhos no caminho e um de distração.', 'Cinco espelhos no caminho e quatro de distração.'],
  tempo: [45, 75, 100],
  rodadas: 5,
  roteiro: {
    objetivo: 'Usar a lei da reflexão (ângulo de incidência igual ao de reflexão) para prever o caminho da luz.',
    perguntas: ['Quanto a luz desvia ao bater em um espelho inclinado a 45°?', 'Onde você traçaria a linha normal em cada espelho?', 'Se o laser sair do alvo e entrar ao contrário, o caminho muda?', 'Onde se usam espelhos a 45°? Pense no periscópio.'],
    atividade: 'Antes de ligar o laser, a equipe desenha o caminho previsto no papel quadriculado, com a normal e os dois ângulos de 45° em cada espelho. Depois, monta um periscópio com dois espelhos planos e compara.',
  },
  criar(c) {
    const cena = tela('Sala quadriculada com espelhos, laser à esquerda e um alvo', '#0d1226');
    const x0 = X(-0.5);
    const y0 = Y(-0.5);
    cena.append(svg('rect', { x: x0, y: y0, width: SALA.colunas * L, height: SALA.linhas * L, rx: 10, fill: '#182044', stroke: '#5c6bc0', 'stroke-width': 4 }),
      svg('path', { d: Array.from({ length: SALA.colunas - 1 }, (_, i) => `M${X(i + 0.5)} ${y0}V${Y(SALA.linhas - 0.5)}`).join('') + Array.from({ length: SALA.linhas - 1 }, (_, i) => `M${x0} ${Y(i + 0.5)}H${X(SALA.colunas - 0.5)}`).join(''), stroke: '#2b3769', 'stroke-width': 2 }));
    const feixe = svg('g');
    const alvo = svg('g');
    const pecas = svg('g');
    const canhao = svg('g', {}, svg('rect', { x: -40, y: -19, width: 46, height: 38, rx: 7, fill: '#adb5bd', stroke: '#fff', 'stroke-width': 3 }), svg('circle', { cx: 6, r: 8, fill: '#ff6b6b' }));
    cena.append(feixe, alvo, pecas, canhao);
    const aviso = el('p', { role: 'status' });
    const ligar = botao('Ligar o laser', disparar, 'grande');
    const controles = el('div', { class: 'jogo-controles' }, el('p', { class: 'missao' }, 'Leve a luz até o alvo'), el('p', {}, 'Cada espelho a 45° desvia a luz 90°.'), ligar, aviso);
    let q: Labirinto = labirinto(0, Math.random);
    let nos: SVGElement[] = [];
    let tentativas = 0;
    let trajeto: { pontos: Ponto[]; acertou: boolean } | null = null;
    const anim = animador(brilhar);

    function virar(i: number) {
      if (!c.valendo()) return;
      q.espelhos[i].tipo = q.espelhos[i].tipo === '/' ? '\\' : '/';
      feixe.replaceChildren();
      c.som('toque');
      pintar();
    }
    function pintar() {
      q.espelhos.forEach((e, i) => {
        nos[i].querySelector('.vidro')!.setAttribute('transform', `rotate(${e.tipo === '/' ? -45 : 45})`);
        nos[i].setAttribute('aria-label', `Espelho na coluna ${e.x + 1}, linha ${e.y + 1}, inclinado para ${e.tipo === '/' ? 'cima à direita' : 'baixo à direita'}. Tocar vira.`);
      });
    }
    function linhaAte(pontos: Ponto[], f: number) {
      const t = pontos.slice(1).map((p, i) => Math.hypot(p.x - pontos[i].x, p.y - pontos[i].y));
      let resta = t.reduce((s, v) => s + v, 0) * f;
      let d = `M${X(pontos[0].x + 0.45)} ${Y(pontos[0].y)}`;
      for (let i = 0; i < t.length && resta > 0; i++) {
        const k = Math.min(1, resta / t[i]);
        // Fora da sala, a luz para na parede.
        const [ax, ay] = [pontos[i], pontos[i + 1]].map((p) => p) as [Ponto, Ponto];
        const lim = (v: number, m: number) => Math.max(-0.5, Math.min(m - 0.5, v));
        const p = { x: ax.x + (ay.x - ax.x) * k, y: ax.y + (ay.y - ax.y) * k };
        d += `L${X(lim(p.x, SALA.colunas))} ${Y(lim(p.y, SALA.linhas))}`;
        resta -= t[i];
      }
      return d;
    }
    function brilhar() {
      if (!trajeto) return;
      const d = linhaAte(trajeto.pontos, anim.f);
      feixe.replaceChildren(svg('path', { d, fill: 'none', stroke: '#ff6b6b', 'stroke-width': 18, opacity: 0.35, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }), svg('path', { d, fill: 'none', stroke: '#ffe3e3', 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
      desenharAlvo(trajeto.acertou && anim.f === 1);
    }
    function desenharAlvo(aceso: boolean) {
      alvo.setAttribute('transform', `translate(${X(q.alvo.x)} ${Y(q.alvo.y)})`);
      alvo.replaceChildren(svg('circle', { r: 36, fill: aceso ? '#ffd43b' : '#2b3769', stroke: '#ffd43b', 'stroke-width': 6 }), svg('circle', { r: 20, fill: aceso ? '#fff' : 'none', stroke: '#ffd43b', 'stroke-width': 5 }), svg('circle', { r: 6, fill: '#ffd43b' }));
    }
    function solucao() {
      q.espelhos.forEach((e, i) => { e.tipo = q.solucao[i]; });
      pintar();
      trajeto = raioDeLuz(q.entrada, q.espelhos, q.alvo);
      brilhar();
    }
    const regra = 'Em cada espelho, o ângulo de chegada (45°) é igual ao de saída (45°), e a luz vira 90°.';
    function disparar() {
      if (!c.valendo()) return;
      trajeto = raioDeLuz(q.entrada, q.espelhos, q.alvo);
      const { acertou, pontos } = trajeto;
      c.som('tiro');
      c.congelar(true);
      ligar.disabled = true;
      anim.tocar(500 + pontos.length * 180, () => {
        c.congelar(false);
        ligar.disabled = false;
        const valor = VALOR_DO_TIRO[tentativas++];
        if (acertou) return c.terminar(valor, `Alvo aceso na ${tentativas}ª tentativa. ${regra}`);
        if (tentativas === 3) {
          solucao();
          return c.terminar(0, `Veja na cena um caminho que funciona. ${regra}`);
        }
        c.som('errado');
        aviso.textContent = `A luz saiu depois de ${pontos.length - 2} ${pontos.length === 3 ? 'reflexão' : 'reflexões'}. ${tentativas === 2 ? 'Resta 1 tentativa.' : 'Restam 2 tentativas.'}`;
      });
    }
    return {
      cena,
      controles,
      nova(n) {
        anim.parar();
        trajeto = null;
        tentativas = 0;
        q = labirinto(n, Math.random);
        feixe.replaceChildren();
        canhao.setAttribute('transform', `translate(${x0 - 8} ${Y(q.entrada)})`);
        nos = q.espelhos.map((e, i) => tocavel(svg('g', { transform: `translate(${X(e.x)} ${Y(e.y)})` }, svg('rect', { x: -48, y: -48, width: 96, height: 96, rx: 10, fill: '#ffffff14' }),
          svg('g', { class: 'vidro' }, svg('rect', { x: -46, y: -6, width: 92, height: 12, rx: 5, fill: '#a5d8ff', stroke: '#fff', 'stroke-width': 3 }))), '', () => virar(i)));
        pecas.replaceChildren(...nos);
        desenharAlvo(false);
        pintar();
        ligar.disabled = false;
        aviso.textContent = 'Você tem 3 tentativas.';
      },
      esgotou: () => { anim.parar(); solucao(); return `Veja na cena um caminho que funciona. ${regra}`; },
    };
  },
});
