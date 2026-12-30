/** Encaixe: levar a bandeira ao alvo com translações, giros e reflexões. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto } from './arena';
import { acertoDoEncaixe, chave, encaixe, FIGURA, LADO, mover, MOVIMENTOS, type Movimento } from './regras4';
import type { Ponto } from './regras';

const U = 43;
const [CX, CY] = [330, 300];
const X = (x: number) => CX + x * U;
const Y = (y: number) => CY - y * U;
montarJogo({
  pagina: 'jogo-encaixe.html',
  comoJogar: ['Leve a bandeira laranja até o contorno verde.', 'Cada botão é um movimento: andar 2 casas, girar 90° em torno da origem ou espelhar em um eixo.', 'Dá para desfazer. Quem usa o menor número de movimentos ganha a nota cheia.'],
  niveis: ['Um ou dois movimentos.', 'Dois ou três movimentos, com giro ou espelho.', 'Três movimentos: planeje antes.'],
  tempo: [45, 70, 90],
  rodadas: 6,
  roteiro: {
    objetivo: 'Compor translações, rotações e reflexões e reconhecer que a figura final é congruente à inicial.',
    perguntas: ['O que muda e o que não muda na figura em cada movimento?', 'Espelhar nos dois eixos equivale a qual giro?', 'A ordem dos movimentos importa? Mostre um caso.', 'Como saber que foi preciso espelhar, e não só girar?'],
    atividade: 'Em papel quadriculado, cada dupla recorta uma bandeira de papel, faz três movimentos em segredo e desenha o resultado. A outra dupla descobre uma sequência que leva ao mesmo lugar. Compare: há mais de um caminho? Relacione com mosaicos e estampas.',
  },
  criar(c) {
    const cena = tela('Quadriculado com eixos, uma bandeira e o contorno do alvo', '#eef3fb');
    const alvo = svg('path', { fill: '#51cf66', 'fill-opacity': 0.25, stroke: '#2b8a3e', 'stroke-width': 6, 'stroke-dasharray': '13 8', 'stroke-linejoin': 'round' });
    const sombra = svg('path', { fill: '#e8590c', 'fill-opacity': 0.14 });
    const figura = svg('path', { fill: '#fd7e14', 'fill-opacity': 0.85, stroke: '#14182b', 'stroke-width': 5, 'stroke-linejoin': 'round' });
    const marca = svg('circle', { r: 8, fill: '#14182b' });
    const lista = svg('g');
    const n = Array.from({ length: 2 * LADO + 1 }, (_, i) => i - LADO);
    cena.append(svg('rect', { x: X(-LADO), y: Y(LADO), width: 12 * U, height: 12 * U, fill: '#fff' }), svg('path', { d: n.map((v) => `M${X(v)} ${Y(LADO)}V${Y(-LADO)}M${X(-LADO)} ${Y(v)}H${X(LADO)}`).join(''), stroke: '#d0d7e4', 'stroke-width': 2 }), svg('path', { d: `M${X(-LADO) - 14} ${CY}H${X(LADO) + 14}M${CX} ${Y(LADO) - 14}V${Y(-LADO) + 14}`, stroke: '#14182b', 'stroke-width': 4 }), texto(X(LADO) + 32, CY + 10, 'x', 32, { fill: '#14182b' }), texto(CX + 24, 38, 'y', 32, { fill: '#14182b' }), alvo, sombra, figura, marca, lista);
    const aviso = el('p', { class: 'missao', role: 'status' });
    const botoes = (Object.keys(MOVIMENTOS) as Movimento[]).map((m) => { const b = botao(MOVIMENTOS[m], () => fazer(m), 'claro'); const nome = { esquerda: 'Andar 2 para a esquerda', direita: 'Andar 2 para a direita', cima: 'Andar 2 para cima', baixo: 'Andar 2 para baixo' }[m as 'cima']; if (nome) b.setAttribute('aria-label', nome); return b; });
    const desfazer = botao('Desfazer', () => { if (!c.valendo() || !feitos.length) return; feitos.pop(); historia.pop(); pintar(); }, 'claro');
    const controles = el('div', { class: 'jogo-controles' }, aviso, el('div', { class: 'metodos' }, ...botoes), desfazer);
    let q = encaixe(0, Math.random);
    let feitos: Movimento[] = [];
    let historia: Ponto[][] = [FIGURA];
    const desenho = (f: Ponto[]) => `M${f.map((p) => `${X(p.x)} ${Y(p.y)}`).join('L')}Z`;
    const curto = (m: Movimento) => ({ esquerda: '← 2', direita: '→ 2', cima: '↑ 2', baixo: '↓ 2', horario: 'giro ⟳', anti: 'giro ⟲', eixox: 'espelho x', eixoy: 'espelho y' })[m];
    function pintar() {
      const f = historia.at(-1)!;
      const antes = historia.at(-2);
      figura.setAttribute('d', desenho(f));
      sombra.setAttribute('d', antes ? desenho(antes) : '');
      marca.setAttribute('cx', String(X(f[0].x)));
      marca.setAttribute('cy', String(Y(f[0].y)));
      lista.replaceChildren(texto(800, 60, 'Movimentos', 32, { fill: '#364fc7' }), ...(feitos.length ? feitos.slice(-10).map((m, i) => texto(800, 112 + i * 44, `${feitos.length > 10 ? feitos.length - 10 + i + 1 : i + 1}. ${curto(m)}`, 34, { fill: '#14182b' })) : [texto(800, 112, 'nenhum ainda', 30, { fill: '#5c6b85' })]));
      desfazer.disabled = !feitos.length;
      cena.setAttribute('aria-label', `Bandeira nos pontos ${f.map((p) => `(${p.x}, ${p.y})`).join(' ')}. Alvo nos pontos ${q.f.map((p) => `(${p.x}, ${p.y})`).join(' ')}.`);
    }
    const solucao = () => q.passos.map(curto).join(', depois ');
    function fazer(m: Movimento) {
      if (!c.valendo()) return;
      const novo = mover(historia.at(-1)!, m);
      if (!novo) { c.som('errado'); aviso.textContent = 'Assim a bandeira sai do quadro.'; return; }
      c.som('toque');
      historia.push(novo);
      feitos.push(m);
      aviso.textContent = `Dá para fazer em ${q.passos.length}.`;
      pintar();
      if (chave(novo) === chave(q.f)) c.terminar(acertoDoEncaixe(feitos.length, q.passos.length), `Encaixou em ${feitos.length} ${feitos.length === 1 ? 'movimento' : 'movimentos'}${feitos.length > q.passos.length ? `, mas dava em ${q.passos.length}: ${solucao()}` : ''}. A bandeira mudou de lugar, mas continua do mesmo tamanho: as figuras são congruentes.`);
    }
    return {
      cena,
      controles,
      nova(nivel) {
        let novo = q;
        while (chave(novo.f) === chave(q.f)) novo = encaixe(nivel, Math.random);
        q = novo;
        feitos = [];
        historia = [FIGURA];
        alvo.setAttribute('d', desenho(q.f));
        aviso.textContent = `Dá para fazer em ${q.passos.length}.`;
        pintar();
      },
      esgotou: () => `Um caminho: ${solucao()}.`,
    };
  },
});
