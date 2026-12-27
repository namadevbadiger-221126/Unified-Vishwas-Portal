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
