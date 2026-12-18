import { HttpErrorResponse } from '@angular/common/http';

export interface ErreurAffichee {
  code: string;
  champ: string | null;
  message: string;
}

// Point d'entrée unique pour lire le format d'erreur commun Babel : { erreurs: [{ code, champ, message }] }
export function extraireErreursApi(erreur: unknown): ErreurAffichee[] {
  if (!(erreur instanceof HttpErrorResponse)) {
    return [
      {
        code: 'ERR_CLIENT',
        champ: null,
        message: erreur instanceof Error ? erreur.message : 'Une erreur inattendue est survenue.',
      },
    ];
  }

  const corps = erreur.error as { erreurs?: unknown } | null;
  if (corps && Array.isArray(corps.erreurs) && corps.erreurs.length > 0) {
    return corps.erreurs.filter(
      (e): e is ErreurAffichee =>
        typeof e === 'object' &&
        e !== null &&
        typeof (e as Record<string, unknown>)['message'] === 'string',
    );
  }

  if (erreur.status === 0) {
    return [
      {
        code: 'ERR_NETWORK',
        champ: null,
        message:
          "Impossible de joindre le serveur Babel. Vérifiez que l'API Laravel tourne sur le port 8000.",
      },
    ];
  }

  if (erreur.status === 429) {
    const retry = erreur.headers.get('Retry-After');
    return [
      {
        code: 'ERR_TOO_MANY_REQUESTS',
        champ: null,
        message: retry
          ? `Trop de requêtes. Patientez ${retry} seconde(s).`
          : 'Trop de requêtes. Patientez quelques instants.',
      },
    ];
  }

  return [
    {
      code: 'ERR_HTTP',
      champ: null,
      message: `Le serveur a répondu avec le code HTTP ${erreur.status}.`,
    },
  ];
}

// Retourne un message lisible (le premier ou la concaténation des erreurs de champ)
export function messageErreurApi(erreur: unknown): string {
  const liste = extraireErreursApi(erreur);
  return liste.map((e) => e.message).join(' ');
}

// Retourne la map champ -> premier message pour afficher sous les champs de formulaire
export function erreursParChamp(erreur: unknown): Record<string, string> {
  const map: Record<string, string> = {};
  for (const err of extraireErreursApi(erreur)) {
    if (err.champ && !map[err.champ]) {
      map[err.champ] = err.message;
    }
  }
  return map;
}
