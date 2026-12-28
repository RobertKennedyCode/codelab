/** Máquinas térmicas e combustíveis. Valores típicos arredondados, para comparar ordens de grandeza. */
export type Maquina = 'newcomen' | 'watt' | 'locomotiva' | 'gasolina' | 'diesel' | 'usina';
export const MAQUINAS: Record<Maquina, { nome: string; ano: number; rendimento: number; uso: string }> = {
  newcomen: { nome: 'Máquina de Newcomen', ano: 1712, rendimento: 0.01, uso: 'Bombear água de minas de carvão.' },
  watt: { nome: 'Máquina de Watt', ano: 1776, rendimento: 0.03, uso: 'Mover fábricas, teares e moinhos.' },
  locomotiva: { nome: 'Locomotiva a vapor', ano: 1829, rendimento: 0.06, uso: 'Transportar cargas e pessoas sobre trilhos.' },
  gasolina: { nome: 'Motor a gasolina', ano: 1876, rendimento: 0.25, uso: 'Carros e motos (também funciona com etanol).' },
  diesel: { nome: 'Motor a diesel', ano: 1897, rendimento: 0.35, uso: 'Caminhões, ônibus, tratores e navios.' },
  usina: { nome: 'Turbina de usina termelétrica', ano: 1884, rendimento: 0.4, uso: 'Gerar eletricidade.' },
};
export const energiaUtil = (m: Maquina, entrada = 100) => entrada * MAQUINAS[m].rendimento;
export const energiaPerdida = (m: Maquina, entrada = 100) => entrada - energiaUtil(m, entrada);

export type Combustivel = 'lenha' | 'carvao' | 'gasolina' | 'etanol' | 'diesel' | 'gn' | 'hidrogenio';
/**
 * pci: energia por quilograma (MJ/kg). co2: gramas de CO₂ liberados na queima por MJ.
 * origem: de onde vem.
 */
export const COMBUSTIVEIS: Record<Combustivel, { nome: string; pci: number; co2: number; renovavel: boolean; origem: string }> = {
  lenha: { nome: 'Lenha', pci: 15, co2: 112, renovavel: true, origem: 'Árvores. Só é renovável se houver replantio; a fumaça prejudica a saúde.' },
  carvao: { nome: 'Carvão mineral', pci: 25, co2: 95, renovavel: false, origem: 'Restos vegetais soterrados há milhões de anos. A queima libera fuligem e enxofre.' },
  gasolina: { nome: 'Gasolina', pci: 43, co2: 69, renovavel: false, origem: 'Refino do petróleo.' },
  etanol: { nome: 'Etanol', pci: 27, co2: 71, renovavel: true, origem: 'Cana-de-açúcar. Ao crescer, a cana retira CO₂ do ar; plantio, transporte e uso da terra também contam.' },
  diesel: { nome: 'Diesel', pci: 43, co2: 74, renovavel: false, origem: 'Refino do petróleo (no Brasil, recebe uma parte de biodiesel, aqui ignorada).' },
  gn: { nome: 'Gás natural', pci: 48, co2: 56, renovavel: false, origem: 'Jazidas subterrâneas. Vazamentos de metano também aquecem o planeta.' },
  hidrogenio: { nome: 'Hidrogênio', pci: 120, co2: 0, renovavel: false, origem: 'Precisa ser produzido. Só é limpo se feito com fontes renováveis; hoje a maior parte vem do gás natural.' },
};
export const massaNecessaria = (c: Combustivel, mj: number) => mj / COMBUSTIVEIS[c].pci;
export const co2Liberado = (c: Combustivel, mj: number) => (mj * COMBUSTIVEIS[c].co2) / 1000; // kg

export const TEMPOS = ['Admissão', 'Compressão', 'Explosão (expansão)', 'Escape'] as const;
/** Ciclo de quatro tempos: cada tempo é meia volta do eixo. `ciclo` vai de 0 a 4. */
export function quatroTempos(tempo: number) {
  const ciclo = ((tempo % 4) + 4) % 4;
  const fase = Math.floor(ciclo);
  const angulo = ciclo * Math.PI; // 0 = pistão no alto
  const descida = (1 - Math.cos(angulo)) / 2; // 0 no alto, 1 embaixo
  return { fase, angulo, descida, admissao: fase === 0, escape: fase === 3 };
}
