# Suivi Nageur – PWA (U14 / U15)

PWA (installable) pour le suivi quotidien **RPE / Charge / Bien‑être** avec **sélecteur d’équipe U14/U15**, **mode hors‑ligne**, synchronisation automatique, export CSV, et backend **Google Sheets**.

## Déploiement
1) Crée un **Google Sheets** → Extensions → **Apps Script** → colle `Code.gs` → Enregistre.  
2) Déploie **Application Web** : Exécuter en tant que **toi**, Accès **Tout le monde** → **Déployer** → copie l’URL.  
3) Ouvre `script.js` et remplace `YOUR_WEB_APP_URL_HERE` par cette URL (variable `WEB_APP_URL`).  
4) Mets tous les fichiers sur un hébergement statique (ou ouvre `index.html` en local).  
5) Pour installation PWA : ouvre depuis Chrome/Edge/Firefox mobile → « Ajouter à l’écran d’accueil ».

## Fichiers
- `index.html` – Formulaire (U14/U15), bouton **Installer l’app**.  
- `styles.css` – Design sombre moderne.  
- `script.js` – Logique, offline queue, export CSV, synchro.  
- `manifest.webmanifest` – Métadonnées PWA.  
- `icons/icon-192.png`, `icons/icon-512.png` – Icônes.  
- `sw.js` – Service Worker (cache app‑shell).  
- `Code.gs` – Backend Google Apps Script (inclut le champ **Équipe**).

## Données envoyées
- Nom, **Équipe (U14/U15)**, Date, Type, Durée, RPE, Charge, Sommeil, Fatigue, Courbatures, Stress, Humeur, Score bien‑être, Douleurs, Commentaires.

## Astuces
- L’app fonctionne **hors‑ligne** : les entrées sont stockées puis envoyées automatiquement quand le réseau revient.  
- Tu peux forcer un email coach en mettant l’adresse dans `COACH_EMAIL` (`script.js`) ou dans `CONFIG.COACH_EMAIL` (`Code.gs`).  
- Pour ajouter des **groupes supplémentaires** (U16, U17…), il suffit d’ajouter des `<option>` dans `<select id="team">` + aucune modif backend (champ libre).

Bon suivi ✌️
