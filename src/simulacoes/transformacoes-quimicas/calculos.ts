/** Misturas e aquecimentos: o que se observa e se surgiram materiais novos. Valores de sala de aula, aproximados. */
export type Evidencia = 'gas' | 'cor' | 'temperatura' | 'solido' | 'cheiro' | 'luz';
export const EVIDENCIAS: Record<Evidencia, string> = {
  gas: 'Sai gás', cor: 'Muda a cor', temperatura: 'Muda a temperatura sozinha',
  solido: 'Aparece um sólido', cheiro: 'Muda o cheiro', luz: 'Produz luz',
};
export type Id = 'efervescencia' | 'sal' | 'leite' | 'ferrugem' | 'areia' | 'bolo' | 'gelo' | 'fervura' | 'caramelo' | 'vela';
export interface Experiencia {
  id: Id;
  rotulo: string;
  /** O que é arrastado até o recipiente (ou a fonte de calor). */
  leva: string;
  onde: 'bancada' | 'calor';
  nova: boolean;
  evidencias: Evidencia[];
  /** Temperatura no começo e no fim, em °C. */
  temperatura: [number, number];
  duracao: string;
  observado: string;
  explicacao: string;
}
export const EXPERIENCIAS: Experiencia[] = [
  { id: 'efervescencia', rotulo: 'Vinagre + bicarbonato', leva: 'Bicarbonato', onde: 'bancada', nova: true, evidencias: ['gas', 'temperatura'], temperatura: [25, 21], duracao: 'alguns segundos', observado: 'Bolhas e espuma; o copo fica um pouco mais frio.', explicacao: 'Houve transformação química: formou-se gás carbônico, que não estava ali antes, além de água e um sal chamado acetato de sódio.' },
  { id: 'sal', rotulo: 'Água + sal', leva: 'Sal', onde: 'bancada', nova: false, evidencias: [], temperatura: [25, 25], duracao: 'alguns segundos', observado: 'O sal se espalha na água e parece sumir.', explicacao: 'Não surgiu material novo: o sal se dissolveu. Se a água evaporar, o sal aparece de volta.' },
  { id: 'leite', rotulo: 'Leite morno + vinagre', leva: 'Vinagre', onde: 'bancada', nova: true, evidencias: ['solido', 'cheiro'], temperatura: [40, 39], duracao: 'poucos minutos', observado: 'Formam-se grumos brancos separados de um líquido amarelado, com cheiro azedo.', explicacao: 'O ácido do vinagre transforma a proteína do leite (caseína), que se junta em um sólido: o leite talha.' },
  { id: 'ferrugem', rotulo: 'Palha de aço + água', leva: 'Água', onde: 'bancada', nova: true, evidencias: ['cor'], temperatura: [25, 25], duracao: 'alguns dias', observado: 'Depois de dias, a palha cinza fica coberta de um pó alaranjado.', explicacao: 'O ferro reagiu com o oxigênio do ar na presença de água e formou ferrugem, um material novo.' },
  { id: 'areia', rotulo: 'Água + areia', leva: 'Areia', onde: 'bancada', nova: false, evidencias: [], temperatura: [25, 25], duracao: 'alguns segundos', observado: 'A areia afunda e fica no fundo.', explicacao: 'É só uma mistura heterogênea: água e areia continuam sendo as mesmas e podem ser separadas.' },
  { id: 'bolo', rotulo: 'Massa de bolo no forno', leva: 'Forma com massa', onde: 'calor', nova: true, evidencias: ['gas', 'cor', 'solido', 'cheiro'], temperatura: [25, 100], duracao: 'uns 40 minutos', observado: 'A massa cresce, doura, fica firme e perfuma a cozinha.', explicacao: 'Com o calor, o fermento solta gás carbônico e os ingredientes viram outros materiais. Não dá para “desassar” o bolo.' },
  { id: 'gelo', rotulo: 'Gelo na panela', leva: 'Gelo', onde: 'calor', nova: false, evidencias: [], temperatura: [-5, 20], duracao: 'poucos minutos', observado: 'O gelo derrete e vira água líquida.', explicacao: 'É mudança de estado físico: antes e depois, o material é água. No congelador, vira gelo de novo.' },
  { id: 'fervura', rotulo: 'Água fervendo', leva: 'Panela com água', onde: 'calor', nova: false, evidencias: ['gas'], temperatura: [25, 100], duracao: 'alguns minutos', observado: 'Aparecem bolhas e sai vapor.', explicacao: 'Cuidado: aqui há bolhas, mas não há material novo. O gás é a própria água no estado de vapor. Uma pista sozinha pode enganar!' },
  { id: 'caramelo', rotulo: 'Açúcar no fogo', leva: 'Panela com açúcar', onde: 'calor', nova: true, evidencias: ['cor', 'cheiro'], temperatura: [25, 180], duracao: 'alguns minutos', observado: 'O açúcar branco derrete, fica marrom e cheira a caramelo.', explicacao: 'Primeiro o açúcar derrete; depois se decompõe em materiais novos, com outra cor, cheiro e sabor.' },
  { id: 'vela', rotulo: 'Pavio da vela aceso', leva: 'Fósforo aceso', onde: 'calor', nova: true, evidencias: ['luz', 'temperatura'], temperatura: [25, 600], duracao: 'enquanto a vela queima', observado: 'Surge uma chama que ilumina e esquenta; a vela fica menor.', explicacao: 'A combustão da parafina forma gás carbônico e vapor de água, gases que não dá para ver. Parte da parafina só derrete: as duas coisas acontecem juntas.' },
];
export const porId = (id: Id) => EXPERIENCIAS.find((e) => e.id === id)!;
/** Quanto a experiência avança (0 a 1) num relógio de `DURACAO` segundos. */
export const DURACAO = 8;
export const avanco = (t: number) => Math.min(1, Math.max(0, t / DURACAO));
export const temperatura = (e: Experiencia, p: number) => Math.round(e.temperatura[0] + (e.temperatura[1] - e.temperatura[0]) * p);
/** Confere o caderno: as pistas marcadas são exatamente as observadas. */
export const pistasCertas = (e: Experiencia, marcadas: ReadonlySet<Evidencia>) =>
  marcadas.size === e.evidencias.length && e.evidencias.every((x) => marcadas.has(x));
