/*
 * Unified Vishwas Portal: an Apps Script project of its own (owner, 27-12-2026: "I asked to create new project"), with
 * its own link. It is not a page of the two portals, and they hold nothing of it.
 *
 * It opens the same Society records (Master Database), and every rule is the portal's own: rules.json lists the files
 * taken from there. Logins, passwords and codes belong to this project alone, as in each of the two portals.
 */

// The portal with the office work and the long forms; "Open the present app" leads there, and so do the office's alerts.
const EPF_VISHWAS_PORTAL_ = 'https://script.google.com/macros/s/AKfycbxy7fZAskM0aEsoZaHgDebpsnuQpCDqtBoUcctnnJfEwbK7271zi7X4ULlj2i9CuUa46g/exec';

// What the member sees at the bottom of the page: आवृत्ति (the reading) and the number.
// Raise it with every change that is sent to Apps Script.
const EPF_VISHWAS_VERSION_ = '1.7';
const EPF_VISHWAS_VERSION_AT_ = '27-12-2026';

function doGet(e) {
  // The private links in emails (payment, consent, fee, member details) have pages of their own. Everything else is the app.
  const p = e && e.parameter || {};
  const link = p.intake === '1' || ['loanConsent', 'easyLoan', 'loanFee', 'payment', 'recoverySign'].some(function (k) { return p[k]; });
  return link ? epfPortalDoGet_(e) : epfRenderSimpleApp_();
}

// The project kept with the Society's accounts@ account. Decides the first look and the letter of the payment numbers:
// V here, W there, P and A in the two portals. All of them write into one sheet, so each needs a letter of its own.
let EPF_VISHWAS_SOCIETY_ = null;
function epfVishwasSociety_() {
  if (EPF_VISHWAS_SOCIETY_ === null) {
    EPF_VISHWAS_SOCIETY_ = /@epfcoopsocietyhubli\.com$/i.test(epfSafeCall_(function () { return Session.getEffectiveUser().getEmail(); }, '') || '');
  }
  return EPF_VISHWAS_SOCIETY_;
}

/** Run once in the editor after the project is made: asks for the permissions and says whether everything opens. */
function epfVishwasStart() {
  epfCheckSpreadsheetAccess();
  epfCheckEmailSender();
  // The members' photos are kept in a Drive folder of this project. Google asks for the
  // Drive permission only when the code touches Drive, so it is touched here: without this
  // run, "My photo" was refused on the phone (owner, 27-12-2026).
  try {
    const folder = epfVishwasPhotoFolder_();
    console.log('Photo folder ready: ' + folder.getName() + ' (' + folder.getId() + ').');
  } catch (error) {
    console.log('The photo folder could not be opened: ' + (error && error.message || error) + '. Press Review permissions and allow Google Drive.');
  }
  console.log('Unified Vishwas Portal: permissions given. Payment numbers of this project carry the letter ' + epfPnLetter_() + '.');
}
