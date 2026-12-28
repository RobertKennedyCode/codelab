/** Fases da Lua, eclipses e estações (modelos simplificados). Hemisfério sul como padrão. */
export const MES_SINODICO = 29.53;
export const INCLINACAO_EIXO = 23.44;
export const INCLINACAO_LUA = 5.14;
const rad = (g: number) => (g * Math.PI) / 180;
export const volta = (g: number) => ((g % 360) + 360) % 360;

/* ---------- Fases. `angulo`: 0 = nova, 90 = quarto crescente, 180 = cheia, 270 = quarto minguante. ---------- */
export const iluminada = (angulo: number) => (1 - Math.cos(rad(angulo))) / 2;
export const idade = (angulo: number) => (volta(angulo) / 360) * MES_SINODICO;
export function nomeDaFase(angulo: number) {
  const a = volta(angulo);
  const perto = (c: number) => Math.min(volta(a - c), volta(c - a)) <= 6;
  if (perto(0)) return 'Lua nova';
  if (perto(90)) return 'Quarto crescente';
  if (perto(180)) return 'Lua cheia';
  if (perto(270)) return 'Quarto minguante';
  if (a < 90) return 'Lua crescente';
  if (a < 180) return 'Crescente gibosa';
  if (a < 270) return 'Minguante gibosa';
  return 'Lua minguante';
}
/** Horários aproximados (hora solar) em que a Lua nasce e se põe. */
export const nasce = (angulo: number) => (6 + volta(angulo) / 15) % 24;
export const sePoe = (angulo: number) => (18 + volta(angulo) / 15) % 24;

export type Hemisferio = 'sul' | 'norte';
/** De que lado fica a parte iluminada para quem olha a Lua. */
export function ladoIluminado(angulo: number, hemisferio: Hemisferio): 'esquerda' | 'direita' {
  const crescendo = volta(angulo) < 180;
  return crescendo === (hemisferio === 'sul') ? 'esquerda' : 'direita';
}
/** Caminho SVG da parte iluminada de um disco de raio `r` centrado em (0, 0). */
export function desenhoDaFase(angulo: number, r: number, hemisferio: Hemisferio = 'sul') {
  const esquerda = ladoIluminado(angulo, hemisferio) === 'esquerda';
  const c = Math.cos(rad(angulo));
  const borda = esquerda ? 0 : 1;
  // Fina (cos > 0): o terminador se curva para o mesmo lado da borda iluminada.
  const terminador = (c > 0) === esquerda ? 1 : 0;
  return `M0 ${-r}A${r} ${r} 0 0 ${borda} 0 ${r}A${Math.abs(c) * r} ${r} 0 0 ${terminador} 0 ${-r}Z`;
}

/* ---------- Eclipses ---------- */
/** Altura (latitude eclíptica, em graus) da Lua, pela distância angular até o nó da órbita. */
export const latitudeDaLua = (doNo: number) => (Math.asin(Math.sin(rad(INCLINACAO_LUA)) * Math.sin(rad(doNo))) * 180) / Math.PI;
export type Alinhamento = 'nova' | 'cheia';
export function eclipse(alinhamento: Alinhamento, doNo: number): 'solar' | 'lunar' | 'nenhum' {
  const b = Math.abs(latitudeDaLua(doNo));
  if (alinhamento === 'nova') return b < 1.5 ? 'solar' : 'nenhum';
  return b < 1 ? 'lunar' : 'nenhum';
}

/* ---------- Estações. `dia`: 1 = 1º de janeiro. ---------- */
export const declinacao = (dia: number, inclinacao = INCLINACAO_EIXO) => -inclinacao * Math.cos((2 * Math.PI * (dia + 10)) / 365);
export function duracaoDoDia(latitude: number, dia: number, inclinacao = INCLINACAO_EIXO) {
  const x = -Math.tan(rad(latitude)) * Math.tan(rad(declinacao(dia, inclinacao)));
  return (2 * Math.acos(Math.min(1, Math.max(-1, x))) * 180) / Math.PI / 15;
}
export const alturaDoMeioDia = (latitude: number, dia: number, inclinacao = INCLINACAO_EIXO) => 90 - Math.abs(latitude - declinacao(dia, inclinacao));
/** Distância Terra–Sol em milhões de km (menor no começo de janeiro). */
export const distancia = (dia: number) => 149.6 * (1 - 0.0167 * Math.cos((2 * Math.PI * (dia - 3)) / 365));

export type Estacao = 'verão' | 'outono' | 'inverno' | 'primavera';
export function estacao(dia: number, hemisferio: Hemisferio): Estacao {
  const d = ((dia - 1) % 365) + 1;
  const sul: Estacao = d >= 355 || d < 79 ? 'verão' : d < 172 ? 'outono' : d < 265 ? 'inverno' : 'primavera';
  const oposta: Record<Estacao, Estacao> = { verão: 'inverno', outono: 'primavera', inverno: 'verão', primavera: 'outono' };
  return hemisferio === 'sul' ? sul : oposta[sul];
}
const MESES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const NOMES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export function dataDoDia(dia: number) {
  let d = ((Math.floor(dia) - 1) % 365) + 1;
  let m = 0;
  while (d > MESES[m]) d -= MESES[m++];
  return `${d} de ${NOMES[m]}`;
}
/** Direção da Terra na órbita (graus, sentido anti-horário): junho à esquerda, dezembro à direita. */
export const anguloNaOrbita = (dia: number) => volta(180 + ((dia - 172) * 360) / 365);
export const diaNoAngulo = (angulo: number) => (((Math.round(172 + ((volta(angulo) - 180) * 365) / 360) - 1) % 365) + 365) % 365 + 1;

export const CIDADES = [
  { id: 'recife', nome: 'Recife', latitude: -8 },
  { id: 'saopaulo', nome: 'São Paulo', latitude: -23.5 },
  { id: 'portoalegre', nome: 'Porto Alegre', latitude: -30 },
  { id: 'londres', nome: 'Londres', latitude: 51.5 },
] as const;
export type Cidade = (typeof CIDADES)[number]['id'];
