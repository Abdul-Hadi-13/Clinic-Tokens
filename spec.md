# spec.md: WHAT we are building

## Goal
(What problem does this solve, and for whom?)
A small clinic has patients who crowd the desk and argue about their turn. This page gives each patient a token number and lets the desk staff call the next patient in a fair order. It is for the clinic staff at the desk, for one day only.

## Features
- Book a token (name, phone).
- Cancel a token.
- Call the next patient.
- Show all tokens with their status: waiting, called or cancelled.
- Version 2: Edit the name and phone of a booked token.
- Version 2: Delete one token, or delete all history.
- Version 2: Save the date and time of each booking automatically, and show them in the list.

## Rules
(Use the same numbers as client-brief.md.)
- R1: A booking needs a name and a phone number. Tokens start at 1 and go up by 1.
- R2: One phone number cannot have two waiting tokens. After being called or cancelled, the patient can book again.
- R3: The daily limit is 20 patients. Cancelled tokens do not count. Called patients do count.
- R4: Only a waiting token can be cancelled. A cancelled number is never used again.
- R5: "Call next" picks the lowest waiting token and marks it called.
- R6: If something is refused, or nobody is waiting, nothing changes and the page shows a clear message.
- R7: The data is still there after refreshing the page.
- R8 (Version 2): A phone number must be exactly 11 digits and start with 03 (Pakistani mobile number), for example 03001234567. Digits only: no dashes, no letters, no spaces inside.
- R9 (Version 2): A name can contain only letters (A to Z, a to z) and spaces between words. No digits and no symbols.
- R10 (Version 2): After a token is booked, staff can edit its name and phone. R8, R9 and R2 apply to the new values. The token number, the status and the date/time cannot be edited.
- R11 (Version 2): Staff can delete one token, or delete all history. A deleted token number is never used again (same idea as R4). The only exception is "delete all history": after it, numbering starts again from 1.
- R12 (Version 2): When a token is booked, the app saves today's date and the current time automatically. Staff cannot type or change them. They are shown in the list.

## Edge cases
(What can go wrong? What should the app do then?)

Version 1:
- Name or phone is empty, or only spaces (R1): refuse with a clear message. Spaces at the start and end are removed before checking.
- The same phone number books again while its token is still waiting (R2): refuse.
- The same phone number books again after its token was called or cancelled (R2): accept, with a new token number.
- The 20th patient is booked, then the 21st tries (R3): refuse. The count is waiting tokens plus called tokens.
- A token is cancelled when the clinic is full (R3): one place becomes free, so the next booking is accepted.
- Cancel a token that does not exist (R4): refuse.
- Cancel a token that is already called or already cancelled (R4): refuse.
- A cancelled number is never given again (R4): the next token is always the highest token number ever given, plus 1. Cancelled tokens stay in the list, so the number is never lost.
- Call next when nobody is waiting (R5, R6): refuse with the message "Nobody is waiting." The data does not change.
- Call next when token 1 is cancelled (R5): token 2 is called, because the lowest waiting token wins.
- Every refusal leaves the data exactly as it was (R6).
- The page is refreshed (R7): all tokens and statuses come back from saved data. The next token number continues correctly.
- The saved data is missing, for example on the first visit (R7): start with an empty list and do not crash.
- A token number arrives from a button as text, not as a number (R4): convert it to a number before using it.

Version 2:
- Phone has 10 digits or 12 digits (R8): refuse. Exactly 11 digits is the only length accepted.
- Phone has 11 digits but does not start with 03, for example 04001234567 (R8): refuse.
- Phone has letters, dashes or spaces inside, for example 0300-1234567 (R8): refuse. Spaces at the start and end are still removed first.
- Phone is 03001234567 (R8): accept.
- Name has a digit or a symbol, for example "Ali2" or "Ali-Khan" (R9): refuse.
- Name is "Ali Khan" (R9): accept. Name made only of spaces: refused by R1 first ("Please enter a name.").
- Edit a token and change only the name (R10): accept. The token number, status and date/time stay the same.
- Edit a waiting token and give it a phone that another waiting token has (R10, R2): refuse.
- Edit a waiting token and keep its own phone (R10, R2): accept. A token is not a duplicate of itself.
- Edit with a bad name or phone (R10, R8, R9): refuse. The token stays exactly as it was.
- Edit a token that does not exist (R10): refuse.
- Edit works on any token, also called or cancelled ones, because it only fixes typing mistakes. R2 only matters when the edited token is waiting.
- Delete a token that does not exist (R11): refuse.
- Delete the highest token, for example token 3 of 3, then book again (R11): the new token is 4, not 3.
- Delete a token (R11, R3): it leaves the list, so it no longer counts for the daily limit. This is accepted, staff are trusted to use it only for mistakes.
- Delete all history when the list is empty (R11): refuse with "There is nothing to delete."
- Delete all history (R11): the list is empty and the next token is 1. The page asks "Are you sure?" first.
- The page is refreshed after a delete (R7, R11): the deleted tokens stay deleted and numbering continues correctly. The highest number ever given is saved too.
- Version 1 saved data (a list without date/time) is loaded (R7, R12): it still works. Old tokens show "-" for date and time. The next number is the highest token plus 1.
- A booking is refused (R6, R12): nothing is saved, so no date/time is stored.
- The date and time come from the device clock (R12). They are not editable, also not in edit mode.

## Not included
(What are we NOT building?)
- Login
- SMS
- Automatic new day (this version is for one day only)
- Anything not written in the client brief
- Handling of broken (damaged) saved data: left for Version 2. Version 1 only handles missing data.
- Version 2: Editing the token number, status or date/time.
- Version 2: Undo for delete.
- Version 2: Names with Urdu letters, dots or hyphens (only A to Z, a to z and spaces).

## Change log
- Version 1: first version
- Version 2: client change. Added R8 (phone 11 digits, starts with 03), R9 (name letters only), R10 (edit name and phone), R11 (delete one token or all history; numbers never reused, only "delete all history" restarts at 1), R12 (automatic date and time). The feature list, edge cases and "Not included" were updated.