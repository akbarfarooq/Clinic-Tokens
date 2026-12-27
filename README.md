<div align="center">

# Clinic Tokens

A lightweight, browser-based patient queue for small clinics.

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)

</div>

## What is this?

Clinic Tokens is a single-page application for managing a clinic reception queue. Reception staff can book patients, cancel waiting tokens, and call the next patient in number order.

The app runs entirely in the browser with vanilla HTML, CSS, and JavaScript. Token records persist with `localStorage`, and the daily active-patient limit is 20.

## Features

- Sequential token numbers starting at `1`
- Patient name and Pakistani mobile-phone validation
- Automatic phone formatting: `0300-1234567`
- Duplicate waiting-phone prevention
- Lowest-numbered waiting-token selection
- Waiting, called, and cancelled status tracking
- Live waiting count, next-patient, active-patient, and current-call summaries
- Cancelled numbers that are never reused
- Browser refresh persistence through `localStorage`
- Clear success and refusal messages
- Eight built-in browser tests

## Quick Start

### Run the app

Requirements: a modern desktop or mobile browser. No installation or build step is needed.

1. Download or clone the repository.
2. Open `index.html` in your browser.

On Windows PowerShell:

```powershell
start index.html
```

### Run the tests

Open `tests.html` in the browser:

```powershell
start tests.html
```

The page reports the status of tests `T1` through `T8`. All eight tests should pass.

## How to use

1. Enter a patient name containing 2–50 letters or spaces.
2. Enter an 11-digit phone number beginning with `03`.
3. Select **Book token**.
4. Use **Call next** to call the lowest-numbered waiting patient.
5. Use **Cancel** beside a waiting token to cancel it.

Valid phone entries are automatically formatted as `03XX-XXXXXXX`.

## Booking rules

- A name and phone number are required.
- The same phone number cannot have more than one waiting token.
- Waiting and called tokens count toward the 20-patient daily limit.
- Cancelled tokens do not count toward the limit.
- Only waiting tokens can be cancelled.
- Called and cancelled token numbers are never reused.
- Calling next skips cancelled tokens and calls the lowest waiting token.
- Invalid actions leave the existing queue unchanged.

## Data persistence

Token data is saved in the browser under the `localStorage` key:

```text
clinic_tokens_v1
```

The saved value is a JSON array. Clearing browser storage removes the saved clinic queue.

## Project structure

```text
.
├── index.html        # Application markup and inline CSS
├── logic.js          # Pure clinic queue rules
├── ui.js             # DOM handlers and localStorage persistence
├── tests.html        # Browser test runner page
├── test-tool.js      # Minimal test helper functions
├── tests.js          # Tests T1–T8 and test data
├── AGENTS.md         # Project rules for AI-assisted work
├── client-brief.md   # Original client requirements
├── spec.md           # Complete specifications and edge cases
├── plan.md           # Implementation plan
└── tasks.md          # Development task checklist
```

## Documentation

| Resource | Description |
|----------|-------------|
| [spec.md](spec.md) | Feature requirements, rules, validation, and edge cases |
| [plan.md](plan.md) | File responsibilities and implementation details |
| [tasks.md](tasks.md) | Completed implementation tasks and verification checks |
| [client-brief.md](client-brief.md) | Original clinic requirements |

## Contributing

This is a small browser project built with plain HTML, CSS, and JavaScript. Keep changes dependency-free and follow the rules in [AGENTS.md](AGENTS.md).

Before changing behavior:

1. Update `spec.md`, `plan.md`, and `tasks.md`.
2. Keep `logic.js` separate from the DOM and `localStorage`.
3. Do not modify `test-tool.js`, `tests.html`, or tests `T1`–`T8`.
4. Run `tests.html` and manually verify `index.html`.
