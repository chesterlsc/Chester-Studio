/**
 * TIRA — order inbox. Every order from the website becomes a row in this Google Sheet.
 * Setup: see README.md in this folder (about 3 minutes).
 */
var HEADERS = ['Received', 'Ref', 'Kit', 'Price', 'Payment', 'Name', 'Mobile', 'Province', 'City', 'Address', 'Landmark', 'Status', 'Page'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var o = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Orders') ||
                SpreadsheetApp.getActiveSpreadsheet().insertSheet('Orders');
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
    var clean = function (v) { return String(v == null ? '' : v).replace(/^[=+\-@]/, "'$&").slice(0, 300); };
    sheet.appendRow([
      new Date(), clean(o.ref), clean(o.kit), Number(o.price) || 0, clean(o.payment), clean(o.name),
      clean(o.mobile), clean(o.province), clean(o.city), clean(o.address), clean(o.landmark), 'NEW', clean(o.page)
    ]);
    var email = PropertiesService.getScriptProperties().getProperty('NOTIFY_EMAIL');
    if (email) {
      MailApp.sendEmail(email, 'New TIRA order ' + clean(o.ref) + ' · ' + clean(o.kit),
        [o.kit + ' kit — ₱' + o.price + ' (' + o.payment + ')', o.name + ' · ' + o.mobile,
         o.address + ', ' + o.city + ', ' + o.province, o.landmark || ''].join('\n'));
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
