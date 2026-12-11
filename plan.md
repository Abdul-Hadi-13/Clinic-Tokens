# plan.md: HOW we will build it

## Files
- index.html: the page. Has the booking form (name, phone), a message area, a "Call next" button, and the list of tokens. Loads the scripts with normal script tags, logic.js first, then ui.js. Version 2: also a "Delete all history" button and the buttons for edit mode ("Save changes", "Stop editing").
- logic.js: the rules only (R1 to R6, and in Version 2 R8 to R12). It never touches the page or localStorage. It only gets data in and gives answers back.
- ui.js: new file. Connects the buttons to logic.js, shows the list and the messages, and saves and loads data with localStorage (R7).
- tests.html, test-tool.js: given. Do not change
- tests.js: given tests T1 to T8 must not change. My own tests go at the bottom.
- spec.md, plan.md, tasks.md, AGENTS.md: the written plan
- Version 2 changes code in logic.js, ui.js and index.html, and adds tests at the bottom of tests.js.

## Data
- Each token is one object: `{ token: 1, name: "Ali", phone: "03001234567", status: "waiting", bookedAt: "2026-12-11T10:30:00.000Z" }`
- `status` is only "waiting", "called" or "cancelled".
- `bookedAt` (Version 2, R12) is the date and time of the booking as a text in ISO format. It is set by the app, never typed by the user. The page shows it as a local date and a local time. Old Version 1 tokens have no `bookedAt`; the page shows "-" for them.
- All tokens are kept in one list, in order of token number. Cancelled tokens are never removed from the list. This is how a cancelled number is never used again (R4).
- Version 2 (R11): a deleted token leaves the list, so the list alone can no longer tell the highest number ever given. So logic.js keeps a counter `lastToken` (the highest token number ever given). The next token number = `lastToken` + 1. If no counter is given, it starts from the highest token in the list (this is how Version 1 saved data still works). "Delete all history" sets `lastToken` back to 0.
- The limit is 20 by default. It is not saved. Tests can set another limit with `createClinic({ limit: 3 })`. The limit counts waiting and called tokens that are in the list.
- localStorage (only in ui.js): key `clinicTokens` holds the list as JSON. Version 2 adds key `clinicLastToken` for the counter.
- On page load, ui.js reads both keys and passes them to `createClinic({ tokens, lastToken })`. After every accepted action (book, cancel, call next, edit, delete), ui.js saves `getTokens()` and `getLastToken()` again.
- If the saved data is missing or broken, ui.js starts with an empty list 

## Functions
All in logic.js, inside `createClinic({ limit, tokens, lastToken, now, checkFormat })`. All options are optional.
- Option `limit`: the daily limit (default 20).
- Option `tokens`: saved list. Option `lastToken`: saved counter (Version 2).
- Option `now` (Version 2): a function that gives the current time as a Date. The default is the real clock. Tests give a fixed time, so the date/time can be tested (R12).
- Option `checkFormat` (Version 2): when true, R8 (phone) and R9 (name) are checked. The default is false, because the given tests T1 to T8 use phone numbers like "0300-1" and names like "Patient 1", which break R8 and R9, and T1 to T8 must not change. ui.js always creates the clinic with `checkFormat: true`.

