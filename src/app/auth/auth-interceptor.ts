import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../environments/environment';
import { Auth } from './auth';

// Ajoute l'en-tête `Authorization: Bearer ...` sur toutes les requêtes vers notre API Babel
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const jeton = inject(Auth).jeton();
  const estNotreApi =
    req.url.startsWith(environment.apiRoot) || req.url.startsWith(environment.apiUrl);

  if (jeton === null || !estNotreApi) {
    return next(req);
  }

  return next(
    req.clone({
      setHeaders: {
        Authorization: `Bearer ${jeton}`,
      },
    }),
  );
};
