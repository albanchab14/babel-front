export interface SegmentTexte {
  texte: string;
  surligne: boolean;
}

// F4 (côté navigateur) : retrouve la première occurrence d'un passage dans une page (3 200 car.)
export function localiser(
  textePage: string,
  passage: string | null | undefined,
): {
  trouve: boolean;
  index: number;
  longueur: number;
  segments: SegmentTexte[];
} {
  if (!passage) {
    return {
      trouve: false,
      index: -1,
      longueur: 0,
      segments: [{ texte: textePage, surligne: false }],
    };
  }

  const index = textePage.indexOf(passage);
  if (index === -1) {
    return {
      trouve: false,
      index: -1,
      longueur: 0,
      segments: [{ texte: textePage, surligne: false }],
    };
  }

  const segments: SegmentTexte[] = [];
  if (index > 0) {
    segments.push({ texte: textePage.slice(0, index), surligne: false });
  }
  segments.push({ texte: textePage.slice(index, index + passage.length), surligne: true });
  if (index + passage.length < textePage.length) {
    segments.push({ texte: textePage.slice(index + passage.length), surligne: false });
  }

  return { trouve: true, index, longueur: passage.length, segments };
}
