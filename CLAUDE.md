# Unified Vishwas Portal: project brief

The simple member app of **THE EPF EMPLOYEES' CO-OPERATIVE CREDIT SOCIETY LIMITED (R)**, Navanagar, Hubballi – 580025.
A project of its own (owner, 27-12-2026): own repository, own Apps Script project, own link. The two present apps stay in the
repository `epf-society` and hold nothing of this one. The owner works from several devices, only in Claude Code cloud
sessions; keep this file up to date in the same commit as a change.

## Rules

- **The repository is PUBLIC** (icon page on GitHub Pages, one-line update). Never commit member data, bank statements, Tally
  exports, real files, passwords or login files. Made-up names and amounts only.
- **Never put this app into the two present apps**, and never change them from here.
- The rules of the Society (payments, loans, details, votes) are **not written here**: `app/` holds a copy of the portal's files. Never
  edit a taken file: change it in `epf-society`, then `node tools/take-rules.js <epf-society folder>`, run the tests, commit.
  The own files are listed in `rules.json` under `own`.
- It opens the same Master Database. Payment numbers of this app carry **V** (project of the personal account) or **W** (accounts@); the
  present apps use P and A. Never share a letter.
- Passwords and sessions belong to each Apps Script project. A member logs in here with the code by email or the first password (CS and
  mobile number), also when an own password was made in a present app; face login after that.
- Tests: `TZ=Asia/Kolkata node tests/harness.js` (all), or with scenario names. After every change of an own file run at least
  `epfDryRunSimpleApp epfDryRunFaceLogin`.
- The owner approves looks before they are built: only the four existing themes, no colours or facets of Claude's own; choose instead of
  type; one step at a time; a wrong choice says why and what to do; the Indian language stands first.
- Never show a QR without its amount; never change a payment link or QR that works.
- After a change in `app/`, give the owner the update line (below) step by step.

## Update

Windows PowerShell: `irm https://raw.githubusercontent.com/namadevbadiger-221126/Unified-Vishwas-Portal/main/update.ps1 | iex`
(accounts@ project: `$env:VISHWAS = 'accounts';` in front). The first run makes the project and its link; then `epfVishwasStart` is run once in the
editor for the permissions. Links and IDs stay in the owner's home folder.

## What is where

| Path | What it is |
|---|---|
| `app/` | Everything that is sent to Apps Script |
| `app/Vishwas.js` | `doGet`, the link to the present app, the letter of the payment numbers, `epfVishwasStart` |
| `app/SimpleApp.js`, `SimpleAppUI.html`, `SimpleWordsUI.html`, `SimpleFontsUI.html` | The page, its words in Kannada and Sanskrit, its letters |
| `app/FaceLogin.js` | Face login: the phone's own check (passkey) |
| `rules.json`, `tools/take-rules.js` | Which files are the portal's rules, and how the newest are taken |
| `index.html`, `app.js`, `sw.js`, `manifest.webmanifest`, `icons/` | Icon page (GitHub Pages), see `HOW-TO-INSTALL.md` |
| `tests/` | Dry-run scenarios with made-up workbooks |
| `update.ps1` | Makes and updates the Apps Script project |

## Fixed after the owner's first live use (27-12-2026)

- **Login on a desktop.** Two causes found and corrected in `app/SimpleAppUI.html`:
  (1) the keyboard. A physical Enter inside the number page was swallowed when the
  focus stood on a key button, and a remembered mobile number was typed on to
  instead of replaced, so the number sent was wrong; pasting a code did nothing.
  Now a digit after a remembered number starts afresh, Enter always sends, and a
  pasted code is taken (digits only).
  (2) **a password made in the present app is not known here** (each Apps Script
  project keeps its own). The refusal now says so, and **Use my own password
  here** puts that password in this app with a code from the email
  (`setMemberPasswordWithEmailOTP`, the portal's own routine, 600,000 rounds in
  the browser). A code asked again within a minute keeps the one just sent
  instead of failing. Login pages also have **Show the password** and the login
  box takes the keyboard again after a message.
