# Changelog

## v2.8.0 (2026-12-24)
- **Swarm Profiles for `/company` (`Ultra` / `Pro` / `Basic`):** New first step asks which mode to run. `Ultra` keeps the current routing; `Pro` moves every subagent to Helium Medium (deep work) or Low (light work) with no High; `Basic` uses Helium Low everywhere and spawns fewer coders (2), QA (no pre-spawned retester) and a just-in-time minimal writer, while keeping worktree isolation, Gate 1/2, `run_check`, `max_retries: 2` and the security gate. Defined in `model_routing.json` (`swarm_profiles`) and `orchestrator.md` section 2.0.
- **Hydrogen replaced by Helium:** Default routing, agents, init scripts and docs now use Helium (model IDs `gemini-helium-*`; confirm via `swarm(action: models)`).

## v2.7.2 (2026-12-11)
- **New `/discuss` Workflow (`skills/discuss/SKILL.md`):** Open multi-turn technical & domain sparring mode (No-Swarm, Zero Application Code, Zero Secret Ingestion). Investigates codebase schemas/migrations/seeds, runs external `search_web` research, enforces a single explicit Read-Only permission prompt before reading project DB config/data (keeping `.env` values out of chat/markdown), and optionally saves decisions to `.company/DISCUSS_NOTES.md` for `/discovery`, `/refine`, `/quick`, or `/company`.
- **Two-Stage Progressive UI/UX Questions in `/discovery` (`skills/discovery/SKILL.md`):** Moved the *"PRD & Feasibility only vs. Design Spec vs. Full Mockup"* scope gate to the end of Round 1 and made the UI Design + UX Motion skill picker conditional on Round 2 — preventing unnecessary UI/UX prompts when exploring business logic, backend changes, or early-stage concepts, while inheriting `.company/DISCUSS_NOTES.md` if present.
- **Rules, Installer & Docs Sync:** Updated `rules/AGENTS.md`, `bin/install.mjs`, `README.md`, and `README.vi.md` across all 5 slash commands (`/discuss`, `/discovery`, `/refine`, `/company`, `/quick`).

## v2.7.1 (2026-12-10)
- **Zero-Overhead Duration & Token Telemetry (`scripts/metrics.mjs`):** Added a zero-dependency Node.js CLI reporter (`--project`, `--append-handover`, `--json`) that computes `[Measured]` per-task/phase wall-clock durations from `.company/ACTIVITY_LOG.jsonl` (resilient against concatenated `}{` JSON lines and mixed timezone offsets) and reads actual Antigravity worker token usage (`Input mới / uncached`, `Cache Read`, `Output`, plus Prompt Cache hit rate) directly from local `transcript.jsonl` `PLANNER_RESPONSE` records — adding **zero extra LLM token overhead** during active Swarm work.
- **Automated Gate 2 Telemetry in `HANDOVER.md` (`@tech-writer`, `orchestrator.md`):** Granted `run_command` to `@tech-writer` and wired Gate 2 to run `scripts/metrics.mjs --append-handover`, automatically appending/updating Section 5 (`Đo Lường Thời Gian & Token [Measured]`) cleanly via HTML marker idempotency.
- **Installer CLI Output Sync (`bin/install.mjs`):** Updated post-install summary to list `/discovery, /refine, /company, /quick`.

## v2.7.0 (2026-12-08)
- **New `/refine` Workflow (`skills/refine/SKILL.md`):** Dedicated Zero-Code, No-Swarm refinement command for critiquing and editing existing `.company/` dossiers (`PRD.md`, `FEASIBILITY_AND_RECOMMENDATIONS.md`, `DESIGN_SPEC.md`, `DESIGN_TOKENS.json`, `.company/mockup/`). Enforces a mandatory **Context Anchor** step before critique and **Cross-Artifact Sync** so post-`/discovery` edits stay focused and never drift across files.
- **Gate 2 Swarm Teardown (`orchestrator.md`, `skills/company/SKILL.md`, `AGENTS.md`):** After all worktrees are merged cleanly into `main` and `HANDOVER.md` is delivered at Gate 2, `@coordinator` now cancels any remaining watchdog timers, posts `[done]` so `monitor` stops cron, and executes `swarm(action: "kill")` to tear down old Swarm workers cleanly.
- **Strict No-Swarm `/quick` & Pre-Code Guard (`skills/quick/SKILL.md`):** Explicitly forbade `/quick` from waking or spawning `swarm` (even in a conversation that previously ran `/company`), and blocked `/quick` from writing premature application code when a project only has `.company/` discovery docs (redirecting to `/refine` or `/company`).

