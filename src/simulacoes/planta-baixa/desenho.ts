/** Planta baixa (símbolos) e vista em 3D que inclina até a vista aérea. */
import { tx } from '../mat6/svg';
import { areaDaSala, CATALOGO_MOVEIS, janela, metros, ocupa, perimetroDaSala, porta, texto, type Movel, type Sala } from './calculos';

export const L = 50; // tamanho de um quadradinho no desenho
export const origem = (s: Sala) => ({ x: 500 - (s.largura * L) / 2, y: 302 - (s.comprimento * L) / 2 });

const fundo = (cor: string) => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${cor}"/>`;

/** Símbolo visto de cima, num retângulo c × l (já em unidades do desenho). */
export function simbolo(m: Movel) {
  const { c, l } = CATALOGO_MOVEIS[m.nome];
  const [w, h] = [c * L, l * L];
  const traco = 'fill="#fff" stroke="#14182b" stroke-width="3"';
  const miolo = {
    cama: `<rect x="3" y="3" width="${w - 6}" height="${h - 6}" rx="6" ${traco}/><rect x="14" y="14" width="${w / 2 - 20}" height="34" rx="8" ${traco}/><rect x="${w / 2 + 6}" y="14" width="${w / 2 - 20}" height="34" rx="8" ${traco}/><path d="M3 70H${w - 3}" stroke="#14182b" stroke-width="3"/>`,
    guarda: `<rect x="3" y="3" width="${w - 6}" height="${h - 6}" ${traco}/><path d="M3 3L${w - 3} ${h - 3}M${w - 3} 3L3 ${h - 3}" stroke="#14182b" stroke-width="2"/>`,
    mesa: `<rect x="5" y="5" width="${w - 10}" height="${h - 10}" rx="8" ${traco}/><circle cx="${w / 2}" cy="${h / 2}" r="14" fill="none" stroke="#14182b" stroke-width="2"/>`,
    cadeira: `<rect x="8" y="8" width="${w - 16}" height="${h - 16}" rx="6" ${traco}/><path d="M8 ${h - 6}H${w - 8}" stroke="#14182b" stroke-width="7"/>`,
    sofa: `<rect x="3" y="3" width="${w - 6}" height="${h - 6}" rx="14" ${traco}/><path d="M3 28H${w - 3}M28 28V${h - 3}M${w - 28} 28V${h - 3}M${w / 2} 28V${h - 3}" stroke="#14182b" stroke-width="3"/>`,
    tapete: `<rect x="3" y="3" width="${w - 6}" height="${h - 6}" fill="#d3f9d8" fill-opacity=".8" stroke="#2b8a3e" stroke-width="3" stroke-dasharray="10 6"/>`,
  }[m.nome];
  // Girado, o desenho vira 90° e continua ocupando o retângulo l × c.
  return m.girado ? `<g transform="translate(${h} 0) rotate(90)">${miolo}</g>` : miolo;
}

export function cenaPlanta(sala: Sala, mostrar: ReadonlySet<string>, avisos: string[]) {
  const o = origem(sala);
  const [w, h] = [sala.largura * L, sala.comprimento * L];
  let s = fundo('#dbeafe') + `<rect x="${o.x}" y="${o.y}" width="${w}" height="${h}" fill="#fff"/>`;
  for (let i = 1; i < sala.largura; i++) s += `<path d="M${o.x + i * L} ${o.y}v${h}" stroke="#bac8ff" stroke-width="1.5"/>`;
  for (let j = 1; j < sala.comprimento; j++) s += `<path d="M${o.x} ${o.y + j * L}h${w}" stroke="#bac8ff" stroke-width="1.5"/>`;
  s += `<rect x="${o.x - 6}" y="${o.y - 6}" width="${w + 12}" height="${h + 12}" fill="none" stroke="#14182b" stroke-width="12"/>`;
  const j = janela(sala);
  const jx = o.x + j.x * L;
  s += `<rect x="${jx}" y="${o.y - 12}" width="${j.c * L}" height="12" fill="#fff" stroke="#1864ab" stroke-width="3"/><path d="M${jx} ${o.y - 6}h${j.c * L}" stroke="#1864ab" stroke-width="3"/>`;
  const p = porta(sala);
  const px = o.x + p.x * L;
  s += `<rect x="${px}" y="${o.y + h}" width="${p.c * L}" height="13" fill="#fff"/><path d="M${px} ${o.y + h}v${-p.c * L}a${p.c * L} ${p.c * L} 0 0 1 ${p.c * L} ${p.c * L}" fill="none" stroke="#a84300" stroke-width="4"/>`;
  if (mostrar.has('nomes')) s += tx('janela', jx + (j.c * L) / 2, o.y - 20, 'p halo', '#1864ab') + tx('porta', px + L, o.y + h + 34, 'p halo', '#a84300');
  if (mostrar.has('cotas')) {
    s += `<path d="M${o.x} ${o.y - 46}h${w}M${o.x} ${o.y - 56}v20M${o.x + w} ${o.y - 56}v20M${o.x + w + 34} ${o.y}v${h}M${o.x + w + 24} ${o.y}h20M${o.x + w + 24} ${o.y + h}h20" stroke="#c92a2a" stroke-width="3"/>`;
    s += tx(`${texto(metros(sala.largura))} m`, 500, o.y - 52, 'p halo', '#c92a2a') + tx(`${texto(metros(sala.comprimento))} m`, o.x + w + 58, o.y + h / 2, 'p halo', '#c92a2a');
  }
  if (mostrar.has('metro')) {
    for (let i = 0; i * 2 < sala.largura; i++)
      for (let k = 0; k * 2 < sala.comprimento; k++)
        s += `<rect x="${o.x + i * 2 * L}" y="${o.y + k * 2 * L}" width="${Math.min(2, sala.largura - i * 2) * L}" height="${Math.min(2, sala.comprimento - k * 2) * L}" fill="${(i + k) % 2 ? '#ffd43b' : '#ffa94d'}" fill-opacity=".35" stroke="#a84300" stroke-width="3"/>`;
  }
  const linhas = [...avisos];
  if (mostrar.has('area')) linhas.push(`Área ${texto(areaDaSala(sala))} m² · perímetro ${texto(perimetroDaSala(sala))} m`);
  linhas.forEach((t, i) => (s += `<rect x="190" y="${552 - i * 46}" width="620" height="40" rx="10" fill="#fff3bf"/>${tx(t, 500, 579 - i * 46, 'p')}`));
  return s + `<g transform="translate(150 24)"><rect width="${L}" height="10" fill="#14182b"/>${tx('0,5 m', L + 40, 12, 'p')}</g>`;
}

