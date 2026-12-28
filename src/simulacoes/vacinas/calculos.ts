/** Defesa do corpo e contágio. Modelos didáticos, com curvas e números arredondados. */
export const DIAS = 60;
export const DIA_CONTATO = 30;

const sino = (dia: number, inicio: number, pico: number, subida: number, descida: number) => {
  if (dia <= inicio) return 0;
  const t = dia - inicio;
  return t < subida ? pico * Math.sin((t / subida) * (Math.PI / 2)) ** 2 : pico * Math.exp(-(t - subida) / descida);
};

/** Anticorpos (índice). Com vacina no dia 0, o contato encontra células de memória. */
export function anticorpos(dia: number, vacinado: boolean) {
  if (!vacinado) return sino(dia, DIA_CONTATO + 4, 55, 12, 60);
  const primeira = sino(Math.min(dia, DIA_CONTATO), 5, 35, 12, 45);
  if (dia <= DIA_CONTATO + 1) return dia <= DIA_CONTATO ? primeira : sino(DIA_CONTATO, 5, 35, 12, 45);
  const t = dia - (DIA_CONTATO + 1);
  const base = sino(DIA_CONTATO, 5, 35, 12, 45);
  return t < 5 ? base + (100 - base) * Math.sin((t / 5) * (Math.PI / 2)) ** 2 : 100 * Math.exp(-(t - 5) / 90);
}
/** Quantidade de vírus no corpo (índice), depois do contato no dia 30. */
export const virus = (dia: number, vacinado: boolean) => (vacinado ? sino(dia, DIA_CONTATO, 14, 3, 1.5) : sino(dia, DIA_CONTATO, 100, 9, 4));
export const doente = (dia: number, vacinado: boolean) => virus(dia, vacinado) > 30;
export const temMemoria = (dia: number, vacinado: boolean) => dia >= (vacinado ? 10 : DIA_CONTATO + 12);

export type Doenca = 'sarampo' | 'polio' | 'gripe';
/** r0: quantas pessoas um doente contagiaria, em média, se ninguém fosse imune. */
export const DOENCAS: Record<Doenca, { nome: string; r0: number; eficacia: number; nota: string }> = {
  sarampo: { nome: 'Sarampo', r0: 15, eficacia: 0.97, nota: 'Um dos vírus mais contagiosos que se conhecem (R0 entre 12 e 18). Duas doses protegem cerca de 97%.' },
  polio: { nome: 'Poliomielite', r0: 6, eficacia: 0.99, nota: 'Pode causar paralisia. O esquema completo protege cerca de 99%.' },
  gripe: { nome: 'Gripe', r0: 1.6, eficacia: 0.5, nota: 'O vírus muda: a vacina é anual e sua proteção contra adoecer varia (em geral 40% a 60%), mas reduz casos graves.' },
};
/** Fração imune necessária para o surto perder força. */
export const limiar = (d: Doenca) => 1 - 1 / DOENCAS[d].r0;
/** Cobertura necessária, já descontando a parte em quem a vacina não funciona. */
export const coberturaNecessaria = (d: Doenca) => Math.min(1, limiar(d) / DOENCAS[d].eficacia);

export type Estado = 'suscetivel' | 'protegido' | 'vacinado-sem-protecao' | 'doente' | 'recuperado';
export const PESSOAS = 240;
export const RODADAS = 12;