## v2.6.1 (2026-12-07)
- **Cross-Module Integration Check & Sensitive Boundary Flag (`@tech-lead`):** Before tagging `v1.0.0-rc.1`, `@tech-lead` now verifies end-to-end wiring and semantic consistency across merged coder slices (`Router -> Screen -> Controller -> Service -> Storage/API`) and explicitly flags changes touching sensitive areas (Auth/RBAC, Security Rules, DB Migrations, Billing) for Gate 2 human review.
- **Transparent Scope & Human-Review Table (`README.md` & `README.vi.md`):** Clearly positioned `Virtual Tech Company` as an **AI-assisted engineering workflow** with explicit human review requirements for security-critical production code.

## v2.6.0 (2026-12-07)
- **OS-Level Anti-Hang Test Wrapper (`.company/run_check.ps1` & `.company/run_check.sh`):** Automatically provisioned by `init_company.ps1/.sh`. Enforces a hard 90s OS process-tree kill (`taskkill /T /F` on Windows; `timeout` / process-group kill on macOS/Linux, returning exit `124` + last 40 log lines) so hung `flutter test` / `vitest` / `pytest` runs can never stall background workers indefinitely.
- **No-Deadlock Swarm Rules & Fast-Path Bug Verification:** Forbade calling `swarm_wait` while any background command (`task-XX`) is still running, shortened `@coordinator` `schedule` watchdog from `600s` to `300s` (`TimerCondition: "any"`), placed the `monitor` + `schedule` startup checklist at the very top of `skills/company/SKILL.md` & `rules/AGENTS.md`, and allowed `@tech-lead` to fast-path close code/unit/widget bug fixes on `main` via `.company/run_check.*` (reserving `@qa-retester` for `browser`/device E2E verification).

## v2.5.3 (2026-12-07)
- **Active Coordinator Watchdog (`schedule` 600s, `TimerCondition: "any"`):** Replaced passive paper-only watchdog notes with a real self-cancelling 10-minute `schedule` timer (0 extra quota when workers report on time) so `@coordinator` wakes automatically to run `swarm(action: "status")` and unblock stuck `working` / silent `waiting` workers.
- **Mandatory Test Timeouts & Flutter No-Hang Rule:** Enforced stack-level test timeouts (`flutter test --timeout 45s --reporter compact`, `npx vitest run --testTimeout=15000`, `npx playwright test --timeout=30000`, `pytest --timeout=30`, `go test -timeout 45s ./...`) + `NotificationTimeoutSeconds: 90` on `run_command`, and banned `tester.pumpAndSettle()` on Flutter widgets with repeating animations/timers.
- **Mandatory `monitor`, Explicit `@mention` Handoffs & Intern Scope Guardrails:** Made `swarm_monitor` mandatory in Full Swarm, required explicit `@mention` recipients (`@tech-lead`, `@scrum-master`, `@coordinator`) on every terminal `post_message`, and routed complex Flutter widget/fake-async test suites away from `intern-coder` (`Hydrogen`) to `junior-coder` (`Neon`) or `@qa-lead`.

## v2.5.2 (2026-12-07)
- **Deep Reference Loading for Selected UI & Motion Skills (`design_skills_catalog.json` v1.1.0):** Unlocked automatic reading of `required_references` for the chosen skill pair only (e.g., `impeccable/reference/craft-floor.md`, `animate.md`, `ios.md`, `android.md`, and `ux-motion-interactions/references/gestures.md`, `animate.md`, `animation-performance.md`) without bulk-loading unselected skills.
- **Tactile Press, Asymmetric Long-Press & Haptic Feedback Standards:** Added concrete tactile & haptic specifications across `flutter-motion` (`AnimatedScale`, `HapticFeedback.selectionClick/lightImpact/mediumImpact`, `LongPress` linear hold + fast ease-out cancel), `ux-motion-interactions` (`:active` press scale, `hold-to-confirm`, safe `navigator.vibrate` + visual frame sync), and `framer-motion-perf` (`whileTap`, `useMotionValue` hold progress).
- **Mandatory Tactile & Haptic Matrix in Design Spec:** Updated `vc_designer_agent.md`, `skills/discovery/SKILL.md`, `vc_junior_coder_agent.md`, and `vc_intern_coder_agent.md` so `.company/DESIGN_SPEC.md`, `DESIGN_TOKENS.json`, and interactive mockups explicitly define and preserve tactile, press-hold, hit-target, and haptic interactions.

