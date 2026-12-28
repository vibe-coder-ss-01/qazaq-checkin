// Qazaq House · Кіру тексеру — ортақ база (Google Sheets + Apps Script)
// Орнату: Google Sheets → Extensions → Apps Script → осы кодты қойыңыз → Deploy → New deployment →
// Type: Web app, Execute as: Me, Who has access: Anyone → Deploy → Web app URL-ді көшіріңіз.

const KEY = 'ӨЗГЕРТІҢІЗ';           // волонтерлер сайтқа енгізетін код (қаласаңыз өзгертіңіз)
const SHEET = 'Tickets';
const HEAD = ['Билет', 'Аты-жөні', 'Адам саны', 'Келді', 'Уақыты', 'Волонтер'];
// Қонақтар тізімі: Google кестесіне тікелей енгізіледі (Билет, Аты-жөні, Адам саны).
const SEED = [];

function sheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(HEAD);
    sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold');
    sh.setFrozenRows(1);
    if (SEED.length) sh.getRange(2, 1, SEED.length, 6).setValues(SEED.map((n, i) => [i + 1, n, 1, false, '', '']));
    sh.getRange('D:D').insertCheckboxes();
  }
  return sh;
}

function rows_() {
  const sh = sheet_();
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, 6).getValues().map((r, i) => ({
    row: i + 2, num: Number(r[0]), name: String(r[1]), guests: Number(r[2]) || 1,
    arrived: r[3] === true, at: r[4] ? new Date(r[4]).getTime() : null, by: String(r[5] || '')
  })).filter((t) => t.num);
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
const pub_ = (t) => ({ num: t.num, name: t.name, guests: t.guests, arrived: t.arrived, at: t.at, by: t.by });

function doGet(e) {
  if ((e.parameter.key || '') !== KEY) return out_({ ok: false, err: 'key' });
  return out_({ ok: true, tickets: rows_().map(pub_), now: Date.now() });
}

function doPost(e) {
  let b = {};
  try { b = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, err: 'bad' }); }
  if (b.key !== KEY) return out_({ ok: false, err: 'key' });
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = sheet_();
    const all = rows_();
    if (b.a === 'add') {
      const num = all.reduce((m, t) => Math.max(m, t.num), 0) + 1;
      const name = String(b.name || '').slice(0, 80).trim();
      if (!name) return out_({ ok: false, err: 'name' });
      const g = Math.max(1, Math.min(20, Number(b.guests) || 1));
      sh.appendRow([num, name, g, false, '', '']);
      sh.getRange(sh.getLastRow(), 4).insertCheckboxes();
      return out_({ ok: true, result: 'added', ticket: { num, name, guests: g, arrived: false, at: null, by: '' } });
    }
    const t = all.find((x) => x.num === Number(b.num));
    if (!t) return out_({ ok: true, result: 'notfound' });
    if (b.a === 'checkin') {
      if (t.arrived) return out_({ ok: true, result: 'already', ticket: pub_(t) });
      const now = new Date();
      sh.getRange(t.row, 4, 1, 3).setValues([[true, now, String(b.by || '').slice(0, 40)]]);
      t.arrived = true; t.at = now.getTime(); t.by = String(b.by || '');
      return out_({ ok: true, result: 'ok', ticket: pub_(t) });
    }
    if (b.a === 'undo') {
      sh.getRange(t.row, 4, 1, 3).setValues([[false, '', '']]);
      t.arrived = false; t.at = null; t.by = '';
      return out_({ ok: true, result: 'undone', ticket: pub_(t) });
    }
    return out_({ ok: false, err: 'action' });
  } finally {
    lock.releaseLock();
  }
}