/** Gerador de números pseudoaleatórios com semente (mulberry32). */
export function sorteador(semente: number) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Uma fotografia da população por rodada de contágio. */
export function surto(d: Doenca, cobertura: number, semente = 1): Estado[][] {
  const azar = sorteador(semente);
  const { r0, eficacia } = DOENCAS[d];
  const ordem = Array.from({ length: PESSOAS }, (_, i) => i);
  for (let i = PESSOAS - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [ordem[i], ordem[j]] = [ordem[j], ordem[i]];
  }
  const vacinados = Math.round(cobertura * PESSOAS);
  let atual: Estado[] = Array(PESSOAS).fill('suscetivel');
  ordem.slice(0, vacinados).forEach((p) => (atual[p] = azar() < eficacia ? 'protegido' : 'vacinado-sem-protecao'));
  // Os primeiros casos chegam de fora, entre quem pode adoecer.
  ordem.filter((p) => atual[p] !== 'protegido').slice(-2).forEach((p) => (atual[p] = 'doente'));
  const quadros = [atual];
  for (let r = 0; r < RODADAS; r++) {
    const depois = [...atual];
    atual.forEach((estado, i) => {
      if (estado !== 'doente') return;
      depois[i] = 'recuperado';
      const contatos = Math.floor(r0) + (azar() < r0 % 1 ? 1 : 0);
      for (let k = 0; k < contatos; k++) {
        const alvo = Math.floor(azar() * PESSOAS);
        if (atual[alvo] === 'suscetivel' || atual[alvo] === 'vacinado-sem-protecao') depois[alvo] = 'doente';
      }
    });
    atual = depois;
    quadros.push(atual);
  }
  return quadros;
}
export const adoeceram = (q: Estado[]) => q.filter((e) => e === 'doente' || e === 'recuperado').length;

export type Indicador = 'cobertura' | 'esgoto' | 'mortalidade' | 'diarreia' | 'respiratorias';
export const INDICADORES: Record<Indicador, { nome: string; unidade: string; max: number; melhor: 'maior' | 'menor' }> = {
  cobertura: { nome: 'Cobertura vacinal infantil', unidade: '%', max: 100, melhor: 'maior' },
  esgoto: { nome: 'Casas com coleta de esgoto', unidade: '%', max: 100, melhor: 'maior' },
  mortalidade: { nome: 'Mortalidade infantil', unidade: 'por mil nascidos vivos', max: 50, melhor: 'menor' },
  diarreia: { nome: 'Internações por diarreia', unidade: 'por 10 mil habitantes', max: 80, melhor: 'menor' },
  respiratorias: { nome: 'Internações respiratórias', unidade: 'por 10 mil habitantes', max: 80, melhor: 'menor' },
};
export const ANOS_CIDADE = [2000, 2010, 2020];
/** Duas cidades inventadas, só para treinar a leitura de indicadores. */
export const CIDADES: Array<{ nome: string; dados: Record<Indicador, number[]> }> = [
  { nome: 'Vila das Águas', dados: { cobertura: [72, 93, 96], esgoto: [30, 68, 90], mortalidade: [34, 18, 11], diarreia: [62, 25, 9], respiratorias: [40, 34, 30] } },
  { nome: 'Porto Cinza', dados: { cobertura: [75, 86, 68], esgoto: [28, 35, 41], mortalidade: [33, 25, 21], diarreia: [60, 48, 39], respiratorias: [44, 52, 63] } },
];

export const MARCOS: Array<[number, string, string]> = [
  [1796, 'Jenner', 'Edward Jenner usa material da varíola das vacas para proteger contra a varíola humana. Daí vem a palavra “vacina” (de vaca).'],
  [1904, 'Revolta', 'Revolta da Vacina, no Rio de Janeiro: a obrigação, a falta de informação e as remoções de moradores geraram grande revolta.'],
  [1955, 'Pólio', 'É liberada a primeira vacina contra a poliomielite (Jonas Salk); depois vem a vacina em gotas (Albert Sabin).'],
  [1973, 'PNI', 'O Brasil cria o Programa Nacional de Imunizações, que hoje oferece vacinas de graça pelo SUS.'],
  [1980, 'Varíola', 'A Organização Mundial da Saúde declara a varíola erradicada: a primeira doença humana eliminada do planeta.'],
  [1989, 'Gotinha', 'Último caso de poliomielite causada pelo vírus selvagem registrado no Brasil.'],
  [2019, 'Sarampo', 'Com a queda da vacinação, o sarampo volta e o Brasil perde o certificado de país livre, recuperado em 2024.'],
];
