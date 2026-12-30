/** Ponto de viragem: pingar a base até o indicador mudar de cor e calcular a concentração do ácido. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto } from './arena';
import { num } from './regras';
import { acertoDoVolume, contaDaTitulacao, GOTA, passageiro, rosa, titulacao } from './regras3';

/** Vazão da torneira aberta, em mL por segundo. */
const VAZAO = 3;
const CHEIA = 50;
const [BX, TOPO, ALTO] = [330, 30, 300];

montarJogo({
  pagina: 'jogo-titulacao.html',
  comoJogar: ['Segure Abrir a torneira para pingar a base (NaOH) no ácido. Solte perto do fim.', 'Um rosa que aparece e some avisa que está chegando. Então pingue uma gota por vez.', 'Pare na primeira gota em que o rosa fica. Do nível médio em diante, calcule a concentração do ácido.'],
  niveis: ['Só achar o ponto de viragem.', 'Achar o ponto e calcular a concentração do HCl.', 'Também aparece o H₂SO₄, que gasta duas vezes mais base.'],
  tempo: [45, 90, 100],
  rodadas: 4,
  roteiro: {
    objetivo: 'Entender a titulação como uma comparação entre quantidades de ácido e de base e calcular uma concentração desconhecida.',
    perguntas: ['Por que o rosa aparece e some antes do fim?', 'O que acontece com o resultado se eu passar do ponto?', 'Por que o H₂SO₄ gasta o dobro de base do HCl?', 'Onde essa técnica é usada fora da escola?'],
    atividade: 'Em aula prática, com óculos e supervisão, a turma titula vinagre com uma base diluída e compara a acidez com a do rótulo. Sem laboratório, dá para usar o jogo: cada grupo repete a mesma leitura três vezes e discute a diferença. No jogo a torneira é perfeita e cada gota tem 0,1 mL; na vida real, tem cerca de 0,05 mL.',
  },
  criar(c) {
    const cena = tela('Bureta com a base em cima de um frasco com ácido', '#e3ecf7');
    const liquido = svg('rect', { x: BX - 20, width: 40, fill: '#a5d8ff' });
    const gota = svg('path', { d: 'M0 -12Q10 3 0 9Q-10 3 0 -12Z', fill: '#74c0fc', stroke: '#1c7ed6', 'stroke-width': 2, opacity: 0 });
    const jato = svg('path', { d: `M${BX} 396V498`, stroke: '#74c0fc', 'stroke-width': 7, opacity: 0 });
    const solucao = svg('path', { d: `M${BX - 74} 500H${BX + 74}L${BX + 104} 556Q${BX + 110} 574 ${BX + 90} 574H${BX - 90}Q${BX - 110} 574 ${BX - 104} 556Z` });
    const mancha = svg('ellipse', { cx: BX, cy: 512, rx: 46, ry: 14, fill: '#f06595', opacity: 0 });
    const seta = svg('path', { d: 'M0 0l22 -12v24z', fill: '#c92a2a' });
    const lente = svg('g');
    cena.append(svg('rect', { x: -1000, y: 574, width: 3000, height: 600, fill: '#b77f48' }), svg('path', { d: `M130 574H250M170 574V24M170 120H${BX - 24}M170 250H${BX - 24}`, stroke: '#868e96', 'stroke-width': 13, 'stroke-linecap': 'round' }),
      liquido, svg('path', { d: `M${BX - 23} ${TOPO - 10}V${TOPO + ALTO}L${BX - 6} ${TOPO + ALTO + 22}V392M${BX + 23} ${TOPO - 10}V${TOPO + ALTO}L${BX + 6} ${TOPO + ALTO + 22}V392`, stroke: '#5c7c99', 'stroke-width': 6, fill: 'none' }), svg('rect', { x: BX - 38, y: 352, width: 76, height: 15, rx: 7, fill: '#e8590c', stroke: '#14182b', 'stroke-width': 3 }),
      ...Array.from({ length: 51 }, (_, i) => svg('path', { d: `M${BX + 23} ${TOPO + (i * ALTO) / CHEIA}h${i % 10 ? (i % 5 ? 9 : 15) : 23}`, stroke: '#14182b', 'stroke-width': 2 })), ...[0, 10, 20, 30, 40, 50].map((v) => texto(BX + 78, TOPO + (v * ALTO) / CHEIA + 9, String(v), 26)), jato, gota,
      solucao, mancha, svg('path', { d: `M${BX - 26} 424V462L${BX - 104} 556Q${BX - 110} 574 ${BX - 90} 574H${BX + 90}Q${BX + 110} 574 ${BX + 104} 556L${BX + 26} 462V424`, fill: '#ffffff33', stroke: '#5c7c99', 'stroke-width': 7, 'stroke-linejoin': 'round' }), svg('path', { d: `M${BX - 34} 424H${BX + 34}`, stroke: '#5c7c99', 'stroke-width': 9, 'stroke-linecap': 'round' }), seta, lente);
    const dados = el('p', { class: 'missao' });
    const torneira = botao('Abrir a torneira', () => {}, 'grande');
    const umaGota = botao('Uma gota', () => { if (podePingar()) { pingar(GOTA); cair(); } }, 'claro');
    const parar = botao('Parar aqui', fechar, 'grande');
    const pingos = el('div', { class: 'pilha' }, torneira, umaGota, parar);
    const opcoes = el('div', { class: 'bases respostas' });
    const pergunta = el('p');
    const controles = el('div', { class: 'jogo-controles' }, dados, pingos, pergunta, opcoes);
    let t = titulacao(0, Math.random);
    let nivel = 0;
    let v = 0;
    let aberta = false;
    let parou = false;
    let antes = 0;
    let caindo = -1;
    let brilho = 0;
    const podePingar = () => c.valendo() && !parou && v < CHEIA;
    const segurar = (sim: boolean) => (ev: Event) => { ev.preventDefault(); aberta = sim && podePingar(); };
    torneira.style.touchAction = 'none';
    torneira.addEventListener('pointerdown', (ev) => { torneira.setPointerCapture(ev.pointerId); segurar(true)(ev); });
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) torneira.addEventListener(k, () => { aberta = false; });
    torneira.addEventListener('keydown', (ev) => { if (ev.key === ' ' || ev.key === 'Enter') segurar(true)(ev); });
    torneira.addEventListener('keyup', segurar(false));
    torneira.addEventListener('contextmenu', (ev) => ev.preventDefault());
    const cair = () => { caindo = 0; };
    function pingar(ml: number) { v = Math.min(CHEIA, Math.round((v + ml) * 1000) / 1000); brilho = 1; pintar(); }
    const lido = () => Math.round(v * 10) / 10;
    function pintar() {
      const y = TOPO + (v * ALTO) / CHEIA;
      liquido.setAttribute('y', String(y));
      liquido.setAttribute('height', String(TOPO + ALTO + 12 - y));
      seta.setAttribute('transform', `translate(${BX + 104} ${y})`);
      const k = rosa(lido(), t.ponto);
      solucao.setAttribute('fill', k ? `rgb(${Math.round(255 - k * 25)},${Math.round(225 - k * 165)},${Math.round(238 - k * 100)})` : '#e9f5fc');
      mancha.setAttribute('opacity', String(k ? 0 : brilho * passageiro(lido(), t.ponto)));
      jato.setAttribute('opacity', aberta ? '1' : '0');
      lente.replaceChildren(svg('rect', { x: 560, y: 36, width: 410, height: 150, rx: 16, fill: '#fff', stroke: '#495057', 'stroke-width': 4 }), texto(765, 82, 'NaOH gasto', 30, { fill: '#495057' }), texto(765, 156, `${lido().toFixed(1).replace('.', ',')} mL`, 62, { fill: '#364fc7' }),
        svg('rect', { x: 560, y: 210, width: 410, height: 150, rx: 16, fill: '#fff', stroke: '#495057', 'stroke-width': 4 }), texto(765, 256, `NaOH: ${num(t.cb)} mol/L`, 31), texto(765, 298, `${t.acido}: ${t.va} mL, ? mol/L`, 31), texto(765, 340, t.h === 2 ? 'H₂SO₄ + 2 NaOH' : 'HCl + NaOH', 30, { fill: '#8a5300' }),
        texto(765, 440, k > 0.6 ? 'Rosa forte: passou!' : k ? 'O rosa ficou' : passageiro(lido(), t.ponto) > 0.05 ? 'O rosa aparece e some' : 'Incolor', 34, { fill: k ? '#a61e4d' : '#495057' }));
      umaGota.disabled = parar.disabled = torneira.disabled = parou;
    }
    function fechar() {
      if (!c.valendo() || parou || v === 0) return;
      aberta = false;
      parou = true;
      pintar();
      if (nivel === 0) return acabar(null);
      pingos.style.display = 'none';
      pergunta.textContent = `O ponto certo foi ${num(t.ponto)} mL. Qual é a concentração do ácido?`;
      opcoes.replaceChildren(...t.opcoes.map((o) => botao(`${num(o)} mol/L`, () => { if (c.valendo()) acabar(o); }, 'claro')));
    }
    function acabar(o: number | null) {
      const leitura = acertoDoVolume(lido(), t.ponto);
      const dif = Math.round((lido() - t.ponto) * 10) / 10;
      const como = `Você parou em ${num(lido())} mL${dif === 0 ? ', na gota exata' : dif > 0 ? `, ${num(dif)} mL depois do ponto` : `, ${num(-dif)} mL antes do ponto`}.`;
      c.terminar(Math.round((o === null ? leitura : leitura * 0.5 + (o === t.ca ? 0.5 : 0)) * 100) / 100, `${como}${o === null ? ' No ponto, a base já neutralizou todo o ácido.' : ` ${contaDaTitulacao(t)}`}`);
    }
    return {
      cena,
      controles,
      nova(n) {
        nivel = n;
        t = titulacao(n, Math.random);
        v = 0;
        aberta = parou = false;
        antes = 0;
        caindo = -1;
        brilho = 0;
        gota.setAttribute('opacity', '0');
        pingos.style.display = '';
        pergunta.textContent = '';
        opcoes.replaceChildren();
        dados.textContent = 'Pare na primeira gota em que o rosa fica.';
        pintar();
      },
      quadro(_, agora) {
        const dt = antes ? Math.min(0.1, (agora - antes) / 1000) : 0;
        antes = agora;
        if (aberta && podePingar()) pingar(VAZAO * dt);
        else if (brilho > 0) { brilho = Math.max(0, brilho - dt / 1.1); pintar(); }
        if (caindo >= 0) { caindo += dt * 3; gota.setAttribute('opacity', caindo < 1 ? '1' : '0'); gota.setAttribute('transform', `translate(${BX} ${400 + 100 * Math.min(1, caindo) ** 2})`); if (caindo >= 1) caindo = -1; }
      },
      esgotou: () => { aberta = false; parou = true; pintar(); return nivel === 0 ? `O ponto de viragem estava em ${num(t.ponto)} mL.` : contaDaTitulacao(t); },
    };
  },
});
