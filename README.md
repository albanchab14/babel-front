# Bibliothèque de Babel — Application Web Angular

Application front-end Angular 22 + Tailwind CSS 4 pour la **Bibliothèque de Babel** (BUT MMI 3 · R5.05).
Elle se branche sur la porte application (`/api/v1/app`) et le serveur WebSocket Laravel Reverb du back-end Laravel 13 livré en R5.06.

## Prérequis

- **Node.js** `22.22+` ou `24.15+` (avec `npm`)
- **Angular CLI** `22.3+` (`npm install -g @angular/cli`)
- **Git**
- **Back-end Babel (Laravel 13 · PHP 8.3+)** lancé en local sur `http://localhost:8000` (avec CORS autorisant `http://localhost:4200` et Reverb sur le port `8080` pour le temps réel)

Pour vérifier vos versions :

```bash
node -v
npm -v
ng version
```

## Installation

```bash
git clone https://github.com/albanchab14/babel-front.git
cd babel-front
npm ci
```

## Variables d'environnement

Le projet Angular ne contient aucun secret (aucune clé `BABEL_KEY` ni `REVERB_APP_SECRET` côté navigateur).
La configuration de connexion à l'API et à Reverb se trouve dans `src/environments/environment.development.ts` (développement) et `src/environments/environment.ts` (production) :

| Champ | Rôle | Valeur par défaut (dev) |
|---|---|---|
| `apiRoot` | Racine `/api` utilisée pour l'authentification des canaux WebSocket privés (`/api/broadcasting/auth`) | `http://localhost:8000/api` |
| `apiUrl` | Préfixe `/api/v1` (inclut la route de test WebSocket `/ws-test`) | `http://localhost:8000/api/v1` |
| `appApiUrl` | Porte application `/api/v1/app` (47 routes du contrat OpenAPI 1.1.0) | `http://localhost:8000/api/v1/app` |
| `reverb.key` | Clé publique d'application Reverb (identique à `REVERB_APP_KEY` dans le `.env` Laravel — publique, jamais le secret) | *(à aligner avec votre `.env` Laravel)* |
| `reverb.host` | Hôte du serveur WebSocket Reverb (`REVERB_HOST`) | `localhost` |
| `reverb.port` | Port du serveur WebSocket Reverb (`REVERB_PORT`) | `8080` |
| `reverb.forceTLS` | Passe en `wss://` si `REVERB_SCHEME=https` | `false` |

> Si vous utilisez votre propre instance Laravel, vérifiez que `REVERB_APP_KEY` dans le `.env` du back-end correspond à `reverb.key` dans `src/environments/environment.development.ts`, et que `http://localhost:4200` est autorisé dans `config/cors.php`.

## Lancer le projet

1. Démarrer le back-end Laravel (API + Reverb + worker de queue) :

```bash
# Dans le dossier du projet back-end babel
composer run dev
```

2. Démarrer l'application Angular :

```bash
npm start
```

L'application est accessible sur `http://localhost:4200`.

### Régénérer les types TypeScript depuis `openapi.yaml`

```bash
npx openapi-typescript chemin/vers/openapi.yaml -o src/app/api/schema.d.ts
```

## Lancer les tests

Exécuter les tests unitaires (Vitest) :

```bash
npx ng test --watch=false
```

Vérifier la compilation de production :

```bash
npx ng build
```

## Limites connues

- **Rendu côté serveur (SSR)** : non encore activé ; prévu pour la séance réseau/SSR du 8 janvier.
- **Dépendance au back-end local** : sans l'API Laravel démarrée sur `http://localhost:8000`, les vues nécessitant des données affichent un message d'erreur réseau. Si Laravel Reverb (`localhost:8080`) n'est pas démarré, la recherche sur le réseau bascule automatiquement sur un rafraîchissement périodique (polling toutes les 500 ms).
- **Couverture de tests** : les tests unitaires couvrent actuellement le moteur navigateur (`localiser`, `voisine`), la lecture des erreurs API et l'intercepteur d'authentification ; des tests de composants restent à ajouter (suivis dans les issues).
