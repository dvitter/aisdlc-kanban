# aisdlc-kanban

## Setup

A `pre-push` hook runs [gitleaks](https://github.com/gitleaks/gitleaks) on the commits being pushed and blocks the push if it finds a secret. Set it up once in each clone:

1. Install gitleaks (Windows: `winget install Gitleaks.Gitleaks`, macOS: `brew install gitleaks`).
2. Enable the hooks: `git config core.hooksPath .githooks`

If gitleaks reports a real secret, remove it from the unpushed commits (deleting it in a new commit is not enough) and rotate it. For a false positive, add the finding's fingerprint to `.gitleaksignore`.
