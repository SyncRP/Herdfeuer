// Wiederkehrende Abläufe der Online-Tests: Meister gründet Party, Spieler tritt bei, Reiter wechseln.
import { admin } from './hilfe.mjs';
import { warteBis } from './browser.mjs';

/** Meister legt ein E-Mail-Konto an und gründet über den Einrichtungs-Assistenten eine Party. Gibt den Code zurück. */
export async function meisterGruendet(app, M, { email = 'meister@test.de', gruppe = 'Emulator-Runde' } = {}) {
  const p = M.page;
  await p.goto(app.url);
  await p.getByText('Als Meister').click();
  await p.getByText('Mit E-Mail anmelden').click();
  await p.getByText('Neues Konto', { exact: true }).click();
  await p.getByPlaceholder('z. B. Tom').fill('Meisterin Test');
  await p.locator('input[type=email]').fill(email);
  await p.locator('input[type=password]').fill('geheim123');
  await p.getByRole('button', { name: 'Konto anlegen' }).click();
  await p.keyboard.press('Escape');
  await p.getByText('Angemeldet als').waitFor();
  await p.getByRole('button', { name: 'Weiter', exact: true }).click();
  await p.getByPlaceholder('z. B. Die Borbarad-Runde').fill(gruppe);
  await p.getByRole('button', { name: 'Party gründen', exact: true }).click();
  await p.getByText('4. Spieler einladen').waitFor();
  const code = await p.evaluate(() => JSON.parse(localStorage.getItem('dsa41.party'))?.code);
  await warteBis(() => admin('GET', `parties/${code}/info/meisterUid`), 'Party auf dem Server');
  return code;
}

/** Spieler legt einen Testhelden an und tritt der Party bei. Gibt die Helden-ID zurück. */
export async function spielerTrittBei(app, S, code, held = {}) {
  const p = S.page;
  await p.goto(app.url);
  await p.getByText('Als Spieler').click();
  await p.getByText('Neu erschaffen (Assistent)').click();
  await p.waitForTimeout(400);
  await p.evaluate((h) => {
    const l = JSON.parse(localStorage.getItem('dsa41.helden.v1'));
    Object.assign(l[0], { name: 'Alrik Testmann', rasse: 'Mittelländer', kultur: 'Mittelreich', profession: 'Standard-Krieger', ...h });
    l[0].ers = { ...(l[0].ers ?? {}), fertig: true };
    l[0].talente = { ...(l[0].talente ?? {}), Sinnenschärfe: { taw: 5 } };
    localStorage.setItem('dsa41.helden.v1', JSON.stringify(l));
  }, held);
  await p.reload();
  await p.getByText('Mehr', { exact: true }).click();
  await p.getByText('Party beitreten oder gründen').first().click();
  await p.getByPlaceholder('z. B. K7MQ2RXA').fill(code);
  await p.getByRole('button', { name: 'Beitreten', exact: true }).click();
  const mitglieder = await warteBis(
    () => admin('GET', `parties/${code}/mitglieder`).then((m) => m && Object.keys(m).length && m),
    'Mitglied auf dem Server',
  );
  return Object.keys(mitglieder)[0];
}

/** Öffnet einen Reiter am Spieltisch (Kampf, Karte, Meister, …). */
export async function reiter(g, name) {
  const p = g.page;
  // ein Tipp an derselben Stelle direkt nach „Fertig“ gilt als Doppeltipp (1.157.1)
  await p.waitForTimeout(460);
  // Meister am Handy (seit 1.141): vier Bereiche in der unteren Leiste, der Rest unter „Mehr“
  if (await p.getByRole('navigation', { name: 'Meister-Bereiche' }).isVisible()) {
    const unten = p.getByRole('navigation', { name: 'Meister-Bereiche' }).getByRole('button', { name, exact: true });
    if (await unten.count()) return unten.click();
    await p.getByRole('button', { name: 'Mehr', exact: true }).click();
    return p.locator('.schublade .sb-item', { hasText: name }).first().click();
  }
  if (!(await p.locator('.tisch-reiter').isVisible())) await p.getByText('Spieltisch', { exact: true }).last().click();
  await p.locator('.tisch-reiter').getByText(name, { exact: true }).click();
}
