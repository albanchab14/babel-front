// F6 (côté navigateur) : calcule la page précédente ou suivante en arithmétique BigInt
export interface ConstantesBibliotheque {
  murs: number;
  etageres: number;
  volumes: number;
  pages: number;
  dernier_hexagone: string;
  alphabet?: string;
  longueur_page?: number;
}

export interface CoordonneesPage {
  hexagone: string;
  mur: number;
  etagere: number;
  volume: number;
  page: number;
}

const REGEX_ADRESSE = /^([0-9a-z]+)-w([1-9]\d*)-s([1-9]\d*)-v([1-9]\d*):([1-9]\d*)$/;

// Convertit une chaîne base 36 arbitrairement longue en BigInt
export function base36VersBigInt(valeur: string): bigint {
  let resultat = 0n;
  for (const ch of valeur) {
    const code = ch.charCodeAt(0);
    const chiffre = code >= 48 && code <= 57 ? code - 48 : code - 87; // '0'-'9' ou 'a'-'z'
    resultat = resultat * 36n + BigInt(chiffre);
  }
  return resultat;
}

export function decomposerAdresse(adresse: string): CoordonneesPage | null {
  const m = REGEX_ADRESSE.exec(adresse);
  if (!m) {
    return null;
  }
  return {
    hexagone: m[1],
    mur: Number(m[2]),
    etagere: Number(m[3]),
    volume: Number(m[4]),
    page: Number(m[5]),
  };
}

export function formaterAdresse(c: CoordonneesPage): string {
  return `${c.hexagone}-w${c.mur}-s${c.etagere}-v${c.volume}:${c.page}`;
}

// Calcule le nombre total exact de pages (29^3200 par défaut) pour contrôler la borne supérieure
function totalPages(constantes: ConstantesBibliotheque): bigint {
  const tailleAlphabet = BigInt(constantes.alphabet?.length ?? 29);
  const longueur = BigInt(constantes.longueur_page ?? 3200);
  return tailleAlphabet ** longueur;
}

/**
 * Calcule la page voisine (-1 = précédente, +1 = suivante).
 * Retourne `{ ok: false, code: 'ERR_LIBRARY_LIMIT' }` si on dépasse le début ou la fin de la bibliothèque.
 */
export function voisine(
  adresse: string,
  direction: -1 | 1,
  constantes: ConstantesBibliotheque,
):
  { ok: true; adresse: string } | { ok: false; code: 'ERR_LIBRARY_LIMIT' | 'ERR_INVALID_ADDRESS' } {
  const c = decomposerAdresse(adresse);
  if (!c) {
    return { ok: false, code: 'ERR_INVALID_ADDRESS' };
  }

  const murs = BigInt(constantes.murs);
  const etageres = BigInt(constantes.etageres);
  const volumes = BigInt(constantes.volumes);
  const pages = BigInt(constantes.pages);

  // Rang global 0-indexé
  let rang = base36VersBigInt(c.hexagone);
  rang = rang * murs + BigInt(c.mur - 1);
  rang = rang * etageres + BigInt(c.etagere - 1);
  rang = rang * volumes + BigInt(c.volume - 1);
  rang = rang * pages + BigInt(c.page - 1);

  const nouveau = rang + BigInt(direction);
  if (nouveau < 0n) {
    return { ok: false, code: 'ERR_LIBRARY_LIMIT' };
  }

  const max = totalPages(constantes);
  if (nouveau >= max) {
    return { ok: false, code: 'ERR_LIBRARY_LIMIT' };
  }

  // Vérifie également la borne `dernier_hexagone` si fournie par /app/infos
  const pageIdx = Number(nouveau % pages);
  let reste = nouveau / pages;
  const volumeIdx = Number(reste % volumes);
  reste = reste / volumes;
  const etagereIdx = Number(reste % etageres);
  reste = reste / etageres;
  const murIdx = Number(reste % murs);
  const hexBigInt = reste / murs;

  if (constantes.dernier_hexagone) {
    const hexMax = base36VersBigInt(constantes.dernier_hexagone);
    if (hexBigInt > hexMax) {
      return { ok: false, code: 'ERR_LIBRARY_LIMIT' };
    }
  }

  return {
    ok: true,
    adresse: formaterAdresse({
      hexagone: hexBigInt.toString(36),
      mur: murIdx + 1,
      etagere: etagereIdx + 1,
      volume: volumeIdx + 1,
      page: pageIdx + 1,
    }),
  };
}
