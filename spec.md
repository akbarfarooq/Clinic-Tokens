# spec.md: WHAT we are building

## Goal
A simple single-page Clinic Tokens app for a small clinic desk. Patients currently crowd the desk and argue about their turn; this app assigns sequential token numbers, tracks each token's status, and calls the next waiting patient in order.

## Features
- Book a token with a patient's name and phone number
- Cancel a waiting token
- Call the next waiting patient
- View all tokens with their token number, name, phone number, and status (`waiting`, `called`, or `cancelled`)
- Show a clear message whenever an action is refused or nobody is waiting
- Persist token data across page refreshes using `localStorage`

## Rules
(Use the same numbers as client-brief.md.)
- R1: A booking needs both a name and a phone number. Tokens start at `1` and go up by `1` (`1, 2, 3, ...`).
- R2: One phone number cannot have two `waiting` tokens at the same time. After that patient's token is `called` or `cancelled`, the same phone number can book again.
- R3: The daily limit is `20` active patients by default (configurable in `createClinic({ limit, tokens })` for testing). `cancelled` tokens do not count toward the limit; `waiting` and `called` tokens do count.
- R4: Only a `waiting` token can be cancelled. A cancelled token number is never reused for a later booking.
- R5: "Call next" picks the lowest-numbered `waiting` token and marks its status as `called`.
- R6: If any action is refused, or if nobody is waiting when calling next, nothing changes and a clear error message is returned and displayed on the page.
- R7: Saved token data persists in `localStorage` so it is still there after refreshing the page.
- R8: Phone numbers in the booking form are limited to 11 digits (digits only), must start with `03`, and automatically insert `-` after the 4th digit (format `03XX-XXXXXXX`, e.g., `0300-1234567`). Invalid phone numbers are refused with a clear error message. (Enforced in `ui.js`/`index.html` so the existing `logic.js` tests `T1`–`T8`, which use `"0300-1"`, continue to pass.)
- R9: Patient names in the booking form must contain only letters and spaces (`A–Z`, `a–z`, space) and be between `2` and `50` characters long (after trimming). Invalid names are refused with a clear error message. (Enforced in `ui.js`/`index.html` so the existing `logic.js` tests `T1`–`T8`, which use `"Patient 1"`, continue to pass.)

## Edge cases
- **Missing or blank name or phone (R1, R6):** Refuse the booking, do not create a token or advance the counter, and return a clear message (e.g., name and phone are required).
- **Duplicate phone while waiting (R2, R6):** Refuse the booking if that phone already has a token with status `waiting`, keep existing data unchanged, and show a clear message.
- **Re-booking after called or cancelled (R2):** Allow the same phone number to book a new token once its earlier token is `called` or `cancelled`. The new booking receives the next unused token number.
- **Daily limit reached (R3, R6):** Refuse new bookings when the count of `waiting` + `called` tokens equals the limit. Leave tokens unchanged and show a clear message.
- **Cancelling frees a slot without reusing the number (R3, R4):** If the clinic is full (e.g., limit 3 with tokens 1, 2, 3) and token 2 is cancelled, a new booking is allowed again and receives token `4`, not `2`.
- **Cancelling a non-waiting or unknown token (R4, R6):** Refuse cancelling a token that is already `called`, already `cancelled`, or does not exist. Make no changes and show a clear message.
- **Calling next when nobody is waiting (R5, R6):** If there are no tokens, or all tokens are `called` or `cancelled`, refuse "Call next", make no changes, and show a clear message.
- **Out-of-order cancellation before calling next (R5):** If token 1 is cancelled while tokens 2 and 3 are waiting, "Call next" skips token 1 and calls token 2.
- **Loading saved tokens on startup (R1, R4, R7):** When initialized with saved `tokens`, the next token number continues from `highest existing token number + 1` (never reusing a cancelled or called number), and if no saved data exists yet, the clinic starts empty with next token `1`.
- **Empty or unreadable saved data (R7):** If `localStorage` has no data or invalid JSON, start cleanly with an empty list instead of crashing.
- **Whitespace in inputs:** Trim leading/trailing spaces from name and phone so `"   "` is treated as blank.
- **Phone formatting, `03` prefix, and 11-digit limit (R8, R6):** Non-digit characters typed or pasted into the phone field are stripped, digits are capped at 11, and `-` is auto-added after the 4th digit (e.g., `03001234567` becomes `0300-1234567`). Submitting a phone number that does not start with `03` or has fewer than 11 digits is refused in `ui.js` with a clear error message and does not create a token.
- **Name alphabet and length check (R9, R6):** Names containing digits or symbols, shorter than 2 characters, or longer than 50 characters (after trimming) are refused in `ui.js` with a clear error message and do not create a token.

## Not included
- User login or accounts
- SMS or other notifications
- Automatic new-day reset (this version is for one day only)
- Build tools, frameworks, or installed packages (plain HTML, CSS, and JavaScript only)

## Change log
- Version 1: First version written from `client-brief.md` (R1–R7).
- Version 2: Added `R8` (11-digit phone number limit with auto `-` after the 4th digit) in `index.html` and `ui.js`, keeping `logic.js` compatible with given tests `T1`–`T8`.
- Version 3: Updated `R8` so phone numbers must start with `03`, and added `R9` (alphabetic patient name with length 2–50 characters) in `index.html` and `ui.js`, keeping `logic.js` compatible with `T1`–`T8`.
