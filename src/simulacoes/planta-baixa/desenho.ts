/** Planta baixa (símbolos) e vista em 3D que inclina até a vista aérea. */
import { tx } from '../mat6/svg';
import { areaDaSala, CATALOGO_MOVEIS, CELULA, janela, metros, ocupa, perimetroDaSala, porta, texto, type Casa, type Movel, type Sala } from './calculos';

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
  let s = fundo('#c99a66') + `${Array.from({ length: 16 }, (_, i) => `<path d="M-2000 ${-60 + i * 46}H3000" stroke="#b5844f" stroke-width="3"/>`).join('')}<rect x="128" y="12" width="756" height="586" rx="4" fill="#14182b" opacity=".22"/><rect x="122" y="4" width="756" height="590" rx="4" fill="#e7f0ff"/><g transform="translate(60 330) rotate(-14)"><rect width="24" height="160" fill="#ffd43b" stroke="#8a6500" stroke-width="3"/><path d="M0 160l12 32 12-32z" fill="#f4cf8f" stroke="#8a6500" stroke-width="3"/><rect y="-20" width="24" height="20" rx="5" fill="#ff8787" stroke="#8a2a2a" stroke-width="3"/></g><g transform="translate(925 120) rotate(8)"><rect width="44" height="300" rx="5" fill="#74c0fc" stroke="#1864ab" stroke-width="3"/>${Array.from({ length: 28 }, (_, i) => `<path d="M0 ${12 + i * 10}h${i % 5 ? 9 : 18}" stroke="#0b3d6e" stroke-width="2"/>`).join('')}</g><rect x="${o.x}" y="${o.y}" width="${w}" height="${h}" fill="#fff"/>`;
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
    s += tx(`${texto(metros(sala.largura))} m`, 500, o.y - 52, 'p halo', '#c92a2a') + tx(`${texto(metros(sala.comprimento))} m`, o.x + w + 70, o.y + h / 2, 'p halo', '#c92a2a');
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

/** Trena que se estica pela parede de cima e depois pela da direita; `f` de 0 a 1. */
export function trena(sala: Sala, f: number) {
  const o = origem(sala);
  const [w, h] = [sala.largura, sala.comprimento];
  const q = Math.min(w + h, f * (w + h));
  const [a, b] = [Math.min(w, q), Math.max(0, q - w)];
  const fita = (n: number, x: number, y: number, dx: number, dy: number) => {
    if (n <= 0) return '';
    const [ex, ey] = [x + dx * n * L, y + dy * n * L];
    return `<path d="M${x} ${y}L${ex} ${ey}" stroke="#ffd43b" stroke-width="20"/><path d="${Array.from({ length: Math.floor(n) + 1 }, (_, i) => `M${x + dx * i * L - dy * 10} ${y + dy * i * L - dx * 10}l${dy * 20} ${dx * 20}`).join('')}" stroke="#14182b" stroke-width="3"/><rect x="${ex - 17}" y="${ey - 17}" width="34" height="34" rx="8" fill="#e8590c" stroke="#14182b" stroke-width="3"/>`;
  };
  const medida = (n: number, x: number, y: number) => `<rect x="${x - 46}" y="${y - 24}" width="92" height="36" rx="9" fill="#14182b"/>${tx(`${texto(Math.floor(n + 1e-6) * CELULA)} m`, x, y + 2, '', '#fff')}`;
  return fita(a, o.x, o.y - 34, 1, 0) + fita(b, o.x + w * L + 34, o.y, 0, 1) + (b > 0 ? medida(b, o.x + w * L + 76, o.y + (b * L) / 2) : '') + medida(a, o.x + (a * L) / 2, Math.max(30, o.y - 66));
}
/** Pessoa vista de cima andando pela rota; `f` de 0 a 1. */
export function andarilho(sala: Sala, rota: Casa[], f: number) {
  const o = origem(sala);
  const c = ([x, y]: Casa) => [o.x + (x + 0.5) * L, o.y + (y + 0.5) * L];
  const p = f * (rota.length - 1);
  const i = Math.min(rota.length - 1, Math.floor(p));
  const [a, b] = [c(rota[i]), c(rota[Math.min(rota.length - 1, i + 1)])];
  const [x, y] = [a[0] + (b[0] - a[0]) * (p - i), a[1] + (b[1] - a[1]) * (p - i)];
  const de = i + 1 < rota.length ? [a, b] : [c(rota[Math.max(0, i - 1)]), a];
  const giro = (Math.atan2(de[1][1] - de[0][1], de[1][0] - de[0][0]) * 180) / Math.PI;
  const balanca = Math.sin(p * Math.PI * 2) * 7;
  return `<path d="M${rota.slice(0, i + 1).map((q) => c(q).join(' ')).join('L')}L${x} ${y}" fill="none" stroke="#e8590c" stroke-width="7" stroke-dasharray="4 13" stroke-linecap="round"/><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${giro.toFixed(0)})"><ellipse cx="${balanca}" cy="-9" rx="10" ry="5" fill="#343a40"/><ellipse cx="${-balanca}" cy="9" rx="10" ry="5" fill="#343a40"/><ellipse rx="11" ry="20" fill="#2b8a3e" stroke="#14182b" stroke-width="2.5"/><circle r="11" fill="#3b2314" stroke="#14182b" stroke-width="2.5"/><path d="M10-4l7 4-7 4z" fill="#e8b48a"/></g>`;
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
