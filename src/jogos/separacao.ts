/** Separa a mistura: escolher os métodos, na ordem certa, até sobrar um material em cada recipiente. */
import { botao } from '../base/controles';
import { el, svg } from '../base/dom';
import { montarJogo, tela, texto } from './arena';
import { caminho, MATERIAIS, METODOS, MISTURAS, PORQUE, separado, usar, type Material, type Metodo, type Porcoes } from './regras3';

const SOLIDOS: Material[] = ['pedras', 'areia', 'ferro', 'sal', 'folhas'];
const lista = (p: Material[]) => { const n = p.map((m) => MATERIAIS[m]); return n.length > 1 ? `${n.slice(0, -1).join(', ')} e ${n.at(-1)}` : n[0]; };
const solta = (u: number) => { const s = Math.sin(u * 127.1) * 43758.5; return s - Math.floor(s); };

/** Pote de 220 de largura com o que há dentro. */
function pote(p: Material[], pronto: boolean) {
  const g = svg('g');
  const [L, H] = [200, 220];
  const agua = p.includes('agua');
  const oleo = p.includes('oleo');
  if (agua) g.append(svg('rect', { x: -L / 2, y: -H + 50, width: L, height: H - 50, fill: p.includes('sal') ? '#a5c8ee' : '#8fd0f5' }));
  if (oleo) g.append(svg('rect', { x: -L / 2, y: agua ? -H + 14 : -110, width: L, height: agua ? 44 : 110, fill: '#f5c518' }));
  const secos = SOLIDOS.filter((m) => p.includes(m) && !(m === 'sal' && agua));
  secos.forEach((m, k) => {
    const n = { pedras: 9, areia: 130, ferro: 60, sal: 90, folhas: 11 }[m as 'areia'];
    for (let i = 0; i < n; i++) {
      const x = (solta(i + k * 50 + 1) - 0.5) * (L - 34);
      const alto = agua || oleo ? 46 : 88;
      const y = m === 'folhas' && (agua || oleo) ? -H + 46 + solta(i + 9) * 16 : -9 - solta(i * 3 + k * 70 + 2) * alto * (1 - Math.abs(x) / L);
      g.append(m === 'pedras' ? svg('path', { d: 'M-16 6L-10 -11L7 -13L17 0L9 11Z', fill: '#868e96', stroke: '#343a40', 'stroke-width': 3, transform: `translate(${x} ${y - 5}) rotate(${i * 50})` })
        : m === 'folhas' ? svg('path', { d: 'M-17 0Q0 -14 17 0Q0 14 -17 0ZM-17 0H17', fill: '#b5651d', stroke: '#6b3a0e', 'stroke-width': 2, transform: `translate(${x} ${y - 14}) rotate(${i * 47})` })
          : m === 'ferro' ? svg('path', { d: 'M-6 0H6', stroke: '#343a40', 'stroke-width': 4, transform: `translate(${x} ${y}) rotate(${i * 67})` })
            : m === 'sal' ? svg('rect', { x: x - 4, y: y - 4, width: 8, height: 8, fill: '#fff', stroke: '#868e96', 'stroke-width': 1.5 })
              : svg('circle', { cx: x, cy: y, r: 5, fill: i % 3 ? '#d9a566' : '#b98343' }));
    }
  });
  if (agua && p.includes('sal')) for (let i = 0; i < 26; i++) g.append(svg('circle', { cx: (solta(i + 4) - 0.5) * (L - 20), cy: -12 - solta(i + 80) * (H - 74), r: 2.6, fill: '#fff' }));
  g.append(svg('path', { d: `M${-L / 2 - 5} ${-H}V2H${L / 2 + 5}V${-H}`, fill: 'none', stroke: pronto ? '#2f9e44' : '#5c7c99', 'stroke-width': 9, 'stroke-linejoin': 'round' }));
  if (pronto) g.append(svg('circle', { cx: L / 2, cy: -H, r: 21, fill: '#2f9e44', stroke: '#fff', 'stroke-width': 4 }), svg('path', { d: `M${L / 2 - 9} ${-H}l7 8 13 -16`, fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round' }));
  p.forEach((m, i) => g.append(texto(0, 38 + i * 29, MATERIAIS[m], 27, { fill: '#14182b' })));
  return g;
}

montarJogo({
  pagina: 'jogo-separacao.html',
  comoJogar: ['Olhe o que há na mistura.', 'Toque no método que separa alguma coisa. Repita até cada pote ter um material só.', 'Método que não funciona e passo a mais tiram pontos.'],
  niveis: ['Misturas simples, com um passo.', 'Dois ou três passos: a ordem importa.', 'Três a cinco passos.'],
  tempo: [30, 60, 90],
  rodadas: 6,
  roteiro: {
    objetivo: 'Escolher métodos de separação a partir das propriedades dos materiais e planejar a ordem dos passos.',
    perguntas: ['Por que o filtro não separa o sal da água?', 'Para que juntar água à mistura de areia e sal?', 'Que propriedade o ímã aproveita?', 'Como essas etapas aparecem no tratamento da água da cidade?'],
    atividade: 'Com peneira, ímã, filtro de papel e um prato ao sol, cada grupo separa uma mistura de areia, sal e limalha e registra o que aconteceu em cada passo. Antes, desenha o plano em forma de fluxograma. No jogo, a água que evapora se perde; em uma indústria, a destilação permite recuperá-la.',
  },
  criar(c) {
    const cena = tela('Potes com a mistura', '#eaf2fb');
    const potes = svg('g');
    cena.append(svg('rect', { x: -1000, y: 372, width: 3000, height: 900, fill: '#e2c79f' }), svg('rect', { x: -1000, y: 372, width: 3000, height: 12, fill: '#b98a52' }), potes);
    const aviso = el('p', { role: 'status', class: 'missao' });
    const botoes = (Object.keys(METODOS) as Metodo[]).map((m) => botao(METODOS[m], () => fazer(m), 'claro'));
    const controles = el('div', { class: 'jogo-controles' }, aviso, el('div', { class: 'metodos' }, ...botoes));
    let s: Porcoes = [['areia', 'agua']];
    let certo: Metodo[] = [];
    let feitos: Metodo[] = [];
    let erros = 0;
    let ultima = '';
    function pintar() {
      const n = s.length;
      const k = Math.min(1.35, 3.3 / n);
      potes.replaceChildren(...s.map((p, i) => { const g = pote(p, p.length === 1); g.setAttribute('transform', `translate(${500 + (i - (n - 1) / 2) * Math.min(330, 970 / n)} 372) scale(${k})`); return g; }));
      cena.setAttribute('aria-label', `Potes: ${s.map(lista).join('; ')}.`);
    }
    const plano = () => `Um caminho: ${certo.map((m) => METODOS[m].toLowerCase()).join(', depois ')}.`;
    function fazer(m: Metodo) {
      if (!c.valendo()) return;
      const n = usar(m, s);
      if (!n) {
        erros++;
        c.som('errado');
        aviso.textContent = `${METODOS[m]} não separa nada agora. Tente outro.`;
        return;
      }
      s = n;
      feitos.push(m);
      c.som('toque');
      pintar();
      aviso.textContent = `Funcionou: ${PORQUE[m]}.`;
      if (separado(s)) {
        const sobra = feitos.length - certo.length;
        c.terminar(Math.max(0.2, Math.round((1 - 0.2 * (erros + sobra)) * 10) / 10), `Tudo separado em ${feitos.length} ${feitos.length === 1 ? 'passo' : 'passos'}: ${feitos.map((x) => PORQUE[x]).join('; ')}.${sobra ? ` Dava para fazer em ${certo.length}.` : ''}`);
      }
    }
    return {
      cena,
      controles,
      nova(nivel) {
        let m = ultima;
        while (m === ultima) m = MISTURAS[nivel][Math.floor(Math.random() * MISTURAS[nivel].length)].join(' ');
        ultima = m;
        s = [m.split(' ') as Material[]];
        certo = caminho(s);
        feitos = [];
        erros = 0;
        aviso.textContent = `Separe: ${lista(s[0])}.`;
        pintar();
      },
      esgotou: () => plano(),
    };
  },
});
