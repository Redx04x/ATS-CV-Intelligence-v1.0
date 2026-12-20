# ATS CV Intelligence

A bilingual (French/English) AI-agent skill for evidence-based CV analysis, ATS-readability review, job-description matching, keyword gap analysis, and tailored CV writing.

## Scope

This skill provides instructions and supporting reference material for an AI agent. It is not a standalone CV-builder website, does not include a hosted backend, and does not require a creator-owned Gemini API key. The agent uses the model and document/file capabilities available in the buyer's environment.

## Contents

- `SKILL.md` — skill metadata and workflow
- `references/` — evaluation, matching, writing, and quality-control methodology
- `templates/` — reusable report and CV structures
- `examples/` — sample requests and expected behavior
- `scripts/validate-cv.mjs` — optional basic JSON structure validator

## Local script

Requires Node.js 18 or later. Run:

```bash
node scripts/validate-cv.mjs path/to/cv.json
```

The script only checks basic JSON structure and selected missing fields. It does not parse PDFs, evaluate ATS compatibility, or score a CV.

## Privacy and accuracy

Do not send CV content to external services without the user's explicit consent. Never fabricate candidate facts. Any CV-readability assessment is indicative and is not a proprietary ATS score or a hiring prediction.

## Origin

The skill's initial design is informed by the author's separate ATS CV Generator project. This package is independently structured and does not include the original website's frontend or hosted services. Review the source project's licence and dependencies before redistributing any copied implementation code; this initial package contains newly written instructions and a standalone validator rather than copied application source.
