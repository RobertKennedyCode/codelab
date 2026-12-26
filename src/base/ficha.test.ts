import { describe, expect, it } from 'vitest';
import { HABILIDADES } from '../dados/bncc';
import { CATALOGO } from '../dados/catalogo';
import { fichaBncc } from './ficha';

describe('páginas do catálogo', () => {
  it.each(['inteiros', 'placas-tectonicas', 'reta-equacao', 'circuitos', 'pitagoras', 'luz-cores'])(
    '%s tem habilidades da BNCC',
    (nome) => {
      expect(fichaBncc(CATALOGO, HABILIDADES, `${nome}.html`).habilidades.length).toBeGreaterThan(0);
    },
  );
});
