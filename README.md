# WilliamEst Europe

Unofficial fan site by @williamest_europe, in English (`/`) and Italian (`/it/`). Design: Wesley's descent, one metre = one day.

- **Fan project activities:** written from the `/admin/` panel (without Firebase, in `src/lib/data.js`). The home and Fan project pages update by themselves.
- **Gifts, fundraiser and expenses:** also from the panel (without Firebase: `GIFTS`, `FUNDRAISER`, `EXPENSES`). Totals are worked out automatically; a wrong amount stops the publishing. Don't write donors' names, and cover personal data on receipts.
- **Texts:** `src/lib/texts.js`. **Colours and design:** `src/styles/site.css`.
- **Try it:** `npm install`, then `npm run dev` and http://localhost:4322/williamest-europe/. Here you see example activities and messages: they never go online.
- **Check it:** `npm test` and `npm run build`.
- **Language:** code, comments and commits are in English. Italian is only for the texts people read.

The event belongs to JIB, the fan project belongs to the fans: the two always stay separate.

## Wesley's game (`/game/`)
- Rules, prices and timings: `src/lib/game.js` (tested by `game.test.mjs`). Lines: `src/lib/gameTexts.js`. 3D items and food: `src/scripts/game/items.js`.
- To try it without touching your progress: `npm run dev` and `/it/game/?test`.
- Progress stays in the player's browser. The Rome gift opens from 16 January 2027.
- If you change Wesley in Blender: export `wesley/3d/wesley.glb`, then rebuild the light model with `tools/slim-wesley.mjs` (instructions at the top of the file).

## Publishing (GitHub for the site, Firebase for the data)
The site is published on every push, by hand (Actions → Publish the site → Run workflow) and hourly, but only if the panel has saved something.

### Firebase
1. https://console.firebase.google.com → new project, Spark plan (free).
2. Firestore Database → Create database → production mode → `eur3`.
3. Authentication → Email/Password → Enable. In Users add one user for each person who uses the panel and copy the UIDs. In Settings → User actions turn off "Enable create (sign-up)".
4. `npm run rules -- UID UID` (all the UIDs together, separated by a space), then paste into Firestore → Rules → Publish.
5. Firestore → Indexes → Composite: collection `messages`, `approved` ascending, `createdAt` descending, Collection scope.
6. Project settings → Your apps → Web: copy `firebaseConfig`.

### GitHub
1. Public repository; address and name in `src/lib/data.js` (`url`, `base`, `repo`).
2. Settings → Pages → Source: GitHub Actions.
3. Settings → Secrets and variables → Actions → Variables: `PUBLIC_FIREBASE_CONFIG` with the `firebaseConfig` object. It isn't a secret: the rules protect the data.

Without Firebase the site is still published, without the Westies section and without the panel.

## Panel (`/admin/`)
It works like LYKN Italia's: dashboard, tables with filters and selection, confirmation before every action, bottom menu on phones. Messages to approve (they appear at once), activities, gifts, fundraiser and expenses (online within an hour or with "Pubblica ora"). After the first save from the panel, the lists in `src/lib/data.js` are no longer used.