Functions:
- `book({ name, phone })`: R1 (name and phone needed, numbering), R8 and R9 (format, only when checkFormat is true), R2 (no second waiting token for the same phone), R3 (limit counts waiting + called only), R12 (saves `bookedAt`). Checks in this order: name empty, phone empty, name format, phone format, duplicate phone, limit. Returns `{ ok: true, token }` or `{ ok: false, error }`.
- `cancel(token)`: R4 (only a waiting token; the number stays in the list). Returns `{ ok: true }` or `{ ok: false, error }`.
- `callNext()`: R5 (lowest waiting token becomes called). Returns `{ ok: true, token }` or, if nobody is waiting, `{ ok: false, error }` (R6).
- `editToken(token, { name, phone })` (Version 2, R10): changes only name and phone of an existing token. Same checks as book, in the same order, but the duplicate phone check ignores the token itself and only applies when the edited token is waiting. The token number, status and `bookedAt` never change. Returns `{ ok: true }` or `{ ok: false, error }`.
- `deleteToken(token)` (Version 2, R11): removes one token from the list. `lastToken` does not go down, so the number is not used again. Returns `{ ok: true }` or `{ ok: false, error }`.
- `clearAll()` (Version 2, R11): removes all tokens and sets `lastToken` to 0, so numbering restarts at 1. Refuses if the list is already empty.
- `getTokens()`: returns a copy of the list (including `bookedAt`), so the page cannot change the data by accident. Used by the page to show the list and to save it (R7).
- `getLastToken()` (Version 2): returns the counter, so the page can save it (R7, R11).
- Every refusal returns `{ ok: false, error: "clear message" }` and changes nothing (R6).
- Messages (same words every time):
  - "Please enter a name."
  - "Please enter a phone number."
  - "This phone number already has a waiting token."
  - "The daily limit is reached."
  - "Only a waiting token can be cancelled."
  - "Nobody is waiting."
  - Version 2: "Name can only contain letters and spaces."
  - Version 2: "Phone number must be 11 digits and start with 03."
  - Version 2: "This token does not exist." (edit and delete)
  - Version 2: "There is nothing to delete."

ui.js (not in the tests):
- Book button: reads the form, calls `book`, shows the message, saves and refreshes the list (R1 to R3, R6, R7).
- Cancel button on each waiting row: calls `cancel` (R4, R6).
- Call next button: calls `callNext` (R5, R6).
- Message area: shows the error text on a refusal, or a success text such as "Token 4 booked."
- List: shows token, name, phone, status for all tokens, including cancelled and called. Version 2: also the date and the time (R12).
- Version 2 (R10): an Edit button on each row. It puts the name and phone of that token into the form and switches to edit mode: the main button becomes "Save changes" and a "Stop editing" button appears. "Save changes" calls `editToken`. On a refusal, the message is shown and edit mode stays open.
- Version 2 (R11): a Delete button on each row (calls `deleteToken`) and a "Delete all history" button (calls `clearAll`). Both ask "Are you sure?" first.
- Version 2 success messages: "Token N updated.", "Token N deleted.", "All history deleted."
- Version 2: creates the clinic with `checkFormat: true` and saves `clinicLastToken` too.

## How we will test
- Open tests.html. All of T1 to T8 must show PASS before the task is called done.
- After the client change, add my own tests at the bottom of tests.js (starting at T9). Never change T1 to T8.
- All new tests use `createClinic({ checkFormat: true, ... })`. I decide the expected answers. The tests I plan for Version 2:
  - T9 (R8): phone "03001234567" (11 digits, starts with 03) is accepted.
  - T10 (R8, exact limit): a phone with 10 digits is refused, and a phone with 12 digits is refused. The list stays empty.
  - T11 (R8): phone "04001234567" (11 digits, starts with 04) is refused.
  - T12 (R9): name "Ali Khan" is accepted, name "Ali2" is refused.
  - T13 (R10): editing the name of token 1 is accepted. The token number and status stay the same.
  - T14 (R10, R2): editing a waiting token to the phone of another waiting token is refused. Keeping its own phone is accepted.
  - T15 (R11): with 3 tokens, delete token 3, then book. The new token is 4, not 3.
  - T16 (R11): after `clearAll()`, the list is empty and the next booking is token 1.
  - T17 (R12): with a fixed `now`, the booked token has `bookedAt` equal to that time.
- Before the code is changed, the new tests should fail (red). A test for something still allowed may already pass.
- Extra checks by hand in index.html: empty name, empty phone, same phone twice, 21st booking, cancelling a called token, calling next with nobody waiting, and refreshing the page (R7). Version 2: wrong phone and name, edit, delete one, delete all, date and time shown, refresh after delete, Version 1 saved data still opens.