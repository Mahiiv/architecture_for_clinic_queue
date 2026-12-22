# Clinic Queue System · Prompt log

## Tool and scope

The client brief requested Antigravity. It was unavailable in this environment, so OpenAI Codex handled product direction and delegated the coding steps to a Codex coding assistant. This log records the instructions sent to that assistant in order. The assistant had the original Clinic Queue System TRD in its conversation context.

The acceptance criteria cover a responsive, structured queue, clear empty states, async progress, red invalid fields, keyboard access and Lighthouse accessibility 100, analytics logging, sanitization before Redux state, Redux Toolkit slices and hooks, monochrome styling, lint and a production build.

## 1. Tests first

> Act as the coding assistant for the Clinic Queue System TRD in this conversation. Step 1 only. In the new folder clinic, set up React, Vite, Redux Toolkit, React Redux, ESLint and Vitest with Testing Library. Write the failing tests FIRST, with no working implementation. Cover the TRD including keyboard accessible controls, validation, empty searches, telemetry, XSS-safe state, loading and offline persistence. Use anonymous visit codes like OP-101, service selection, automatic numbered tokens, FIFO call next, finish, and queue search. No real patient data. Run the tests to show a red baseline. Leave the tests in place and report the result. Wait for my next instruction before implementing. Do not touch GitHub, deploy, or write PROMPTS.md. I handle those.

The initial run reported missing modules. After adding empty placeholders, Vitest ran all 11 tests and all 11 failed. The first test commit preserves this baseline.
