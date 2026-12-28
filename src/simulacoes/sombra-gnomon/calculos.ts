/**
 * Posição do Sol e sombra do gnômon. Latitude negativa no hemisfério sul,
 * hora solar (meio-dia = Sol no ponto mais alto) e azimute a partir do norte, para leste.
 */
export const INCLINACAO = 23.44;
const R = Math.PI / 180;

/** Declinação do Sol (graus) no dia do ano (1 = 1º de janeiro), pela fórmula de Cooper. */
export const declinacao = (dia: number) => INCLINACAO * Math.sin(R * (360 / 365) * (284 + dia));

export interface Sol {
  altura: number;
  azimute: number;
}

export function posicaoDoSol(latitude: number, dia: number, hora: number): Sol {
  const f = latitude * R;
  const d = declinacao(dia) * R;
  const h = 15 * (hora - 12) * R;
  const altura = Math.asin(Math.max(-1, Math.min(1, Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(h))));
  const leste = -Math.cos(d) * Math.sin(h);
  const norte = Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.cos(h) * Math.sin(f);
  return { altura: altura / R, azimute: (Math.atan2(leste, norte) / R + 360) % 360 };
}

export interface Sombra {
  /** Em metros; infinita com o Sol no horizonte ou abaixo dele. */
  comprimento: number;
  leste: number;
  norte: number;
}

/** Sombra de uma vara de `vara` metros em chão plano. */
export function sombra(sol: Sol, vara = 1): Sombra {
  if (sol.altura <= 0.5) return { comprimento: Infinity, leste: 0, norte: 0 };
  const comprimento = vara / Math.tan(sol.altura * R);
  return { comprimento, leste: -comprimento * Math.sin(sol.azimute * R), norte: -comprimento * Math.cos(sol.azimute * R) };
}

export const sombraDoMeioDia = (latitude: number, dia: number) => sombra(posicaoDoSol(latitude, dia, 12));

export function rumo(leste: number, norte: number) {
  if (Math.hypot(leste, norte) < 0.02) return 'quase embaixo da vara';
  const nomes = ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'];
  return nomes[Math.round((Math.atan2(leste, norte) / R + 360) / 45) % 8];
}

export const CIDADES = [
  { id: 'macapa', nome: 'Macapá (AP)', latitude: 0.03 },
  { id: 'teresina', nome: 'Teresina (PI)', latitude: -5.09 },
  { id: 'brasilia', nome: 'Brasília (DF)', latitude: -15.79 },
  { id: 'saopaulo', nome: 'São Paulo (SP)', latitude: -23.55 },
  { id: 'portoalegre', nome: 'Porto Alegre (RS)', latitude: -30.03 },
] as const;

/** 21 de março, junho, setembro e dezembro. */
export const DATAS = [
  { dia: 80, nome: '21 de março', marco: 'perto do início do outono no hemisfério sul' },
  { dia: 172, nome: '21 de junho', marco: 'perto do início do inverno no hemisfério sul' },
  { dia: 264, nome: '21 de setembro', marco: 'perto do início da primavera no hemisfério sul' },
  { dia: 355, nome: '21 de dezembro', marco: 'perto do início do verão no hemisfério sul' },
] as const;

const MESES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const NOMES_MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export function dataDoDia(dia: number) {
  let d = ((Math.round(dia) - 1) % 365 + 365) % 365;
  let m = 0;
  while (d >= MESES[m]) d -= MESES[m++];
  return `${d + 1} de ${NOMES_MESES[m]}`;
}

export function horaEscrita(hora: number) {
  const minutos = Math.round(hora * 60);
  return `${Math.floor(minutos / 60)}h${String(minutos % 60).padStart(2, '0')}`;
}

/** Entre junho e dezembro, quando a sombra do meio-dia é maior. */
export function maiorSombra(latitude: number): 'junho' | 'dezembro' | 'iguais' {
  const d = sombraDoMeioDia(latitude, 172).comprimento - sombraDoMeioDia(latitude, 355).comprimento;
  return Math.abs(d) < 0.02 ? 'iguais' : d > 0 ? 'junho' : 'dezembro';
}

/** Estação no hemisfério sul (o norte tem a oposta), pelas datas usadas aqui. */
export const estacaoNoSul = (dia: number) => (dia < 80 || dia >= 355 ? 'verão' : dia < 172 ? 'outono' : dia < 264 ? 'inverno' : 'primavera');
