# Client brief: Clinic Tokens

“We run a small clinic. Patients crowd the desk and argue about their turn. We want a simple page that gives token numbers and calls the next patient.”

## Features
- Book a token (name, phone)
- Cancel a token
- Call the next patient
- Show all tokens with their status: waiting, called or cancelled
- Version 2: Edit the name and phone of a booked token
- Version 2: Delete one token, or delete all history
- Version 2: Show the date and time of each booking (added automatically)

## Rules
- R1: A booking needs a name and a phone number. Tokens start at 1 and go up by 1.
- R2: One phone number cannot have two waiting tokens. After being called or cancelled, the patient can book again.
- R3: The daily limit is 20 patients. Cancelled tokens do not count. Called patients do count.
- R4: Only a waiting token can be cancelled. A cancelled number is never used again.
- R5: “Call next” picks the lowest waiting token and marks it called.
- R6: If something is refused, or nobody is waiting, nothing changes and the page shows a clear message.
- R7: The data is still there after refreshing the page.
- R8 (Version 2): A phone number must be exactly 11 digits and start with 03 (Pakistani mobile number), for example 03001234567.
- R9 (Version 2): A name can contain only letters (and spaces between words).
- R10 (Version 2): After booking, staff can edit the name and the phone of a token.
- R11 (Version 2): Staff can delete one token, or delete all history. A deleted number is never used again, except after “delete all history”, when numbering starts again from 1.
- R12 (Version 2): When a token is booked, today's date and the current time are saved automatically and shown in the list. Staff cannot change them.

## Not included
- Login, SMS, automatic new day. This version is for one day only.
- Version 2: Editing the token number, status, date or time. Undo for delete.