# WilliamEst Europe

Fan site non ufficiale di @williamest_europe, in inglese (`/`) e italiano (`/it/`). Grafica: l'immersione di Wesley, un metro = un giorno.

- **Attività del fanproject:** si scrivono dal pannello `/admin/` (senza Firebase, in `src/lib/dati.js`). Home e pagina Fanproject si aggiornano da sole.
- **Regali, raccolta fondi e spese:** sempre dal pannello (senza Firebase: `REGALI`, `RACCOLTA`, `SPESE`). I totali si calcolano da soli; un importo scritto male blocca la pubblicazione. Non scrivere i nomi di chi dona e copri i dati personali sugli scontrini.
- **Testi:** `src/lib/testi.js`. **Colori e grafica:** `src/styles/mare.css`.
- **Provare:** `npm install`, poi `npm run dev` e http://localhost:4322/williamest-europe/. Qui si vedono attività e messaggi di esempio: online non finiscono mai.
- **Controllare:** `npm test` e `npm run build`.

L'evento è di JIB, il fanproject è dei fan: le due cose restano sempre distinte.

## Il gioco di Wesley (`/gioco/`)
- Regole, prezzi e tempi: `src/lib/vasca.js` (provati da `vasca.test.mjs`). Frasi: `src/lib/testiVasca.js`. Oggetti e cibi in 3D: `src/scripts/vasca/oggetti.js`.
- Per provare senza toccare i tuoi progressi: `npm run dev` e `/it/gioco/?prova`.
- I progressi restano nel browser di chi gioca. Il regalo di Roma si apre dal 16 gennaio 2027.
- Se cambi Wesley in Blender: esporta `wesley/3d/wesley.glb`, poi rifai il modello leggero con `strumenti/alleggerisci-wesley.mjs` (istruzioni in cima al file).

## Pubblicare (GitHub per il sito, Firebase per i dati)
Il sito si pubblica a ogni push, a mano (Actions → Pubblica il sito → Run workflow) e ogni ora, ma solo se dal pannello è stato salvato qualcosa.

### Firebase
1. https://console.firebase.google.com → nuovo progetto, piano Spark (gratuito).
2. Firestore Database → Crea database → modalità produzione → `eur3`.
3. Authentication → Email/Password → Abilita. In Users aggiungi un utente per ogni persona che usa il pannello e copia gli UID. In Settings → User actions togli "Enable create (sign-up)".
4. `npm run regole -- UID UID` (tutti gli UID insieme, separati da uno spazio), poi incolla in Firestore → Regole → Pubblica.
5. Firestore → Indici → Composito: raccolta `messages`, `approved` crescente, `createdAt` decrescente, ambito Raccolta.
6. Impostazioni progetto → Le tue app → Web: copia `firebaseConfig`.

### GitHub
1. Repository pubblico; indirizzo e nome in `src/lib/dati.js` (`url`, `base`, `repo`).
2. Settings → Pages → Source: GitHub Actions.
3. Settings → Secrets and variables → Actions → Variables: `PUBLIC_FIREBASE_CONFIG` con l'oggetto `firebaseConfig`. Non è un segreto: i dati li proteggono le regole.

Senza Firebase il sito si pubblica lo stesso, senza la sezione Westies e senza pannello.

## Pannello (`/admin/`)
Funziona come quello di LYKN Italia: dashboard, tabelle con filtri e selezione, conferma prima di ogni azione, menu in basso su telefono. Messaggi da approvare (compaiono subito), attività, regali, raccolta fondi e spese (online entro un'ora o con "Pubblica ora"). Dopo il primo salvataggio dal pannello, le liste di `src/lib/dati.js` non si usano più.
