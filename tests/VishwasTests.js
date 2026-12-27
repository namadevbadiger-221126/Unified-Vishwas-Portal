/*
 * Dry-run scenarios of the Unified Vishwas Portal Local only: not sent to Apps Script.
 * Run: TZ=Asia/Kolkata node tests/harness.js epfDryRunSimpleApp epfDryRunFaceLogin
 */
EPF_DRY_SCENARIOS_.push(
  { fn: 'epfDryRunFaceLogin', title: 'Face login: a phone’s signature opens the member’s own page; a used number, another app, another key, a copied key and a changed email open nothing', run: function (t) { epfDryScFaceLogin_(t); } },
  { fn: 'epfDryRunMemberPhoto', title: 'Member photo: saved, read back, replaced and taken off; own photo only; a file that is not a picture is refused', run: function (t) { epfDryScMemberPhoto_(t); } },
  { fn: 'epfDryRunSimpleApp', title: 'Simple member app: home page figures, graphs and meetings; own record only, nothing changed', run: function (t) { epfDryScSimpleApp_(t); } },
  { fn: 'epfDryRunOfficeDoor', title: 'One door for member, office and Audit Cell: the question comes only with more than one account; the office page is read only', run: function (t) { epfDryScOfficeDoor_(t); } },
);

/* The simple member app (app/SimpleAppUI.html): what its home page reads. */
function epfDryRunSimpleApp() { return epfDryRunOne_('epfDryRunSimpleApp'); }
function epfDryScSimpleApp_(t) {
  const A = EPF_DRY_MEMBER_A_, B = EPF_DRY_MEMBER_B_, token = 'DRYRUN-SIMPLE-A', tokenB = 'DRYRUN-SIMPLE-B', M = EPF_MEETING_SHEETS_;
  const LOANS = 'Loans & Advances (Asset)', SHARES = 'Share Capital Account';
  epfDrySetup_(t, function () {
    epfDryMember_(A, 'DRYRUN ALPHA MADEUP'); epfDryMember_(B, 'DRYRUN BETA MADEUP');
    epfDryPortalLoan_(A, { 'Opening Principal': 95000, 'Outstanding Principal': 95000, 'Opening Balance Date': epfDryDate_(2026, 10, 1), 'Outstanding As Of Date': epfDryDate_(2026, 9, 30) });
    epfDryBridge_('Portal Opening Import', { 'Ledger Name': 'L DRYRUN ALPHA', 'Group Name': LOANS, 'Member ID': A, 'Opening Dr': 100000, 'Opening Cr': 0 });
    epfDryBridge_('Portal Opening Import', { 'Ledger Name': 'S DRYRUN ALPHA', 'Group Name': SHARES, 'Member ID': A, 'Opening Dr': 0, 'Opening Cr': 3000 });
    epfDryBridgeRow_('Portal Voucher Import', { 'Date': epfDryDate_(2026, 8, 10), 'Voucher Type': 'Receipt', 'Invoice Number': 'SA-1', 'Ledger Name': 'L DRYRUN ALPHA', 'Member ID': A, 'Ledger Amt': 5000, 'DrCr': 'CR', 'Narration': 'EMI', _group: LOANS });
    epfDryBridgeRow_('Portal Voucher Import', { 'Date': epfDryDate_(2026, 6, 12), 'Voucher Type': 'Receipt', 'Invoice Number': 'SA-2', 'Ledger Name': 'S DRYRUN ALPHA', 'Member ID': A, 'Ledger Amt': 2000, 'DrCr': 'CR', 'Narration': 'Shares', _group: SHARES });
    epfMeetingEnsureSheets_();
    epfDrySeed_(M.MEETINGS, { 'Meeting ID': 'MTG-DRYRUN-1', 'Meeting Type': 'Annual General Meeting', 'Title': 'Made-up meeting', 'Meeting Date': epfDryDate_(2027, 3, 5), 'Recipient Scope': 'ALL_ACTIVE_MEMBERS', 'Notice Status': 'SENT', 'Meeting Status': 'SCHEDULED' });
    [[token, A], [tokenB, B]].forEach(function (x) { epfCache_().put('MEMBER_SESSION_' + x[0], x[1], 900); epfCache_().remove('MEMBER_SESSION_STOP_' + x[1]); epfPuSessionStart_(x[0]); EPF_DRY_RUN_.cacheKeys.push('MEMBER_SESSION_' + x[0]); });
  });
  const read = function (label, who, part) { return t.step(label, function () { epfCacheDirty_(); return epfSimpleHome(who, part); }); };
  const main = read('Home page: loans and shares', token, 'MAIN'), graph = read('Home page: graph', token, 'GRAPH'), rest = read('Home page: details, meetings, payments, messages', token, 'REST'), steps = [main, graph, rest];
  const dates = steps.map(function (s) { return epfDryDatesIn_(s.result, ''); });
  t.check('all three parts reach the browser (no date inside)', steps.every(function (s) { return s.result.success; }) && dates.every(function (d) { return !d.length; }), JSON.stringify(dates) + steps.map(function (s) { return s.result.message || ''; }).join('|'));
  t.check('50 shares and the loan of ₹95,000', main.result.shares === 50 && main.result.hub.loans.length === 1 && main.result.hub.loans[0].principal === 95000, JSON.stringify([main.result.shares, main.result.hub.loans]).slice(0, 500));
  const g = graph.result.graph || {}, at = function (line, month) { return ((line || []).find(function (x) { return x.month === month; }) || {}).value; };
  t.check('shares graph: ₹3,000, then ₹5,000 from June to today', at(g.shares, '') === 3000 && at(g.shares, '2026-05') === 3000 && at(g.shares, '2026-06') === 5000 && g.shares[g.shares.length - 1].value === 5000, JSON.stringify(g.shares));
  t.check('loan graph: ₹1,00,000, then ₹95,000 from August to today', at(g.loan, '2026-07') === 100000 && at(g.loan, '2026-08') === 95000 && g.loan[g.loan.length - 1].value === 95000, JSON.stringify(g.loan));
  t.check('the meeting is there, with its date as text', (rest.result.meetings.meetings || []).some(function (m) { return m.title === 'Made-up meeting' && m.meetingDate === '2027-03-05'; }), JSON.stringify(rest.result.meetings).slice(0, 400));
  const other = read('Another member', tokenB, 'MAIN'), otherGraph = read('Another member, graph', tokenB, 'GRAPH');
  t.check('another member sees only their own record; a ledger that does not come to the balance gives no graph', other.result.memberId === B && !other.result.hub.loans.length && !otherGraph.result.graph.shares && !otherGraph.result.graph.loan, JSON.stringify([other.result.memberId, otherGraph.result]));
  const no = ['', 'wrong', t.token].map(function (x) { epfCacheDirty_(); return epfSimpleHome(x, 'MAIN'); });
  t.check('nothing without a member sign-in', no.every(function (r) { return r.success === false && !r.hub; }), JSON.stringify(no));
  t.check('looking changes nothing (only a missing PLAN number is filled in, as My Loan Account does)', steps.concat(other, otherGraph).every(function (s) { return !s.changes.some(function (c) { return c.added.length || c.removed || c.changed.some(function (x) { return x.field !== 'PLAN Number'; }); }); }), JSON.stringify(steps.map(function (s) { return s.changes; })).slice(0, 500));
  // The three named options of the home page: Quick Advance (the loan), Easy Pay (paying) and Money Movement.
  const mv = t.step('Money Movement of the member', function () { epfCacheDirty_(); return epfGetMyMoneyMove(token); });
  t.check('Money Movement opens for the member, with no date inside', mv.result && mv.result.success !== false && !epfDryDatesIn_(mv.result, '').length, JSON.stringify(mv.result).slice(0, 300));
  const mvNo = ['', 'wrong'].map(function (x) { epfCacheDirty_(); return epfGetMyMoneyMove(x); });
  t.check('Money Movement needs a member sign-in', mvNo.every(function (r) { return r.success === false; }), JSON.stringify(mvNo).slice(0, 200));
  t.check('Money Movement changes nothing', !mv.changes.length, JSON.stringify(mv.changes).slice(0, 200));
  const ez = t.step('Quick Advance opens', function () { epfCacheDirty_(); return epfEasyLoanOpen(token); });
  t.check('Quick Advance opens for the member, with no date inside', ez.result && ez.result.success !== false && !epfDryDatesIn_(ez.result, '').length, JSON.stringify(ez.result).slice(0, 300));
  const pay = t.step('Easy Pay opens', function () { epfCacheDirty_(); return epfGetMemberPayScreen(token); });
  t.check('Easy Pay opens for the member, with no date inside', pay.result && pay.result.success !== false && !epfDryDatesIn_(pay.result, '').length, JSON.stringify(pay.result).slice(0, 300));
  t.check('the version the member sees is a plain number', typeof EPF_VISHWAS_VERSION_ === 'string' && /^\d+\.\d+/.test(EPF_VISHWAS_VERSION_) && typeof EPF_VISHWAS_VERSION_AT_ === 'string', EPF_VISHWAS_VERSION_ + ' ' + EPF_VISHWAS_VERSION_AT_);
  const page = epfRenderSimpleApp_; let opened = 0;
  try { epfRenderSimpleApp_ = function () { opened++; return 'SIMPLE'; }; t.check('?simple=1 opens the simple app', doGet({ parameter: { simple: '1' } }) === 'SIMPLE' && opened === 1); }
  finally { epfRenderSimpleApp_ = page; }
}

