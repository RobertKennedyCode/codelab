/** Oculista: contar os quadradinhos entre o foco e a retina e escolher a lente. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto } from './arena';
import { campo } from './passos';
import { consulta, foco, grau } from './regras4';

const [XO, XL, XR, Y] = [300, 512, 776, 290];
const Q = 34;
montarJogo({
  pagina: 'jogo-oculista.html',
  comoJogar: ['A luz entra no olho e se junta em um ponto: o foco. Para ver bem, ele precisa cair na retina, no fundo do olho.', 'Foco antes da retina é miopia: pede lente divergente (grau negativo). Foco depois é hipermetropia: lente convergente (grau positivo).', 'Cada quadradinho vale 1 grau. São dois testes por paciente.'],
  niveis: ['Só escolher o tipo de lente.', 'Contar os quadradinhos e achar o grau.', 'O paciente já usa óculos, mas o grau mudou.'],
  tempo: [30, 35, 45],
  rodadas: 6,
  roteiro: {
    objetivo: 'Explicar como a imagem se forma na retina e escolher a lente que corrige miopia e hipermetropia.',
    perguntas: ['Onde está o foco de quem tem miopia?', 'O que a lente divergente faz com os raios?', 'Por que quem tem hipermetropia cansa a vista para ler?', 'Quando é preciso procurar um oftalmologista?'],
    atividade: 'Com uma lupa e uma folha branca, cada grupo projeta a imagem da janela e procura a distância em que ela fica nítida. Depois compara a lupa com a lente do olho. "1 quadradinho = 1 grau" é uma regra deste jogo, para facilitar a conta; o grau de verdade só se mede em exame com profissional.',
  },
  criar(c) {
    const cena = tela('Olho em corte, com raios de luz e uma lente na frente', '#eef4fb');
    const raios = svg('g');
    const lente = svg('g');
    cena.append(svg('path', { d: `M${XR} ${Y - 26}Q880 ${Y - 40} 1200 ${Y - 40}V${Y + 40}Q880 ${Y + 40} ${XR} ${Y + 26}Z`, fill: '#f2c9a5', stroke: '#a86b3c', 'stroke-width': 5 }), svg('circle', { cx: 622, cy: Y, r: 160, fill: '#fff', stroke: '#c9a28a', 'stroke-width': 8 }),
      svg('path', { d: `M476 ${Y - 60}Q438 ${Y} 476 ${Y + 60}`, fill: '#d0ebff', stroke: '#74a7dd', 'stroke-width': 5 }), svg('path', { d: `M700 ${Y - 138}A160 160 0 0 1 700 ${Y + 138}`, fill: 'none', stroke: '#e03131', 'stroke-width': 13 }), svg('ellipse', { cx: XL, cy: Y, rx: 19, ry: 60, fill: '#a5d8ff', stroke: '#1c7ed6', 'stroke-width': 4 }), svg('path', { d: `M496 ${Y - 96}V${Y - 62}M496 ${Y + 62}V${Y + 96}`, stroke: '#7a4a2a', 'stroke-width': 15, 'stroke-linecap': 'round' }),
      texto(700, Y - 176, 'retina', 30, { fill: '#a51111' }), svg('path', { d: `M722 ${Y - 166}L742 ${Y - 122}`, stroke: '#a51111', 'stroke-width': 4 }));
    // Escala com um quadradinho para cada grau, dos dois lados da retina.
    const escala = svg('g');
    cena.append(raios, lente, escala);
    const paciente = el('p', { class: 'missao' });
    const aviso = el('p', { role: 'status' });
    const lentes = campo('Lente', -6, 6, ' graus', pintar);
    const controles = el('div', { class: 'jogo-controles' }, paciente, lentes.caixa, botao('Testar a lente', testar, 'grande'), aviso);
    let q = consulta(0, Math.random);
    let posta = 0;
    let testes = 0;
    const barra = lentes.caixa.querySelector('input')!;
    const tipo = (v: number) => (v < 0 ? 'divergente' : v > 0 ? 'convergente' : 'sem grau');
    function desenhoDaLente(v: number) {
      const k = 9 + Math.abs(v) * 2.6;
      return v === 0 ? svg('rect', { x: XO - 6, y: Y - 104, width: 12, height: 208, rx: 5, fill: '#d0ebff', stroke: '#1864ab', 'stroke-width': 4 })
        : v > 0 ? svg('path', { d: `M${XO} ${Y - 106}Q${XO + k * 2} ${Y} ${XO} ${Y + 106}Q${XO - k * 2} ${Y} ${XO} ${Y - 106}Z`, fill: '#a5d8ff', stroke: '#1864ab', 'stroke-width': 4 })
          : svg('path', { d: `M${XO - k - 7} ${Y - 104}H${XO + k + 7}Q${XO - k + 5} ${Y} ${XO + k + 7} ${Y + 104}H${XO - k - 7}Q${XO + k - 5} ${Y} ${XO - k - 7} ${Y - 104}Z`, fill: '#a5d8ff', stroke: '#1864ab', 'stroke-width': 4 });
    }
    /** Os raios mostram a última lente testada; a lente escolhida só aparece no desenho. */
    function pintar() {
      const erro = foco(q.precisa, posta);
      const fx = XR + erro * Q;
      const nos: SVGElement[] = [];
      for (const d of [-44, -22, 0, 22, 44]) {
        const na = d * (1 - posta * 0.028);
        const y = (x: number) => Y + na * (1 - (x - XL) / (fx - XL));
        nos.push(svg('path', { d: `M-20 ${Y + d}H${XO}L${XL} ${Y + na}L${XR} ${y(XR)}`, fill: 'none', stroke: '#f08c00', 'stroke-width': 4 }));
        // Depois da retina os raios não existem: a linha tracejada só mostra onde se juntariam.
        if (erro > 0) nos.push(svg('path', { d: `M${XR} ${y(XR)}L${fx} ${Y}`, fill: 'none', stroke: '#f08c00', 'stroke-width': 3, 'stroke-dasharray': '7 6', opacity: 0.8 }));
      }
      nos.push(svg('circle', { cx: fx, cy: Y, r: 12, fill: erro ? '#c92a2a' : '#2f9e44', stroke: '#fff', 'stroke-width': 4 }));
      raios.replaceChildren(...nos);
      lente.replaceChildren(desenhoDaLente(lentes.valor), texto(XO, Y + 150, tipo(lentes.valor), 30, { fill: '#1864ab' }));
      escala.replaceChildren(...Array.from({ length: 13 }, (_, i) => svg('rect', { x: XR + (i - 6) * Q - Q / 2 + Q / 2 - (i > 6 ? Q : 0), y: Y + 178, width: i === 6 ? 0 : Q, height: Q, fill: (i - 6) * erro > 0 && Math.abs(i - 6) <= Math.abs(erro) ? '#ffc078' : '#fff', stroke: '#868e96', 'stroke-width': 2 })), svg('path', { d: `M${XR} ${Y + 166}v58`, stroke: '#e03131', 'stroke-width': 6 }), svg('path', { d: `M${fx} ${Y + 14}V${Y + 176}`, stroke: '#c92a2a', 'stroke-width': 3, 'stroke-dasharray': '7 6' }), texto(XR, Y + 262, 'cada quadradinho = 1 grau', 27, { fill: '#495057' }));
      cena.setAttribute('aria-label', `Olho em corte. O foco está ${erro ? `${Math.abs(erro)} quadradinhos ${erro < 0 ? 'antes' : 'depois'} da retina` : 'na retina'}.`);
    }
    const nome = () => (q.precisa < 0 ? 'miopia: o foco cai antes da retina, e a lente divergente abre os raios' : 'hipermetropia: o foco cairia depois da retina, e a lente convergente junta os raios mais cedo');
    const conta = () => (q.usa ? ` Óculos antigos: ${grau(q.usa)}. Faltavam ${grau(q.precisa - q.usa)}. Total: ${grau(q.precisa)}.` : ` Lente certa: ${grau(q.precisa)} graus.`);
    function testar() {
      if (!c.valendo()) return;
      posta = lentes.valor;
      testes++;
      pintar();
      const erro = foco(q.precisa, posta);
      if (!erro) return c.terminar(testes === 1 ? 1 : 0.5, `Foco na retina! É ${nome()}.${conta()}`);
      if (testes === 2) { return c.terminar(0, `É ${nome()}.${conta()}`); }
      c.som('errado');
      aviso.textContent = `Com ${grau(posta)}, o foco ficou ${Math.abs(erro)} ${Math.abs(erro) === 1 ? 'quadradinho' : 'quadradinhos'} ${erro < 0 ? 'antes' : 'depois'} da retina. Resta 1 teste.`;
    }
    return {
      cena,
      controles,
      nova(nivel) {
        q = consulta(nivel, Math.random);
        posta = q.usa;
        testes = 0;
        barra.min = String(-q.max); barra.max = String(q.max); barra.step = String(q.passo);
        lentes.valor = nivel === 2 ? q.usa : 0;
        paciente.textContent = nivel === 2 ? `Usa lente de ${grau(q.usa)} e ainda vê embaçado. Qual é a lente nova?` : 'Qual lente leva o foco até a retina?';
        aviso.textContent = '';
        pintar();
      },
      esgotou: () => { posta = lentes.valor = q.precisa; pintar(); return `É ${nome()}.${conta()}`; },
    };
  },
});
