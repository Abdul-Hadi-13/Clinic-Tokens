# spec.md: WHAT we are building

## Goal
(What problem does this solve, and for whom?)
A small clinic has patients who crowd the desk and argue about their turn. This page gives each patient a token number and lets the desk staff call the next patient in a fair order. It is for the clinic staff at the desk, for one day only.
## Features
- Book a token (name, phone).
- Cancel a token.
- Call the next patient.
- Show all tokens with their status: waiting, called or cancelled.

## Rules
(Use the same numbers as client-brief.md.)
- R1: A booking needs a name and a phone number. Tokens start at 1 and go up by 1.
- R2: One phone number cannot have two waiting tokens. After being called or cancelled, the patient can book again.
- R3: The daily limit is 20 patients. Cancelled tokens do not count. Called patients do count.
- R4: Only a waiting token can be cancelled. A cancelled number is never used again.
- R5: "Call next" picks the lowest waiting token and marks it called.
- R6: If something is refused, or nobody is waiting, nothing changes and the page shows a clear message.
- R7: The data is still there after refreshing the page.

## Edge cases
(What can go wrong? What should the app do then?)
Name or phone is empty, or only spaces (R1): refuse with a clear message. Spaces at the start and end are removed before checking.
The same phone number books again while its token is still waiting (R2): refuse.
The same phone number books again after its token was called or cancelled (R2): accept, with a new token number.
The 20th patient is booked, then the 21st tries (R3): refuse. The count is waiting tokens plus called tokens.
A token is cancelled when the clinic is full (R3): one place becomes free, so the next booking is accepted.
Cancel a token that does not exist (R4): refuse.
Cancel a token that is already called or already cancelled (R4): refuse.
A cancelled number is never given again (R4): the next token is always the highest token number ever given, plus 1. Cancelled tokens stay in the list, so the number is never lost.
Call next when nobody is waiting (R5, R6): refuse with the message "Nobody is waiting." The data does not change.
Call next when token 1 is cancelled (R5): token 2 is called, because the lowest waiting token wins.
Every refusal leaves the data exactly as it was (R6).
The page is refreshed (R7): all tokens and statuses come back from saved data. The next token number continues correctly.
The saved data is missing, for example on the first visit (R7): start with an empty list and do not crash.
A token number arrives from a button as text, not as a number (R4): convert it to a number before using it.
## Not included
(What are we NOT building?)
- Login
- SMS
- Automatic new day (this version is for one day only)
- Anything not written in the client brief
- Handling of broken (damaged) saved data: left for Version 2. Version 1 only handles missing data.
## Change log
- Version 1: first version
