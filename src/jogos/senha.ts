/** Senha secreta: descobrir a combinação com lógica e contar as possibilidades que sobram. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto } from './arena';
import { acertoDaSenha, cabem, contaDaSenha, dica, REGRA_SENHA, todas, type Senha } from './regras3';

const CORES = ['#e03131', '#1c7ed6', '#a66300', '#2b8a3e', '#7048e8', '#0b7285'];
const NOMES = ['A', 'B', 'C', 'D', 'E', 'F'];
const peca = (x: number, y: number, k: number, r: number) => svg('g', { transform: `translate(${x} ${y})` }, svg('circle', { r, fill: CORES[k], stroke: '#fff', 'stroke-width': 4 }), texto(0, r * 0.38, NOMES[k], r * 1.1, { fill: '#fff' }));

montarJogo({
  pagina: 'jogo-senha.html',
  comoJogar: ['O cofre tem uma senha de letras. Monte um palpite e toque em Testar.', 'Bolinha verde: letra certa no lugar certo. Bolinha amarela: a letra existe, mas em outro lugar. As bolinhas não dizem qual é a letra.', 'Use as dicas para cortar possibilidades. Quanto menos palpites, mais pontos.'],
  niveis: ['3 casas e 5 letras, sem repetir. São 6 palpites.', '4 casas e 6 letras, sem repetir. São 7 palpites.', '4 casas e 6 letras, e pode repetir. São 8 palpites.'],
  tempo: [120, 200, 240],
  rodadas: 3,
  roteiro: {
    objetivo: 'Contar possibilidades com o princípio multiplicativo e usar raciocínio lógico para eliminar casos.',
    perguntas: ['Quantas senhas existem antes do primeiro palpite?', 'Quando a repetição é permitida, o total aumenta? Por quê?', 'Qual palpite corta mais possibilidades?', 'Qual é a chance de acertar se restam 4 senhas?'],
    atividade: 'A equipe só pode testar um palpite se explicar por que ele ainda é possível. Peça que calculem o total com arranjos ou com o princípio multiplicativo e comparem com o contador da tela. Aproveite para falar de segurança: por que senhas longas são mais difíceis de descobrir?',
  },
  criar(c) {
    const cena = tela('Cofre com os palpites já feitos', '#22304f');
    const quadro = svg('g');
    cena.append(quadro);
    const restam = el('p', { class: 'missao', role: 'status' });
    const letras = el('div', { class: 'letras' });
    const testar = botao('Testar', provar, 'grande');
    const apagar = botao('Apagar', () => { if (c.valendo() && atual.length) { atual = atual.slice(0, -1); pintar(); } }, 'claro');
    const controles = el('div', { class: 'jogo-controles' }, restam, letras, apagar, testar);
    let nivel: 0 | 1 | 2 = 0;
    let senha: Senha = [];
    let possiveis: Senha[] = [];
    let atual: Senha = [];
    let feitos: Array<{ chute: Senha; certos: number; fora: number; restam: number }> = [];
    const por = (k: number) => { if (!c.valendo() || atual.length >= senha.length || (!REGRA_SENHA[nivel].repete && atual.includes(k))) return; c.som('toque'); atual = [...atual, k]; pintar(); };
    document.addEventListener('keydown', (e) => {
      if (!c.valendo() || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = NOMES.indexOf(e.key.toUpperCase());
      if (k >= 0 && k < REGRA_SENHA[nivel].simbolos) por(k);
      if (e.key === 'Backspace') apagar.click();
    });
    function pintar(revela = false) {
      const { casas, chances } = REGRA_SENHA[nivel];
      const alto = 560 / (chances + (chances > 7 ? 0.9 : 1));
      const r = Math.min(31, alto * 0.4);
      const passo = r * 2 + 20;
      const x0 = 120;
      const nos: SVGElement[] = [];
      for (let i = 0; i < chances; i++) {
        const y = 24 + alto * (i + 0.5);
        const f = feitos[i];
        const vez = i === feitos.length;
        nos.push(svg('rect', { x: 20, y: y - alto / 2 + 3, width: 960, height: alto - 6, rx: 12, fill: vez ? '#3d5488' : '#2b3c63', stroke: vez ? '#ffd43b' : '#40547f', 'stroke-width': vez ? 4 : 2 }), texto(58, y + 10, String(i + 1), 28, { fill: '#c5d0ee' }));
        const s = f ? f.chute : vez ? atual : [];
        for (let k = 0; k < casas; k++) nos.push(s[k] === undefined ? svg('circle', { cx: x0 + k * passo, cy: y, r, fill: '#1a2440', stroke: '#5c719f', 'stroke-width': 3 }) : peca(x0 + k * passo, y, s[k], r));
        if (f) {
          for (let k = 0; k < casas; k++) nos.push(svg('circle', { cx: x0 + casas * passo + 30 + k * 40, cy: y, r: 14, fill: k < f.certos ? '#51cf66' : k < f.certos + f.fora ? '#ffd43b' : 'none', stroke: k < f.certos + f.fora ? '#fff' : '#5c719f', 'stroke-width': 3 }));
          nos.push(texto(960, y + 10, f.certos === casas ? 'abriu!' : `${f.restam === 1 ? 'resta' : 'restam'} ${f.restam}`, 28, { fill: '#fff', 'text-anchor': 'end' }));
        }
      }
      const y = 24 + alto * chances + alto * 0.42;
      if (revela) nos.push(texto(58, y + 10, 'Senha:', 28, { fill: '#fff', 'text-anchor': 'start' }), ...senha.map((k, i) => peca(210 + i * passo, y, k, r * 0.9)));
      quadro.replaceChildren(...nos);
      cena.setAttribute('aria-label', `${feitos.map((f, i) => `Palpite ${i + 1}: ${f.chute.map((k) => NOMES[k]).join(' ')}, ${f.certos} no lugar e ${f.fora} fora do lugar.`).join(' ')} Montando: ${atual.map((k) => NOMES[k]).join(' ') || 'vazio'}.`);
      restam.textContent = `${possiveis.length === 1 ? 'Resta 1 senha possível' : `Restam ${possiveis.length} senhas possíveis`}`;
      testar.disabled = atual.length < casas;
      [...letras.children].forEach((b, k) => { (b as HTMLButtonElement).disabled = atual.length >= casas || (!REGRA_SENHA[nivel].repete && atual.includes(k)); });
    }
    const total = () => `Eram ${contaDaSenha(nivel)} = ${todas(nivel).length} senhas possíveis.`;
    const escrita = () => senha.map((k) => NOMES[k]).join(' ');
    function provar() {
      if (!c.valendo() || atual.length < senha.length) return;
      const d = dica(senha, atual);
      possiveis = cabem(possiveis, atual, d);
      feitos.push({ chute: atual, ...d, restam: possiveis.length });
      atual = [];
      if (d.certos === senha.length) { pintar(); return c.terminar(acertoDaSenha(nivel, feitos.length), `Senha ${escrita()} em ${feitos.length} ${feitos.length === 1 ? 'palpite' : 'palpites'}. ${total()}`); }
      if (feitos.length === REGRA_SENHA[nivel].chances) { pintar(true); return c.terminar(0, `A senha era ${escrita()}. ${total()} Só teste palpites que combinem com todas as dicas anteriores.`); }
      c.som('quase');
      pintar();
    }
    return {
      cena,
      controles,
      nova(n) {
        nivel = n;
        possiveis = todas(n);
        senha = possiveis[Math.floor(Math.random() * possiveis.length)];
        atual = [];
        feitos = [];
        letras.replaceChildren(...Array.from({ length: REGRA_SENHA[n].simbolos }, (_, k) => { const b = botao(NOMES[k], () => por(k)); b.style.background = CORES[k]; return b; }));
        pintar();
      },
      esgotou: () => { pintar(true); return `A senha era ${escrita()}. ${total()}`; },
    };
  },
});
