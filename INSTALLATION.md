# Installer et lancer Darts Flow

## 1. Installer les outils

- Installer **Node.js 22.9 ou supérieur** avec npm depuis [nodejs.org](https://nodejs.org/).
- Ouvrir un nouveau terminal et installer la version de pnpm prévue par le projet :

```sh
npm install -g pnpm@9.0.6
```

Vérifier l’installation :

```sh
node --version
pnpm --version
```

Les versions attendues sont Node.js `22.9` ou supérieur et pnpm `9.0.6`.

## 2. Récupérer les sources

Télécharger et décompresser les sources, ou cloner le dépôt avec Git.
Ouvrir un terminal dans le dossier contenant `package.json` et `pnpm-workspace.yaml`.

Installer les dépendances (connexion Internet nécessaire) :

```sh
pnpm install
```

## 3. Configurer les ports

Copier `.env.sample` en `.env` à la racine du projet (à côté de `package.json`), puis adapter les ports :

```dotenv
FRONTEND_PORT=5173
BACKEND_PORT=3000
```

Utiliser deux ports différents, entre 1 et 65535. Le fichier `.env` reste local et n’est pas envoyé sur Git.
Sans `.env`, les ports par défaut sont 5173 pour le front et 3000 pour le back.

## 4. Lancer le projet

Depuis ce même dossier :

```sh
pnpm dev
```

Cette commande charge le `.env` de la racine et démarre les deux serveurs sur les ports configurés.
Les appels API et WebSocket utilisent automatiquement le port du backend, y compris les appels côté serveur.
Après un changement de ports, arrêter puis relancer `pnpm dev`.
Garder le terminal ouvert pendant l’utilisation. Pour arrêter les serveurs : **Ctrl+C**.

Pages utiles avec les ports par défaut (remplacer 5173 si le port du front a changé) :

- Panneau de contrôle : <http://localhost:5173/control-panel>
- Contrôle des overlays : <http://localhost:5173/stream/control-overlay-display>
- Overlay vide à ouvrir dans OBS ou un autre onglet : <http://localhost:5173/stream/obs/blank>

Seuls les écrans ouverts sur `/stream/obs/…` apparaissent dans le contrôle des overlays.

## Lancements suivants

Ouvrir un terminal dans le dossier du projet et exécuter `pnpm dev`.
Après une mise à jour des sources, relancer `pnpm install` avant `pnpm dev`.

Les matchs sont enregistrés dans `packages/back-end/matches/` et les dossiers nécessaires sont
créés automatiquement. Pour transférer les matchs existants, copier aussi ce dossier sur le nouveau poste.

Si un serveur ne démarre pas, vérifier que les ports configurés sont libres et lire l’erreur dans le terminal.
Le frontend s’arrête si son port est déjà occupé, sans choisir un autre port automatiquement.
