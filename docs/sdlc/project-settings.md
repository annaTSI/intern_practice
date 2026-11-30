# Project settings

Pilot configuration recorded on 27 November 2026. **Pilot execution is blocked** by the baseline startup failure and missing quality-gate tooling and policies below. Recording these gaps does not waive any mandatory gate.

## Repository and pilot task

- Repository: <https://github.com/annaTSI/intern_practice>
- Base branch: `main`
- Inspected base commit: `5baf1c3c1d7a8cbb961456fe10d11c77df40c348`
- Settings task: [#36 - Configure SDLC pilot project settings](https://trello.com/c/BtavHST9)
- Settings branch: `feature/36-pilot-project-settings`
- Scope: configure this document from verified repository and Trello information. Application fixes, new test tooling and execution of a feature pilot require their own approved scope.

## Trello connection

- Primary tracker access: configured Trello MCP connector. Board/list reads and tracker writes have been verified in the current session. Verify connector availability again in any new Codex CLI session.
- Board: [TSI Projects - Anna Team](https://trello.com/b/rAsmMAoA/tsi-projects-anna-team)
- Workspace raw ID: `5ff16831a93036535d868d70`
- Board raw ID: `5ff6afa1c910150e72bfe5f9`
- Board ARI: `ari:cloud:trello::board/workspace/5ff16831a93036535d868d70/5ff6afa1c910150e72bfe5f9`

The following open lists and their order were verified through MCP. IDs are not secrets.

| List | Raw list ID |
| --- | --- |
| Backlog | `6b098b6601463b130d2cbb42` |
| Analysis | `6b098b68827fcd102aeebc96` |
| Planning | `6b098b69ceeb19e03e38af2f` |
| Ready for Dev | `6b098b6b89f3a18268877329` |
| In Development | `6b098b6d40dca70fc56c088a` |
| Unit Testing | `6b098b6f4f52ffeaa936f1c4` |
| QA Testing | `6b098b72581612c7d4e80bae` |
| PR Review | `6b098b746f28ba835e354bff` |
| Changes Requested | `6b098b7579320aa1644ba9fb` |
| Ready to Merge | `6b098b7729950e95e163385b` |
| Blocked | `6b098b795c5f3972ca8f74fa` |
| Done | `6b098b7b1064f4cf6865b1d6` |

MCP list operations use a list ARI: append the raw list ID to `ari:cloud:trello::list/workspace/5ff16831a93036535d868d70/`. For example, Backlog is `ari:cloud:trello::list/workspace/5ff16831a93036535d868d70/6b098b6601463b130d2cbb42`.

Read existing cards before creating a task to avoid duplicates. Each agent comments at start and finish; only the lead moves cards. After a write timeout, read and reconcile the current state before retrying. Do not automatically retry writes.

`scripts/tracker.py` is an optional REST fallback and uses raw board, list and card IDs. It requires `TRELLO_KEY` and `TRELLO_TOKEN` supplied securely through the environment; never commit them. Separate credentials are unnecessary for MCP operations. Example read-only fallback: `python scripts/tracker.py lists 5ff6afa1c910150e72bfe5f9`.

## Runtime and baseline evidence

- Observed environment: Windows PowerShell, Node.js `v24.14.0`, npm `11.9.0`. These are observed versions, not an approved CI version pin.
- App: Express 5, CommonJS JavaScript, with static HTML views.
- Start command: `npm.cmd start` (`nodemon app.js` in `package.json`). Direct foreground start: `node app.js`.
- Baseline inspected at the base commit above; the checks below were run before this documentation-only update.
- Local evidence log: `.git/sdlc-evidence/36-project-settings.log` (local-only; durable handoff evidence is recorded on card #36).

| Command | Observed result | Meaning |
| --- | --- | --- |
| `node --check app.js` | Exit 0 | Syntax check only; does not establish a successful build, type check or runtime. |
| `npm.cmd test` | Exit 1: `Error: no test specified` | Existing placeholder; no working unit suite. |
| `node app.js` | Exit 1: `MODULE_NOT_FOUND` for `../routes/admin` at `app.js:5` | Startup blocked; runtime behavior and routes are unverified. |

## Mandatory quality gates

Use the stages and gates in `workflow.md`. Missing commands remain blocked or pending until configured and approved; none is implicitly not applicable.

| Gate | Command / policy and current status |
| --- | --- |
| Documented requirements and acceptance criteria | Task-specific requirements required before feature development. Settings task requirements are recorded on card #36; a feature pilot still needs approved scope and measurable criteria. |
| Successful build | Blocked: no build command configured in `package.json`; startup also fails. Select a project-appropriate validation command or obtain an explicit human exception. |
| Lint and formatting | Blocked: no configured command or tooling. |
| Static type checks | Blocked: no configured command or tooling. JavaScript syntax checking does not satisfy this gate. |
| Unit tests | Blocked: `npm.cmd test` is a failing placeholder. |
| Integration tests | Blocked: no configured command or suite. |
| Functional / E2E tests | Blocked: no configured command or suite; app startup fails. |
| Minimum coverage threshold | Blocked: no coverage command, tool or approved threshold. |
| Security and dependency scan | Pending: no project-approved scan command or policy; no scan pass recorded. |
| Independent review | Pending: review of the exact feature head is required. No independent review pass recorded for this settings update. |
| Blocking comments resolved | Pending: verify against the latest PR head after review and fixes. |
| Required GitHub approval | Pending: independent human approval required by workflow; named reviewer, required approval count, branch protection and required checks still need configuration/verification. Agents sharing credentials do not satisfy independent human approval. |

CI remains unconfigured: `.github/workflows/sdlc-ci.example.yml` is an inactive example with a deliberately failing placeholder. Replace its setup and commands with real project checks before enabling it. No CI result is claimed.

## Test environment and data

- Proposed local test target after startup is repaired: `http://localhost:3000`.
- Route targets from source: `GET /`, `GET /admin/add-products`, `POST /admin/store-products`, and an unknown path returning HTTP 404. These are planned checks, not verified runtime results.
- Use synthetic product form data only. No production data, accounts or live credentials are required for the proposed local checks.
- Integration/E2E setup, test fixtures and expected responses must be approved for the selected feature before execution.

## Conditions before running the feature pilot

1. Resolve the existing startup error under approved application-fix scope.
2. Configure real gate commands, test suites, coverage threshold and security policy, or obtain explicit human exceptions for genuinely inapplicable gates.
3. Configure and verify CI, required GitHub checks and an independent human reviewer.
4. Select one small feature, check for an existing card, record requirements and follow the staged workflow on one feature branch.

No merge or deployment is authorized by these settings. The lead must verify an explicitly authorized merge before moving the task to Done.
