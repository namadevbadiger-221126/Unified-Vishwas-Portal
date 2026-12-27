/*
 * The page of the Unified Vishwas Portal, for members (owner, 26 and 27-12-2026): one question at a time, choosing
 * instead of typing. See Vishwas.js for the project itself.
 *
 * The page (SimpleAppUI.html) uses the portal's own member functions for everything it sends (payments, Smart Loan,
 * details, votes, messages), so every rule stays in one place. Only its home page has a function here.
 */

// The owner's name for it in both accounts (27-12-2026).
const EPF_SIMPLE_NAME_ = 'Unified Vishwas Portal';

function epfRenderSimpleApp_() {
  const page = HtmlService.createTemplateFromFile('SimpleAppUI');
  page.setupJson = JSON.stringify({
    society: APP_CONFIG.SOCIETY_NAME, place: APP_CONFIG.SOCIETY_LOCATION || '', logo: String(APP_CONFIG.SOCIETY_LOGO_URL || APP_CONFIG.APP_ICON_URL || ''),
    look: epfVishwasSociety_() ? 'society' : 'crystal',   // each account opens in its own look
    present: EPF_VISHWAS_PORTAL_, version: EPF_VISHWAS_VERSION_, versionAt: EPF_VISHWAS_VERSION_AT_,
    own: epfSafeCall_(function () { return ScriptApp.getService().getUrl(); }, '') || ''
  }).replace(/</g, '\\u003c');
  return page.evaluate().setTitle(EPF_SIMPLE_NAME_)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * What the home page shows, in three parts that the page asks for together:
 *   MAIN   loans, applications and shares
 *   GRAPH  shares and loan at the end of each month from 01-04-2026
 *   REST   own details, meetings, the latest payments and messages
 * Read only.
 */
function epfSimpleHome(token, part) {
  try {
    const memberId = epfRequireMember_(token).memberId;
    if (part === 'GRAPH') return epfClientSafe_({ success: true, graph: epfSimpleGraph_(memberId) });
    if (part === 'REST') return epfClientSafe_({ success: true, details: epfGetMemberApprovedDetails(token), meetings: epfGetSocietyMeetings(token, 'MEMBER'), payments: epfSmartPaymentRecent(token), messages: epfMemberEnquiries(token) });
    const hub = epfGetMemberLoanHub(token);
    if (!hub.success) return hub;
    const shares = epfShareBalance_(memberId);
    return epfClientSafe_({ success: true, memberId: memberId, hub: hub, shares: Number(shares.shares) || 0 });
  } catch (error) { return { success: false, message: error && error.message || 'Your home page could not be loaded.' }; }
}

// Month-end balances from the member's ledger entries (Member Portfolio). The
// last point is today's recorded balance; a ledger that does not come to it
// gives no graph, so the page never shows two different figures.
function epfSimpleGraph_(memberId) {
  const book = epfMemberPortfolio_(memberId, '', '', false), now = new Date();
  const at = function (text) { const p = String(text).split('-').map(Number); return new Date(p[2], p[1] - 1, p[0]); };
  const line = function (section, today) {
    const out = [{ month: '', value: Math.round(section.openingForPeriod) }];
    for (let y = 2026, m = 3; y < now.getFullYear() || (y === now.getFullYear() && m <= now.getMonth()); m === 11 ? (m = 0, y++) : m++) {
      const end = new Date(y, m + 1, 1), until = section.rows.filter(function (r) { return at(r.date) < end; });
      out.push({ month: y + '-' + ('0' + (m + 1)).slice(-2), value: Math.round(until.length ? until[until.length - 1].balance : section.openingForPeriod), added: Math.round(section.rows.reduce(function (sum, r) {
        const d = at(r.date); return sum + (d >= new Date(y, m, 1) && d < end && r.voucherType !== 'Interest' && /availed|disbursed/i.test(r.particulars) ? r.debit : 0); }, 0)) });
    }
    const last = out[out.length - 1];
    if (Math.abs(last.value - today) > Math.max(1, today * 0.01) || !out.some(function (x) { return x.value > 0; })) return null;
    last.value = Math.round(today);
    return out;
  };
  const owed = epfGetMemberLoans_(memberId).reduce(function (sum, loan) { return sum + (Number(epfReadCell_(loan, 'Outstanding Principal')) || 0); }, 0);
  return { shares: line(book.share, (Number(epfShareBalance_(memberId).shares) || 0) * 100), loan: line(book.loan, owed) };
}

/* ---------------- the member's own photo (owner, 27-12-2026) ----------------
 * The member chooses a picture; the page makes it small (about 320 px) and sends it here.
 * The picture is kept in a Drive folder of this project and named in the sheet "Member Photos".
 * It is information the member gives, so it stands as PROVISIONAL until the office confirms it;
 * nothing else in the Society's records is changed by it.
 */
const EPF_PHOTO_SHEET_ = 'Member Photos';
const EPF_PHOTO_FOLDER_ = 'EPF Member Photos';
const EPF_PHOTO_MAX_ = 400000;   // bytes of the picture itself

function epfVishwasPhotoRow_(memberId) {
  if (!epfFindSheet_(EPF_PHOTO_SHEET_)) return null;
  const table = epfReadTable_(EPF_PHOTO_SHEET_, false);
  const rows = table.records.filter(function (r) {
    return String(epfReadCell_(r, 'Member ID') || '').trim() === memberId && String(epfReadCell_(r, 'Status') || '').trim().toUpperCase() !== 'REPLACED';
  });
  return rows.length ? { table: table, row: rows[rows.length - 1] } : null;
}

// Reading the picture back (a dry run and the test members give their own).
function epfVishwasPhotoFile_(id) { return DriveApp.getFileById(id); }

function epfVishwasPhotoFolder_() {
  const found = epfDriveFoldersByName_(EPF_PHOTO_FOLDER_);
  return found.hasNext() ? found.next() : epfDriveCreateFolder_(EPF_PHOTO_FOLDER_);
}

// The picture itself, as the page can show it. Own photo only.
function epfVishwasPhoto(token) {
  try {
    const memberId = epfRequireMember_(token).memberId;
    const found = epfVishwasPhotoRow_(memberId), row = found && found.row;
    if (!row) return { success: true, photo: '' };
    const id = String(epfReadCell_(row, 'File ID') || '').trim();
    if (!id) return { success: true, photo: '' };
    const blob = epfVishwasPhotoFile_(id).getBlob();
    return { success: true, photo: 'data:' + blob.getContentType() + ';base64,' + Utilities.base64Encode(blob.getBytes()),
      status: String(epfReadCell_(row, 'Status') || 'PROVISIONAL').trim().toUpperCase() };
  } catch (error) { return { success: false, message: error && error.message || 'Your photo could not be read.' }; }
}

function epfVishwasPhotoSave(token, dataUrl) {
  try {
    const memberId = epfRequireMember_(token).memberId;
    const m = String(dataUrl || '').match(/^data:(image\/(?:jpeg|png));base64,([A-Za-z0-9+/=]+)$/);
    if (!m) return { success: false, message: 'This picture could not be read. Choose a photo from your phone.' };
    const bytes = Utilities.base64Decode(m[2]);
    if (bytes.length > EPF_PHOTO_MAX_) return { success: false, message: 'This picture is too large. Choose it again: the app makes it small by itself.' };
    const blob = Utilities.newBlob(bytes, m[1], 'photo-' + memberId + '-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Asia/Kolkata', 'yyyyMMdd-HHmmss') + (m[1] === 'image/png' ? '.png' : '.jpg'));
    const file = epfVishwasPhotoFolder_().createFile(blob);
    const old = epfVishwasPhotoRow_(memberId);
    if (old) epfSetRecordFields_(old.table, old.row, { 'Status': 'REPLACED' });
    epfAppendRecord_(EPF_PHOTO_SHEET_, { 'Photo ID': epfNewId_('PHT'), 'Member ID': memberId, 'Uploaded At': new Date(),
      'Status': 'PROVISIONAL', 'File ID': file.getId(), 'File Name': blob.getName() });
    epfSafeCall_(function () { epfAppendRecord_('Audit Log', { 'Log ID': epfNewId_('LOG'), 'Date & Time': new Date(), 'User ID': memberId, 'Member ID': memberId, 'Action Performed': 'Uploaded a profile photo (Unified Vishwas Portal)', 'Module': 'Member profile', 'Record ID': memberId }); }, null);
    return { success: true, message: 'Your photo is saved. The office sees it with your details.' };
  } catch (error) { return { success: false, message: error && error.message || 'Your photo could not be saved.' }; }
}

function epfVishwasPhotoRemove(token) {
  try {
    const memberId = epfRequireMember_(token).memberId;
    const found = epfVishwasPhotoRow_(memberId);
    if (found) epfSetRecordFields_(found.table, found.row, { 'Status': 'REPLACED' });
    return { success: true, message: 'Your photo is taken off.' };
  } catch (error) { return { success: false, message: error && error.message || 'Your photo could not be taken off.' }; }
}
