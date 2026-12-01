# Join the shared project

Repository: https://github.com/DanielTsao0103/SRC-intex-S1-6

## Access
The repository is private. Daniel needs each teammate’s GitHub username before granting access. An ordinary repository link does not grant permission. Accept the repository invitation, then clone with GitHub Desktop or your preferred Git client.

```sh
git clone https://github.com/DanielTsao0103/SRC-intex-S1-6.git
cd SRC-intex-S1-6
```

Open that folder in your coding tool and give the AI the prompt in AI_START_HERE.md. Make it read the actual files, including AGENTS.md. An AI chat that cannot access the private repo needs a local clone or explicit repository access through its own connector.

## Pick up work
Check Trello and coordinate scope first. Inspect local changes before switching branches. For a clean checkout:

```sh
git status
git fetch origin
git switch main
git pull --ff-only origin main
git switch -c yourname/task-name
```

If there are uncommitted changes or a fast-forward fails, preserve the work and resolve that state before continuing. Do not use reset --hard to get past it.

Work on the card, update relevant docs, commit selected files, push your task branch and open a PR to main. Follow the included PR template and ask a teammate to review. Use task branches for implementation. Context-only updates use the [shared-brain fast path](../AGENTS.md#fast-path-for-context-only-shared-brain-updates).

## Current website setup

Follow the [root README run instructions](../README.md#run-the-current-website) for the current website on `main`. Install locked dependencies with `npm ci --prefix prototype`, then start the local development server. Validate with `npm run build --prefix prototype` and `npm run verify --prefix prototype`; the latter runs 17 local suites. No environment keys or database setup are required. Demo editor/form state is session-only and is not shared across teammates.

## Current setup limits
The repository includes the frontend app and local automated checks. AWS deployment and production integration remain open. The following repository-rule notes are historical setup evidence, not a fresh permissions audit: Squash merging and automatic deletion of merged task branches are enabled. GitHub rejected enforced main-branch protection for this private repository because the account plan requires GitHub Pro for that feature. The repository remains private; no plan was changed. Use pull requests and teammate review as the working agreement, but understand that GitHub is not enforcing the review requirement. Original Trello/FigJam submission requirements still apply.

Keep credentials and real client/beneficiary data out of git. Do not place executable AWS credentials in a file to help another AI deploy. Use the required AWS secret/identity setup when deployment work begins.
