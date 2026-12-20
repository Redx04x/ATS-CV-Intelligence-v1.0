# ATS CV Intelligence

A bilingual (French/English) AI-agent skill for evidence-based CV analysis, ATS-readability review, job-description matching, keyword gap analysis, and tailored CV writing.

## Scope

This skill provides instructions and supporting reference material for an AI agent. It is not a standalone CV-builder website, does not include a hosted backend, and does not require a creator-owned Gemini API key. The agent uses the model and document/file capabilities available in the buyer's environment.

## Contents

- `SKILL.md` — skill metadata and workflow
- `references/` — evaluation, matching, writing, and quality-control methodology
- `templates/` — reusable report and CV structures
- `examples/` — sample requests and expected behavior
- `scripts/validate-cv.mjs` — optional structural JSON validator
- `tests/` — automated tests and sample CV fixture

## Validation script

Requires Node.js 18 or later. Run:

```bash
node scripts/validate-cv.mjs path/to/cv.json
```

Run automated tests:

```bash
node --test tests/validate-cv.test.mjs
```

The validator checks common JSON structure, selected missing fields, entry types and date-format clarity. It does not parse PDFs, evaluate ATS compatibility, verify candidate claims, or score a CV. Warnings and suggestions do not make the JSON invalid; structural errors do.

## Privacy and accuracy

Do not send CV content to external services without the user's explicit consent. Never fabricate candidate facts. Any CV-readability assessment is indicative and is not a proprietary ATS score or a hiring prediction.
