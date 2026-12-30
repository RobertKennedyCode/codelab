// Jogos de revisão: usam as mesmas contas das simulações e seguem o mesmo contrato do catálogo.
import type { ItemCatalogo } from './tipos';

export const JOGOS: Array<ItemCatalogo & { pagina: string }> = [
  { id: 'jogo-meteoros', pagina: 'jogo-meteoros.html', ano: 7, componente: 'Matemática', titulo: 'Chuva de meteoros', resumo: 'Fazer a conta de cabeça e destruir o meteoro certo antes que ele caia.', habilidades: ['EF07MA04'] },
  { id: 'jogo-pizzaria', pagina: 'jogo-pizzaria.html', ano: 6, componente: 'Matemática', titulo: 'Pizzaria das frações', resumo: 'Entregar a fração da pizza que cada cliente pediu.', habilidades: ['EF06MA07', 'EF06MA10'] },
  { id: 'jogo-epicentro', pagina: 'jogo-epicentro.html', ano: 7, componente: 'Ciências', titulo: 'Caça ao epicentro', resumo: 'Usar três estações para achar onde foi o terremoto.', habilidades: ['EF07CI15'] },
  { id: 'jogo-canhao', pagina: 'jogo-canhao.html', disciplina: 'Física', ano: 'EM', componente: 'Ciências', titulo: 'Canhão no alvo', resumo: 'Acertar o alvo na Terra, em Marte e na Lua com três tiros.', habilidades: [] },
  { id: 'jogo-atomos', pagina: 'jogo-atomos.html', disciplina: 'Química', ano: 9, componente: 'Ciências', titulo: 'Fábrica de átomos', resumo: 'Montar átomos e íons com prótons, nêutrons e elétrons.', habilidades: ['EF09CI03'] },
  { id: 'jogo-dna', pagina: 'jogo-dna.html', disciplina: 'Biologia', ano: 'EM', componente: 'Ciências', titulo: 'Corrida do DNA', resumo: 'Parear as bases, formar o RNA e descobrir o aminoácido.', habilidades: [] },
  { id: 'jogo-primos', pagina: 'jogo-primos.html', ano: 6, componente: 'Matemática', titulo: 'Caça aos primos', resumo: 'Estourar os balões com primos, múltiplos ou divisores.', habilidades: ['EF06MA05'] },
  { id: 'jogo-potencias', pagina: 'jogo-potencias.html', ano: 8, componente: 'Matemática', titulo: 'Junta potências', resumo: 'Empurrar as peças e juntar potências de 2 até chegar à meta.', habilidades: ['EF08MA01'] },
  { id: 'jogo-funcoes', pagina: 'jogo-funcoes.html', ano: 9, componente: 'Matemática', titulo: 'Estrelas da função', resumo: 'Montar a função que faz o cometa passar pelas três estrelas.', habilidades: ['EF09MA06'] },
  { id: 'jogo-defesa', pagina: 'jogo-defesa.html', ano: 7, componente: 'Ciências', titulo: 'Defesa do corpo', resumo: 'Escolher a vacina e soltar o anticorpo que encaixa em cada invasor.', habilidades: ['EF07CI10'] },
  { id: 'jogo-reacoes', pagina: 'jogo-reacoes.html', disciplina: 'Química', ano: 9, componente: 'Ciências', titulo: 'Balanceia!', resumo: 'Acertar os números da equação para nenhum átomo sumir.', habilidades: ['EF09CI02'] },
  { id: 'jogo-espelhos', pagina: 'jogo-espelhos.html', disciplina: 'Física', ano: 'EM', componente: 'Ciências', titulo: 'Labirinto de luz', resumo: 'Virar os espelhos para o laser chegar ao alvo.', habilidades: [] },
  { id: 'jogo-batalha', pagina: 'jogo-batalha.html', ano: 7, componente: 'Matemática', titulo: 'Batalha no plano', resumo: 'Achar o navio pelas coordenadas e pelos pontos simétricos.', habilidades: ['EF07MA19', 'EF07MA20'] },
  { id: 'jogo-energia', pagina: 'jogo-energia.html', ano: 8, componente: 'Ciências', titulo: 'Cidade da energia', resumo: 'Escolher as usinas para a cidade não ficar no escuro.', habilidades: ['EF08CI01', 'EF08CI06'] },
  { id: 'jogo-monstrinhos', pagina: 'jogo-monstrinhos.html', disciplina: 'Biologia', ano: 9, componente: 'Ciências', titulo: 'Monstrinhos', resumo: 'Formar o casal que dá a proporção de filhotes pedida.', habilidades: ['EF09CI08', 'EF09CI09'] },
  { id: 'jogo-pouso', pagina: 'jogo-pouso.html', disciplina: 'Física', ano: 'EM', componente: 'Ciências', titulo: 'Pouso na Lua', resumo: 'Controlar o motor para pousar de leve, com pouco combustível.', habilidades: [] },
  { id: 'jogo-farol', pagina: 'jogo-farol.html', ano: 6, componente: 'Matemática', titulo: 'Farol na neblina', resumo: 'Girar a luz até o ângulo pedido e achar o barco.', habilidades: ['EF06MA25', 'EF06MA26'] },
  { id: 'jogo-separacao', pagina: 'jogo-separacao.html', ano: 6, componente: 'Ciências', titulo: 'Separa a mistura', resumo: 'Escolher os métodos, na ordem certa, para separar tudo.', habilidades: ['EF06CI03'] },
  { id: 'jogo-feira', pagina: 'jogo-feira.html', ano: 8, componente: 'Matemática', titulo: 'Feira das equações', resumo: 'Descobrir dois preços com dois recibos.', habilidades: ['EF08MA08'] },
  { id: 'jogo-lua', pagina: 'jogo-lua.html', ano: 8, componente: 'Ciências', titulo: 'Fases da Lua', resumo: 'Pôr a Lua no lugar certo para cada fase.', habilidades: ['EF08CI12'] },
  { id: 'jogo-senha', pagina: 'jogo-senha.html', ano: 'EM', componente: 'Matemática', titulo: 'Senha secreta', resumo: 'Abrir o cofre com lógica e contagem de possibilidades.', habilidades: [] },
  { id: 'jogo-titulacao', pagina: 'jogo-titulacao.html', disciplina: 'Química', ano: 'EM', componente: 'Ciências', titulo: 'Ponto de viragem', resumo: 'Pingar a base, parar na gota certa e calcular a concentração.', habilidades: [] },
];
