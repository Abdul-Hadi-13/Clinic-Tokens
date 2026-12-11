# plan.md: HOW we will build it

## Files
- index.html: the page. Has the booking form (name, phone), a message area, a "Call next" button, and the list of tokens. Loads the scripts with normal script tags, logic.js first, then ui.js.
- logic.js: the rules only (R1 to R6). It never touches the page or localStorage. It only gets data in and gives answers back.
- ui.js: new file. Connects the buttons to logic.js, shows the list and the messages, and saves and loads data with localStorage (R7).
- tests.html, test-tool.js: given. Do not change.
- tests.js: given tests T1 to T8 must not change. My own tests go at the bottom.
- spec.md, plan.md, tasks.md, AGENTS.md: the written plan.

## Data
- Each token is one object: `{ token: 1, name: "Ali", phone: "0300-1", status: "waiting" }`
- `status` is only "waiting", "called" or "cancelled".
- All tokens are kept in one list, in order of token number. Cancelled tokens are never removed from the list. This is how a cancelled number is never used again (R4).
- The next token number = the highest token number in the list + 1 (or 1 if the list is empty).
- The limit is 20 by default. It is not saved. Tests can set another limit with `createClinic({ limit: 3 })`.
- localStorage (only in ui.js): one key, `clinicTokens`, holding the list as JSON.
- On page load, ui.js reads the list and passes it to `createClinic({ tokens })`. After every accepted action, ui.js saves `getTokens()` again.
- If the saved data is missing or broken, ui.js starts with an empty list.

## Functions
All in logic.js, inside `createClinic({ limit, tokens })`. Both options are optional.
- `book({ name, phone })`: R1 (name and phone needed, numbering), R2 (no second waiting token for the same phone), R3 (limit counts waiting + called only). Returns `{ ok: true, token }` or `{ ok: false, error }`.
- `cancel(token)`: R4 (only a waiting token; the number stays in the list). Returns `{ ok: true }` or `{ ok: false, error }`.
- `callNext()`: R5 (lowest waiting token becomes called). Returns `{ ok: true, token }` or, if nobody is waiting, `{ ok: false, error }` (R6).
- `getTokens()`: returns a copy of the list, so the page cannot change the data by accident. Used by the page to show the list and to save it (R7).
- Every refusal returns `{ ok: false, error: "clear message" }` and changes nothing (R6).
- Messages (same words every time):
  - "Please enter a name."
  - "Please enter a phone number."
  - "This phone number already has a waiting token."
  - "The daily limit is reached."
  - "Only a waiting token can be cancelled."
  - "Nobody is waiting."

ui.js (not in the tests):
- Book button: reads the form, calls `book`, shows the message, saves and refreshes the list (R1 to R3, R6, R7).
- Cancel button on each waiting row: calls `cancel` (R4, R6).
- Call next button: calls `callNext` (R5, R6).
- Message area: shows the error text on a refusal, or a success text such as "Token 4 booked."
- List: shows token, name, phone and status for all tokens, including cancelled and called.

## How we will test
- Open tests.html. All of T1 to T8 must show PASS before the task is called done.
- After the client change, add my own tests at the bottom of tests.js (starting at T9). Never change T1 to T8.
- Extra checks by hand in index.html: empty name, empty phone, same phone twice, 21st booking, cancelling a called token, calling next with nobody waiting, and refreshing the page (R7).