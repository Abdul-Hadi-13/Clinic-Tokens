# AGENTS.md: rules for AI in this project

## How we work
- Read spec.md, plan.md and tasks.md before any work.
- Do not write app code until these three files are filled in.
- Do one task at a time. Stop after each task so I can check it.
- If a rule is missing or unclear, ask me. Do not guess.
- When a rule changes, update spec.md, plan.md and tasks.md before the code.

## Tech rules
- Use only HTML, CSS and JavaScript. Do not install anything. No build step.
- index.html: the page. Create ui.js for the buttons and for saving data with localStorage.
- logic.js: the rules only. It must not touch the page or localStorage.
- Load the files with normal script tags, not type="module".
- Do not change test-tool.js, tests.html or the given tests T1 to T8 in tests.js.

## Function names in logic.js (the tests use these names)
- `createClinic({ limit, tokens, lastToken, now, checkFormat })` returns an object with the functions below. All options are optional. The normal limit is 20. `tokens` is saved data. `lastToken` is the saved counter of the highest token number ever given (Version 2). `now` is a function that gives the current time as a Date; the default is the real clock (Version 2). `checkFormat` is false by default; when true, the phone (11 digits, starts with 03) and the name (letters and spaces only) are checked (Version 2). The given tests T1 to T8 use the default, so they keep passing. ui.js always uses `checkFormat: true`.
- `book({ name, phone })` returns `{ ok: true, token: 1 }`
- `cancel(token)` returns `{ ok: true }`
- `callNext()` returns `{ ok: true, token: 1 }`
- `getTokens()` returns a list like `[{ token: 1, name, phone, status: "waiting", bookedAt: "2026-12-11T10:30:00.000Z" }]`
- `editToken(token, { name, phone })` returns `{ ok: true }` (Version 2)
- `deleteToken(token)` returns `{ ok: true }` (Version 2)
- `clearAll()` returns `{ ok: true }` (Version 2)
- `getLastToken()` returns the number of the highest token ever given (Version 2)
- Status is "waiting", "called" or "cancelled"
- When something is refused, return `{ ok: false, error: "clear message" }`

## My rules (add 3 to 5 of your own)
- Write rules about HOW AI should work, not new features.
- Build only what the client brief and spec.md say. Do not add extra features, buttons or fields. If you think something is missing, ask me first.
- Start every task by saying which rule numbers (R1 to R12) it is for. End it by saying which test or manual check I should run, then stop.
- Run tests.html after every change to logic.js. If a test fails, fix the app code, never the test. Never weaken or delete a test to make it pass.
- Keep every change small and write simple code with short comments, so I can read and explain it. Do not rewrite files that already work.
- When the client changes a rule, first show me the change and wait for my OK. Then update spec.md (with a new line in the change log), plan.md and tasks.md. Then write a new test (T9 and up). Only then change the code.