- **The Society logo is the press button of every option**, as in the two present
  apps: options, home gates, the payment line and the waiting line. Only a press
  on the logo opens; beside it the card shows "ಮುಂದುವರಿಯಲು ಲೋಗೋ ಒತ್ತಿ / Click on
  the logo to proceed" and lights the logo. Keyboard and screen readers open at
  once. Never on Continue, Back, Save, tabs or the bottom bar (`press1()` and the
  one listener in `SimpleAppUI.html`; a new option button needs only `press1()`).
- **Registering the face the first time.** A browser page of the app cannot ask the
  phone, so **Register my face** (first page, and Settings) opens the icon page
  with `?launch=1&face=1`; it tells the app to start (`start` in the
  `epf-face-state` message, `app.js`), the app asks for the mobile number, and the
  page that turns face login on opens by itself after the login. No icon has to be
  put on the phone first.
- **The member's name in Kannada or Sanskrit.** The record has only the English
  spelling, so `inScript()` writes it in the chosen script (display only, nothing
  saved in the Society's records) and it stands on the band of every page and in
  the greeting. Settings → **My name in Kannada / Sanskrit** corrects it; the
  correction stays on that device (`epfVishwasName:<language>`).
- **Profile photo** (`epfVishwasPhoto`, `epfVishwasPhotoSave`,
  `epfVishwasPhotoRemove` in `app/SimpleApp.js`; My profile → My photo). The phone
  makes the picture 320 px square JPEG; it is kept in the Drive folder "EPF Member
  Photos" of this project and named in the sheet **Member Photos** (Photo ID,
  Member ID, Uploaded At, Status, File ID, File Name). Member-given, so it carries
  the red **Provisional** flag; **no office screen confirms it yet** (that would
  mean changing the two present apps, which this project may not do). Replaced and
  removed photos keep their row with Status REPLACED. The photo shows on the band
  and in the greeting. Only a picture, at most 400 KB, and only the member's own.
- Dry run `epfDryRunMemberPhoto` (9 checks); all 2,304 pass. Tested in a browser
  at 390 and 1366 px in all four looks with the test members. Not yet tested in
  Apps Script, and face login is not yet tried on a real phone.

## Version 1.1 (27-12-2026, the owner's second round)

- **Three named options on the home page**, in one row under the circle, each with the loading ball
  (the Society emblem in its rings, standing still) as its avatar: **ಶೀಘ್ರ ಬಂಧು Shighra Bandhu ·
  Quick Advance** (the loan), **ಮುದ್ರಾ ಅರ್ಪಣ Mudra Arpana · Easy Pay** (paying), **ಧನ ಗತಿ Dhana Gati ·
  Money Movement** (`epfGetMyMoneyMove`, read only). The owner approved the preview. Kannada first,
  the name, then the plain English. `NM.quick / epay / dhana` in `SimpleAppUI.html`; a new named
  option needs its line there and nothing else.
