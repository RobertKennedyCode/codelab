// Jogos de revisão: usam as mesmas contas das simulações e seguem o mesmo contrato do catálogo.
import type { ItemCatalogo } from './tipos';

export const JOGOS: Array<ItemCatalogo & { pagina: string }> = [
  { id: 'jogo-meteoros', pagina: 'jogo-meteoros.html', ano: 7, componente: 'Matemática', titulo: 'Chuva de meteoros', resumo: 'Fazer a conta de cabeça e destruir o meteoro certo antes que ele caia.', habilidades: ['EF07MA04'] },
  { id: 'jogo-pizzaria', pagina: 'jogo-pizzaria.html', ano: 6, componente: 'Matemática', titulo: 'Pizzaria das frações', resumo: 'Entregar a fração da pizza que cada cliente pediu.', habilidades: ['EF06MA07', 'EF06MA10'] },
  { id: 'jogo-epicentro', pagina: 'jogo-epicentro.html', ano: 7, componente: 'Ciências', titulo: 'Caça ao epicentro', resumo: 'Usar três estações para achar onde foi o terremoto.', habilidades: ['EF07CI15'] },
  { id: 'jogo-canhao', pagina: 'jogo-canhao.html', disciplina: 'Física', ano: 'EM', componente: 'Ciências', titulo: 'Canhão no alvo', resumo: 'Acertar o alvo na Terra, em Marte e na Lua com três tiros.', habilidades: [] },
  { id: 'jogo-atomos', pagina: 'jogo-atomos.html', disciplina: 'Química', ano: 9, componente: 'Ciências', titulo: 'Fábrica de átomos', resumo: 'Montar átomos e íons com prótons, nêutrons e elétrons.', habilidades: ['EF09CI03'] },
  { id: 'jogo-dna', pagina: 'jogo-dna.html', disciplina: 'Biologia', ano: 'EM', componente: 'Ciências', titulo: 'Corrida do DNA', resumo: 'Parear as bases, formar o RNA e descobrir o aminoácido.', habilidades: [] },
];
