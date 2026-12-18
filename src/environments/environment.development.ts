// Configuration de développement (utilisée par `ng serve`)
export const environment = {
  // Base `/api` pour l'authentification des channels privés WebSocket (`/api/broadcasting/auth`)
  apiRoot: 'http://localhost:8000/api',
  // Base `/api/v1` (inclut `/ws-test` du Module 2)
  apiUrl: 'http://localhost:8000/api/v1',
  // Porte application `/api/v1/app` (les 47 routes du contrat OpenAPI)
  appApiUrl: 'http://localhost:8000/api/v1/app',
  reverb: {
    key: 'bt90nzt75515atpvoesd', // = REVERB_APP_KEY de babel/.env (clé publique)
    host: 'localhost', // = REVERB_HOST
    port: 8080, // = REVERB_PORT
    forceTLS: false, // true si REVERB_SCHEME=https
  },
};
