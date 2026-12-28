/** Esquemas originais e não anatômicos: caminho até a fecundação, grade de 100 e gráfico do HIV. */
import { cd4, gravidezes, indetectavel, ISTS, LIMITE_AIDS, METODOS, ordemDosPontos, type IdMetodo, type Ist } from './calculos';

const texto = (t: string, x: number, y: number, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${extra}>${t}</text>`;
const fundo = (cor: string) => `<rect x="-2000" y="-2000" width="5000" height="5000" fill="${cor}"/>`;

const X = { saida: 232, entrada: 330, colo: 450, utero: 560, tuba: 670, ovulacao: 790 };
const barreira = (x: number, cor = '#e8590c') => `<rect x="${x - 9}" y="228" width="18" height="150" rx="9" fill="${cor}" stroke="#14182b" stroke-width="4"/>`;

export function cenaMetodo(id: IdMetodo, t: number, mostrar: ReadonlySet<string>): string {
  const m = METODOS[id];
  const ate = m.bloqueio === 'nenhum' ? 750 : m.bloqueio === 'ovulacao' ? 750 : m.bloqueio === 'periodo' ? 750 : X[m.bloqueio] - 20;
  const esperma = Array.from({ length: 9 }, (_, i) => {
    // No coito interrompido, algum espermatozoide pode escapar.
    const limite = id === 'retirada' && i === 0 ? 750 : ate - (i % 3) * 10;
    const x = Math.min(limite, 190 + Math.max(0, t * 90 - i * 22));
    const y = 260 + (i % 3) * 44 + 8 * Math.sin(t * 6 + i);
    return `<g transform="translate(${x} ${y})"><ellipse rx="11" ry="8" fill="#1c7ed6"/><path d="M-10 0q-8 ${7 * Math.sin(t * 14 + i)}-16 0t-14 0" fill="none" stroke="#1c7ed6" stroke-width="3"/></g>`;
  }).join('');
  const semOvulo = m.bloqueio === 'ovulacao';
  const semEncontro = m.bloqueio === 'periodo';
  const encontro = m.bloqueio === 'nenhum' && t > 6.6;
  const ovuloX = semOvulo || semEncontro ? 800 : Math.max(m.bloqueio === 'tuba' ? 690 : 752, 800 - Math.max(0, t - 2) * 16);
  const ovulo = `<circle cx="${ovuloX}" cy="304" r="26" fill="#ffd43b" stroke="#a84300" stroke-width="4"/>`;
  const extra = m.bloqueio === 'ovulacao' ? '<rect x="770" y="296" width="60" height="44" rx="8" fill="#495057"/><path d="M782 296v-12a18 18 0 0136 0v12" fill="none" stroke="#495057" stroke-width="8"/>'
    : m.bloqueio === 'colo' ? '<path d="M430 232q42 20 20 40t4 40-6 36 6 26" fill="none" stroke="#82c91e" stroke-width="30" stroke-linecap="round" opacity=".85"/>'
      : m.bloqueio === 'utero' ? '<path d="M535 248h50M560 248v116" stroke="#b5651d" stroke-width="14" stroke-linecap="round"/><path d="M560 290v60" stroke="#f08c00" stroke-width="22" stroke-dasharray="6 6"/>'
        : m.bloqueio === 'periodo' ? `<g transform="translate(520 210)"><rect width="200" height="150" rx="10" fill="#fff" stroke="#14182b" stroke-width="4"/><rect width="200" height="34" rx="10" fill="#e8590c"/>${Array.from({ length: 28 }, (_, i) => `<rect x="${12 + (i % 7) * 26}" y="${46 + Math.floor(i / 7) * 25}" width="22" height="20" rx="4" fill="${i >= 9 && i <= 15 ? '#ff8787' : '#e9ecef'}"/>`).join('')}</g>${texto('dias “férteis” estimados (podem errar)', 620, 390, 'class="comodo"')}`
          : m.bloqueio === 'nenhum' ? '' : id === 'retirada' ? '' : barreira(X[m.bloqueio], m.bloqueio === 'saida' || m.bloqueio === 'tuba' ? '#868e96' : '#e8590c');
  const nomes = mostrar.has('nomes') ? [[232, 'canais dos'], [232, 'testículos'], [330, 'vagina'], [450, 'colo'], [560, 'útero'], [670, 'tuba'], [800, 'ovário']]
    .map(([x, n], i) => texto(String(n), Number(x), i === 1 ? 452 : 430, 'class="comodo"')).join('') : '';
  return `${fundo('#fff4e6')}
    <path d="M165 215H835q25 0 25 25v130q0 25-25 25H165q-25 0-25-25V240q0-25 25-25z" fill="#ffe3e3" stroke="#c2255c" stroke-width="5"/>
    <path d="M280 218v174M400 218v174M500 218v174M620 218v174M735 218v174" stroke="#c2255c" stroke-width="3" stroke-dasharray="8 8" opacity=".55"/>
    ${texto(m.nome, 500, 46)}
    ${texto('Esquema do caminho até a fecundação (não está em escala)', 500, 82, 'class="comodo"')}
    ${texto('espermatozoides →', 250, 180, 'class="comodo"')}${texto('← óvulo', 780, 180, 'class="comodo"')}
    ${extra}${esperma}${ovulo}
    ${encontro ? '<circle cx="752" cy="304" r="44" fill="none" stroke="#7048e8" stroke-width="7" stroke-dasharray="10 6"/>' + texto('fecundação', 752, 148) : ''}
    ${nomes}
    ${mostrar.has('protecao') ? `<rect x="180" y="480" width="640" height="56" rx="12" fill="${m.protegeIst ? '#d3f9d8' : '#ffe8cc'}" stroke="#14182b" stroke-width="3"/>${texto(m.protegeIst ? '✔ Protege contra ISTs' : '✘ Não protege contra ISTs', 500, 516)}` : ''}`;
}

/** 100 bonecos: os coloridos representam quem engravidou. */
export function cenaGrade(id: IdMetodo, perfeito: boolean, meses: number, mostrar: ReadonlySet<string>): string {
  const n = Math.round(gravidezes(id, perfeito, meses));
  const marcados = new Set(ordemDosPontos.slice(0, n));
  const bonecos = Array.from({ length: 100 }, (_, i) => {
    const x = 290 + (i % 10) * 47;
    const y = 112 + Math.floor(i / 10) * 45;
    const g = marcados.has(i);
    return `<g transform="translate(${x} ${y})"><circle cy="-13" r="8" fill="${g ? '#d6336c' : '#adb5bd'}"/><path d="M-12 ${g ? 18 : 16}q0-22 12-22t12 22z" fill="${g ? '#d6336c' : '#adb5bd'}"/>${g ? '<circle cy="8" r="5" fill="#fff"/>' : ''}</g>`;
  }).join('');
  return `${fundo('#eef2ff')}${texto(`${METODOS[id].nome}: ${perfeito ? 'uso perfeito' : 'uso típico'}`, 500, 36)}
    ${texto(`100 pessoas · mês ${Math.floor(meses)} de 12`, 500, 68, 'class="comodo"')}${bonecos}
    ${mostrar.has('numero') ? `<rect x="330" y="548" width="340" height="44" rx="10" fill="#fff" stroke="#14182b" stroke-width="3"/>${texto(n === 0 && gravidezes(id, perfeito, meses) > 0 ? 'menos de 1 engravidou' : `${n} engravidaram`, 500, 578)}` : ''}`;
}

/** Ilustração do agente, genérica: vírus ou bactéria. */
const agenteDesenho = (ist: Ist, t: number) => ISTS[ist].agente === 'Vírus'
  ? `<g transform="translate(300 290) rotate(${(t * 12) % 360})">${Array.from({ length: 14 }, (_, i) => `<g transform="rotate(${i * (360 / 14)})"><path d="M0-95v-30" stroke="#862e9c" stroke-width="8"/><circle cy="-132" r="11" fill="#cc5de8"/></g>`).join('')}<circle r="98" fill="#e599f7" stroke="#862e9c" stroke-width="6"/><path d="M-40-20q20-30 40 0t40 0M-40 20q20-30 40 0t40 0" fill="none" stroke="#862e9c" stroke-width="7"/></g>`
  : `<g transform="translate(300 290) rotate(${8 * Math.sin(t)})">${[[-55, -20], [55, 20]].map(([x, y]) => `<g transform="translate(${x} ${y}) rotate(25)"><ellipse rx="95" ry="45" fill="#8ce99a" stroke="#2b8a3e" stroke-width="6"/><path d="M-50 0q15-20 30 0t30 0 30 0" fill="none" stroke="#2b8a3e" stroke-width="5"/></g>`).join('')}</g>`;

export function cenaIst(ist: Ist, anos: number, tratado: boolean, mostrar: ReadonlySet<string>): string {
  if (ist !== 'hiv') {
    const i = ISTS[ist];
    return `${fundo('#f3f0ff')}${agenteDesenho(ist, anos)}${texto(i.nome, 500, 48)}
      ${texto(`causada por ${i.agente === 'Vírus' ? 'vírus' : 'bactéria'} (desenho fora de escala)`, 300, 478, 'class="comodo"')}
      ${mostrar.has('cura') ? `<rect x="520" y="240" width="330" height="90" rx="14" fill="${i.curavel ? '#d3f9d8' : '#fff3bf'}" stroke="#14182b" stroke-width="3"/>${texto(i.curavel ? 'Tem cura com' : 'Sem cura garantida por remédio,', 685, 278)}${texto(i.curavel ? 'tratamento correto' : 'mas há prevenção e cuidado', 685, 308)}` : ''}`;
  }
  const x = (a: number) => 220 + a * 58;
  const y = (v: number) => 500 - v * 0.42;
  const linha = (tr: boolean, ate: number) => Array.from({ length: Math.floor(ate * 8) + 1 }, (_, i) => `${x(i / 8)},${y(cd4(i / 8, tr))}`).join(' ');
  const agora = cd4(anos, tratado);
  return `${fundo('#f3f0ff')}${texto('Defesas do corpo (células CD4) ao longo dos anos', 500, 40)}
    ${texto(tratado ? 'Começa o tratamento aos 3 anos' : 'Sem tratamento', 500, 72, 'class="comodo"')}
    <path d="M220 100V500H820" fill="none" stroke="#14182b" stroke-width="4"/>
    ${[200, 500, 800].map((v) => `<text x="212" y="${y(v) + 6}" text-anchor="end" class="comodo">${v}</text>`).join('')}
    ${[0, 2, 4, 6, 8, 10].map((a) => texto(String(a), x(a), 528, 'class="comodo"')).join('')}${texto('anos desde a infecção', 520, 558, 'class="comodo"')}
    ${mostrar.has('limite') ? `<path d="M220 ${y(LIMITE_AIDS)}H820" stroke="#e03131" stroke-width="4" stroke-dasharray="12 8"/>${texto('abaixo de 200: fase de aids', 660, y(LIMITE_AIDS) + 28, 'class="comodo"')}` : ''}
    ${tratado ? `<path d="M${x(3)} 100V500" stroke="#2f9e44" stroke-width="4" stroke-dasharray="6 6"/>` : ''}
    <polyline points="${linha(tratado, anos)}" fill="none" stroke="#7048e8" stroke-width="7" stroke-linejoin="round"/>
    <circle cx="${x(anos)}" cy="${y(agora)}" r="11" fill="#ffd43b" stroke="#14182b" stroke-width="4"/>
    ${mostrar.has('carga') ? `<rect x="520" y="90" width="320" height="50" rx="10" fill="#fff" stroke="#14182b" stroke-width="3"/>${texto(indetectavel(anos, tratado) ? 'carga viral indetectável' : 'há vírus no sangue', 680, 123)}` : ''}`;
}

export const xColuna = (transmite: boolean) => (transmite ? 685 : 315);
export function cenaSituacoes(): string {
  return `${fundo('#eef2ff')}${texto('O HIV pode passar nesta situação?', 500, 36)}
    ${[false, true].map((s) => `<rect x="${xColuna(s) - 160}" y="260" width="320" height="320" rx="16" fill="${s ? '#ffe3e3' : '#d3f9d8'}" stroke="#4a5070" stroke-width="3"/>${texto(s ? 'Pode transmitir' : 'Não transmite', xColuna(s), 296)}`).join('')}`;
}
