import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { Notifications } from '../ui/notifications';
import { Auth } from './auth';

// Intercepte les 401 sur une session existante (jeton révoqué ou expiré) pour nettoyer proprement l'état local
export const sessionInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const notifications = inject(Notifications);

  return next(req).pipe(
    catchError((erreur: unknown) => {
      const estAuthRoute =
        req.url.includes('/auth/connexion') ||
        req.url.includes('/auth/inscription') ||
        req.url.endsWith('/moi');

      if (
        erreur instanceof HttpErrorResponse &&
        erreur.status === 401 &&
        auth.connecte() &&
        !estAuthRoute
      ) {
        auth.oublierSession();
        notifications.ajouter('Votre session a expiré. Reconnectez-vous.', 'erreur');
        void router.navigate(['/connexion'], { queryParams: { retour: router.url } });
      }

      return throwError(() => erreur);
    }),
  );
};
