#!/usr/bin/env node
/**
 * Structural and editorial pre-checks for a JSON CV.
 * This is not an ATS scanner and does not predict hiring outcomes.
 * Usage: node scripts/validate-cv.mjs path/to/cv.json
 */

import fs from 'node:fs';

const isObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const text = (value) => String(value ?? '').trim();

function validMonthYear(value) {
  const input = text(value).toLowerCase();
  if (!input) return false;
  if (/^(present|current|now|aujourd'hui|en cours|actuel|actuelle)$/i.test(input)) return true;

  let match = input.match(/^(0?[1-9]|1[0-2])[\/.-](\d{4})$/);
  if (match) return true;

  match = input.match(/^(\d{4})[-/](0?[1-9]|1[0-2])$/);
  if (match) return true;

  return /^\d{4}$/.test(input);
}

function add(issues, severity, field, message) {
  issues.push({ severity, field, message });
}

/**
 * Validate common CV JSON shapes without assuming every candidate has
 * professional experience or optional sections.
 */
export function validateCv(cv) {
  const issues = [];

  if (!isObject(cv)) {
    return {
      valid: false,
      issueCount: 1,
      summary: { errors: 1, warnings: 0, suggestions: 0 },
      issues: [{ severity: 'error', field: '$', message: 'CV root must be a JSON object.' }],
    };
  }

  const personal = isObject(cv.personal) ? cv.personal : {};
  const name = [
    personal.name,
    personal.fullName,
    [personal.prenom ?? personal.firstName, personal.nom ?? personal.lastName].filter(Boolean).join(' '),
  ].map(text).find(Boolean);

  if (!name) add(issues, 'warning', 'personal.name', 'Candidate name is missing.');

  const email = text(personal.email);
  const phone = text(personal.telephone ?? personal.phone);
  if (!email && !phone) {
    add(issues, 'warning', 'personal.contact', 'No email or phone number is present.');
  } else if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    add(issues, 'warning', 'personal.email', 'Email address does not match a common email format.');
  }

  const arraySections = [
    'experiences', 'experience', 'education', 'formation',
    'skills', 'competences', 'languages', 'langues',
    'certifications', 'projects',
  ];
  for (const key of arraySections) {
    if (cv[key] !== undefined && !Array.isArray(cv[key])) {
      add(issues, 'error', key, `Expected "${key}" to be an array.`);
    }
  }

  const experienceKey = Array.isArray(cv.experiences) ? 'experiences'
    : Array.isArray(cv.experience) ? 'experience' : null;
  if (experienceKey) {
    cv[experienceKey].forEach((entry, index) => {
      const field = `${experienceKey}[${index}]`;
      if (!isObject(entry)) {
        add(issues, 'error', field, 'Experience entry must be an object.');
        return;
      }

      const title = text(entry.poste ?? entry.title ?? entry.role ?? entry.jobTitle);
      if (!title) add(issues, 'warning', field, 'Job title is missing.');

      const employer = text(entry.entreprise ?? entry.company ?? entry.employer);
      if (!employer) add(issues, 'suggestion', field, 'Employer or organization is not specified.');

      const description = entry.description ?? entry.responsibilities ?? entry.missions;
      if (!text(description) && !(Array.isArray(description) && description.some((item) => text(item)))) {
        add(issues, 'suggestion', field, 'No responsibilities or contribution details are provided.');
      }

      const start = entry.dateDebut ?? entry.startDate ?? entry.start;
      const end = entry.dateFin ?? entry.endDate ?? entry.end;
      if (start && !validMonthYear(start)) {
        add(issues, 'warning', `${field}.startDate`, 'Start date format is unclear; use MM/YYYY or YYYY-MM.');
      }
      if (end && !validMonthYear(end)) {
        add(issues, 'warning', `${field}.endDate`, 'End date format is unclear; use MM/YYYY, YYYY-MM, or Present.');
      }
    });
  }

  const educationKey = Array.isArray(cv.education) ? 'education'
    : Array.isArray(cv.formation) ? 'formation' : null;
  if (educationKey) {
    cv[educationKey].forEach((entry, index) => {
      const field = `${educationKey}[${index}]`;
      if (!isObject(entry)) {
        add(issues, 'error', field, 'Education entry must be an object.');
        return;
      }
      const qualification = text(entry.diplome ?? entry.degree ?? entry.qualification ?? entry.title);
      if (!qualification) add(issues, 'warning', field, 'Qualification or degree is missing.');
      if (!text(entry.etablissement ?? entry.institution ?? entry.school)) {
        add(issues, 'suggestion', field, 'Institution is not specified.');
      }
    });
  }

  for (const key of ['skills', 'competences', 'languages', 'langues', 'certifications', 'projects']) {
    if (!Array.isArray(cv[key])) continue;
    cv[key].forEach((entry, index) => {
      if (typeof entry !== 'string' && !isObject(entry)) {
        add(issues, 'error', `${key}[${index}]`, 'Entry must be a string or an object.');
      } else if (typeof entry === 'string' && !entry.trim()) {
        add(issues, 'warning', `${key}[${index}]`, 'Entry is empty.');
      }
    });
  }

  const summaryText = text(cv.summary ?? cv.profile ?? cv.profil ?? cv.resume);
  if (!summaryText) {
    add(issues, 'suggestion', 'summary', 'No professional summary/profile is provided. This section is optional.');
  }

  const errors = issues.filter((item) => item.severity === 'error').length;
  const warnings = issues.filter((item) => item.severity === 'warning').length;
  const suggestions = issues.filter((item) => item.severity === 'suggestion').length;

  return {
    valid: errors === 0,
    issueCount: issues.length,
    summary: { errors, warnings, suggestions },
    issues,
  };
}

function runCli() {
  const file = process.argv[2];
  if (!file) {
    console.error('Usage: node scripts/validate-cv.mjs path/to/cv.json');
    process.exitCode = 2;
    return;
  }

  let cv;
  try {
    cv = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    console.error(`Cannot read valid JSON from ${file}: ${error.message}`);
    process.exitCode = 2;
    return;
  }

  const result = validateCv(cv);
  console.log(JSON.stringify({ file, ...result }, null, 2));
  if (!result.valid) process.exitCode = 1;
}

if (process.argv[1] && new URL(import.meta.url).pathname === new URL(`file://${process.argv[1]}`).pathname) {
  runCli();
}
