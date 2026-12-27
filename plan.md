# plan.md: HOW we will build it

## Files
- `logic.js`: Pure clinic rules only (no DOM, no `localStorage`). Exposes global `createClinic({ limit, tokens })` for both `index.html` and `tests.html`.
- `index.html`: Main single-page UI with a booking form (name, phone), a "Call next" button, a status/error message area, a summary/current-called display, and a table/list showing all tokens with cancel buttons on `waiting` tokens. Loads `logic.js` and `ui.js` with normal `<script>` tags (no `type="module"`). Includes clean inline CSS (or a simple `style.css` — keeping styles in `index.html` avoids extra files).
- `ui.js`: Connects page buttons/forms to `createClinic()`, renders the token list and feedback messages, and saves/loads the token list using `localStorage`.
- `tests.html`, `test-tool.js`, `tests.js`: Automated test runner and tests. Do not modify `test-tool.js`, `tests.html`, or given tests `T1`–`T8` in `tests.js`.

## Data
- Saved in `localStorage` under a single key, e.g. `"clinic_tokens_v1"`, as a JSON array of token objects:
  ```json
  [
    { "token": 1, "name": "Ali", "phone": "0300-1234567", "status": "called" },
    { "token": 2, "name": "Sara", "phone": "0300-7654321", "status": "waiting" },
    { "token": 3, "name": "Bilal", "phone": "0300-1112223", "status": "cancelled" }
  ]
  ```
- Each item has:
  - `token`: positive integer, starts at `1`, strictly increasing, never reused.
  - `name`: trimmed non-empty string.
  - `phone`: trimmed non-empty string.
  - `status`: `"waiting"`, `"called"`, or `"cancelled"`.
- On load, `ui.js` parses JSON safely inside `try/catch`; if missing or invalid/not an array, it falls back to `[]`.
- `logic.js` stores a cloned internal array of tokens and computes `nextToken` as `max(existing token numbers) + 1` (or `1` if empty), so cancelled/called numbers are never reused even after a reload.

## Functions
All functions below live in `logic.js` inside `createClinic({ limit = 20, tokens = [] } = {})`:
- `createClinic({ limit, tokens })` (`R1`, `R3`, `R4`, `R7`): Initializes state with default `limit = 20`, copies any saved `tokens`, and calculates the next token number from the highest existing token number + 1. Returns `{ book, cancel, callNext, getTokens }`.
- `book({ name, phone })` (`R1`, `R2`, `R3`, `R4`, `R6`):
  - Trims `name` and `phone`; refuses if either is empty (`R1`, `R6`).
  - Checks if any token with status `"waiting"` already has the same `phone`; refuses if so (`R2`, `R6`).
  - Counts active tokens (`status === "waiting" || status === "called"`); refuses if `activeCount >= limit` (`R3`, `R6`).
  - Appends `{ token: nextToken, name, phone, status: "waiting" }`, increments `nextToken`, and returns `{ ok: true, token }` (`R1`, `R4`).
- `cancel(token)` (`R4`, `R6`):
  - Finds token by number; refuses if missing (`R6`).
  - Refuses if status is not `"waiting"` (`R4`, `R6`).
  - Sets status to `"cancelled"` (does not remove record or reduce `nextToken`) and returns `{ ok: true }`.
- `callNext()` (`R5`, `R6`):
  - Finds the `"waiting"` token with the lowest `token` number (`R5`).
  - If none exists, refuses with a clear error message (`R6`).
  - Sets its status to `"called"` and returns `{ ok: true, token }`.
- `getTokens()` (`R7`, UI display):
  - Returns shallow-copied token objects (`tokens.map(t => ({ ...t }))`) so callers cannot accidentally mutate internal state.

Functions in `ui.js`:
- `loadTokens()` (`R7`): Reads and safely parses `localStorage.getItem("clinic_tokens_v1")`.
- `saveTokens(tokens)` (`R7`): Writes `JSON.stringify(clinic.getTokens())` to `localStorage` after each accepted change.
- `showMessage(text, isError)` (`R6`): Shows a clear success or error message on the page without changing token state.
- `formatPhone(value)` (`R8`): Strips non-digits, limits input to 11 digits, and inserts `-` after the 4th digit (`XXXX-XXXXXXX`).
- `isValidName(value)` (`R9`): Returns `{ ok: true }` only when the trimmed name contains letters/spaces only (`/^[A-Za-z ]+$/`) and has length `2`–`50`; otherwise returns `{ ok: false, error }`.
- `isValidPhone(value)` (`R8`): Returns `true` only when the formatted phone matches `/^03\d{2}-\d{7}$/`.
- `render()` (UI, `R6`): Renders the token list (with a Cancel button on `"waiting"` tokens only), remaining daily capacity (`active / limit`), and the currently called token (if any).
- Event handlers for phone input auto-formatting (`R8`), booking form submit (validates `R9` and `R8` then calls `clinic.book()`), "Call next" button click, and Cancel button clicks (`R1`–`R9`).

## How we will test
- Open `tests.html` in a browser and confirm all 8 given tests (`T1`–`T8`) pass (`8 of 8 tests passed`).
- Manually verify in `index.html`:
  - Booking fails with blank name/phone (`R1`, `R6`).
  - Duplicate waiting phone is refused, and re-booking works after being called or cancelled (`R2`).
  - Daily limit of 20 blocks the 21st active booking, and cancelling frees a slot without reusing the token number (`R3`, `R4`).
  - Only `waiting` tokens can be cancelled; cancelling a called/cancelled token is refused (`R4`, `R6`).
  - "Call next" calls the lowest waiting token and shows a clear message when nobody is waiting (`R5`, `R6`).
  - Refreshing the browser preserves all tokens, statuses, and the next token number (`R7`).
- Add extra tests at the bottom of `tests.js` only if/when new rules are requested or additional coverage is desired (leaving `T1`–`T8` untouched).
