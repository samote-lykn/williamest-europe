const V = "https://www.gstatic.com/firebasejs/11.0.2";
let p;
/** Carica Firebase solo dove serve (messaggi e pannello). */
export const firebase = (config, conAuth) => (p ||= (async () => {
  const [{ initializeApp }, fs, au] = await Promise.all([import(/* @vite-ignore */ `${V}/firebase-app.js`), import(/* @vite-ignore */ `${V}/firebase-firestore.js`), conAuth && import(/* @vite-ignore */ `${V}/firebase-auth.js`)]);
  const app = initializeApp(config);
  const db = fs.getFirestore(app), auth = au && au.getAuth(app);
  if (config.emulatore) { fs.connectFirestoreEmulator(db, "127.0.0.1", 8080); if (auth) au.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true }); }
  return { fs, au, db, auth };
})());
