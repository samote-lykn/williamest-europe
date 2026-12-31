const V = "https://www.gstatic.com/firebasejs/11.0.2";
let p;
/** Loads Firebase only where needed (messages and panel). */
export const firebase = (config, withAuth) => (p ||= (async () => {
  const [{ initializeApp }, fs, au] = await Promise.all([import(/* @vite-ignore */ `${V}/firebase-app.js`), import(/* @vite-ignore */ `${V}/firebase-firestore.js`), withAuth && import(/* @vite-ignore */ `${V}/firebase-auth.js`)]);
  const app = initializeApp(config);
  const db = fs.getFirestore(app), auth = au && au.getAuth(app);
  if (config.emulator) { fs.connectFirestoreEmulator(db, "127.0.0.1", 8080); if (auth) au.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true }); }
  return { fs, au, db, auth };
})());
