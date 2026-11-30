# Requirements — task 37

Task: <https://trello.com/c/97KObMSa>. Priority: Normal.

The user requested a simple daily morning/end-of-day HTML habit checklist and the complete AI SDLC workflow through a PR, stopping for final merge approval. The user explicitly approved startup repairs and missing quality tooling, including at least 90% feature coverage.

## Acceptance criteria

1. `/habits` returns HTTP 200 and displays a current local date, Morning and End of day sections with four labeled checkboxes each.
2. Mouse and keyboard changes independently toggle habits and update total and section progress; all checked means 100%, none checked means 0%.
3. Same-day browser reload preserves progress. A different local calendar day starts unchecked, including an already open page on its next interaction, focus or visibility change.
4. Malformed or denied local storage never disables checklist interaction. A status message explains loading/saving failures.
5. At 375px and 1280px widths the layout has no horizontal overflow. Inputs have accessible names, visible keyboard focus and semantic grouping.
6. Existing `/`, `/admin/add-products`, `/admin/store-products` and 404 routes remain functional; `node app.js` starts successfully.
7. All mandatory automated checks record commands, exit codes, evidence paths and exact SHA. Coverage must reach 90% statements, branches, functions and lines across feature model/controller and server logic.
8. One linked PR receives independent exact-head review; human GitHub approval and explicit final merge approval remain pending. No agent merges or deploys.

No accounts, habit editing, history, reminders, cross-device synchronization or server persistence. Fixed sample habits and browser-local progress only. Existing unrelated workspace changes must be preserved.

Business analyst requirements and approval provenance are recorded on the task card. Architect approved the low-risk design within the user's authorized scope.
