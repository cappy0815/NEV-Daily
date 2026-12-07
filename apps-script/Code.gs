/**
 * NEV Daily – Geschäftsstelle (GS)
 * Google Apps Script für das Sheet "NEV Trainingsplan" (im Sheet oder eigenständig).
 *
 * Nimmt von gs.html (GitHub Pages) Einträge entgegen, löscht sie und liefert
 * die Liste. Das Passwort wird HIER geprüft (bei Google), nicht im Browser.
 * Es steht nicht im Code, sondern in den Script-Eigenschaften:
 *   Projekteinstellungen (Zahnrad) → Script-Eigenschaften → GS_PASSWORT
 *
 * Blatt "Geschäftsstelle", Spalten: ID | Datum | von | bis | Initialen | eingetragen am
 *   Datum TT.MM.JJJJ, Zeiten HH:MM (Neusser Ortszeit), alles als Text.
 */

const GS_SHEET = 'Geschäftsstelle';
// ID des Trainingsplans – so läuft das Script im Sheet (Erweiterungen → Apps Script)
// und genauso als eigenständiges Projekt auf script.google.com.
const SHEET_ID = '1s2QkXiJff1gNqS_ZArzkhFCoRYuKUIdJaWfZAs79Y10';
const TZ = 'Europe/Berlin';

function doGet() {
  return out_({ ok: true, info: 'NEV Daily GS – bereit' });
}

function doPost(e) {
  let req;
  try {
    req = JSON.parse(e.postData.contents);
  } catch (err) {
    return out_({ ok: false, error: 'Ungültige Anfrage' });
  }

  const pw = PropertiesService.getScriptProperties().getProperty('GS_PASSWORT');
  if (!pw) return out_({ ok: false, error: 'Im Script ist kein Passwort hinterlegt (GS_PASSWORT).' });
  if (req.pw !== pw) {
    Utilities.sleep(1000); // bremst Durchprobieren
    return out_({ ok: false, error: 'Passwort falsch' });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = SpreadsheetApp.openById(SHEET_ID).getSheetByName(GS_SHEET);
    if (!sh) return out_({ ok: false, error: 'Blatt "' + GS_SHEET + '" fehlt' });

    if (req.action === 'add') {
      const err = validate_(req);
      if (err) return out_({ ok: false, error: err });
      const row = sh.getLastRow() + 1;
      const id = Utilities.getUuid().slice(0, 8);
      const now = Utilities.formatDate(new Date(), TZ, 'dd.MM.yyyy HH:mm');
      const cells = sh.getRange(row, 1, 1, 6);
      cells.setNumberFormat('@'); // Text, damit nichts in Datum/Zahl umgewandelt wird
      cells.setValues([[id, req.datum, req.von, req.bis, req.ini.toUpperCase(), now]]);
    } else if (req.action === 'delete') {
      const ids = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 1).getDisplayValues();
      let found = false;
      for (let i = ids.length - 1; i >= 1; i--) {
        if (ids[i][0] === String(req.id)) { sh.deleteRow(i + 1); found = true; }
      }
      if (!found) return out_({ ok: false, error: 'Eintrag nicht gefunden (schon gelöscht?)', entries: list_(sh) });
    } else if (req.action !== 'list') {
      return out_({ ok: false, error: 'Unbekannte Aktion' });
    }
    return out_({ ok: true, entries: list_(sh) });
  } finally {
    lock.releaseLock();
  }
}

/* Einträge ab heute (Neuss), sortiert */
function list_(sh) {
  const n = sh.getLastRow();
  if (n < 2) return [];
  const today = Utilities.formatDate(new Date(), TZ, 'yyyyMMdd');
  const key = d => d.slice(6, 10) + d.slice(3, 5) + d.slice(0, 2);
  return sh.getRange(2, 1, n - 1, 6).getDisplayValues()
    .filter(r => r[0] && /^\d{2}\.\d{2}\.\d{4}$/.test(r[1]) && key(r[1]) >= today)
    .map(r => ({ id: r[0], datum: r[1], von: r[2], bis: r[3], ini: r[4] }))
    .sort((a, b) => (key(a.datum) + a.von).localeCompare(key(b.datum) + b.von));
}

function validate_(r) {
  if (!/^\d{2}\.\d{2}\.\d{4}$/.test(r.datum || '')) return 'Datum fehlt oder ist ungültig';
  if (!/^\d{2}:\d{2}$/.test(r.von || '') || !/^\d{2}:\d{2}$/.test(r.bis || '')) return 'Uhrzeit fehlt oder ist ungültig';
  if (r.bis <= r.von) return '"bis" muss nach "von" liegen';
  if (!/^[A-Za-zÄÖÜäöüß]{1,4}$/.test(r.ini || '')) return 'Initialen: 1 bis 4 Buchstaben';
  return '';
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
