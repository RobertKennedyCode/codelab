/** Cidade da energia: escolher as usinas para atender o consumo nas 24 horas do dia. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto } from './arena';
import { avaliarCidade, carbono, cidade, custo, FONTES, FORMA, gera, NOMES_FONTES, type Fonte, type Usinas } from './regras2';

const [X0, Y0, L, H] = [96, 520, 868, 300];
const vazio = (): Usinas => ({ hidro: 0, solar: 0, eolica: 0, termica: 0 });

montarJogo({
  pagina: 'jogo-energia.html',
  comoJogar: ['A linha preta mostra quanto a cidade consome em cada hora do dia.', 'Escolha quantas usinas de cada tipo construir. As barras precisam passar da linha nas 24 horas.', 'Fique dentro da verba e, no nível difícil, também do limite de gás carbônico.'],
  niveis: ['Dia de sol e rio cheio, com verba folgada.', 'O tempo muda: pode haver seca, nuvens ou falta de vento.', 'Verba curta e limite de emissão de gás carbônico.'],
  tempo: [75, 90, 120],
  rodadas: 4,
  roteiro: {
    objetivo: 'Comparar fontes de energia elétrica e perceber que cada uma depende do tempo, do horário e tem custos e impactos.',
    perguntas: ['Por que só a energia solar não atende a cidade?', 'O que acontece com a hidrelétrica em uma seca?', 'A termelétrica resolve qualquer hora. Qual é o preço disso?', 'Em que hora do dia economizar energia ajuda mais?'],
    atividade: 'Cada equipe defende uma fonte: apresenta uma vantagem, um problema e um impacto no lugar em que é instalada. Depois a turma joga em conjunto e registra a combinação escolhida. Os custos, as potências e as emissões são valores de jogo, para comparar, e não dados reais; barragens, parques e linhas também causam impactos que não aparecem aqui.',
  },
  criar(c) {
    const cena = tela('Gráfico do consumo da cidade e da energia gerada em cada hora', '#dcecfb');
    const desenho = svg('g');
    cena.append(desenho);
    const situacao = el('p', { class: 'missao' });
    const contas = el('p', { class: 'missao', role: 'status' });
    const linhas = NOMES_FONTES.map((f) => {
      const [menos, mais] = [botao('−', () => somar(f, -1), 'claro'), botao('+', () => somar(f, 1), 'claro')];
      menos.setAttribute('aria-label', `Tirar uma usina ${FONTES[f].nome}`);
      mais.setAttribute('aria-label', `Construir uma usina ${FONTES[f].nome}`);
      const nome = el('span', { class: 'fonte' }, el('i'), `${FONTES[f].nome} (${FONTES[f].custo})`);
      (nome.firstElementChild as HTMLElement).style.background = FONTES[f].cor;
      return el('div', { class: 'coeficiente' }, nome, menos, el('output', {}, '0'), mais);
    });
    const controles = el('div', { class: 'jogo-controles' }, situacao, el('div', { class: 'coeficientes' }, ...linhas), contas, botao('Ligar a cidade', responder, 'grande'));
    let q = cidade(0, Math.random);
    let u = vazio();
    const somar = (f: Fonte, d: number) => { if (!c.valendo()) return; u = { ...u, [f]: Math.min(6, Math.max(0, u[f] + d)) }; c.som('toque'); pintar(); };

    function pintar(corrigir = false) {
      const pico = Math.max(...q.consumo);
      const geradas = FORMA.map((_, h) => gera(u, h, q.dia));
      const topo = Math.max(pico * 1.35, Math.min(pico * 2.2, ...[Math.max(...geradas.map((g) => g.reduce((a, b) => a + b, 0)))]));
      const y = (v: number) => Y0 - (Math.min(v, topo) / topo) * H;
      const w = L / 24;
      const falta = q.consumo.map((v, h) => geradas[h].reduce((a, b) => a + b, 0) < v - 1e-6);
      const nos: SVGElement[] = [svg('rect', { x: 0, y: 190, width: 1000, height: 410, fill: '#fff' }), ...[0, 6, 12, 18].map((h) => svg('rect', { x: X0 + h * w, y: Y0 - H - 8, width: 6 * w, height: H + 8, fill: h === 0 || h === 18 ? '#e7e9f7' : '#fffbe6' }))];
      // Horizonte da cidade: as janelas acendem quando há energia no horário de pico.
      const fracao = 1 - falta.filter(Boolean).length / 24;
      for (let i = 0; i < 16; i++) {
        const [px, ph] = [18 + i * 61, 58 + ((i * 37) % 74)];
        nos.push(svg('rect', { x: px, y: 190 - ph, width: 48, height: ph, fill: '#5c6f91' }));
        for (let a = 0; a < Math.floor(ph / 24); a++) for (const b of [9, 28]) nos.push(svg('rect', { x: px + b, y: 200 - ph + a * 22, width: 11, height: 12, fill: ((i * 7 + a * 3 + b) % 16) / 16 < fracao ? '#ffd43b' : '#33415c' }));
      }
      geradas.forEach((g, h) => {
        let base = 0;
        g.forEach((v, k) => { if (v <= 0) return; nos.push(svg('rect', { x: X0 + h * w + 2, y: y(base + v), width: w - 4, height: Math.max(0, y(base) - y(base + v)), fill: FONTES[NOMES_FONTES[k]].cor })); base += v; });
        if (falta[h] && (corrigir || u.hidro + u.solar + u.eolica + u.termica > 0)) nos.push(svg('rect', { x: X0 + h * w + 2, y: y(q.consumo[h]), width: w - 4, height: y(base) - y(q.consumo[h]), fill: '#ff8787', opacity: 0.45 }));
      });
      nos.push(svg('path', { d: q.consumo.map((v, h) => `${h ? 'L' : 'M'}${X0 + h * w} ${y(v)}H${X0 + (h + 1) * w}`).join(''), fill: 'none', stroke: '#14182b', 'stroke-width': 6, 'stroke-linejoin': 'round' }),
        svg('path', { d: `M${X0} ${Y0 - H - 8}V${Y0}H${X0 + L}`, fill: 'none', stroke: '#14182b', 'stroke-width': 4 }), ...[0, 6, 12, 18, 24].map((h) => texto(X0 + h * w, Y0 + 34, `${h}h`, 27)), texto(X0 - 12, Y0 - H + 16, 'MW', 24, { 'text-anchor': 'end' }), texto(X0 - 12, y(pico) + 8, String(Math.round(pico)), 24, { 'text-anchor': 'end' }), texto(500, Y0 + 70, 'consumo (linha) e energia gerada (barras)', 25, { fill: '#495057' }));
      desenho.replaceChildren(...nos);
      linhas.forEach((n, i) => { n.querySelector('output')!.textContent = String(u[NOMES_FONTES[i]]); });
      const [g, co] = [custo(u), carbono(u)];
      contas.textContent = `Verba: ${g} de ${q.verba}${g > q.verba ? ' (passou!)' : ''}${q.limite === null ? '' : ` · CO₂: ${co} de ${q.limite}${co > q.limite ? ' (passou!)' : ''}`}`;
      contas.style.color = g > q.verba || (q.limite !== null && co > q.limite) ? '#b3261e' : '';
    }
    const exemplo = () => `Uma solução: ${NOMES_FONTES.filter((f) => q.exemplo[f]).map((f) => `${q.exemplo[f]} × ${FONTES[f].nome.toLowerCase()}`).join(', ')}.`;
    function responder() {
      if (!c.valendo()) return;
      const r = avaliarCidade(q, u);
      pintar(true);
      const horas = `A cidade teve energia em ${r.atendidas} das 24 horas.`;
      if (r.acerto === 1) return c.terminar(1, `${horas} Dentro da verba${q.limite === null ? '' : ' e do limite de CO₂'}!`);
      const primeira = q.consumo.findIndex((v, h) => gera(u, h, q.dia).reduce((a, b) => a + b, 0) < v - 1e-6);
      c.terminar(r.acerto, `${horas}${primeira >= 0 ? ` Faltou, por exemplo, às ${primeira}h.` : ''}${r.naVerba ? '' : ' Passou da verba.'}${r.limpa ? '' : ' Passou do limite de CO₂.'} ${exemplo()}`);
    }
    return {
      cena,
      controles,
      nova(nivel) {
        q = cidade(nivel, Math.random);
        u = vazio();
        situacao.textContent = q.dia.nome;
        pintar();
      },
      esgotou: () => { pintar(true); return exemplo(); },
    };
  },
});
