// Prüft die Firebase-Regeln (FIREBASE_REGELN) im Emulator: Wer darf was in einer Party?
// Rollen: Meister (legt die Party an), Spieler (Mitglied), Fremder (angemeldet, kein Mitglied), Gast (nicht angemeldet).
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { konto, db, leeren, erlaubt } from './hilfe.mjs';

const C = 'TEST01';
const P = (p = '') => `parties/${C}${p ? '/' + p : ''}`;
let meister, spieler, spieler2, fremder;

before(async () => {
  await leeren();
  meister = await konto('meister@test.de');
  spieler = await konto(); // Spieler sind oft anonym angemeldet
  spieler2 = await konto('spieler2@test.de');
  fremder = await konto('fremder@test.de');
  // Ausgangszustand so aufbauen, wie die App es tut – über die Regeln, nicht als Admin
  assert.ok(await erlaubt(db('PUT', P('info'), meister, { name: 'Testrunde', meisterUid: meister.uid })), 'Meister legt Party an');
  assert.ok(await erlaubt(db('PUT', P('mitglieder/h1'), spieler, { uid: spieler.uid, name: 'Alrik' })), 'Spieler tritt bei');
  assert.ok(await erlaubt(db('PUT', P('mitglieder/h2'), spieler2, { uid: spieler2.uid, name: 'Kervo' })), 'Spieler 2 tritt bei');
});

test('Lesen: nur angemeldete Nutzer', async () => {
  assert.equal((await db('GET', P(), null)).status, 401, 'Gast darf nicht lesen');
  assert.ok(await erlaubt(db('GET', P(), spieler)));
  assert.ok(await erlaubt(db('GET', P(), fremder)), 'Wer den Code kennt und angemeldet ist, darf lesen (Beitritt)');
});

test('Party-Info: nur der Meister ändert sie', async () => {
  assert.ok(await erlaubt(db('PATCH', P('info'), meister, { name: 'Neuer Name' })));
  assert.ok(!(await erlaubt(db('PATCH', P('info'), spieler, { name: 'Gekapert' }))), 'Spieler');
  assert.ok(!(await erlaubt(db('PUT', P('info'), fremder, { name: 'X', meisterUid: fremder.uid }))), 'Fremder übernimmt nicht');
});

test('Optionale Regeln: nur der Meister', async () => {
  assert.ok(await erlaubt(db('PUT', P('regeln'), meister, { doppel1: true })));
  assert.ok(!(await erlaubt(db('PUT', P('regeln'), spieler, { doppel1: false }))));
});

test('Mitglieder: eigener Eintrag ja, fremder nein', async () => {
  assert.ok(await erlaubt(db('PATCH', P('mitglieder/h1'), spieler, { lep: 20 })), 'eigenen Helden aktualisieren');
  assert.ok(!(await erlaubt(db('PATCH', P('mitglieder/h2'), spieler, { lep: 1 }))), 'fremden Helden ändern');
  assert.ok(!(await erlaubt(db('PUT', P('mitglieder/h9'), spieler, { uid: spieler2.uid }))), 'Eintrag unter fremder uid anlegen');
  assert.ok(!(await erlaubt(db('PATCH', P('mitglieder/h2'), meister, { lep: 1 }))), 'Meister ändert keine Heldenwerte direkt (geht über Aktionen)');
  assert.ok(await erlaubt(db('PUT', P('mitglieder/h3'), fremder, { uid: fremder.uid, name: 'Neu' })), 'Neuer Spieler tritt bei');
  assert.ok(await erlaubt(db('DELETE', P('mitglieder/h3'), fremder)), 'und kann wieder austreten');
  assert.ok(await erlaubt(db('PUT', P('mitglieder/h3'), fremder, { uid: fremder.uid, name: 'Neu' })));
  assert.ok(await erlaubt(db('DELETE', P('mitglieder/h3'), meister)), 'Meister entfernt einen Spieler');
});

test('Belohnungen: Meister vergibt, Spieler quittiert nur die eigene', async () => {
  assert.ok(await erlaubt(db('PUT', P('belohnungen/h1'), meister, { ap: 50 })));
  assert.ok(await erlaubt(db('DELETE', P('belohnungen/h1'), spieler)), 'eigene abholen');
  assert.ok(await erlaubt(db('PUT', P('belohnungen/h2'), meister, { ap: 50 })));
  assert.ok(!(await erlaubt(db('PUT', P('belohnungen/h2'), spieler, { ap: 999 }))), 'fremde Belohnung ändern');
  assert.ok(!(await erlaubt(db('PUT', P('belohnungen/h1'), spieler2, { ap: 999 }))), 'sich selbst über fremden Eintrag nichts geben');
});

