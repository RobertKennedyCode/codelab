import { describe, expect, it } from 'vitest';
import { CATALOGO } from '../dados/catalogo';
import { MINIATURAS } from './miniaturas';

describe('fotos do portal', () => {
  it('toda simulação disponível tem a sua', () => {
    for (const i of CATALOGO) if (i.pagina) expect(MINIATURAS[i.pagina], i.pagina).toBeDefined();
  });
});