- **Applying for a loan goes only through Quick Advance** (owner: "no need of old loan application
  format"): every "Take a new loan" in this app is the named option and opens `ln-type`, the Smart
  Loan steps. The long forms after a sanction stay in the present app, as before.
- **English letters = Amita** (the face the owner chose for the two present apps), inside the app in
  `SimpleFontsUI.html`, Latin range only, so Kannada stays Nudi and Devanagari stays Tiro / Lipi.
  **Every English word in this app uses it**; do not set another English family.
- **Version line** at the bottom of every page: `आवृत्ति · Version`, from
  `EPF_VISHWAS_VERSION_` and `EPF_VISHWAS_VERSION_AT_` in `app/Vishwas.js`. **Raise the version with
  every change that is sent to Apps Script.**
- **The page moves on by itself** once an entry can hold nothing more: a mobile number of ten
  numbers, a six-figure code, a date with day, month and year (`goesOn` in `SimpleAppUI.html`,
  260 ms). Continue stays for anything typed, such as a password or a reason.
- Dry run: `epfDryRunSimpleApp` now also opens Quick Advance, Easy Pay and Money Movement and checks
  the version (15 checks); all 2,310 pass. Tested in a browser in all four looks at 390 and 1366 px
  with the test members. Not yet tested in Apps Script.

## Version 1.2 (27-12-2026, the Society's own face)

- **Front page only** (owner: "the photo and society name icon be placed in front page only"): the
  band of the language page and the first page now carries the **V emblem on the left, the name in
  three scripts in the middle and the Society emblem on the right**, and under it the Society's
  **three pictures** (Hubballi and the office), the same band as the two present apps — moved to the
  foot of the login pages in 1.3. The picture is
  inside the app (`WALL` in `SimpleAppUI.html`, 1086 px JPEG, about 68 KB); it comes from
  `SOCIETY-APP/Styles.html` of `epf-society`, so nothing is fetched from Drive. `front3()` draws it,
  and no other page shows it.
- **Log out = a fingerprint in a power ring** at the bottom (`BIO`, `bioTab()`), and **each press
  answers**: the whole screen dims, the fingerprint goes from gold to grey, the switch slides from ON
  to OFF and the thanks stands in Kannada or Sanskrit first. **It closes by itself; there is no close
  button** (owner's word). The member is logged out the moment the answer opens.
- The version is shown as `आवृत्ति 1.2 · Version 1.2`.
- Dry runs: all 2,310 pass. The front page and the log out answer were looked at in a browser in the
  four looks at 390 px. Not yet tested in Apps Script.

## Version 1.3 (27-12-2026: the Society's name on the pictures)

- The owner, seeing 1.2 live: "Nowhere society name!", the pictures to the bottom with the name on
  them and one line, and then: "Only login page and at first login and stay for 10 seconds".
- **The band moved from under the name to the foot of the login pages** (`foot3()` in
  `SimpleAppUI.html`): the three pictures with a dark wash over them, the **Society's registered name**
  (`SETUP.society`), its place (`SETUP.place`, new in `SimpleApp.js`) and the one line **"Grow
  progress Grow together"**. The band shows while the app is opened and **goes away ten seconds after
  it first appears** (`footGone`, `footAt`); no other page carries it, and it never comes back in that
  sitting. The two emblems with the name between them stay in the band at the top of the front page,
  as in 1.2.

## Version 1.4 (27-12-2026: the feedback, and the name in the script)

- **The log out answer now asks the two questions of the present apps** (owner: "Feedback not
  asking"): "What was difficult?" and "What did you like most?", pressed only, the same codes as
  `AppFeedback.js` (`FB_HARD`, `FB_LIKE` in `SimpleAppUI.html`). Nothing is needed: the card closes
  by itself after twelve seconds, or soon after an answer. The answer is sent with the session the
  member has just left (the browser forgets the token, the server's session is still live), and the
  device is not asked again for thirty days (`epfVishwasFeedbackAt`). An office or test sign-in and a
  member who answered lately see the thanks alone.
- **A name typed in English letters is written in the script** (owner: "when i edit my name in
  english itis not showing in kannada"). Settings → My name in Kannada / Sanskrit now puts anything
  with Latin letters through `inScript()` before it is kept; a name typed in the script itself is
  kept as it is. "Write it again from English" is unchanged.

## Version 1.5 (27-12-2026: one sign-in door, and the photo cut by the member)

- **The administrator and the Audit Cell log in here too, through the same door** (owner: "merge admin
  and audit cell and who have multiple login for him only to be asked as which one to be opened in a
  different style of language"). `epfVishwasWho` in `app/SimpleApp.js` gives every account a number or
  email opens: the member, every open row of Users & Access (administrator or Audit Cell, each with its
  own User ID, level and covered email). **The question comes only when there is more than one**
  (`pick` in `SimpleAppUI.html`); one account opens straight away, so a plain member never sees it. The
  names carry the Society's own style, Kannada first: **ಸದಸ್ಯ ಬಂಧು Sadasya Bandhu · My member account**,
  **ಕಾರ್ಯ ಪಾಲ Karya Pala · The Society office**, **ಲೇಖಾ ದೃಷ್ಟಿ Lekha Drishti · The Audit Cell**.
  An office sign-in that carries no mobile number goes through **I log in for the Society office** on
  the first page (`off-id`: email or User ID).
- The office then signs in with **the code to its own email** (`generateAdminEmailOTP` /
  `createAdminLoginSession`) or a password **made in this project** (`getAdminPasswordChallenge`,
  `setAdminPasswordWithEmailOTP`; office passwords are per Apps Script project, as members' are). The
  code always goes to the row that was chosen, never to the other sign-in that shares the number.
- **The office page here is the sign-in and nothing else** (owner, same day: "in the Vishwas portal the
  relative options only be provided extra things not to add here which are not relatively needed"):
  the level signed in as, the User ID, and **Open the present app**, where every office screen is.
  `epfVishwasOffice` returns only that; the pending-case counts that were built first were taken out
  again. The owner chose this on a card: office people are sent to the present app.
- **The member cuts and zooms the photo**, as when a profile photo is set in WhatsApp (owner: "cannot
  be customised the size like whatsapp"). Choosing a picture opens **Keep which part?** (`pr-cut`):
  one finger moves it, two fingers or the slider come closer, the round face of the app is drawn over
  the square, and only the chosen square (320 px JPEG) is sent. The picture is opened with
  `createImageBitmap` first, so a photo kind the page cannot draw as a picture is still taken.
- **Why saving a photo was refused** (owner: "not allowing"): Google asks for the Drive permission only
  when the code touches Drive, and `epfVishwasStart` never did, so the photo folder could not be made.
  It now opens the folder, so **one more run of `epfVishwasStart` in the editor allows photos**; until
  then the app says exactly that instead of a bare refusal.
- Dry run `epfDryRunOfficeDoor` (13 checks: three accounts on one number, an email that opens one,
  a number of nobody, the office page read only, a member sign-in refused); all 2,323 pass. Screens
  pressed through in a browser at 390 px in Crystal and the Society look with made-up office rows.
  Not yet tested in Apps Script.

## Version 1.6 (27-12-2026: the receipt shared from the UPI app)

- Checked every ask of this project against the code, one by one, after the owner wrote "include everything
  carefully". One thing only was missing: a receipt **shared straight into the app from the UPI app** (Android).
  The icon page already kept it (`sw.js`, `app.js`, `share_target` in the manifest) and handed it over, but the
  page took it with `MemberPayUI.html`'s own listener, which looks for the present apps' login screen and so
  failed here without a word.
- `SimpleAppUI.html` now takes it itself (`shared`, `takeShared`, one `message` listener, origin `LAUNCH` and the
  top window only, a picture of at most 20 MB): the payment screens open at **Choose the receipt** with that
  picture already being read, as if the member had pressed "I have already paid". Signed out, it is kept until the
  sign-in (`enter`). Nothing is recorded before Send. iPhones have no such sharing (Apple does not list
  home-screen apps in Share), so those members pick the screenshot from Photos.
- Everything else the owner has asked for in this project is in: see the sections above.

## Version 1.7 (27-12-2026: the payment page carries what the present apps' page carries)

- The owner's screenshot of 1.5 (Amsha Nidhi, Step 3 of 4, Scan and pay ₹525): only the QR and one half-hidden
  line "I am on the phone with my UPI app"; no UPI ID, no Copy, no Save the QR picture, no app buttons in sight. They
  were all there, but one press away inside the window of `MemberPayUI.html`, behind a line that did not say so.
- `pay-qr` in `SimpleAppUI.html` now shows on the page itself, under the QR: **Pay to, UPI ID, Amount to type**
  (from `epfGetPublicPaymentQr`, the same details the QR is made from; `UPI`, `upiRows`), **Copy the UPI ID** (copies at
  once), and the device's own app line named as it is: **Pay with CRED · Pay with Google Pay** on an iPhone, **Open my
  UPI app** on Android, **Save the QR picture** on a computer; that line opens the present apps' window, where those
  buttons and Save the QR picture are. **No link or QR was changed**: the links are still made only in `MemberPayUI.html`.
- The heading cut at the top in the screenshot was the page scrolled under the step band, not a fault.

## Version 1.8 (27-12-2026: explanations in Kannada, Face Login, the short code email)

- **Long explanations in Kannada too** (owner on a card: "B. In kannada also use as Face Login"): with Kannada chosen, the
  subtitle of each option, the line under a question, the help ("Not sure?") and the "why / what to do" sheets show the
  Kannada line first and the English under it (`LONG` from `EPF_SIMPLE_LONG` in `SimpleWordsUI.html`, `kl()` in
  `SimpleAppUI.html`). Sanskrit pages are as before. Lines that carry a figure stay in English alone. **A new explanation
  needs its line `English|Kannada` in `EPF_SIMPLE_LONG`.**
- The Kannada word for face login is **ಫೇಸ್ ಲಾಗಿನ್** everywhere (owner's word), not ಮುಖ ಲಾಗಿನ್.
- **The code email** (owner, all three apps): taken from epf-society `CodeEmail.js` (version 2.40.0 there): the code first in the
  subject so the phone's notification shows it, short lines in Kannada then English, the Society logo with a turning ring
  below. Nothing of it is written here.
- **Payment page = the present apps' new one** (taken `MemberPayUI.html`, `epfPay.ways`): amount, QR, Save the QR picture (JPG,
  PNG, PDF, Copy), UPI ID with the amount to type, I have paid, app buttons folded as "Coming soon". The page of 1.7 used
  functions that file no longer has; `pay-qr` now only places `ways`. No link or QR was changed.
- Dry run: all 2,327 pass. Pay page and Kannada pages looked at in a browser (Pixel 7, Crystal). Not yet tested in Apps Script.

## Version 1.9 (28-12-2026: the WhatsApp invitation; goes to `main` only on the owner's word)

- **ವಿಶ್ವಾಸ್ ಆಹ್ವಾನ Vishwas Ahvana · Invite to the app**: an option of its own, at the foot of the home page and on the office page
  (owner: "this link should be separate option"). Words in `app/InviteUI.html`: from the office page the owner's own letter in the
  first person (the effort, "it should not go to waste", the new generation nano society, why the name is Vishwas); from a member
  a short message to pass on. Send on WhatsApp opens `wa.me` with the words ready (people are chosen in WhatsApp, nothing goes by
  itself); Copy the message for the rest. Keep the letter short: the whole of it travels in the link (about 5,400 characters).
- The link in it is the icon page with `?v=<number of the app>`, a shorter form of `?app=<the /exec address>`; both work. The number
  comes from the running app, so no address is written in the repository.
- The icon page has the picture and words WhatsApp shows with the link (`og:` lines in `index.html`, `icons/invite.jpg`), and the
  registered name of 27-12-2026. `Config.js` here still has the earlier name until the rules are taken again.
- Looked at in a browser with made-up data at 390 px. Not yet tested on a real phone or in WhatsApp.

## The link of the app, and the icon (27-12-2026)

- **The /exec link must never change.** `update.ps1` makes a deployment once and keeps its ID in
  `%USERPROFILE%\vishwas.deployment.txt` (`vishwas-accounts.deployment.txt` for accounts@); every
  later run only updates that same deployment, so the address stays. If that note is lost the script
  now takes the deployment already in the project again (`clasp list-deployments`, never the @HEAD
  one) and makes a new link only when the project has none. **A "New deployment" pressed by hand in
  the editor makes a second link: use Manage deployments → pencil → New version instead.**
- The script now also prints the **icon-page link with the address in it**,
  `https://namadevbadiger-221126.github.io/Unified-Vishwas-Portal/?app=<the /exec address>`: opened
  on the phone it saves the address there, and then Chrome's "Install app" or Safari's "Add to Home
  Screen" puts the icon on. The icon opens the Pages page, which opens the app, so new code needs no
  new icon.
- **The manifest is in `index.html` from the start** (it used to be added by `app.js` only after the
  address was known, so Chrome offered no "Install app" on a phone that had not saved it yet, and the
  icon came out as a plain bookmark). On an iPhone `app.js` takes the manifest away again, because
  there the icon keeps the address that is on screen. Cache `epf-vishwas-v4`.

## How it came to be (from the epf-society brief; `?simple=1`, `vishwas/` and "both apps" are of that time)

- 26-12-2026 (owner: a separate, simple app, "no need to type anything only to select and go", "step by step",
  "Should not change anything in the existing"; then "Create this new as a separate branch"): **simple member app**
  (`SimpleApp.js`, `SimpleAppUI.html`, both apps, same files). Built on the branch `simple-member-app`, merged 27-12-2026. Own look (deep colours, gold graphs, waves), no portal theme in it. The page is
  `…/exec?simple=1` inside the two existing projects, because passwords and sessions live there; the existing code
  has only one new line in `doGet`. Home: My profile, My shares, My loans, Meetings, Pay the Society, Help. **Every
  rule stays in the portal's own functions** (`epfSmartPayment…`, `epfEasyLoan…`, `epfPay`, member details, votes,
  enquiry); `epfSimpleHome` only reads. A wrong choice opens a sheet that says why and what can be done (`W(…)`);
  typing is only asked where nothing can be chosen (names, email, own reason). A graph is shown only when the ledger
  comes to today's balance. Left to the present app, with a link: several nominees, steps after a sanction, new
  membership, withdrawal. Dry run `epfDryRunSimpleApp` (9 checks). Pressed through in a browser with the test members in both
  apps: login, payments, festival and regular loan to submission, details, nominee, vote, messages. Not covered:
  special provision, deposit loan, fee refund; reading by Google, real emails, a real phone. Not yet tested in
  Apps Script.
  Same day (owner): **the Society's own names** in it, table `NM` in `SimpleAppUI.html` (Devanagari, how it is said, plain
  English): Amsha Nidhi = shares, Sahaya Bandhu = loan, Runa Gati = loan movement, Runa Shesha = loan balance, Amsha Samriddhi =
  share growth, Samriddhi Amsha = dividend, Sahaya Samriddhi = interest. **Always show the plain word under the name**
  (`named`, `ON`). No dividend is recorded anywhere, so that option says so and leads to the meeting or to a message. Letters
  (`SimpleFontsUI.html`, inside the app, both apps): English Book Antiqua where the device has it, else TeX Gyre Pagella (same
  design); Sanskrit and ₹ Tiro Devanagari Sanskrit; Kannada Nudi 06, as in the present apps.
  27-12-2026 (owner): the name is **Unified Vishwas Portal** in both accounts (this replaces the name choices and Book Antiqua above).
  - **Language** asked first: Kannada and English, or Sanskrit and English (Settings changes it); the Indian language stands first
    (`SimpleWordsUI.html`). Few options on a page, the rest under "More choices".
  - **Looks: only the four existing themes** (Light, Dark, Crystal, Society); each app opens in its own. Claude's own colours and cut /
    folded facets were refused ("folded paper", "not professional"): never bring them back. Names in the script's own hand; reading text and
    figures in plain letters.
  - **Home page = Circle** (chosen by the owner from three): the Society logo in turning rings, the four parts round it.
  - **Face login** (`FaceLogin.js`): the phone's own face / finger / screen lock check (passkey), asked by the icon page because Apps Script pages
    may not; the server checks the signature. No picture of a face anywhere. Members only; turned on after a sign-in (with the first password a
    code from the email as well); ends when the email changes. Sheet **Face Logins**.
  - **Icon page `vishwas/`** (see its HOW-TO-INSTALL.md), one for both accounts; it goes live only from `main`.
  Dry run `epfDryRunFaceLogin` (31 checks, with the worked example of RFC 6979); all 2,295 pass in both apps. From the icon page to the member's page
  pressed through in a browser with a made-up phone key. Not covered: a real phone, Apps Script itself. **Merged into `main` the same day on the owner's word
  ("merge it"), version 2.36.0.** At that time it opened with `/exec?simple=1`; the two portals have no button to it (they were not to be changed), only a Help topic.
