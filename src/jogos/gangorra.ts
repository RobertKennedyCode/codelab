/** Gangorra: escolher o lugar da caixa para equilibrar a alavanca. */
import { animador } from '../base/animar';
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto, tocavel } from './arena';
import { gangorra, giroDe, LUGARES_DA_GANGORRA, type Carga } from './regras4';

const [CX, CY, U] = [500, 380, 72];
montarJogo({
  pagina: 'jogo-gangorra.html',
  comoJogar: ['A gangorra tem lugares numerados: o número é a distância até o apoio.', 'Toque em um lugar para pôr a caixa azul. O giro de cada lado é massa vezes distância.', 'Toque em Soltar. São duas tentativas por gangorra.'],
  niveis: ['Uma carga à esquerda.', 'Duas cargas à esquerda.', 'Cargas dos dois lados: descubra também de que lado pôr.'],
  tempo: [35, 45, 60],
  rodadas: 6,
  roteiro: {
    objetivo: 'Entender a alavanca como máquina simples e usar "massa × distância" para prever o equilíbrio.',
    perguntas: ['Como uma criança leve equilibra um adulto?', 'Onde está o apoio em uma tesoura? E em um carrinho de mão?', 'Por que a maçaneta fica longe da dobradiça?', 'Se eu dobrar a distância, que massa equilibra?'],
    atividade: 'Com uma régua, um lápis como apoio e moedas iguais, cada grupo busca três combinações que equilibram e anota moedas e distância dos dois lados. Depois lista alavancas de casa e mostra apoio, força e carga em cada uma. No jogo, a tábua não tem peso.',
  },
  criar(c) {
    const cena = tela('Gangorra com cargas em lugares numerados', '#dff1fb');
    const tabua = svg('g');
    cena.append(svg('circle', { cx: 880, cy: 90, r: 48, fill: '#ffd43b' }), svg('rect', { x: -1000, y: 520, width: 3000, height: 800, fill: '#8fb573' }), svg('path', { d: `M${CX} ${CY + 8}L${CX - 74} 524H${CX + 74}Z`, fill: '#868e96', stroke: '#343a40', 'stroke-width': 6, 'stroke-linejoin': 'round' }), tabua, svg('circle', { cx: CX, cy: CY + 8, r: 13, fill: '#343a40' }));
    const missao = el('p', { class: 'missao' });
    const aviso = el('p', { role: 'status' });
    const soltar = botao('Soltar', ir, 'grande');
    const controles = el('div', { class: 'jogo-controles' }, missao, el('div', { class: 'quatro' }, botao('◀ lugar', () => andar(-1), 'claro'), botao('lugar ▶', () => andar(1), 'claro')), soltar, aviso);
    let q = gangorra(0, Math.random);
    let lugar: number | null = null;
    let tentativas = 0;
    let inclina = 0;
    const anim = animador(() => girar(inclina * anim.f + 1.6 * Math.sin(anim.f * 14) * (1 - anim.f)));
    const girar = (g: number) => tabua.setAttribute('transform', `rotate(${g} ${CX} ${CY})`);
    const caixa = ({ massa, lugar: l }: Carga, cor: string) => { const s = 44 + massa * 0.42; return svg('g', { transform: `translate(${CX + l * U} ${CY - 9})` }, svg('rect', { x: -s / 2, y: -s, width: s, height: s, rx: 6, fill: cor, stroke: '#14182b', 'stroke-width': 4 }), texto(0, -s / 2 + 10, String(massa), 29, { fill: '#fff' }), texto(0, -s - 12, 'kg', 24, { fill: '#14182b' })); };
    const ocupado = (l: number) => q.cargas.some((x) => x.lugar === l);
    const LUGARES = Array.from({ length: 13 }, (_, i) => i - LUGARES_DA_GANGORRA).filter(Boolean);
    function pintar() {
      tabua.replaceChildren(svg('rect', { x: CX - 6.6 * U, y: CY - 9, width: 13.2 * U, height: 20, rx: 8, fill: '#d9a066', stroke: '#7a4a21', 'stroke-width': 5 }), ...LUGARES.map((l) => svg('path', { d: `M${CX + l * U} ${CY - 9}v20`, stroke: '#7a4a21', 'stroke-width': 4 })),
        ...LUGARES.map((l) => { const vago = !ocupado(l) && l !== lugar; const g = svg('g', { transform: `translate(${CX + l * U} ${CY})` }, svg('rect', { x: -U / 2, y: -90, width: U, height: 150, fill: '#fff', 'fill-opacity': 0.001 }), texto(0, 48, String(Math.abs(l)), 31, { fill: '#14182b' }), ...(vago ? [svg('circle', { cy: -34, r: 17, fill: 'none', stroke: '#1c7ed6', 'stroke-width': 4, 'stroke-dasharray': '7 5' })] : [])); return vago ? tocavel(g, `Lugar ${Math.abs(l)} à ${l < 0 ? 'esquerda' : 'direita'}`, () => por(l)) : g; }),
        ...q.cargas.map((x) => caixa(x, '#e8590c')), ...(lugar === null ? [] : [caixa({ massa: q.massa, lugar }, '#1c7ed6')]));
      soltar.disabled = lugar === null;
      cena.setAttribute('aria-label', `Gangorra. ${q.cargas.map((x) => `${x.massa} quilos no lugar ${Math.abs(x.lugar)} da ${x.lugar < 0 ? 'esquerda' : 'direita'}`).join('; ')}. Sua caixa: ${lugar === null ? 'fora' : `lugar ${Math.abs(lugar)} da ${lugar < 0 ? 'esquerda' : 'direita'}`}.`);
    }
    function por(l: number) { if (!c.valendo()) return; lugar = l; girar(0); c.som('toque'); pintar(); }
    function andar(d: number) {
      let l = (lugar ?? 0) + d;
      while (l === 0 || ocupado(l)) l += d;
      if (Math.abs(l) <= LUGARES_DA_GANGORRA) por(l);
    }
    const lado = (s: number) => [...q.cargas, { massa: q.massa, lugar: q.certo }].filter((x) => Math.sign(x.lugar) === s).map((x) => `${x.massa} · ${Math.abs(x.lugar)}`).join(' + ');
    const conta = () => `Equilíbrio: ${lado(-1)} = ${lado(1)}. A caixa de ${q.massa} kg vai no lugar ${Math.abs(q.certo)} da ${q.certo < 0 ? 'esquerda' : 'direita'}.`;
    function ir() {
      if (!c.valendo() || lugar === null) return;
      const giro = giroDe([...q.cargas, { massa: q.massa, lugar }]);
      inclina = Math.sign(giro) * Math.min(13, 4 + Math.abs(giro) / 14);
      c.congelar(true);
      soltar.disabled = true;
      anim.tocar(900, () => {
        c.congelar(false);
        soltar.disabled = false;
        tentativas++;
        if (!giro) return c.terminar(tentativas === 1 ? 1 : 0.5, conta());
        if (tentativas === 2) return c.terminar(0, `Desceu para a ${giro > 0 ? 'direita' : 'esquerda'}. ${conta()}`);
        c.som('errado');
        aviso.textContent = `Desceu para a ${giro > 0 ? 'direita' : 'esquerda'}: esse lado gira mais forte. Resta 1 tentativa.`;
      });
    }
    return {
      cena,
      controles,
      nova(nivel) {
        anim.parar();
        q = gangorra(nivel, Math.random);
        lugar = null;
        tentativas = 0;
        girar(0);
        missao.textContent = `Ponha a caixa de ${q.massa} kg para equilibrar.`;
        aviso.textContent = 'Toque em um lugar da tábua.';
        pintar();
      },
      esgotou: () => { lugar = q.certo; girar(0); pintar(); return conta(); },
    };
  },
});
