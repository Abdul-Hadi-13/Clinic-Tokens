# tasks.md: small steps in order

Do one task at a time. Stop after each task so I can check it. Tick the box only after the check passes..

- [x] Task 1 (R1): In logic.js, write `createClinic` with `book` and `getTokens`. A booking needs a name and a phone (spaces trimmed). Tokens start at 1 and go up by 1. Check: open tests.html; T1 and T2 pass. An empty name or phone is refused with a message.
- [x] Task 2 (R2): In `book`, refuse a phone number that already has a waiting token. Check: T3 passes. The tokens count stays at 1.
- [x] Task 3 (R3): In `book`, add the limit (default 20, `createClinic({ limit })` can change it). Only waiting and called tokens count. Check: T4 passes. The tokens count stays at 3.
- [x] Task 4 (R4, R3): Add `cancel(token)`. Only a waiting token can be cancelled. Cancelled tokens stay in the list, so their number is never reused. Check: T5 and T6 pass. Cancelling a called or cancelled token is refused.
- [x] Task 5 (R5, R6): Add `callNext()`. It calls the lowest waiting token. If nobody is waiting, it refuses with a clear message. Check: T7 and T8 pass. Then all of T1 to T8 pass together.
- [x] Task 6 (R1 to R6): Build index.html and ui.js (no saving yet): the form, the message area, the Call next button, the list with a Cancel button for waiting tokens. Check: in the browser, book, cancel and call next work. Every refusal shows a clear message and the list does not change.
- [x] Task 7 (R7): In ui.js, save the list to localStorage after every accepted action, and load it with `createClinic({ tokens })` when the page opens. Handle missing or broken saved data. Check: refresh the page and nothing is lost. The next token number continues correctly.
- [x] Task 8 (R1 to R7): Final check. Run tests.html (T1 to T8 all pass), then go through every edge case in spec.md by hand. Check: every edge case behaves as written. Update spec.md, plan.md and tasks.md if anything changed..