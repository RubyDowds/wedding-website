/**
 * Wedding RSVP receiver.
 * Bound to a Google Sheet. Each RSVP becomes one new row.
 */
const SHEET_NAME = 'RSVPs';
const HEADERS = [
  'Timestamp', 'Attending', 'Name', 'Dietary',
  'Plus one', 'Plus one name', 'Plus one dietary'
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const d = JSON.parse(e.postData.contents);

    // Spam trap: real guests never fill this in. Pretend success, store nothing.
    if (d.website) return reply_({ result: 'success' });

    const attending = d.attending === 'Yes' ? 'Yes' : d.attending === 'No' ? 'No' : '';
    const name = clean_(d.name, 100);
    if (!attending || !name) return reply_({ result: 'error', error: 'Missing required fields' });

    const hasPlus = attending === 'Yes' && d.plusOne === 'Yes';
    const plusName = hasPlus ? clean_(d.plusName, 100) : '';
    if (hasPlus && !plusName) return reply_({ result: 'error', error: 'Missing plus one name' });

    const sheet = getSheet_();
    sheet.appendRow([
      new Date(),
      attending,
      name,
      attending === 'Yes' ? clean_(d.dietary, 300) : '',
      hasPlus ? 'Yes' : 'No',
      plusName,
      hasPlus ? clean_(d.plusDietary, 300) : ''
    ]);

    return reply_({ result: 'success' });
  } catch (err) {
    return reply_({ result: 'error', error: 'Server error' });
  } finally {
    lock.releaseLock();
  }
}

// Visiting the URL in a browser just confirms it is live. It never reveals data.
function doGet() {
  return reply_({ result: 'ok' });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

// Trim, cap length, and stop spreadsheet formula injection (=, +, -, @ at the start).
function clean_(v, max) {
  let s = String(v == null ? '' : v).trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
