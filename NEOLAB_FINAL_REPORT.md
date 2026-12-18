# NeoLab practice refactor

## Implementation

Home opens all nine classic worlds, Kraepelin and ten logic games. Choose material, optionally configure it, play, review and retry. The existing illustrations, Neo expressions, Indonesian copy, color tokens, font preferences, keypad, music, sound and haptic utilities remain available. The game no longer reads progression, PINs, rewards or profiles for access. Legacy routes lead to setup or a safe fallback.

## Findings and fixes

Source inspection confirmed all three replay links depended on mounting a new runner. Old results were persisted, a classic timeout could navigate 1100 ms after leaving, and Logika dereferenced an unchecked game. The old replay failure was not independently reproduced before replacement. The audit's claim that persistence always hydrates asynchronously was not established.

The memory store uses a fresh ID, question identity, guarded transitions and one monotonic active clock. The completed session becomes the review snapshot. Answers at the deadline are rejected. Visual help and tab hiding pause play. Resume explicitly. Expiration opens results immediately with Waktu habis. Replay preserves settings and retry uses the missed questions. Refresh clears results.

## Questions and storage

Seeded sources cover arithmetic, programming, logic and columns. Small arithmetic spaces and fixed puzzle banks draw without replacement. Larger procedural spaces use bounded retries. Fractions support equivalence and optional simplification. Division with a remainder accepts Indonesian input such as 3 sisa 2. Custom table values are limited to 1–1000 with up to 30 selections. Unlimited sessions draw 20 questions per batch.

Only nine validated preferences serialize to neolab-settings-v3. Valid current fields override the active legacy profile. Invalid fields fall back to validated legacy values or defaults. Storage errors leave in-memory preferences usable. The original key remains untouched.

## Verification

- npm run lint and npx tsc --noEmit passed.
- npm run build passed with 21 generated pages. Subsequent changes were limited to the browser test harness and documentation.
- npm test passed 6 Vitest cases covering tables, arithmetic, cycle exhaustion, invalid input, logic options, migration, state guards and deadlines.
- npm run e2e passed 6 Chrome scenarios in 23.3 seconds. Run after building with Chrome installed and port 3217 free. The test harness now manages the Next.js child directly after a Windows shutdown issue.
- Table 12 completed 110 answers across 11 runs with ten replays and a result refresh. The flow checked browser errors. Additional tests covered mobile Kraepelin and logic replay after manual finish, Back and Forward, corrupt settings, invalid links, a single visible countdown, leaving at expiration, theme persistence and retrying a missed question. Initial timeout-test selectors were corrected to target accessible controls.

## Limitations

Browser checks use installed Chrome and emulated phone dimensions. Physical vibration, audio quality, screen readers, every configuration combination and other browsers were not verified. Procedural deduplication is best effort. Unlimited sessions retain attempt history in memory until reset. Kraepelin shows one vertical pair at a time and retries missed pairs untimed. Programming debugging uses generated output correction exercises. No arbitrary code executes.

## Created

- NEOLAB_FINAL_REPORT.md
- NEOLAB_REFACTOR_PROGRESS.md
- playwright.config.ts
- src/app/error.tsx
- src/app/kraepelin/main/page.tsx
- src/app/kraepelin/page.tsx
- src/app/latihan/[dunia]/page.tsx
- src/app/loading.tsx
- src/app/logika/[game]/main/page.tsx
- src/app/logika/[game]/page.tsx
- src/app/logika/page.tsx
- src/app/main/[dunia]/page.tsx
- src/app/not-found.tsx
- src/components/Play.tsx
- src/components/Practice.tsx
- src/components/Puzzle.tsx
- src/components/Result.tsx
- src/components/Setup.tsx
- src/engine/config.ts
- src/engine/program.ts
- src/lib/session.ts
- src/lib/settings.ts
- tests/play.spec.ts
- tests/server.ts
- tests/unit.test.ts
- vitest.config.mts

## Modified

- .gitignore
- package-lock.json
- package.json
- src/app/dunia/[nama]/page.tsx
- src/app/globals.css
- src/app/hasil/page.tsx
- src/app/kraepelin/[level]/page.tsx
- src/app/kraepelin/hasil/page.tsx
- src/app/logika/[game]/[level]/page.tsx
- src/app/logika/hasil/page.tsx
- src/app/main/[dunia]/[level]/page.tsx
- src/app/page.tsx
- src/app/pengaturan/page.tsx
- src/components/BackgroundMusic.tsx
- src/components/SmartphoneFrame.tsx
- src/components/ThemeProvider.tsx
- src/engine/generator.ts
- src/engine/kraepelin.ts
- src/engine/logika.ts
- src/lib/sound.ts
- src/types/neolab.ts
- src/worlds/catalog.ts

## Removed

- src/app/dunia/kraepelin/page.tsx
- src/app/dunia/logika/page.tsx
- src/components/AppShell.tsx
- src/engine/scoring.ts
- src/lib/date.ts
- src/lib/store.ts

## Mode selection follow-up

Setup now opens with supported modes. Quick play shuffles questions. A custom starting pair applies to the first question, while sequential multiplication uses the selected table. Numeric answers use the on-screen keypad and physical keyboard. The keypad is always visible regardless of earlier desktop settings. Kraepelin submits each digit immediately. Return controls are visible in setup and play.

Updated local verification passed lint, TypeScript, production build, seven unit tests and eight Chrome tests, including a 360 × 740 keypad viewport check.
