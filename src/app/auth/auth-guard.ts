import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from './auth';

// Protège les routes de l'espace membre (`/moi/*`) et renvoie vers `/connexion?retour=...`
export const authGuard: CanActivateFn = (_route, etat) => {
  if (inject(Auth).connecte()) {
    return true;
  }

  return inject(Router).createUrlTree(['/connexion'], {
    queryParams: { retour: etat.url },
  });
};