/* The member's own photo (app/SimpleApp.js). The Drive folder is the dry run's own. */
function epfDryRunMemberPhoto() { return epfDryRunOne_('epfDryRunMemberPhoto'); }
function epfDryScMemberPhoto_(t) {
  const A = EPF_DRY_MEMBER_A_, B = EPF_DRY_MEMBER_B_, token = 'DRYRUN-PHOTO-A', tokenB = 'DRYRUN-PHOTO-B';
  const files = Object.create(null);
  const pic = function (byte) { return 'data:image/jpeg;base64,' + Utilities.base64Encode([byte, 2, 3, 4]); };
  epfDrySetup_(t, function () {
    epfDryMember_(A, 'DRYRUN ALPHA MADEUP'); epfDryMember_(B, 'DRYRUN BETA MADEUP');
    [[token, A], [tokenB, B]].forEach(function (x) { epfCache_().put('MEMBER_SESSION_' + x[0], x[1], 900); epfCache_().remove('MEMBER_SESSION_STOP_' + x[1]); epfPuSessionStart_(x[0]); });
  });
  // A made-up Drive: the folder keeps the picture, nothing leaves the test.
  const folder = epfVishwasPhotoFolder_, drive = epfVishwasPhotoFile_;
  epfVishwasPhotoFolder_ = function () { return { createFile: function (blob) { const id = 'FILE-' + (Object.keys(files).length + 1); files[id] = blob; return { getId: function () { return id; } }; } }; };
  epfVishwasPhotoFile_ = function (id) { if (!files[id]) throw new Error('No such file: ' + id); return { getBlob: function () { return files[id]; } }; };
  try {
    const save = t.step('The member saves a photo', function () { epfCacheDirty_(); return epfVishwasPhotoSave(token, pic(1)); });
    t.check('it is saved', save.result.success === true, JSON.stringify(save.result));
    t.check('one row in Member Photos, PROVISIONAL and the member\'s own', (function () {
      const rows = epfReadTable_(EPF_PHOTO_SHEET_, false).records;
      return rows.length === 1 && epfReadCell_(rows[0], 'Member ID') === A && String(epfReadCell_(rows[0], 'Status')) === 'PROVISIONAL';
    })());
    const read = t.step('The member looks at it', function () { epfCacheDirty_(); return epfVishwasPhoto(token); });
    t.check('the same picture comes back, as provisional', read.result.photo === pic(1) && read.result.status === 'PROVISIONAL', JSON.stringify(read.result).slice(0, 120));
    const other = t.step('Another member', function () { epfCacheDirty_(); return epfVishwasPhoto(tokenB); });
    t.check('another member gets no photo of this one', other.result.success === true && !other.result.photo, JSON.stringify(other.result));
    const again = t.step('A new photo', function () { epfCacheDirty_(); return epfVishwasPhotoSave(token, pic(9)); });
    const now = t.step('Read again', function () { epfCacheDirty_(); return epfVishwasPhoto(token); });
    t.check('the new one shows, the old row is REPLACED (nothing deleted)', again.result.success && now.result.photo === pic(9) &&
      epfReadTable_(EPF_PHOTO_SHEET_, false).records.filter(function (r) { return String(epfReadCell_(r, 'Status')) === 'REPLACED'; }).length === 1);
    const bad = ['', 'hello', 'data:text/html;base64,AAA=', 'data:image/jpeg;base64,' + Utilities.base64Encode(new Array(EPF_PHOTO_MAX_ + 10).join('a').split('').map(function () { return 65; }))]
      .map(function (v) { epfCacheDirty_(); return epfVishwasPhotoSave(token, v); });
    t.check('only a real picture, not too large, is taken', bad.every(function (r) { return r.success === false; }), JSON.stringify(bad.map(function (r) { return r.message; })));
    const none = ['', 'wrong', t.token].map(function (x) { epfCacheDirty_(); return epfVishwasPhotoSave(x, pic(2)); });
    t.check('nothing is saved without a member sign-in', none.every(function (r) { return r.success === false; }), JSON.stringify(none.map(function (r) { return r.message; })));
    const off = t.step('The member takes it off', function () { epfCacheDirty_(); return epfVishwasPhotoRemove(token); });
    const gone = t.step('Read once more', function () { epfCacheDirty_(); return epfVishwasPhoto(token); });
    t.check('it is off and no picture comes back', off.result.success && gone.result.success && !gone.result.photo, JSON.stringify(gone.result));
    t.check('only Member Photos and the Audit Log were written', save.changes.concat(again.changes, off.changes).every(function (c) { return /Member Photos|Audit Log/.test(c.sheet); }),
      JSON.stringify(save.changes.concat(again.changes, off.changes).map(function (c) { return c.sheet; })));
  } finally { epfVishwasPhotoFolder_ = folder; epfVishwasPhotoFile_ = drive; }
}

