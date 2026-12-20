#!/usr/bin/env node
/**
 * Basic structural validator for a JSON CV. This is not an ATS scanner.
 * Usage: node scripts/validate-cv.mjs path/to/cv.json
 */
import fs from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('Usage: node scripts/validate-cv.mjs path/to/cv.json');
  process.exit(2);
}

let cv;
try {
  cv = JSON.parse(fs.readFileSync(file, 'utf8'));
} catch (error) {
  console.error(`Cannot read valid JSON from ${file}: ${error.message}`);
  process.exit(2);
}

const issues = [];
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
if (!isObject(cv)) {
  console.error('Invalid CV: root value must be a JSON object.');
  process.exit(2);
}

const personal = isObject(cv.personal) ? cv.personal : {};
const hasName = Boolean(String(personal.prenom ?? personal.firstName ?? '').trim() || String(personal.nom ?? personal.lastName ?? '').trim() || String(personal.name ?? '').trim());
if (!hasName) issues.push({ severity: 'warning', field: 'personal.name', message: 'Candidate name is missing.' });
if (!String(personal.email ?? '').trim() && !String(personal.telephone ?? personal.phone ?? '').trim()) {
  issues.push({ severity: 'warning', field: 'personal.contact', message: 'No email or phone number is present.' });
}

for (const key of ['experiences', 'education', 'languages', 'certifications', 'projects']) {
  if (cv[key] !== undefined && !Array.isArray(cv[key])) {
    issues.push({ severity: 'error', field: key, message: `Expected ${key} to be an array.` });
  }
}
for (const [section, entries] of [['experiences', cv.experiences], ['education', cv.education]]) {
  if (!Array.isArray(entries)) continue;
  entries.forEach((entry, index) => {
    if (!isObject(entry)) {
      issues.push({ severity: 'error', field: `${section}[${index}]`, message: 'Entry must be an object.' });
      return;
    }
    const primary = section === 'experiences'
      ? (entry.poste ?? entry.title ?? entry.role)
      : (entry.diplome ?? entry.degree ?? entry.qualification);
    if (!String(primary ?? '').trim()) {
      issues.push({ severity: 'warning', field: `${section}[${index}]`, message: `Missing ${section === 'experiences' ? 'job title' : 'qualification'}.` });
    }
  });
}

const errors = issues.filter((x) => x.severity === 'error').length;
console.log(JSON.stringify({ valid: errors === 0, file, issueCount: issues.length, issues }, null, 2));
process.exit(errors ? 1 : 0);
