# AGENTS.md: rules for AI in this project


## 1. About the project

Ration Desk is a simple web app for managing monthly ration distribution to families in Karachi.
Volunteers use it to register families, manage stock and distribute ration. A supervisor checks difficult cases.

## 2. Tech and folders

- Next.js (App Router) with TypeScript. Tests with Vitest.
- `app/`: Pages and user interface only.
- `lib/`: Business rules and data logic. Keep business logic separate from the UI.
- `tests/`: Automated tests for business rules and application behaviour.
- `specs/`: Feature specifications, implementation plans and task lists.

## 3. Commands

- Install: `npm install`
- Run the app: `npm run dev`, then open [http://localhost:3000](http://localhost:3000)
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work

- Read `AGENTS.md`, `CLIENT-BRIEF.md`, the active feature's `spec.md`, `plan.md`, `tasks.md`, and `lib/ration-desk.ts` before starting work.
- Follow the documented task order. Do not start coding before the required documents are complete.
- Work on one task at a time. Stop and wait for approval before starting the next task.
- If a requirement is unclear or missing, ask before making assumptions.

## 5. Code rules

- Keep business rules inside `lib/`. Do not repeat business logic in UI components.
- Keep functions small, readable and focused on one responsibility.
- Follow the existing TypeScript and Next.js project patterns.
- Do not add new packages or dependencies without asking first.

## 6. Testing rules

- Write tests for the acceptance criteria in the active feature specification.
- Use Vitest and follow the existing test structure.
- Never delete, skip or weaken tests just to make them pass.
- If a test fails, investigate the code or requirement and fix the actual problem.

## 7. Git rules

- Create a separate branch for each feature. Do not work directly on master.
- Never commit or push feature work directly to master.
- Use small commits with clear messages describing the changes.
- Commit only files related to the current task.

## 8. Safety and data

- Use made-up names, CNICs and phone numbers in examples, tests and sample data.
- Never put API keys, passwords or other secrets in source code or Git.
- Ask before installing packages, deleting files or overwriting existing user changes.

## 9. A task is done when

- The requested task is completed without unrelated changes.
- Relevant tests pass using `npm test`.
- The production build passes using `npm run build`.
- The corresponding task is marked complete in `tasks.md`.
- Report what changed, which checks were run and any remaining issues.

## 10. Function names (do not change)

The lead's tests use these. They are written in `lib/ration-desk.ts`.

- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.

\<!-- BEGIN\:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

\<!-- END\:nextjs-agent-rules -->

\<!-- BEGIN\:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

\<!-- END\:nextjs-agent-upgrade -->