## v2.5.1 (2026-12-04)
- **Coder Verify Budget & Fail-Fast `[BLOCKED]` Protocol (`max_local_verify_attempts: 3`):** Capped total local verification failures per coder task/bug to `3` (regardless of whether errors change between attempts) and banned `--watch` / blocking commands inside coder worktrees. Upon hitting the cap or detecting missing `contracts.*` types, coders must stop immediately and emit `[BLOCKED]` on the Swarm Board for `@tech-lead` / `@scrum-master` resolution instead of burning quota in thrashing loops.
- **Zombie-Working Watchdog (`> 12–15m`):** Documented non-intrusive escalation to `@coordinator` (without per-minute `eta_minutes` deadline nagging) if a worker stays `working` abnormally long without telemetry progress.
- **Live End-to-End Showcase in `README.md` & `README.vi.md`:** Embedded Swarm Hive Graph replay GIF and cropped screenshots from the real *Pomodoro Focus* run (`0 -> v1.0.0`).

## v2.5.0 (2026-12-03)
- **Universal 1-line `npx` Installer (`bin/install.mjs`, `package.json`):** Zero-dependency cross-platform installer for Windows, macOS, and Linux (`--target`, `--uninstall`, `--help`).
- **Curated UI Design & UX Animation Catalog (`design_skills_catalog.json`):** Added lazy-loaded selection prompts in `/discovery` and `/company` (Gate 1) separating **UI Design** (`ui-ux-pro-max`, `impeccable`, `design-md-presets`) from **UX Animation / Micro-Interactions** (`ux-motion-interactions`, `apple-design`, `framer-motion-perf`, `flutter-motion`).
- **P0 + P1 Architecture Hardening:** Slimmed `rules/AGENTS.md` by ~74% (`3.4 KB`) to minimize global prompt overhead, enforced **Single-Writer Telemetry** (`@scrum-master` only writes `.company/BACKLOG.json`), updated all 10 agent `tools:` frontmatters, and fixed Windows `-ExecutionPolicy Bypass` invocation for `init_company.ps1`.
- **Licensing & Attribution:** Added Apache-2.0 `LICENSE`, `NOTICE`, `THIRD_PARTY_NOTICES.md`, and bilingual `README.md` / `README.vi.md`.

## v2.4.0 (2026-12-03)
- Integrated **Surgical Minimal Diff** discipline for `/quick` and `fix/*` bug-fix branches.
- Added structured bug schema (`expected`, `actual`, `exact_files_to_modify`, `no_scope_creep`) and mandatory `NOT TESTED` reporting in `QA_REPORT.md`.
- Added **AI-Code Security Gate** (`@tech-lead`) and **Anti-Generic UI Gate** (`@ui-designer`).
- Added automated consistency linter (`scripts/lint-plugin.ps1`).

## v2.3.0 (2026-12-01)
- Migrated full 10-agent pipeline to **Pure-Gemini Smart-Tier** (`Gemini 4 Carbon`, `Gemini 4 Neon`, `Gemini 4 Hydrogen`) with default `Neon XHigh` removed for quota efficiency.
- Added `Riskiest Unknown`, `Must Not Break` (with Mutation Check), `The Moment / Try First`, Adaptive Architect Sharding, and Cross-Tier Brutal Judge (`Accept / Reject / Defer`).
- Added `Pre-flight Check`, `fallback_chains`, and `Lean Swarm Mode` for Antigravity Pro & tight-quota environments.

## v2.1.0
- Added Polyglot Toolchain Adapter (Web TS/JS, Flutter/Dart, Python, Go/Rust) and automatic `.company/` + Git initialization.

## v2.0.0
- Introduced Swarm-First Dispatch, Dual-QA Streaming (`@qa-lead` + `@qa-retester` `STANDING BY`), Dynamic 5-Coder Pool, Git Worktree Isolation, Live Telemetry, and `max_retries: 2` Circuit Breaker.