// Face login of the Unified Vishwas Portal. The phone is made up here: a fixed key signs what the server gives.
function epfDryRunFaceLogin() { return epfDryRunOne_('epfDryRunFaceLogin'); }
function epfDryFacePhone_(secret, app) {
  const c = epfFaceCurve_(), pub = epfFaceMulAdd_([[secret, c.g]]), id = epfFaceSha_(epfFaceChars_('key ' + secret));
  const wide = function (v) { let h = v.toString(16); while (h.length < 64) h = '0' + h; return h.match(/../g).map(function (x) { return parseInt(x, 16); }); };
  const der = function (v) { const b = wide(v); while (b.length > 1 && !b[0]) b.shift(); if (b[0] > 127) b.unshift(0); return [2, b.length].concat(b); };
  const client = function (type, number, more) { return epfFaceChars_(JSON.stringify(Object.assign({ type: type, challenge: epfFaceText_(epfFaceSha_(epfFaceChars_(number + '|' + app))), origin: 'https://' + EPF_FACE_HOST_, crossOrigin: false }, more))); };
  const head = function (flags, counter) { return epfFaceSha_(epfFaceChars_(EPF_FACE_HOST_)).concat([flags, 0, 0, 0, counter]); };
  const zeros = function (n) { return Array.from({ length: n }, function () { return 0; }); };
  return {
    make: function (number, more) {
      const cose = [0xa5, 1, 2, 3, 0x26, 0x20, 1, 0x21, 0x58, 0x20].concat(wide(pub[0]), [0x22, 0x58, 0x20], wide(pub[1]));
      return { number: number, app: app, client: epfFaceText_(client('webauthn.create', number, more)), data: epfFaceText_(head(0x45, 0).concat(zeros(16), [0, id.length], id, cose)), device: 'Made-up phone' };
    },
    look: function (number, counter, flags, more) {
      const cl = client('webauthn.get', number, more), data = head(flags || 5, counter || 0), z = epfFaceInt_(epfFaceSha_(data.concat(epfFaceSha_(cl))));
      const k = epfFaceInt_(epfFaceSha_(epfFaceChars_('once ' + number))) % c.n, r = epfFaceMod_(epfFaceMulAdd_([[k, c.g]])[0], c.n), s = epfFaceMod_(epfFaceInverse_(k, c.n) * (z + r * secret), c.n), parts = der(r).concat(der(s));
      return { number: number, app: app, key: epfFaceText_(id), client: epfFaceText_(cl), data: epfFaceText_(data), sign: epfFaceText_([0x30, parts.length].concat(parts)) };
    }
  };
}
function epfDryScFaceLogin_(t) {
  const A = EPF_DRY_MEMBER_A_, token = 'DRYRUN-FACE-A', APP = 'AKfycbMadeUpAppAddress0000001', phone = epfDryFacePhone_(BigInt('0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef'), APP);
  const track = function (r) { if (r && r.token) EPF_DRY_RUN_.cacheKeys.push('MEMBER_SESSION_' + r.token); return r; }, number = function () { return epfFaceNumber().number; };
  epfDrySetup_(t, function () {
    epfDryMember_(A, 'DRYRUN FACE MADEUP', { 'Mobile Number': '9000000001', 'Email ID': 'me@example.invalid', 'Registered Email ID': 'me@example.invalid' });
    epfCache_().put('MEMBER_SESSION_' + token, A, 900); epfCache_().remove('MEMBER_SESSION_STOP_' + A); epfPuSessionStart_(token); EPF_DRY_RUN_.cacheKeys.push('MEMBER_SESSION_' + token);
  });
  // A worked example of the P-256 signature standard (RFC 6979, A.2.5, SHA-256, message "sample").
  const X = BigInt('0x60FED4BA255A9D31C961EB74C6356D68C049B8923B61FA6CE669622E60F29FB6'), Y = BigInt('0x7903FE1008B8BC99A41AE9E95628BC64F2F1B20C2D7E9F5177A3C294D4462299');
  const sig = '3046022100EFD48B2AACB6A8FD1140DD9CD45E81D69D2C877B56AAF991C34D0EA84EAF3716022100F7CB1C942D657C41D436C7A1B6E29F65F3E900DBB9AFF4064DC4AB2F843ACDA8'.match(/../g).map(function (x) { return parseInt(x, 16); });
  t.check('the signature check agrees with the worked example of the standard, and with nothing else', epfFaceSigned_(epfFaceChars_('sample'), sig, X, Y) && !epfFaceSigned_(epfFaceChars_('sampel'), sig, X, Y) && !epfFaceSigned_(epfFaceChars_('sample'), sig, X, Y + BigInt(1)));

  t.refused(t.step('Refused: face login before it was turned on', function () { return epfFaceLogin(phone.look(number())); }), /not on for this phone/);
  t.refused(t.step('Refused: turned on without a sign-in', function () { return epfFaceStart('wrong', ''); }), /./);
  epfCache_().put('MEMBER_SESSION_FIRST_' + token, '1', 900);
  t.refused(t.step('Refused: signed in with the first password, no code from the email', function () { return epfFaceStart(token, ''); }), /code from your email/);
  epfCache_().remove('MEMBER_SESSION_FIRST_' + token);
  t.refused(t.step('Refused: a login number used to turn it on', function () { return epfFaceSave(token, phone.make(number())); }), /too long/);
  t.refused(t.step('Refused: the answer of another web page', function () { return epfFaceSave(token, phone.make(epfFaceStart(token, '').number, { origin: 'https://example.invalid' })); }), /app icon/);
  const on = t.step('Turn on face login', function () { return epfFaceSave(token, phone.make(epfFaceStart(token, '').number)); });
  const state = epfFaceState(token);
  t.check('it is on for one phone; the browser can read the answer', on.result.success && state.success && state.devices.length === 1 && state.devices[0].device === 'Made-up phone' && !epfDryDatesIn_(state, '').length, JSON.stringify([on.result, state]));
  t.check('the sheet holds only the open half of the key', epfReadTable_(EPF_FACE_SHEET_, true).records.length === 1 && JSON.stringify(epfReadTable_(EPF_FACE_SHEET_, true).records[0]).indexOf('1234567890abcdef') < 0);

  const used = number(), first = track(t.step('Log in with the face', function () { return epfFaceLogin(phone.look(used)); }).result);
  t.check('it opens the member’s own page as an ordinary member sign-in', first.success && first.memberId === A && epfRequireMember_(first.token).memberId === A, JSON.stringify(first));
  t.refused(t.step('Refused: the same answer a second time', function () { return epfFaceLogin(phone.look(used)); }), /too long/);
  t.refused(t.step('Refused: the phone did not check a face or finger', function () { return epfFaceLogin(phone.look(number(), 0, 1)); }), /did not check/);
  t.refused(t.step('Refused: the signature of another key', function () { const other = epfDryFacePhone_(BigInt(987654321), APP), n = number(); return epfFaceLogin(Object.assign(other.look(n), { key: phone.look(n).key })); }), /not confirmed/);
  t.refused(t.step('Refused: an answer made for another app', function () { return epfFaceLogin(Object.assign(epfDryFacePhone_(BigInt(5), 'AKfycbAnotherAppAddress000001').look(number()), { app: APP })); }), /another app/);
  t.refused(t.step('Refused: a key turned on in another app', function () { return epfFaceLogin(epfDryFacePhone_(BigInt('0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef'), 'AKfycbAnotherAppAddress000001').look(number())); }), /not on for this phone/);
  t.check('a phone that counts: 3, then 4', track(epfFaceLogin(phone.look(number(), 3))).success && track(epfFaceLogin(phone.look(number(), 4))).success);
  t.check('…and 4 again is a copy: it ends', epfFaceLogin(phone.look(number(), 4)).code === 'GONE' && !epfFaceState(token).devices.length);

  const second = epfDryFacePhone_(BigInt(24681357), APP);
  t.check('another phone', epfFaceSave(token, second.make(epfFaceStart(token, '').number)).success && track(epfFaceLogin(second.look(number()))).success);
  t.check('turned off by the member: nothing opens', epfFaceOff(token, '').success && epfFaceLogin(second.look(number())).code === 'GONE');
  const third = epfDryFacePhone_(BigInt(13572468), APP);
  t.check('turned on again', epfFaceSave(token, third.make(epfFaceStart(token, '').number)).success);
  const members = epfReadTable_(EPF_PORTAL_SHEETS.MEMBERS, true);
  epfSetRecordFields_(members, members.records.find(function (r) { return epfReadCell_(r, 'Member ID') === A; }), { 'Email ID': 'new@example.invalid', 'Registered Email ID': 'new@example.invalid' }); epfCacheDirty_();
  t.check('the email changed: it ends', epfFaceLogin(third.look(number())).code === 'GONE' && epfReadTable_(EPF_FACE_SHEET_, true).records.every(function (r) { return r['Status'] === 'ENDED'; }));
  t.check('no email was sent by it', !EPF_DRY_RUN_.emails.length, JSON.stringify(EPF_DRY_RUN_.emails).slice(0, 200));
}



