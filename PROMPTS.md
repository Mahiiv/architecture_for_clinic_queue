# Clinic Queue System · Prompt log

## Tool and scope

The client brief requested Antigravity. It was unavailable in this environment, so OpenAI Codex handled product direction and delegated the coding steps to a Codex coding assistant. This log records the instructions sent to that assistant in order. The assistant had the original Clinic Queue System TRD in its conversation context.

The acceptance criteria cover a responsive, structured queue, clear empty states, async progress, red invalid fields, keyboard access and Lighthouse accessibility 100, analytics logging, sanitization before Redux state, Redux Toolkit slices and hooks, monochrome styling, lint and a production build.

## 1. Tests first

> Act as the coding assistant for the Clinic Queue System TRD in this conversation. Step 1 only. In the new folder clinic, set up React, Vite, Redux Toolkit, React Redux, ESLint and Vitest with Testing Library. Write the failing tests FIRST, with no working implementation. Cover the TRD including keyboard accessible controls, validation, empty searches, telemetry, XSS-safe state, loading and offline persistence. Use anonymous visit codes like OP-101, service selection, automatic numbered tokens, FIFO call next, finish, and queue search. No real patient data. Run the tests to show a red baseline. Leave the tests in place and report the result. Wait for my next instruction before implementing. Do not touch GitHub, deploy, or write PROMPTS.md. I handle those.

The initial run reported missing modules. After adding empty placeholders, Vitest ran all 11 tests and all 11 failed. The first test commit preserves this baseline.

## 2. Implementation

> Step 2. Implement the Clinic Queue System in clinic/ to pass the existing 11 tests without weakening them. Use React, Redux Toolkit queue and UI slices, a central store, useSelector and useDispatch. Use a simple monochrome reception desk with 16px/32px spacing, red field errors, clear keyboard focus and accessible labels. Show the current token, intake form, call and finish actions, searchable queue and completed history. Use only visit codes and services, validate before storing, handle corrupt and unavailable storage, and support offline reload after first visit with a service worker. Keep the code beginner-friendly. Run Vitest, lint and build, and report results or any errors. Do not deploy, edit PROMPTS.md or README.md, or touch GitHub.

## 3. Accessibility review

> Step 3. For literal compliance with the ARIA requirement, add explicit accessible names via aria-labelledby or aria-label matching the visible text on the visit code, service, Add to queue, Call next and Finish visit controls. Keep their native labels. Test, lint and rebuild. Tell me any errors you encountered during implementation for the log.

## Verification

The original 11 tests passed without changes. No implementation regression required a revert. The production build and ESLint with zero warnings passed. A Chromium walkthrough checked the red invalid controls, keyboard entry, two visits, no-match search, mobile layout, offline refresh, completion order and six analytics messages for six successful actions. A separate malformed storage check showed the warning and preserved the original data. Lighthouse scored the local production build 100/100 for accessibility.
