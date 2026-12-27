# Code Review

How to review code in this project. Update as new practices are identified.

## How to review
1. Read the related intent file in `/docs/plans` and specs in `/docs/specs`.
2. Review the diff against them.
3. Report findings by severity, with file and line.

## What to look for
- **Correctness:** matches the spec, handles edge cases and errors.
- **Security:** no committed secrets, input validated, access checked.
- **Tests:** behavior changes are covered and tests pass.
- **Standards:** follows [STANDARDS.md](STANDARDS.md) and [BRANDING.md](BRANDING.md).
- **Simplicity:** no unused code or needless duplication.
- **Docs:** specs, `spec.md` and `STATUS.md` are up to date.
