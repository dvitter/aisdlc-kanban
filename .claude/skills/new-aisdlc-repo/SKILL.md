---
name: new-aisdlc-repo
description: Initiate a brand new repo with AI SDLC folders and files setup with starting rules and processes.
---

# New AI SDLC Repo

This skill helps you create a new repository for AI Software Development Life Cycle (SDLC) projects. It sets up the necessary folder structure, files, and initial configurations to get you started with your AI project. This project will follow the Anthropic AI SDLC guidelines and best practices. The process will use these stages:
1. Plan
2. Design
3. Build
4. Test
5. Deploy
6. Monitor

## Setup Steps
1. Verify the repo is empty and there are no code files, a /docs folder, or an AGENTS.md file. A README.md and pre-created skills are ok.

2. Create the following folder structure:
   ```
   /docs
   /docs/intents
   /docs/plans
   /docs/specs
   /docs/tests
   ```
3. Create the following files with initial content:
  - /docs/spec.md - the central spec file. The details for each area of the project will be contained in sub-files under /docs/specs, so note that in this file, and as the project grows create new files in /docs/specs and update /docs/spec.md.
  - /docs/TECH_STACK.md - the tech stack file. This file will contain the details of the tech stack used in the project.
  - /docs/STANDARDS.md - the standards file. This file will contain the coding standards and best practices to be followed in the project.
  - /docs/BRANDING.md - the branding file. This file will contain the branding guidelines for the project.
  - /docs/STATUS.md - the status file. This file will contain the current status of the project, including progress updates and any issues encountered. Items tracked in status need to communicate which of the 6 stages of the AI SDLC each item is in. This file will be updated regularly to reflect the current state of the project.
  - /docs/IMPROVE.md - the improvement file. This file will contain suggestions for improvements to the project, including any feedback received from stakeholders or team members.
  - /docs/REVIEW.md - the review file. This file will contain guidance on how to perform code reviews and what to look for when reviewing code. This file will be updated as the project progresses and new best practices are identified.
  - /docs/mockups - the mockups folder. This folder will contain any mockups or wireframes created for the project. These files will be used to guide the design and development of the project.

4. Under /docs/intents create a file called mvp.md. This file will contain the details of the minimum viable product (MVP) for the project. It will outline the core features and functionality that need to be implemented in order to have a working version of the project.

5. Create the AGENTS.md file in the root folder. This file should describe where all of the content under /docs is coming from and how it is being generated. It should also describe the agents that are being used to generate the content and how they are being used. This file will be updated as new agents are added or existing agents are modified. It must also include these rules:
   - Intent files go in /docs/intents.
   - Plans for the Build stage go in /docs/plans.
   - Specs go in /docs/specs. Each time a new spec is added, update /docs/spec.md to include it.

6. Crete the /src folder where all source code will be located.

7. Create a .gitignore file in the root folder. If one already exists, keep its contents and add only the missing entries. Include at least the following, then add entries for the project's tech stack once it is known:
   ```
   # Secrets and local settings
   .env
   .env.*
   !.env.example
   .claude/settings.local.json
   CLAUDE.local.md

   # Logs and temporary files
   *.log
   tmp/

   # OS and editor files
   .DS_Store
   Thumbs.db
   ```


8. Ask the user if they would like you to set up each of the following. Wait for their answers before continuing, and skip anything they decline.
   1. **Playwright MCP for testing.** If they say yes, run this from the root folder, which saves the configuration to a .mcp.json file that can be committed and shared:
      ```
      claude mcp add --scope project playwright -- npx @playwright/mcp@latest
      ```
      On native Windows (not WSL), use `-- cmd /c npx @playwright/mcp@latest` if the server fails to connect. Tell the user they need Node.js installed, and that they must restart Claude Code and approve the server before using it.
   2. **Tech stack.** Ask what technologies they plan to use (frontend, backend, database, cloud, testing, CI/CD and anything else). Use the answers to populate /docs/TECH_STACK.md and to add the matching entries to .gitignore. Write "TBD" for anything they haven't decided; do not choose for them.
   3. **gitleaks for secret scanning before push.** If they say yes, do all of the following.

      Create .githooks/pre-push with exactly this content:
      ```sh
      #!/bin/sh
      # Scan the commits being pushed with gitleaks. Any failure blocks the push.
      # Git passes the remote name as $1 and one line per ref on stdin.

      if ! command -v gitleaks >/dev/null 2>&1; then
          echo "pre-push: gitleaks not found, push blocked. Install it (see README.md)." >&2
          exit 1
      fi

      remote="$1"
      status=0

      while read -r local_ref local_sha remote_ref remote_sha; do
          # An all-zero local sha means the ref is being deleted: nothing to scan.
          case "$local_sha" in
              *[!0]*) ;;
              *) continue ;;
          esac

          # Every commit reachable from this ref that the remote does not already have.
          range="$local_sha --not --remotes=$remote"

          # gitleaks can report success when git log fails, so check the range first.
          if ! git rev-list $range >/dev/null; then
              echo "pre-push: cannot list the commits for $local_ref, push blocked." >&2
              exit 1
          fi

          # --diff-merges also scans changes made while resolving a merge.
          gitleaks git --redact --verbose --no-banner \
              --log-opts="--diff-merges=first-parent $range" . || status=1
      done

      if [ "$status" -ne 0 ]; then
          echo "pre-push: gitleaks failed, push blocked." >&2
      fi
      exit "$status"
      ```

      Add these lines to .gitattributes in the root folder, creating it if needed and keeping anything already there:
      ```
      # Git hooks run under sh, which needs LF line endings
      .githooks/* text eol=lf
      ```

      Add this section to README.md, creating the file if needed and keeping anything already there:
      ```markdown
      ## Setup

      A `pre-push` hook runs [gitleaks](https://github.com/gitleaks/gitleaks) on the commits being pushed and blocks the push if it finds a secret. Set it up once in each clone:

      1. Install gitleaks (Windows: `winget install Gitleaks.Gitleaks`, macOS: `brew install gitleaks`).
      2. Enable the hooks: `git config core.hooksPath .githooks`

      If gitleaks reports a real secret, remove it from the unpushed commits (deleting it in a new commit is not enough) and rotate it. For a false positive, add the finding's fingerprint to `.gitleaksignore`.
      ```

      Then run these from the root folder. The first marks the hook as executable in git, which macOS and Linux require, and the second enables it in this clone:
      ```
      git add --chmod=+x .githooks/pre-push
      git config core.hooksPath .githooks
      ```

      Check that gitleaks is installed with `gitleaks version`. If it is not, tell the user to install it as described in the README, because the hook blocks every push until they do.

9. Finish by telling the user:
   - The repo has been set up. List what was created and anything they skipped.
   - They should commit their changes and push them to their repo.
   - Their next step is to start with the MVP plan in /docs/intents/mvp.md and use it to create their initial intent file in /docs/intents. All intent files go in that folder. Plans go in /docs/plans during the Build stage.