/* One sign-in door (owner, 27-12-2026): the member, the Society office and the Audit Cell can
   share a mobile number, so the app asks which account only when there is more than one. */
function epfDryRunOfficeDoor() { return epfDryRunOne_('epfDryRunOfficeDoor'); }
function epfDryScOfficeDoor_(t) {
  const A = EPF_DRY_MEMBER_A_, mob = A.replace(/^CS/, '');
  let adminToken = '', memberToken = 'DRYRUN-OFFICE-MEMBER';
  epfDrySetup_(t, function () {
    epfDryMember_(A, 'DRYRUN ALPHA MADEUP', { 'Mobile Number': mob, 'Registered Email ID': 'dryrun.alpha@example.invalid', 'Email ID': 'dryrun.alpha@example.invalid' });
    // Two office rows with the member's own mobile number: ADMIN-1 and the Audit Cell, each with its own email.
    epfDrySeed_(EPF_PORTAL_SHEETS.USERS, { 'User ID': 'DRYRUN-ADMIN-1', 'Email ID': 'dryrun.office@example.invalid', 'Full Name': 'Dry Run Office', 'Mobile Number': mob,
      'User Role': 'Admin', 'Access Level': 'Admin-1', 'Login Status': 'Active', 'Session Status': 'Active' });
    epfDrySeed_(EPF_PORTAL_SHEETS.USERS, { 'User ID': 'DRYRUN-AUDIT-1', 'Email ID': 'dryrun.audit@example.invalid', 'Full Name': 'Dry Run Audit Cell', 'Mobile Number': mob,
      'User Role': 'Auditor', 'Access Level': 'Audit Cell', 'Login Status': 'Active', 'Session Status': 'Active' });
    epfCache_().put('MEMBER_SESSION_' + memberToken, A, 900); epfCache_().remove('MEMBER_SESSION_STOP_' + A); epfPuSessionStart_(memberToken);
    EPF_DRY_RUN_.cacheKeys.push('MEMBER_SESSION_' + memberToken);
    adminToken = 'DRYRUN-OFFICE-' + Utilities.getUuid();
    epfCache_().put('EPF_ADMIN_SESSION_' + adminToken, JSON.stringify({ userId: 'DRYRUN-ADMIN-1' }), 900);
    EPF_DRY_RUN_.cacheKeys.push('EPF_ADMIN_SESSION_' + adminToken);
  });
  const ask = function (label, typed) { return t.step(label, function () { epfCacheDirty_(); return epfVishwasWho(typed); }); };
  const all = ask('The number that opens three accounts', mob);
  const who = (all.result.who || []).map(function (x) { return x.kind; });
  t.check('member, office and Audit Cell all come back for the one number', all.result.success && who.indexOf('MEMBER') >= 0 && who.indexOf('ADMIN') >= 0 && who.indexOf('AUDIT') >= 0 && who.length === 3, JSON.stringify(all.result.who));
  const office = (all.result.who || []).filter(function (x) { return x.kind !== 'MEMBER'; });
  t.check('each office account carries its own sign-in and level', office.every(function (x) { return x.id && x.label; }) && office.some(function (x) { return /Admin-1/.test(x.label); }) && office.some(function (x) { return /Audit Cell/.test(x.label); }), JSON.stringify(office));
  t.check('the email is only hinted at, never shown whole', office.every(function (x) { return !/@/.test(String(x.name || '')) && (!x.hint || x.hint.indexOf('•') > 0); }), JSON.stringify(office.map(function (x) { return x.hint; })));
  t.check('no date reaches the browser', !epfDryDatesIn_(all.result, '').length);
  const one = ask('The office email alone', 'dryrun.audit@example.invalid');
  t.check('an email opens that one sign-in, so nothing is asked', one.result.success && (one.result.who || []).length === 1 && one.result.who[0].kind === 'AUDIT', JSON.stringify(one.result.who));
  const none = ask('A number nobody has', '9000000099');
  t.check('a number of nobody opens no account', none.result.success && !(none.result.who || []).length, JSON.stringify(none.result));
  const empty = ask('Nothing typed', '');
  t.check('nothing typed is refused', empty.result.success === false, JSON.stringify(empty.result));
  t.check('looking for the accounts changes nothing', !all.changes.length && !one.changes.length && !none.changes.length, JSON.stringify(all.changes.concat(one.changes, none.changes)).slice(0, 200));
  // The office page itself: the level signed in as and the cases of that level.
  const page = t.step('The office page', function () { epfCacheDirty_(); return epfVishwasOffice(adminToken); });
  t.check('the office page names the level signed in as', page.result.success && /Admin-1/.test(page.result.label) && page.result.userId === 'DRYRUN-ADMIN-1', JSON.stringify(page.result).slice(0, 300));
  t.check('it carries the level and nothing of the office work', !epfDryDatesIn_(page.result, '').length && Object.keys(page.result).every(function (k) { return ['success', 'userId', 'label', 'level', 'role', 'name'].indexOf(k) >= 0; }), JSON.stringify(page.result).slice(0, 300));
  t.check('the office page writes no record (a sheet the portal makes for itself is empty)', page.changes.every(function (c) { return !(c.added || []).length && !(c.changed || []).length && !c.removed; }), JSON.stringify(page.changes).slice(0, 300));
  const shut = ['', 'wrong', memberToken].map(function (x) { epfCacheDirty_(); return epfVishwasOffice(x); });
  t.check('a member sign-in, a wrong one and none open no office page', shut.every(function (r) { return r.success === false; }), JSON.stringify(shut).slice(0, 300));
  const mine = t.step('A member sign-in is still a member sign-in', function () { epfCacheDirty_(); return epfSimpleHome(memberToken, 'MAIN'); });
  t.check('the member page still opens with the member token', mine.result.success !== false && mine.result.memberId === A, JSON.stringify(mine.result).slice(0, 160));
}
