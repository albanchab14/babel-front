// Utilitaires navigateur : copie presse-papiers (V10) et mémorisation locale des signalements visiteur (V18)

const CLE_SIGNALEMENTS_VISITEUR = 'babel.signalements.visiteur';

export async function copierTexte(texte: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(texte);
      return true;
    }
  } catch {
    // Repli textarea ci-dessous
  }

  try {
    const area = document.createElement('textarea');
    area.value = texte;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export function estDejaSignaleLocalement(type: string, id: string): boolean {
  const liste = lireSignalementsLocaux();
  return liste.includes(`${type}:${id}`);
}

export function marquerSignaleLocalement(type: string, id: string): void {
  const cle = `${type}:${id}`;
  const liste = lireSignalementsLocaux();
  if (!liste.includes(cle)) {
    liste.push(cle);
    localStorage.setItem(CLE_SIGNALEMENTS_VISITEUR, JSON.stringify(liste));
  }
}

function lireSignalementsLocaux(): string[] {
  try {
    const brut = localStorage.getItem(CLE_SIGNALEMENTS_VISITEUR);
    const parsed: unknown = brut ? JSON.parse(brut) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
