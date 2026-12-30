import { describe, expect, it } from 'vitest';
import { CATALOGO } from '../dados/catalogo';
import { JOGOS } from '../dados/jogos';
import { MINIATURAS } from './miniaturas';

describe('fotos do portal', () => {
  it('toda simulação e todo jogo têm a sua', () => {
    for (const i of [...CATALOGO, ...JOGOS]) if (i.pagina) expect(MINIATURAS[i.pagina], i.pagina).toBeDefined();
  });
});
