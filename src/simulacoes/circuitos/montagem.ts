/**
 * Montagem livre: o aluno põe as peças na bancada e liga os terminais com fios.
 * Fio: arrastar de um terminal a outro, ou tocar em um e depois no outro (serve para o teclado).
 */
import { botao } from '../../base/controles';
import { el, svg } from '../../base/dom';
import { arrastavel, deslizante, escrito, type Ponto } from '../../base/interacao';
import { corpo, emPe, LADOS, miniatura, NOMES, simbolo, TIPOS } from './pecas';
import { EXEMPLOS, MINIMA, resolver, situacao, type Fio, type Montagem, type Peca, type Terminal, type Tipo } from './rede';

const MAXIMO = 14;
const virgula = (n: number, casas: number) => n.toFixed(casas).replace('.', ',');
const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const mesmo = (a: Terminal, b: Terminal) => a[0] === b[0] && a[1] === b[1];
type Selecao = { tipo: 'peca' | 'fio'; id: number } | null;

export function criarMontagem(aoMudar: () => void) {
  let m: Montagem = EXEMPLOS.inicio();
  let selecao: Selecao = null;
  let ligando: Terminal | null = null;
  let passado: Montagem[] = [];
  const mostrar = { eletrons: true, valores: false, simbolos: false };

  /* ---------- Cena ---------- */
  const cena = svg('svg', { viewBox: '0 0 1000 560', class: 'cena montagem', role: 'group', 'aria-label': 'Bancada livre: peças, terminais e fios' }) as SVGSVGElement;
  cena.innerHTML = `<defs><radialGradient id="brilho-livre"><stop offset="0" stop-color="#fff7ae"/><stop offset=".45" stop-color="#ffd43b" stop-opacity=".75"/><stop offset="1" stop-color="#ffd43b" stop-opacity="0"/></radialGradient></defs>
    <rect width="1000" height="560" fill="#e6c79c"/>${[60, 130, 210, 300, 370, 450, 520].map((y) => `<path d="M0 ${y}q250-14 500 0t500 0" fill="none" stroke="#cfa975" stroke-width="3"/>`).join('')}`;
  const folha = svg('rect', { width: 1000, height: 560, fill: '#ffffff' });
  const camadaFios = svg('g');
  const camadaPecas = svg('g');
  const previa = svg('path', { fill: 'none', stroke: '#2b3fb8', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-dasharray': '4 12', 'pointer-events': 'none' });
  cena.append(folha, camadaFios, camadaPecas, previa);

  // No celular a bancada perde as laterais, para as peças aparecerem maiores.
  const estreita = matchMedia('(max-width: 48rem)');
  const bordas = (): [number, number] => (estreita.matches ? [220, 780] : [80, 920]);
  const enquadrar = () => {
    cena.setAttribute('viewBox', estreita.matches ? '140 0 720 560' : '0 0 1000 560');
    m = { ...m, pecas: m.pecas.map((p) => ({ ...p, x: limitar(p.x, ...bordas()) })) };
  };
  estreita.addEventListener('change', () => { enquadrar(); desenhar(); });
  enquadrar();

  const leitura = el('p', { class: 'leitura', 'aria-live': 'polite' });
  const nota = el('p', { class: 'observacao' });

  const peca = (id: number) => m.pecas.find((p) => p.id === id)!;
  const nomeDe = (p: Peca) => `${NOMES[p.tipo]} ${m.pecas.filter((q) => q.tipo === p.tipo && q.id <= p.id).length}`;
  const nomeTerminal = ([id, lado]: Terminal) => `${nomeDe(peca(id))}, ${LADOS[peca(id).tipo][lado]}`;
  /** Para onde o terminal aponta, já com o giro da peça. */
  const direcao = ([id, lado]: Terminal): Ponto => {
    const a = (peca(id).giro * Math.PI) / 2 + (lado ? 0 : Math.PI);
    return { x: Math.round(Math.cos(a)), y: Math.round(Math.sin(a)) };
  };
  const ponto = (t: Terminal): Ponto => {
    const [p, d] = [peca(t[0]), direcao(t)];
    return { x: p.x + d.x * 60, y: p.y + d.y * 60 };
  };

  /** Curva que sai de cada terminal na direção dele, como um fio flexível. */
  function caminho(f: Fio) {
    const [a, b, da, db] = [ponto(f.de), ponto(f.para), direcao(f.de), direcao(f.para)];
    const [vx, vy] = [b.x - a.x, b.y - a.y];
    const dist = Math.hypot(vx, vy) || 1;
    const h = limitar(dist * 0.45, 25, 110);
    // Terminais de costas um para o outro e quase na mesma linha: o fio dá a volta por baixo.
    const deCostas = da.x * vx + da.y * vy < 0 && db.x * vx + db.y * vy > 0;
    const desvio = deCostas && Math.abs(da.x ? vy : vx) < 70 ? 95 : 0;
    const [nx, ny] = da.x ? [0, desvio] : [desvio, 0];
    return `M${a.x} ${a.y}C${a.x + da.x * h + nx} ${a.y + da.y * h + ny} ${b.x + db.x * h + nx} ${b.y + db.y * h + ny} ${b.x} ${b.y}`;
  }

  /* ---------- Mudanças ---------- */
  function mudar(nova: Montagem, guardar = true) {
    if (guardar) passado = [...passado.slice(-30), m];
    m = nova;
    desenhar();
    aoMudar();
  }
  const trocarPeca = (id: number, parte: Partial<Peca>, guardar = true) => mudar({ ...m, pecas: m.pecas.map((p) => (p.id === id ? { ...p, ...parte } : p)) }, guardar);
  const mover = (id: number, x: number, y: number, guardar: boolean) => trocarPeca(id, { x: limitar(Math.round(x / 10) * 10, ...bordas()), y: limitar(Math.round(y / 10) * 10, 90, 490) }, guardar);
  const novoId = () => Math.max(0, ...m.pecas.map((p) => p.id), ...m.fios.map((f) => f.id)) + 1;

  function acrescentar(tipo: Tipo) {
    if (m.pecas.length >= MAXIMO) return void (nota.textContent = `A bancada está cheia: o limite é ${MAXIMO} peças.`);
    // Lugar com mais espaço livre em volta; entre iguais, o mais perto do centro.
    let lugar = { x: 500, y: 300, folga: -1 };
    const [esq, dir] = bordas();
    for (const y of [300, 180, 440, 240, 370, 110]) for (const x of [500, 340, 660, 420, 580, esq + 20, dir - 20]) {
      const folga = Math.min(1, ...m.pecas.map((p) => Math.max(Math.abs(p.x - x) / 165, Math.abs(p.y - y) / 105)));
      if (folga > lugar.folga + 1e-9) lugar = { x, y, folga };
    }
    const id = novoId();
    selecao = { tipo: 'peca', id };
    mudar({ ...m, pecas: [...m.pecas, { id, tipo, x: lugar.x, y: lugar.y, giro: 0, valor: tipo === 'pilha' ? 6 : 10, fechada: false }] });
  }

  function apagar() {
    if (!selecao) return;
    const { tipo, id } = selecao;
    const tinhaFoco = cena.contains(document.activeElement);
    selecao = null;
    ligando = null;
    mudar(tipo === 'fio' ? { ...m, fios: m.fios.filter((f) => f.id !== id) } : { pecas: m.pecas.filter((p) => p.id !== id), fios: m.fios.filter((f) => f.de[0] !== id && f.para[0] !== id) });
    if (tinhaFoco) (vistasPecas.get(m.pecas[0]?.id)?.corpo ?? caixa.querySelector<HTMLElement>('button'))?.focus();
  }

  function ligar(de: Terminal, para: Terminal) {
    ligando = null;
    const repetido = m.fios.some((f) => (mesmo(f.de, de) && mesmo(f.para, para)) || (mesmo(f.de, para) && mesmo(f.para, de)));
    if (repetido) return desenhar();
    const id = novoId();
    selecao = null;
    mudar({ ...m, fios: [...m.fios, { id, de, para }] });
  }

  function tocarTerminal(t: Terminal) {
    if (ligando && !mesmo(ligando, t)) return ligar(ligando, t);
    ligando = ligando ? null : t;
    desenhar();
  }

  function tocarPeca(id: number) {
    ligando = null;
    selecao = { tipo: 'peca', id };
    const p = peca(id);
    if (p.tipo === 'chave') trocarPeca(id, { fechada: !p.fechada });
    else desenhar();
  }

  /* ---------- Elementos vivos: cada peça e cada fio mantém o seu, para o foco não se perder ---------- */
  interface VistaPeca { grupo: SVGElement; corpo: SVGElement; desenho: SVGElement; textos: SVGElement; terminais: [SVGElement, SVGElement]; impresso: string }
  const vistasPecas = new Map<number, VistaPeca>();
  const vistasFios = new Map<number, { grupo: SVGElement; partes: SVGElement[] }>();

  /** Toque rápido (sem arrastar), Enter e clique de leitor de tela fazem a mesma coisa. */
  function aoTocar(alvo: SVGElement, moveu: () => boolean, acao: () => void) {
    alvo.addEventListener('pointerup', (e) => {
      if (alvo.hasPointerCapture((e as PointerEvent).pointerId) && !moveu()) acao();
    });
    alvo.addEventListener('click', (e) => {
      if ((e as MouseEvent).detail === 0) acao();
    });
    alvo.addEventListener('keydown', (e) => {
      const { key } = e as KeyboardEvent;
      if (key === 'Enter' || key === ' ') { e.preventDefault(); acao(); }
    });
  }
  const atalhos = (alvo: SVGElement, sel: NonNullable<Selecao>) => alvo.addEventListener('keydown', (e) => {
    const { key } = e as KeyboardEvent;
    if (key === 'Delete' || key === 'Backspace') { e.preventDefault(); selecao = sel; apagar(); }
    if (key.toLowerCase() === 'r' && sel.tipo === 'peca') trocarPeca(sel.id, { giro: (peca(sel.id).giro + 1) % 4 });
  });

  function criarVistaPeca(id: number): VistaPeca {
    const desenho = svg('g');
    const textos = svg('g', { 'pointer-events': 'none' });
    const c = svg('g', { class: 'peca' }, desenho);
    let inicio: Ponto = { x: 0, y: 0 };
    let folga: Ponto = { x: 0, y: 0 };
    let andou = false;
    arrastavel(cena, c, {
      rotulo: '',
      aoPegar(p) {
        inicio = p;
        folga = { x: peca(id).x - p.x, y: peca(id).y - p.y };
        andou = false;
      },
      aoArrastar(p) {
        if (!andou && Math.hypot(p.x - inicio.x, p.y - inicio.y) < 8) return;
        if (!andou) { selecao = { tipo: 'peca', id }; ligando = null; }
        mover(id, p.x + folga.x, p.y + folga.y, !andou);
        andou = true;
      },
      aoMover: (dx, dy) => { selecao = { tipo: 'peca', id }; mover(id, peca(id).x + dx * 20, peca(id).y + dy * 20, true); },
    });
    aoTocar(c, () => andou, () => tocarPeca(id));
    atalhos(c, { tipo: 'peca', id });

    const terminais = ([0, 1] as const).map((lado) => {
      const t = svg('g', { class: 'terminal' });
      t.innerHTML = '<circle r="27" fill="transparent"/><circle class="bola" r="12"/>';
      let origem: Ponto = { x: 0, y: 0 };
      let puxou = false;
      const soltar = () => { puxou = false; previa.setAttribute('d', ''); };
      arrastavel(cena, t, {
        rotulo: '',
        aoPegar: (p) => { origem = p; puxou = false; },
        aoArrastar(p) {
          if (!puxou && Math.hypot(p.x - origem.x, p.y - origem.y) < 12) return;
          puxou = true;
          const a = ponto([id, lado]);
          const d = direcao([id, lado]);
          previa.setAttribute('d', `M${a.x} ${a.y}Q${a.x + d.x * 50} ${a.y + d.y * 50} ${p.x} ${p.y}`);
          marcarAlvo(perto(p, [id, lado]));
        },
        aoMover: () => {},
      });
      t.removeAttribute('aria-roledescription');
      t.addEventListener('pointerup', (e) => {
        if (!puxou) return;
        const q = new DOMPoint((e as PointerEvent).clientX, (e as PointerEvent).clientY).matrixTransform(cena.getScreenCTM()!.inverse());
        const alvo = perto(q, [id, lado]);
        marcarAlvo(null);
        previa.setAttribute('d', '');
        if (alvo) ligar([id, lado], alvo);
      });
      t.addEventListener('pointercancel', () => { soltar(); marcarAlvo(null); });
      aoTocar(t, () => puxou, () => tocarTerminal([id, lado]));
      t.addEventListener('keydown', (e) => {
        if ((e as KeyboardEvent).key === 'Escape' && ligando) { ligando = null; desenhar(); }
      });
      return t;
    }) as [SVGElement, SVGElement];
    const grupo = svg('g', {}, c, textos, ...terminais);
    camadaPecas.append(grupo);
    return { grupo, corpo: c, desenho, textos, terminais, impresso: '' };
  }

  /** Terminal mais próximo do ponto em que o fio foi solto. */
  function perto(p: Ponto, origem: Terminal): Terminal | null {
    let melhor: Terminal | null = null;
    let menor = 48;
    for (const q of m.pecas) for (const lado of [0, 1] as const) {
      if (mesmo([q.id, lado], origem)) continue;
      const t = ponto([q.id, lado]);
      const d = Math.hypot(t.x - p.x, t.y - p.y);
      if (d < menor) [melhor, menor] = [[q.id, lado], d];
    }
    return melhor;
  }
  const marcarAlvo = (alvo: Terminal | null) => vistasPecas.forEach((v, id) => v.terminais.forEach((t, lado) => t.classList.toggle('alvo', Boolean(alvo && mesmo(alvo, [id, lado as 0 | 1])))));

  function criarVistaFio(id: number) {
    const partes = ['pega', 'capa', 'cobre', 'eletrons'].map((classe) => svg('path', { class: classe }));
    const grupo = svg('g', { class: 'fio', role: 'button', tabindex: 0 }, ...partes);
    const escolher = () => { ligando = null; selecao = { tipo: 'fio', id }; desenhar(); };
    grupo.addEventListener('click', escolher);
    grupo.addEventListener('keydown', (e) => {
      const { key } = e as KeyboardEvent;
      if (key === 'Enter' || key === ' ') { e.preventDefault(); escolher(); }
    });
    atalhos(grupo, { tipo: 'fio', id });
    camadaFios.append(grupo);
    return { grupo, partes };
  }

  // Tocar no tampo desfaz a seleção e o fio começado.
  cena.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('[tabindex]') || e.defaultPrevented || (!selecao && !ligando)) return;
    selecao = ligando = null;
    desenhar();
  });

  /* ---------- Desenho ---------- */
  function desenhar() {
    const s = resolver(m);
    for (const [id, v] of vistasPecas) if (!m.pecas.some((p) => p.id === id)) { v.grupo.remove(); vistasPecas.delete(id); }
    for (const [id, v] of vistasFios) if (!m.fios.some((f) => f.id === id)) { v.grupo.remove(); vistasFios.delete(id); }
    folha.style.display = mostrar.simbolos ? '' : 'none';
    cena.classList.toggle('esquema', mostrar.simbolos);

    for (const p of m.pecas) {
      if (!vistasPecas.has(p.id)) vistasPecas.set(p.id, criarVistaPeca(p.id));
      const v = vistasPecas.get(p.id)!;
      const d = s.pecas.get(p.id)!;
      const forca = p.tipo === 'lampada' && !s.curto && d.corrente ? Math.max(0.12, Math.min(1, Math.sqrt(d.potencia / 8))) : 0;
      const nome = nomeDe(p);
      const escolhida = selecao?.tipo === 'peca' && selecao.id === p.id;
      const medida = p.tipo === 'amperimetro' ? (s.curto && Math.abs(d.corrente) > 20 ? 'alta!' : `${virgula(Math.abs(d.corrente), 2)} A`) : p.tipo === 'voltimetro' ? `${virgula(Math.abs(d.tensao) < 0.005 ? 0 : Math.abs(d.tensao), 2)} V` : '';
      const valor = p.tipo === 'pilha' ? `${virgula(p.valor, 1)} V` : p.tipo === 'resistor' ? `${p.valor} Ω` : p.tipo === 'lampada' ? (s.curto ? '10 Ω' : `10 Ω · ${virgula(Math.abs(d.corrente), 2)} A`) : '';
      const quente = p.tipo === 'pilha' && s.curto && Math.abs(d.corrente) > 20;

      // Só refaz o miolo quando algo visível muda; arrastar apenas desloca o grupo.
      const impresso = JSON.stringify([p.tipo, p.giro, p.fechada, forca, medida, valor, quente, escolhida, nome, mostrar.valores, mostrar.simbolos]);
      if (impresso !== v.impresso) {
        v.impresso = impresso;
        const noEsquema = mostrar.simbolos;
        const deitada = p.giro % 2 === 0;
        const [larg, topo, base] = p.tipo === 'lampada' && !noEsquema ? [72, -88, 24] : [72, -40, 40];
        v.desenho.innerHTML = `<g transform="rotate(${p.giro * 90})">
          ${forca ? `<circle cy="${noEsquema ? 0 : -50}" r="${38 + forca * 62}" fill="url(#brilho-livre)" opacity="${0.35 + forca * 0.65}" pointer-events="none"/>` : ''}
          <rect x="-46" y="${topo + 4}" width="92" height="${base - topo - 8}" fill="transparent"/>
          ${escolhida ? `<rect x="${-larg}" y="${topo}" width="${larg * 2}" height="${base - topo}" rx="14" class="escolhida"/>` : ''}
          ${noEsquema ? simbolo(p, forca) : corpo(p, forca)}</g>${noEsquema ? '' : emPe(p.tipo)}`;
        v.textos.replaceChildren();
        if (medida) {
          if (noEsquema) v.textos.append(escrito(p.tipo === 'amperimetro' ? 'A' : 'V', 0, 9, { 'font-size': 26, fill: '#14182b' }));
          else v.textos.append(escrito(p.tipo === 'amperimetro' ? 'corrente' : 'tensão', 0, -17, { 'font-size': 12, fill: '#fff', class: 'legenda' }));
          v.textos.append(escrito(medida, noEsquema && !deitada ? 64 : 0, noEsquema ? (deitada ? 54 : 6) : 12, { 'font-size': 20, fill: noEsquema ? '#14182b' : '#8ce99a', class: 'visor' }));
        }
        const linhas = [quente ? 'esquentando!' : '', mostrar.valores ? valor : ''].filter(Boolean);
        linhas.forEach((t, i) => v.textos.append(escrito(t, deitada ? 0 : 38, (deitada ? 47 : 6) + i * 22, { 'font-size': 17, 'text-anchor': deitada ? 'middle' : 'start', fill: quente && !i ? '#a51111' : '#14182b', class: 'rotulo' })));
        const extra = { pilha: `, ${virgula(p.valor, 1)} volts`, resistor: `, ${p.valor} ohms`, chave: p.fechada ? ', fechada' : ', aberta', lampada: forca ? ', acesa' : ', apagada', amperimetro: `, marca ${medida}`, voltimetro: `, marca ${medida}` }[p.tipo];
        v.corpo.setAttribute('aria-label', `${nome}${extra}. Setas movem, Enter ${p.tipo === 'chave' ? 'abre ou fecha' : 'seleciona'}, R gira, Delete apaga.`);
        v.corpo.setAttribute('aria-pressed', String(escolhida));
      }
      v.grupo.setAttribute('transform', `translate(${p.x} ${p.y})`);
      v.terminais.forEach((t, i) => {
        const este: Terminal = [p.id, i as 0 | 1];
        const dir = direcao(este);
        t.setAttribute('transform', `translate(${dir.x * 60} ${dir.y * 60})`);
        const ativo = Boolean(ligando && mesmo(ligando, este));
        t.classList.toggle('ligando', ativo);
        t.classList.toggle('solto', !m.fios.some((f) => mesmo(f.de, este) || mesmo(f.para, este)));
        t.setAttribute('aria-pressed', String(ativo));
        t.setAttribute('aria-label', `${nomeTerminal(este)}: ${ativo ? 'fio começado, Enter cancela' : ligando ? 'Enter termina o fio aqui' : 'Enter começa um fio'}`);
      });
    }

    for (const f of m.fios) {
      if (!vistasFios.has(f.id)) vistasFios.set(f.id, criarVistaFio(f.id));
      const { grupo, partes } = vistasFios.get(f.id)!;
      const i = s.fios.get(f.id)!;
      const d = caminho(f);
      partes.forEach((x) => x.setAttribute('d', d));
      grupo.classList.toggle('escolhido', selecao?.tipo === 'fio' && selecao.id === f.id);
      grupo.classList.toggle('quente', s.curto && Math.abs(i) > 20);
      grupo.setAttribute('aria-label', `Fio: ${nomeTerminal(f.de)} até ${nomeTerminal(f.para)}. Enter seleciona, Delete apaga.`);
      const eletrons = partes[3];
      eletrons.style.display = mostrar.eletrons && Math.abs(i) > MINIMA ? '' : 'none';
      // Os elétrons andam no sentido contrário ao da corrente convencional.
      eletrons.style.animationDuration = `${limitar(0.3 / Math.abs(i || 1), 0.15, 6).toFixed(2)}s`;
      eletrons.style.animationDirection = i > 0 ? 'reverse' : 'normal';
    }

    const { texto, tipo } = situacao(m, s);
    if (leitura.textContent !== texto) leitura.textContent = texto;
    leitura.dataset.tipo = tipo;
    nota.textContent = ligando
      ? `Fio começado em ${nomeTerminal(ligando)}. Toque no terminal onde ele termina.`
      : tipo === 'curto'
        ? 'Na vida real, os fios e a pilha esquentam e podem causar queimadura e incêndio. Em casa, o disjuntor desliga o circuito.'
        : 'Para ligar um fio, arraste de uma bolinha a outra, ou toque em uma e depois na outra. Toque na chave para abrir e fechar.';
    desenharPainel();
  }

  /* ---------- Painel ---------- */
  const caixa = el('div', { class: 'caixa-pecas', role: 'group', 'aria-label': 'Acrescentar peça' }, ...TIPOS.map((t) => {
    const b = botao('', () => acrescentar(t), 'opcional');
    b.innerHTML = `${miniatura(t)}<span>${NOMES[t]}</span>`;
    return b;
  }));
  const quem = el('p', { class: 'pronta' });
  const ctrlTensao = deslizante('Tensão', { min: 1.5, max: 9, passo: 1.5 }, (v) => `${virgula(v, 1)} V`, (valor) => selecao && trocarPeca(selecao.id, { valor }));
  const ctrlOhms = deslizante('Resistência', { min: 5, max: 50, passo: 5 }, (v) => `${v} Ω`, (valor) => selecao && trocarPeca(selecao.id, { valor }));
  const girar = botao('Girar', () => selecao && trocarPeca(selecao.id, { giro: (peca(selecao.id).giro + 1) % 4 }), 'opcional');
  const remover = botao('Apagar', apagar, 'opcional');
  const desfazer = botao('Desfazer', () => {
    const antes = passado.pop();
    if (!antes) return;
    selecao = ligando = null;
    mudar(antes, false);
  }, 'opcional');
  const limpar = botao('Limpar', () => { selecao = ligando = null; mudar({ pecas: [], fios: [] }); }, 'opcional');
  const ajuste = el('section', { class: 'ajuste', 'aria-label': 'Ajustar seleção' }, quem, ctrlTensao.caixa, ctrlOhms.caixa, el('div', { class: 'acoes' }, girar, remover, desfazer, limpar));

  function desenharPainel() {
    const p = selecao?.tipo === 'peca' ? peca(selecao.id) : null;
    quem.textContent = p ? nomeDe(p) : selecao ? 'Fio selecionado' : 'Toque em uma peça ou fio para ajustar.';
    ctrlTensao.caixa.hidden = p?.tipo !== 'pilha';
    ctrlOhms.caixa.hidden = p?.tipo !== 'resistor';
    if (p?.tipo === 'pilha') ctrlTensao.definir(p.valor);
    if (p?.tipo === 'resistor') ctrlOhms.definir(p.valor);
    girar.disabled = !p;
    remover.disabled = !selecao;
    desfazer.disabled = !passado.length;
    limpar.disabled = !m.pecas.length;
  }

  const caixasMostrar = ([['eletrons', 'Elétrons'], ['valores', 'Valores'], ['simbolos', 'Símbolos']] as const).map(([chave, rotulo]) => {
    const marca = el('input', { type: 'checkbox' });
    marca.checked = mostrar[chave];
    marca.addEventListener('change', () => { mostrar[chave] = marca.checked; desenhar(); });
    return { chave, marca, linha: el('label', { class: 'opcao' }, marca, el('span', {}, rotulo)) };
  });
  const exemplos = el('div', { class: 'acoes' }, ...([['simples', 'Simples'], ['serie', 'Série'], ['paralelo', 'Paralelo']] as const).map(([k, r]) => botao(r, () => carregar(k), 'opcional')));
  const prontos = el('section', { 'aria-label': 'Circuitos prontos' }, el('p', { class: 'pronta' }, 'Circuitos prontos:'), exemplos);
  const painel = el('div', { class: 'painel-livre' }, caixa, ajuste,
    el('fieldset', { class: 'mostrar-livre' }, el('legend', {}, 'Mostrar'), ...caixasMostrar.map((c) => c.linha)),
    prontos);

  function carregar(k: keyof typeof EXEMPLOS) {
    selecao = ligando = null;
    mudar(EXEMPLOS[k]());
  }

  return {
    tela: el('div', { class: 'tela-livre' }, leitura, cena, nota),
    painel,
    prontos,
    ler: () => m,
    carregar,
    reiniciar() {
      Object.assign(mostrar, { eletrons: true, valores: false, simbolos: false });
      caixasMostrar.forEach((c) => (c.marca.checked = mostrar[c.chave]));
      selecao = ligando = null;
      passado = [];
      mudar(EXEMPLOS.inicio(), false);
    },
    iniciar: desenhar,
  };
}
