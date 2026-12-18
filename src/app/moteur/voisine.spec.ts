import { describe, expect, it } from 'vitest';
import { voisine, type ConstantesBibliotheque } from './voisine';

const CONSTANTES: ConstantesBibliotheque = {
  murs: 4,
  etageres: 5,
  volumes: 32,
  pages: 410,
  dernier_hexagone: 'zzzz',
  alphabet: 'abcdefghijklmnopqrstuvwxyz ,.',
  longueur_page: 3200,
};

describe('voisine (F6)', () => {
  it('avance et recule simplement au sein d un même volume', () => {
    expect(voisine('0-w1-s1-v1:1', 1, CONSTANTES)).toEqual({ ok: true, adresse: '0-w1-s1-v1:2' });
    expect(voisine('0-w1-s1-v1:2', -1, CONSTANTES)).toEqual({ ok: true, adresse: '0-w1-s1-v1:1' });
  });

  it('bascule correctement de volume, étagère, mur et hexagone', () => {
    expect(voisine('0-w1-s1-v1:410', 1, CONSTANTES)).toEqual({ ok: true, adresse: '0-w1-s1-v2:1' });
    expect(voisine('0-w4-s5-v32:410', 1, CONSTANTES)).toEqual({
      ok: true,
      adresse: '1-w1-s1-v1:1',
    });
    expect(voisine('1-w1-s1-v1:1', -1, CONSTANTES)).toEqual({
      ok: true,
      adresse: '0-w4-s5-v32:410',
    });
  });

  it('renvoie ERR_LIBRARY_LIMIT avant la toute première page', () => {
    expect(voisine('0-w1-s1-v1:1', -1, CONSTANTES)).toEqual({
      ok: false,
      code: 'ERR_LIBRARY_LIMIT',
    });
  });

  it('renvoie ERR_LIBRARY_LIMIT après dernier_hexagone', () => {
    expect(voisine('zzzz-w4-s5-v32:410', 1, CONSTANTES)).toEqual({
      ok: false,
      code: 'ERR_LIBRARY_LIMIT',
    });
  });
});
