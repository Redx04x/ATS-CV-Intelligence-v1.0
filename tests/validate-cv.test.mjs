import test from 'node:test';
import assert from 'node:assert/strict';
import { validateCv } from '../scripts/validate-cv.mjs';

test('accepts a structurally valid CV and reports only the optional summary suggestion', () => {
  const result = validateCv({
    personal: { name: 'Samira Example', email: 'samira@example.com' },
    experiences: [{
      title: 'Logistics Intern',
      company: 'Example Logistics',
      startDate: '2025-03',
      endDate: '2025-05',
      description: 'Supported stock inventory and order preparation.',
    }],
    education: [{ degree: 'Diploma in Logistics', institution: 'Example Institute' }],
    skills: ['Inventory control'],
    languages: [{ language: 'French', level: 'B2' }],
  });
  assert.equal(result.valid, true);
  assert.equal(result.summary.errors, 0);
  assert.equal(result.summary.warnings, 0);
  assert.equal(result.summary.suggestions, 1);
});

test('reports missing candidate name and contact as warnings', () => {
  const result = validateCv({ experiences: [], education: [] });
  assert.equal(result.valid, true);
  assert.ok(result.issues.some((item) => item.field === 'personal.name'));
  assert.ok(result.issues.some((item) => item.field === 'personal.contact'));
});

test('reports invalid section types and malformed entries as errors', () => {
  const result = validateCv({ experiences: 'not-an-array', education: [null] });
  assert.equal(result.valid, false);
  assert.ok(result.issues.some((item) => item.severity === 'error' && item.field === 'experiences'));
  assert.ok(result.issues.some((item) => item.severity === 'error' && item.field === 'education[0]'));
});

test('flags unclear dates without rejecting a CV', () => {
  const result = validateCv({
    personal: { name: 'Alex Example', phone: '+212600000000' },
    experiences: [{ title: 'Assistant', startDate: 'Spring 2024', endDate: 'Present' }],
  });
  assert.equal(result.valid, true);
  assert.ok(result.issues.some((item) => item.field === 'experiences[0].startDate'));
});

test('does not penalize candidates for having no experience', () => {
  const result = validateCv({
    personal: { name: 'New Graduate', email: 'graduate@example.com' },
    education: [{ degree: 'Bachelor', institution: 'University' }],
  });
  assert.equal(result.valid, true);
  assert.ok(!result.issues.some((item) => item.field === 'experiences'));
});

test('rejects a non-object root', () => {
  const result = validateCv([]);
  assert.equal(result.valid, false);
  assert.equal(result.summary.errors, 1);
});
