// Gemeinsame Hilfen für die Online-Tests (laufen nur innerhalb von starten.mjs mit Emulator).
export const PROJEKT = 'demo-herdfeuer';
// Die Regeln aus firebase.json gelten im Emulator für die Standard-Datenbank des Projekts
export const NS = `${PROJEKT}-default-rtdb`;
export const DB = 'http://127.0.0.1:9000';
export const AUTH = 'http://127.0.0.1:9099';
const KEY = 'demo-key';

// Konfiguration, wie die App sie in localStorage (dsa41.firebase) speichert – zeigt auf den Emulator
export const APP_KONFIG = {
  apiKey: KEY,
  authDomain: `${PROJEKT}.firebaseapp.com`,
  projectId: PROJEKT,
  databaseURL: `${DB}/?ns=${NS}`,
  emulatorAuth: AUTH,
};

async function idt(pfad, body) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/${pfad}?key=${KEY}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ returnSecureToken: true, ...body }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`Auth-Emulator: ${JSON.stringify(j.error ?? j)}`);
  return j;
}

/** Legt ein Konto im Auth-Emulator an; ohne E-Mail anonym. Gibt { uid, token } zurück. */
export async function konto(email, passwort = 'geheim123') {
  const j = await idt('accounts:signUp', email ? { email, password: passwort } : {});
  return { uid: j.localId, token: j.idToken, email };
}

/** Datenbankzugriff über REST, wie die App ihn nutzt. Gibt { ok, status, daten } zurück. */
export async function db(methode, pfad, wer, daten) {
  const q = new URLSearchParams({ ns: NS });
  if (wer) q.set('auth', wer.token);
  const r = await fetch(`${DB}/${pfad.replace(/^\/+/, '')}.json?${q}`, {
    method: methode,
    body: daten === undefined ? undefined : JSON.stringify(daten),
  });
  const text = await r.text();
  let j = null;
  try { j = JSON.parse(text); } catch {}
  return { ok: r.ok, status: r.status, daten: j };
}

/** Schreibt ohne Regeln (Admin), z. B. um einen Ausgangszustand herzustellen. */
export async function admin(methode, pfad, daten) {
  const r = await fetch(`${DB}/${pfad.replace(/^\/+/, '')}.json?ns=${NS}`, {
    method: methode,
    headers: { authorization: 'Bearer owner' },
    body: daten === undefined ? undefined : JSON.stringify(daten),
  });
  if (!r.ok) throw new Error(`Admin ${methode} ${pfad}: ${r.status} ${await r.text()}`);
  return r.status === 204 ? null : r.json();
}

/** Leert Datenbank und Konten zwischen Testdateien. */
export async function leeren() {
  await admin('DELETE', '');
  await fetch(`${AUTH}/emulator/v1/projects/${PROJEKT}/accounts`, { method: 'DELETE' });
}

export const erlaubt = async (p) => (await p).ok;

/** uid des Kontos mit dieser E-Mail im Auth-Emulator (oder undefined). */
export async function kontoUid(email) {
  const r = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJEKT}/accounts:query`, {
    method: 'POST',
    headers: { authorization: 'Bearer owner', 'content-type': 'application/json' },
    body: '{}',
  });
  return (await r.json()).userInfo?.find((u) => u.email === email)?.localId;
}
