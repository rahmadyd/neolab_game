# NeoLab
1. Read audit, verified unsafe lookup, persisted results, replay links and timer leak by inspection. No prior test script. Baseline lint and typecheck emitted no diagnostics. Browser reproduction pending. Next: session and settings.
Phase 1 fixtures identified. Extracted logic renderer and coding topics for reuse. Next: lifecycle.
2. src/lib/session.ts added. Monotonic active clock, identity guards, bounded batch interface. Integration tests pending. Next: migration.
3. settings.ts validates preferences and handles storage errors. ThemeProvider hydrates after mount. Next: remove economy.
4. Removed old store, scoring, date, shell, catalog gates and profile types. Replacing consumers next.
5. Created setup/play/result routes and legacy redirects under src/app. Shared pages pending. Next: config schema.
6. src/engine/config.ts defines defaults and limits. Next: shuffle bags and answer handling.
7. generator.ts, logika.ts, kraepelin.ts, program.ts use seeded sources. Arithmetic bags, bounded procedural retries and fractional checks implemented. Next: integrate pages and run checks.
8. Practice.tsx integrates play and results. Removed delayed time-up callback. Next: responsive controls and recovery.
9. globals.css and App Router error, loading, not-found states added. Next: typecheck, lint, browser and unit checks.
10. First production build passed, 4 unit tests passed. Chrome passed 10 replays, mobile replays and invalid routes. Timeout test locator failed before selecting Waktu. Corrected selector using accessible role. Rerun pending.
Phase 10 verification finished. Split Setup, Play and Result from Practice. Corrected hidden-link selector and Windows server teardown. Lint, tsc, production build, 6 Vitest and 6 Playwright tests passed. File inventory and limitations in NEOLAB_FINAL_REPORT.md. Next optional QA: physical devices, screen reader and long unlimited sessions.
Follow-up. Mode-first setup, quick table selection, custom starting pairs, visible keypad and back navigation implemented. Lint, tsc, build, seven unit and eight browser tests passed locally. Deployment pending.
