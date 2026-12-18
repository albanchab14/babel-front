import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  LOCALE_ID,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
  withViewTransitions,
} from '@angular/router';
import { InfosStore } from './api/infos';
import { routes } from './app.routes';
import { Auth } from './auth/auth';
import { authInterceptor } from './auth/auth-interceptor';
import { sessionInterceptor } from './auth/session-interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withViewTransitions(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
    ),
    provideHttpClient(withInterceptors([authInterceptor, sessionInterceptor])),
    // Charge /api/v1/app/infos (constantes moteur + Reverb) et restaure la session Sanctum au démarrage
    provideAppInitializer(async () => {
      await Promise.all([inject(InfosStore).charger(), inject(Auth).restaurer()]);
    }),
    { provide: LOCALE_ID, useValue: 'fr' },
  ],
};
