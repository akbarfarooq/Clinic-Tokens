# Clinic Tokens

A single-page reception queue for small clinics that assigns numbered tokens and calls the next patient in order.

## Key Features

- Book a token with a patient name and phone number. Numbers start at `1` and increase by `1`.
- Cancel a waiting token. Cancelled numbers are never reused.
- Call the next patient. Picks the lowest-numbered waiting token and marks it `called`.
- View all tokens with number, name, phone, and status (`waiting`, `called`, or `cancelled`).
- See live summary cards: now calling, waiting count and next in line, and active count against the daily limit of `20`. Cancelled tokens do not count toward the limit.
- Validate input in the form: names contain only letters and spaces (2–50 characters); phone numbers are 11 digits starting with `03` and auto-format as `03XX-XXXXXXX`.
- Refuse duplicate waiting phone numbers, cancelling non-waiting tokens, and bookings past the daily limit with clear on-page messages.
- Save tokens in `localStorage` under `clinic_tokens_v1` so data survives a refresh.
- Run the 8 built-in rule tests (`T1`–`T8`) in the browser.

## Tech Stack

- HTML5 and CSS (inline in `index.html`), vanilla JavaScript. No frameworks or build tools.
- Browser `localStorage` API for persistence.
- No dependency file exists (no `package.json` or equivalent). No packages are installed.
- Custom browser test harness (`test-tool.js`, `tests.html`, `tests.js`). No test framework or external API.

## Prerequisites & Setup

Requirements: a modern web browser. Nothing to install or build.

No environment variables are needed. The code reads no `.env` file, config file, or process environment.

1. Open the project folder in a terminal.
2. Open the app in your browser:

```powershell
start index.html
```

3. Run the built-in tests in your browser:

```powershell
start tests.html
```

Both pages use plain relative `<script>` tags, so no server is required.

## Project Structure

All files are at the repository root; there are no subfolders.

```text
.
├── index.html       # Page markup, inline CSS, and script tags
├── logic.js         # Pure queue rules: createClinic, book, cancel, callNext, getTokens
├── ui.js            # DOM wiring, form validation, and localStorage persistence
├── tests.html       # Browser page that runs the tests
├── test-tool.js     # Minimal test helpers (test, equal, accepted, refused)
├── tests.js         # Given rule tests T1–T8
├── client-brief.md  # Client requirements brief
├── spec.md          # Feature spec and rules R1–R9
├── plan.md          # Implementation plan
├── tasks.md         # Task checklist
└── AGENTS.md        # Project rules for AI assistants
```