test('Verlauf: Meister schreibt, Empfänger darf seinen Eintrag ändern', async () => {
  assert.ok(await erlaubt(db('PUT', P('verlauf/v1'), meister, { an: 'h1', ap: 50 })));
  assert.ok(await erlaubt(db('PATCH', P('verlauf/v1'), spieler, { gesehen: true })));
  assert.ok(!(await erlaubt(db('PATCH', P('verlauf/v1'), spieler2, { gesehen: true }))));
  assert.ok(!(await erlaubt(db('PUT', P('verlauf/v2'), spieler, { an: 'h1', ap: 500 }))), 'Spieler legt sich keine Belohnung an');
});

test('Würfe: nur mit eigener uid, fremde nicht überschreiben', async () => {
  assert.ok(await erlaubt(db('PUT', P('wuerfe/w1'), spieler, { uid: spieler.uid, text: 'KL 12' })));
  assert.ok(!(await erlaubt(db('PUT', P('wuerfe/w2'), spieler, { uid: spieler2.uid, text: 'gefälscht' }))));
  assert.ok(!(await erlaubt(db('PUT', P('wuerfe/w1'), spieler2, { uid: spieler2.uid, text: 'überschrieben' }))));
  assert.ok(await erlaubt(db('DELETE', P('wuerfe/w1'), meister)), 'Meister räumt auf');
});

test('Verdeckte Würfe: Spieler schreibt, nur der Meister liest', async () => {
  assert.ok(await erlaubt(db('PUT', `verdeckt/${C}/w1`, spieler, { uid: spieler.uid, ergebnis: 3 })));
  assert.ok(!(await erlaubt(db('GET', `verdeckt/${C}`, spieler))), 'Spieler liest nicht');
  assert.ok(!(await erlaubt(db('GET', `verdeckt/${C}`, spieler2))), 'Mitspieler liest nicht');
  const m = await db('GET', `verdeckt/${C}`, meister);
  assert.ok(m.ok);
  assert.equal(m.daten.w1.ergebnis, 3);
  assert.ok(!(await erlaubt(db('PUT', `verdeckt/${C}/w1`, spieler, { uid: spieler.uid, ergebnis: 20 }))), 'nachträglich ändern');
});

test('Meister-Bereiche: Bilder, Karte, Kampf, Anfragen', async () => {
  for (const [pfad, wert] of [['bilder/b1', { url: 'x' }], ['karte', { bild: 'x' }], ['kampf', { kr: 1 }], ['anfragen/a1', { talent: 'Sinnesschärfe' }]]) {
    assert.ok(!(await erlaubt(db('PUT', P(pfad), spieler, wert))), `Spieler: ${pfad}`);
    assert.ok(await erlaubt(db('PUT', P(pfad), meister, wert)), `Meister: ${pfad}`);
  }
});

test('Kampf: nur wer dran ist, darf weitergeben', async () => {
  assert.ok(await erlaubt(db('PUT', P('kampf'), meister, { kr: 1, dran: 'h1' })));
  assert.ok(!(await erlaubt(db('PUT', P('kampf/dran'), spieler2, 'h2'))), 'Spieler 2 ist nicht dran');
  assert.ok(await erlaubt(db('PUT', P('kampf/dran'), spieler, 'h2')), 'Spieler 1 gibt weiter');
  assert.ok(!(await erlaubt(db('PUT', P('kampf/kr'), spieler, 2))), 'Spieler 1 ist nicht mehr dran');
  assert.ok(await erlaubt(db('PUT', P('kampf/kr'), spieler2, 2)), 'Spieler 2 beendet die KR');
});

test('Probe anfordern: Antwort nur für den eigenen Helden', async () => {
  assert.ok(await erlaubt(db('PUT', P('anfragen/a1/antworten/h1'), spieler, { tap: 4 })));
  assert.ok(!(await erlaubt(db('PUT', P('anfragen/a1/antworten/h2'), spieler, { tap: 4 }))));
});

test('Aktionen, Karten-Marker und Pings: eigener Held', async () => {
  for (const b of ['aktionen', 'kartemarker', 'kartepings']) {
    assert.ok(await erlaubt(db('PUT', P(`${b}/h1`), spieler, { x: 1 })), `${b} eigen`);
    assert.ok(!(await erlaubt(db('PUT', P(`${b}/h2`), spieler, { x: 1 }))), `${b} fremd`);
  }
  assert.ok(await erlaubt(db('PUT', P('begleitermarker/h1/b1'), spieler, { x: 1 })));
  assert.ok(!(await erlaubt(db('PUT', P('begleitermarker/h2/b1'), spieler, { x: 1 }))));
  assert.ok(await erlaubt(db('PUT', P('bildmarken/b1/h1'), spieler, { x: 1 })));
  assert.ok(!(await erlaubt(db('PUT', P('bildmarken/b1/h2'), spieler, { x: 1 }))));
});