/** `t` de 0 (vista inclinada, em 3D) a 1 (vista aérea, de cima). */
export function cenaVista(sala: Sala, moveis: Movel[], t: number, mostrar: ReadonlySet<string>) {
  const elev = ((34 + 56 * t) * Math.PI) / 180;
  const giro = ((32 * (1 - t)) * Math.PI) / 180;
  const [W, C] = [sala.largura * L, sala.comprimento * L];
  const PAREDE = 2.6 * 2 * L * 0.6;
  const P = (x: number, y: number, z: number): [number, number] => {
    const [dx, dy] = [x - W / 2, y - C / 2];
    const xr = dx * Math.cos(giro) - dy * Math.sin(giro);
    const yr = dx * Math.sin(giro) + dy * Math.cos(giro);
    return [500 + xr * 0.95, 325 + (yr * Math.sin(elev) - z * Math.cos(elev)) * 0.95];
  };
  const fundura = (x: number, y: number) => (x - W / 2) * Math.sin(giro) + (y - C / 2) * Math.cos(giro);
  const poli = (pontos: Array<[number, number, number]>, cor: string, extra = 'stroke="#14182b" stroke-width="2"') => `<path d="M${pontos.map((p) => P(...p).map((v) => v.toFixed(1)).join(' ')).join('L')}Z" fill="${cor}" stroke-linejoin="round" ${extra}/>`;
  let s = fundo('#c5f6fa') + poli([[0, 0, 0], [W, 0, 0], [W, C, 0], [0, C, 0]], '#e9c99a', 'stroke="#14182b" stroke-width="10"');
  for (let i = 1; i < sala.comprimento; i++) s += `<path d="M${P(0, i * L, 0)}L${P(W, i * L, 0)}" stroke="#c99a66" stroke-width="2"/>`;
  // Só as paredes do fundo: as da frente tapariam o cômodo.
  if (t < 1) {
    s += poli([[0, 0, 0], [W, 0, 0], [W, 0, PAREDE], [0, 0, PAREDE]], '#ffe8cc') + poli([[0, 0, 0], [0, C, 0], [0, C, PAREDE], [0, 0, PAREDE]], '#ffd8a8');
    const j = janela(sala);
    s += poli([[j.x * L, 0, PAREDE * 0.35], [(j.x + j.c) * L, 0, PAREDE * 0.35], [(j.x + j.c) * L, 0, PAREDE * 0.75], [j.x * L, 0, PAREDE * 0.75]], '#a5d8ff', 'stroke="#fff" stroke-width="5"');
  }
  const caixas = moveis.filter((m) => m.na).sort((a, b) => {
    if ((a.nome === 'tapete') !== (b.nome === 'tapete')) return a.nome === 'tapete' ? -1 : 1;
    const f = (m: Movel) => fundura((m.x + ocupa(m).c / 2) * L, (m.y + ocupa(m).l / 2) * L);
    return f(a) - f(b);
  });
  for (const m of caixas) {
    const { c, l } = ocupa(m);
    const [x0, y0, x1, y1] = [m.x * L + 3, m.y * L + 3, (m.x + c) * L - 3, (m.y + l) * L - 3];
    const { cor, altura, rotulo } = CATALOGO_MOVEIS[m.nome];
    const z = altura * 2 * L * 0.6;
    if (z && t < 1) {
      s += poli([[x0, y1, 0], [x1, y1, 0], [x1, y1, z], [x0, y1, z]], cor) + poli([[x0, y1, 0], [x1, y1, 0], [x1, y1, z], [x0, y1, z]], '#000', 'opacity=".18"');
      s += poli([[x1, y0, 0], [x1, y1, 0], [x1, y1, z], [x1, y0, z]], cor) + poli([[x1, y0, 0], [x1, y1, 0], [x1, y1, z], [x1, y0, z]], '#000', 'opacity=".3"');
    }
    s += poli([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], cor);
    if (m.nome === 'cama') s += poli([[x0 + 8, y0 + 8, z], [m.girado ? x0 + 45 : x1 - 8, y0 + 8, z], [m.girado ? x0 + 45 : x1 - 8, m.girado ? y1 - 8 : y0 + 45, z], [x0 + 8, m.girado ? y1 - 8 : y0 + 45, z]], '#fff', '');
    if (mostrar.has('nomes')) {
      const [tx0, ty0] = P((x0 + x1) / 2, (y0 + y1) / 2, z);
      s += tx(rotulo, tx0, ty0 + 6, 'p halo');
    }
  }
  s += `<rect x="290" y="12" width="420" height="42" rx="12" fill="#fff"/>${tx(t === 0 ? 'Vista em 3D' : t === 1 ? 'Vista aérea: de cima' : 'Subindo…', 500, 40, 'p')}`;
  return s;
}
