# Workflow
1. project_manager: locate/create card; Backlog -> Analysis.
2. business_analyst: fill requirements template; obtain clarification for ambiguity.
3. architect: fill implementation plan; Planning -> Ready for Dev after scope/design approval if risky.
4. developer: verify clean working tree, fetch base, create feature/<task>-<slug>; In Development. No destructive reset.
5. unit_tester: Unit Testing; add tests and run suite with coverage. Return defects to developer.
6. qa_engineer: QA Testing; validate all acceptance criteria and integration/E2E. Return defects to developer, rerun checks.
7. pr_manager: PR Review; push authorized branch, create linked PR, record URL and head SHA.
8. code_reviewer: review exact head, publish findings; Changes Requested if blocking issues. Developer fixes, repeat testing/review. After three unsuccessful cycles escalate.
9. Lead: verify all gates and required platform approvals on latest head; Ready to Merge. Wait for authorized merge; verify merged PR then Done. If blocked, move to Blocked and record resume stage.

## Mandatory gates
- Documented requirements and acceptance criteria
- Successful build
- Lint and formatting
- Static type checks
- Unit tests
- Integration tests
- Functional / E2E tests
- Minimum coverage threshold
- Security and dependency scan
- Independent review
- Blocking comments resolved
- Required GitHub approval

Use project-approved commands and coverage threshold. Record exit code, evidence path and SHA per gate. If a gate is not applicable, require explicit human exception; never silently pass. CI cannot substitute for human approval. Tracker outage blocks stage transition until reconciled. Store evidence in a task-specific local log, redact secrets, link durable CI results. Use templates below.
