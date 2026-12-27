#!/usr/bin/env node
/*
 * Takes the newest rules from the personal portal into app/ (rules.json says which files).
 *   node tools/take-rules.js <folder of the epf-society repository>
 * Then run the tests (tests/harness.js), look at git diff, commit.
 */
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), app = path.join(root, 'app'), plan = JSON.parse(fs.readFileSync(path.join(root, 'rules.json'), 'utf8'));
const from = process.argv[2] && path.join(path.resolve(process.argv[2]), plan.from);
if (!from || !fs.existsSync(from)) { console.error('Give the folder of the epf-society repository.'); process.exit(2); }

const wanted = fs.readdirSync(from).filter(f => f.endsWith('.js') && !plan.leaveOut.includes(f)).concat(plan.pages);
const clash = wanted.filter(f => plan.own.includes(f));
if (clash.length) { console.error('The portal now has a file with the name of an own file: ' + clash.join(', ')); process.exit(1); }
const text = {};
wanted.forEach(f => { text[f] = fs.readFileSync(path.join(from, f), 'utf8').replace(/\r\n/g, '\n'); });
plan.change.forEach(c => {
  if ((text[c.file] || '').split(c.find).length !== 2) { console.error(c.file + ': expected once: ' + c.find + '\nNothing was changed.'); process.exit(1); }
  text[c.file] = text[c.file].split(c.find).join(c.put);
});
fs.readdirSync(app).filter(f => !plan.own.includes(f) && !text[f]).forEach(f => { fs.unlinkSync(path.join(app, f)); console.log('No longer in the portal, removed: ' + f); });
Object.keys(text).forEach(f => fs.writeFileSync(path.join(app, f), text[f]));
fs.writeFileSync(path.join(root, 'tests/DryRunTests.js'), fs.readFileSync(path.join(from, 'DryRunTests.js'), 'utf8'));
const size = fs.readdirSync(app).reduce((n, f) => n + fs.statSync(path.join(app, f)).size, 0) / 1048576;
console.log(fs.readdirSync(app).length + ' files, ' + size.toFixed(2) + ' MB (Apps Script takes about 10 MB).');