test('Hilfe direkt an Mitspieler: nur neue Hilfe, nur im eigenen Namen', async () => {
  const hilfe = { art: 'hilfeAn', von: 'Alrik', vonId: 'h1', name: 'Balsam', lep: 5, t: 1 };
  assert.ok(await erlaubt(db('PUT', P('aktionen/h2/x1'), spieler, hilfe)), 'an den Mitspieler');
  assert.ok(!(await erlaubt(db('PUT', P('aktionen/h2/x1'), spieler, { ...hilfe, lep: 9 }))), 'nicht überschreiben');
  assert.ok(!(await erlaubt(db('DELETE', P('aktionen/h2/x1'), spieler))), 'nicht löschen');
  assert.ok(!(await erlaubt(db('PUT', P('aktionen/h2/x2'), spieler, { ...hilfe, vonId: 'h2' }))), 'nicht im fremden Namen');
  assert.ok(!(await erlaubt(db('PUT', P('aktionen/h2/x3'), spieler, { ...hilfe, vonId: null }))), 'nicht ohne Namen');
  assert.ok(!(await erlaubt(db('PUT', P('aktionen/h2/x4'), spieler, { ...hilfe, art: 'schaden', tp: 20 }))), 'kein Schaden');
  assert.ok(!(await erlaubt(db('PUT', P('aktionen/h2/x5'), fremder, hilfe))), 'kein Fremder');
  assert.ok(!(await erlaubt(db('PUT', P('aktionen/gibtsnicht/x6'), spieler, hilfe))), 'nur an Mitglieder');
  assert.ok(await erlaubt(db('DELETE', P('aktionen/h2/x1'), spieler2)), 'der Empfänger räumt auf');
});

test('Online-Speicher: jeder nur seinen eigenen Bereich', async () => {
  assert.ok(await erlaubt(db('PUT', `users/${spieler2.uid}/helden/h2`, spieler2, { name: 'Kervo' })));
  assert.ok((await db('GET', `users/${spieler2.uid}/helden/h2`, spieler2)).daten.name === 'Kervo');
  assert.ok(!(await erlaubt(db('GET', `users/${spieler2.uid}`, spieler))), 'fremde Helden lesen');
  assert.ok(!(await erlaubt(db('PUT', `users/${spieler2.uid}/helden/h2`, meister, { name: 'weg' }))), 'fremde Helden ändern');
  assert.ok(!(await erlaubt(db('GET', 'users', meister))), 'Liste aller Nutzer');
});

test('Party ohne Meisterschlüssel: niemand übernimmt sie', async () => {
  // Fehler bis 1.83: Ohne Schlüssel galt „leer === leer“, jeder Angemeldete konnte Meister werden
  assert.ok(!(await erlaubt(db('PATCH', P('info'), spieler, { meisterUid: spieler.uid }))), 'Spieler');
  assert.ok(!(await erlaubt(db('PATCH', P('info'), fremder, { meisterUid: fremder.uid }))), 'Fremder');
  assert.equal((await db('GET', P('info/meisterUid'), meister)).daten, meister.uid);
});

test('Meisterwechsel nur mit richtigem Schlüssel', async () => {
  assert.ok(await erlaubt(db('PUT', `meisterschluessel/${C}`, meister, 'geheim-42')));
  assert.ok(!(await erlaubt(db('PUT', `meisterschluessel/${C}`, meister, 'neu'))), 'Schlüssel nicht überschreibbar');
  assert.ok(!(await erlaubt(db('GET', `meisterschluessel/${C}`, spieler))), 'Schlüssel nicht lesbar');
  assert.ok(!(await erlaubt(db('PUT', `meisterwechsel/${C}/${spieler2.uid}`, spieler2, 'falsch'))), 'falscher Schlüssel');
  assert.ok(!(await erlaubt(db('PUT', P('info/meisterUid'), spieler2, spieler2.uid))), 'ohne Schlüssel keine Übernahme');
  assert.ok(await erlaubt(db('PUT', `meisterwechsel/${C}/${spieler2.uid}`, spieler2, 'geheim-42')));
  assert.ok(await erlaubt(db('PATCH', P('info'), spieler2, { meisterUid: spieler2.uid })), 'mit Schlüssel übernimmt Spieler 2');
  assert.ok(await erlaubt(db('PUT', P('regeln'), spieler2, { doppel1: true })), 'neuer Meister hat Meisterrechte');
  assert.ok(!(await erlaubt(db('PUT', P('regeln'), meister, { doppel1: false }))), 'alter Meister nicht mehr');
});
