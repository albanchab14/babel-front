// Configuration de production (remplacée en dev via fileReplacements dans angular.json)
export const environment = {
  apiRoot: '/api',
  apiUrl: '/api/v1',
  appApiUrl: '/api/v1/app',
  reverb: {
    key: '',
    host: 'localhost',
    port: 443,
    forceTLS: true,
  },
};
