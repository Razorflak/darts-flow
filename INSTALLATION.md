# Installer et lancer Darts Flow

## 1. Installer les outils

- Installer **Node.js 22** avec npm depuis [nodejs.org](https://nodejs.org/).
- Ouvrir un nouveau terminal et installer la version de pnpm prévue par le projet :

```sh
npm install -g pnpm@9.0.6
```

Vérifier l’installation :

```sh
node --version
pnpm --version
```

Les versions attendues sont `v22.x.x` et `9.0.6`.

## 2. Récupérer les sources

Télécharger et décompresser les sources, ou cloner le dépôt avec Git.
Ouvrir un terminal dans le dossier contenant `package.json` et `pnpm-workspace.yaml`.

Installer les dépendances (connexion Internet nécessaire) :

```sh
pnpm install
```

## 3. Lancer le projet

Depuis ce même dossier :

```sh
pnpm dev
```

Cette commande démarre le backend sur le port **3000** et le frontend sur le port **5173**.
Garder le terminal ouvert pendant l’utilisation. Pour arrêter les serveurs : **Ctrl+C**.

Pages utiles :

- Panneau de contrôle : <http://localhost:5173/control-panel>
- Contrôle des overlays : <http://localhost:5173/stream/control-overlay-display>
- Overlay vide à ouvrir dans OBS ou un autre onglet : <http://localhost:5173/stream/obs/blank>

Seuls les écrans ouverts sur `/stream/obs/…` apparaissent dans le contrôle des overlays.

## Lancements suivants

Ouvrir un terminal dans le dossier du projet et exécuter `pnpm dev`.
Après une mise à jour des sources, relancer `pnpm install` avant `pnpm dev`.

Les matchs sont enregistrés dans `packages/back-end/matches/` et les dossiers nécessaires sont
créés automatiquement. Pour transférer les matchs existants, copier aussi ce dossier sur le nouveau poste.

Si un serveur ne démarre pas, vérifier que les ports 3000 et 5173 sont libres et lire l’erreur dans le terminal.
