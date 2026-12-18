import { describe, expect, it } from 'vitest';
import { localiser } from './localiser';

describe('localiser (F4)', () => {
  it('découpe le texte en 3 segments quand le passage est trouvé au milieu', () => {
    const res = localiser('abc bonjour xyz', 'bonjour');
    expect(res.trouve).toBe(true);
    expect(res.index).toBe(4);
    expect(res.segments).toEqual([
      { texte: 'abc ', surligne: false },
      { texte: 'bonjour', surligne: true },
      { texte: ' xyz', surligne: false },
    ]);
  });

  it('retourne un seul segment non surligné si le passage est absent', () => {
    const res = localiser('texte sans correspondance', 'absent');
    expect(res.trouve).toBe(false);
    expect(res.index).toBe(-1);
    expect(res.segments).toEqual([{ texte: 'texte sans correspondance', surligne: false }]);
  });
});
