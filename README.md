# Clinic Queue System

A single reception desk can register visits, call the next waiting token and finish the current visit. Use anonymous codes such as OP-101, never patient names or medical details. This is a local demonstration. Each browser profile keeps its own queue. Use one active tab per desk.

## Try the queue

1. Enter OP-101, choose General and select **Add to queue**. Repeat with OP-102.
2. Select **Call next**. The first token moves into service. The next token must wait until you choose **Finish visit**.
3. Search for an unused visit code to see the empty state. Clearing the search restores the list without changing the order.
4. Try a duplicate active code or submit an empty form to check validation.
5. Once the offline cache is ready, disconnect the network and reload in the same browser. Stored visits remain available. Clearing site data removes the queue.

## Run from source

Use Node 24. From the repository root run the following commands.

```sh
npm ci
npm test
npm run lint
npm run build
npm run preview
```

Open the local address printed by Vite. Use npm run dev during development. Test offline loading with the production build on localhost or HTTPS.

## Submission notes

- React components use Redux Toolkit feature slices and a central store via useSelector and useDispatch.
- An anonymous console event records each successful intake, call and finish. No external analytics service receives the data.
- [The failing test commit](https://github.com/Mahiiv/architecture_for_clinic_queue/commit/0c6619a592638f5d65ddc1f9f4ff849fdd0d7ab5) precedes implementation. See [PROMPTS.md](PROMPTS.md) for the AI workflow.
- Render builds the static site with npm ci followed by npm run build and serves dist. No API credentials are required.

## Verification

All 11 acceptance tests pass. ESLint reports zero warnings. A mobile Lighthouse audit of the local production build scored 100/100 for accessibility. See the [audit summary](accessibility.json) for individual checks. Automated checks cover only part of accessibility.
