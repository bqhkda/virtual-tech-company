<div align="center">

<img src="assets/logo.svg" alt="Virtual Tech Company Logo" width="84" />

# Virtual Tech Company — Multi-Agent Studio Plugin for Google Antigravity

**Turn Google Antigravity into an autonomous, production-disciplined software engineering studio — with real Swarm orchestration, isolated Git worktrees, Dual-QA streaming, fail-fast `[BLOCKED]` guards, and lazy-loaded UI + UX Animation skills.**

[![GitHub Release](https://img.shields.io/github/v/release/bqhkda/virtual-tech-company?color=blue&label=release)](https://github.com/bqhkda/virtual-tech-company/releases)
[![GitHub Stars](https://img.shields.io/github/stars/bqhkda/virtual-tech-company?style=flat&color=F59E0B)](https://github.com/bqhkda/virtual-tech-company/stargazers)
[![GitHub Last Commit](https://img.shields.io/github/last-commit/bqhkda/virtual-tech-company?color=0EA5E9)](https://github.com/bqhkda/virtual-tech-company/commits/main)
[![License](https://img.shields.io/github/license/bqhkda/virtual-tech-company?color=green)](./LICENSE)
[![Install](https://img.shields.io/badge/install-npx_ready-black.svg)](#-quick-install-1-line-npx)

**[🇻🇳 Đọc bản Tiếng Việt chi tiết (Vietnamese Guide)](./README.vi.md)** · **[Changelog](./CHANGELOG.md)** · **[Third-Party Credits](./THIRD_PARTY_NOTICES.md)**

</div>

---

> **🇻🇳 Dành cho cộng đồng Developer Việt Nam:** Toàn bộ prompt điều phối & 10 Agent bên trong đã được tối ưu sẵn cho quy trình làm việc bằng **Tiếng Việt** (kèm phản biện nghiệp vụ, `PRD.md`, `DESIGN_SPEC.md`, `HANDOVER.md`). Xem hướng dẫn đầy đủ bằng Tiếng Việt tại **[README.vi.md](./README.vi.md)**!

---

## 🎬 Real End-to-End Run: Building *Pomodoro Focus* (`0 → v1.0.0`)

Captured directly from running `/discovery` → Gate 1 → `/company` on a live **React + Vite + Tailwind** app (`67/67` Vitest + Chromium E2E tests `PASS`, `0` self-healing retries, `AI-Code Security Gate: CLEAN`):

<div align="center">
  <img src="./assets/screenshots/swarm-hive-replay.gif" alt="Google Antigravity Swarm Hive Graph Live Replay — 10 Virtual Tech Company AI Agents orchestrating Pomodoro Focus in real time" width="540" />
  <br />
  <sub><b>Live Antigravity Swarm Hive Replay:</b> Coordinator + Architect (Carbon) + Tech Lead (Neon) + Scrum Master (Helium) + 5 Parallel Worktree Coders + Dual-QA</sub>
</div>

<br />

| 1. Interactive UI & Motion Skill Picker (`/discovery`) | 2. Zero-Code Discovery Mockup (`localhost:8765`) |
| :---: | :---: |
| <img src="./assets/screenshots/01-skill-picker.png" alt="Virtual Tech Company Discovery interactive UI Design and UX Animation skill selector in Google Antigravity" width="100%" /> | <img src="./assets/screenshots/02-discovery-mockup.png" alt="Zero-Code Discovery interactive HTML mockup preview running on localhost before generating source code" width="100%" /> |
| **3. 5 Parallel Coders on Isolated Git Worktrees** | **4. AI-Code Security Gate & Delivered App (`127.0.0.1:5173`)** |
| <img src="./assets/screenshots/03-swarm-parallel-coders.png" alt="Five parallel AI coders working on isolated Git worktrees across Gemini Neon and Helium tiers in Antigravity Swarm" width="100%" /> | <img src="./assets/screenshots/05-pomodoro-live-result.png" alt="Production Pomodoro Focus web application built autonomously by Virtual Tech Company multi-agent workflow" width="100%" /> |

<details>
<summary>🔎 View <code>QA_REPORT.md</code> — AI-Code Security Gate &amp; Cross-Tier Judge Audit (<code>Accept</code>)</summary>
<br />
<p align="center">
  <img src="./assets/screenshots/04-security-judge-gate.png" alt="AI-Code Security Gate and Cross-Tier Brutal Judge verification report in QA_REPORT.md" width="85%" />
</p>
</details>

---

## Why Virtual Tech Company?

Most agent repos on GitHub are **static markdown persona libraries** that look great on paper but break in real multi-file builds — agents overwrite each other's files, hallucinate "100% PASS" without running tests, or burn through quota on trivial edits.

**Virtual Tech Company** is engineered for **actual multi-agent execution** inside Google Antigravity:

| Capability | Typical Prompt Collections | Virtual Tech Company (`v2.7.2`) |
| :--- | :--- | :--- |
| **Runtime Dispatch** | Manual copy-paste prompts | Native **`swarm`** orchestration + `Pre-flight Check` & `Lean Swarm Mode` |
| **Parallel Code Safety** | Agents collide on the same branch | Hard **Git Worktree isolation** (`feat/<task>-<worker>` & `fix/<bug>-<worker>`) + Rolling Merge |
| **Architect vs. Coder Split** | Architect dumps bloated mock code | Strict **`<= 20 lines/stub`** (`10–15%`) vs. Coder (`85–90%`), locked `contracts.*` |
| **Fail-Fast & OS Anti-Hang** | Coders/tests hang indefinitely | **`.company/run_check.*` OS timeout wrapper (`90s`)**, `max_local_verify_attempts: 3`, no `swarm_wait` on pending bg tasks, `300s` `schedule` watchdog & fast-path bug verify |
| **QA & Self-Healing** | Stops everything on first bug | **Dual-QA Streaming**: `@qa-lead` keeps testing while `@qa-retester` verifies fixes locally (`max_retries: 2` Circuit Breaker) |
| **Bug-Fix Discipline** | Refactors half the repo for a 1-line bug | **Surgical Minimal Diff** (`exact_files_to_modify`, `no_scope_creep`) |
| **Proof & Security** | "Looks good to me!" | Mandatory `[Measured]` / `[Inferred]` labels, `NOT TESTED` section, Mutation Check, **AI-Code Security Gate** & **zero-overhead `scripts/metrics.mjs` Duration/Token telemetry** |
| **UI & UX Motion** | Single generic style hardcoded | Interactive **UI Design** + **UX Motion / Tactile / Long-Press / Haptics** skills (deep lazy-loaded) |
| **Quota Efficiency** | Burns top-tier model everywhere | **Pure-Gemini Smart-Tier** (compatible with Antigravity **Pro** & **Ultra**) |

---

## ⚡ Quick Install (1-Line `npx`)

Requires **Node.js >= 18** and **Git** (works on **Windows**, **macOS**, and **Linux** — zero external npm dependencies):

```bash
# Install latest release
npx --yes github:bqhkda/virtual-tech-company

# Install pinned release tag (bypasses npx cache)
npx --yes git+https://github.com/bqhkda/virtual-tech-company.git#v2.7.2

# Uninstall
npx --yes github:bqhkda/virtual-tech-company --uninstall
```

The installer deploys cleanly to `~/.gemini/config/plugins/virtual-tech-company` (`%USERPROFILE%\.gemini\config\plugins\virtual-tech-company` on Windows) and preserves Unix executable permissions. Open a new Antigravity session after installing.

---

## 🚀 Usage (30-Second Quickstart)

Once installed, open your project folder in Google Antigravity and invoke any of the five slash workflows:

```text
# 0. Open technical/domain sparring: deep codebase trace + web research + optional Read-Only DB check
/discuss Compare our project's job taxonomy against global standards (ISCO/ESCO/JSCO) and propose a multi-market schema

# 1. New idea: clarify requirements, pick scope (PRD only vs. UI/Motion skills + mockup) with zero app code
/discovery Build a personal finance & subscription tracker web app with clean dark mode

# 2. Post-discovery critique & edits: stay anchored to .company/ docs & sync mockup (zero code, no swarm)
/refine Change onboarding KYC from modal to swipeable bottom sheet and add 600ms long-press confirm

# 3. Full multi-agent build: inherits .company/ docs, stops at Gate 1 & Gate 2, tears down Swarm on finish
/company Build the subscription tracker approved in .company/PRD.md

# 4. Fast Track for bug fixes or small UI tweaks after build (direct single-agent, no swarm)
/quick Fix mobile header overflow on screens < 375px and run static typecheck + tests
```

- **Supported Tech Stacks (Auto-Detected):** Web / Node.js (`TypeScript`, `React`, `Vite`, `Next.js`), `Flutter / Dart`, `Python` (`FastAPI`, CLI), `Go`, and `Rust`.
- **Two Human Approval Gates:** Review & approve **Gate 1** (`PRD.md` + `DESIGN_SPEC.md`) before coding begins, then accept **Gate 2** (`HANDOVER.md` + `CHANGELOG.md`) after `Dual-QA` (`100% PASS`) and `AI-Code Security Gate`.
- **Swarm Profiles (asked first in `/company`):** `Ultra` (default, premium models) / `Pro` (all subagents on Helium Medium/Low, no High) / `Basic` (all Helium Low, fewer spawned coders/QA/writer, minimum pipeline kept).

---

## 🔄 End-to-End Architecture

```mermaid
flowchart LR
    DI["/discuss (Open Sparring & Research)"] -.->|"DISCUSS_NOTES.md"| D["/discovery (Zero-Code)"]
    D --> R["/refine (Context-Anchored Spec Sync)"]
    R --> G1(["Gate 1: Approve PRD + UI/Motion Skills"])
    D --> G1
    G1 --> TA["Technical Alignment: Architect + Tech Lead + Scrum Master"]
    TA --> S["Minimal Scaffold + Tag v0.1.0-arch"]
    S --> CP["5-Coder Pool on Isolated Git Worktrees (feat/*)"]
    CP --> TL["Tech Lead Rolling Merge -> Tag v1.0.0-rc.1 + Staging"]
    TL --> QAL["@qa-lead (Streaming Discovery QA + Persona & Mutation Check)"]
    QAL -->|Bug found| SM["@scrum-master -> Free Coder (fix/* Minimal Diff)"]
    SM --> TL2["@tech-lead Merge -> Fast-Path / @qa-retester (max_retries: 2)"]
    QAL -->|100% PASS| SEC["AI-Code Security Gate + Cross-Tier Judge"]
    SEC --> G2(["Gate 2: Tag v1.0.0 + HANDOVER.md + Swarm Teardown"])
```

---

## 🛠️ Core Workflows & Curated Skills

### 1. Five Core Slash Commands
- **`/discuss <topic>`** *(Multi-Turn Technical Sparring — No-Swarm, Zero Code)*: Investigates existing code, migrations/seeds, and live web research (`search_web`), asks explicit permission before running any Read-Only DB query (never leaking `.env` secrets), debates trade-offs over open back-and-forth turns, and optionally saves `.company/DISCUSS_NOTES.md`.
- **`/discovery <idea>`** *(Zero-Code Product Discovery)*: Challenges requirements (`>= 5` edge cases), recommends architecture & MVP scope, asks whether you want PRD/Feasibility only or full UI/UX + Mockup (loading **UI Design + UX Animation** skills conditionally in Round 2), and outputs execution-ready `.company/` docs (`PRD.md`, `FEASIBILITY_AND_RECOMMENDATIONS.md`, and optional `DESIGN_SPEC.md`, `DESIGN_TOKENS.json`) **without touching app source code**.
- **`/refine <change or critique>`** *(Zero-Code, No-Swarm Spec Refinement)*: Anchors directly to your existing `.company/` docs (`MVP`, `AC/EC`, `Must Not Break`, `Selected UI/Motion Skill`), critiques scope/impact without drifting, and updates `.company/` + `.company/mockup/` in lockstep before `/company` (or between releases).
- **`/company <requirement>`** *(Full Streaming Pipeline)*: Auto-detects stack (`Web TS/JS`, `Flutter/Dart`, `Python`, `Go/Rust`), inherits `/discovery` + `/refine` docs if present, runs 1-round Technical Alignment, dispatches coders across git worktrees, runs Dual-QA Streaming + AI-Code Security Gate, delivers Gate 2 handover, and **tears down Swarm cleanly** (`kill` workers + `[done]`).
- **`/quick <small task>`** *(Fast Track — Direct, No-Swarm)*: Direct single-flow execution enforcing **Surgical Minimal Diff** + `.company/run_check.*` verification without waking Swarm (and redirects to `/refine` if no app source exists yet).

### 2. Lazy-Loaded UI Design & UX Animation Catalog ([`design_skills_catalog.json`](./design_skills_catalog.json))
Only the **1 UI Design skill** + **1 UX Animation skill** you select at Gate 1 are loaded into context:

| Category | Skill | Strength |
| :--- | :--- | :--- |
| **UI Design** | `ui-ux-pro-max` | Searchable database: 80 styles, 194 industry palettes, 74 font pairings, 23 stacks (Web & Flutter) |
| **UI Design** | `impeccable` | Anti-AI-slop design vocabulary, typography/contrast polish & multi-platform UI audit |
| **UI Design** | `design-md-presets` | 12 brand-grade `DESIGN.md` presets (`stripe`, `vercel`, `notion`, `apple`, `figma`, `supabase`...) ready for **StitchMCP** |
| **Visual Art** | `/canvas-design` | Standalone `.png` / `.pdf` editorial posters & visual art with bundled fonts |
| **UX Motion** | `ux-motion-interactions` | Popup/menu origin-aware transitions, sidebar/drawer choreography, 1:1 swipe physics (Emil Kowalski) |
| **UX Motion** | `/apple-design` | Interruptible springs, velocity handoff, translucent depth & optical typography |
| **UX Motion** | `framer-motion-perf` | React/Next.js `AnimatePresence`, `layoutId`, zero-rerender drag (`useMotionValue`), `LazyMotion` |
| **UX Motion** | `flutter-motion` | Flutter `SpringSimulation`, `DraggableScrollableSheet`, `showGeneralDialog`, `Hero`, `disableAnimations` |

---

## 🧠 Pure-Gemini Smart-Tier Routing ([`model_routing.json`](./model_routing.json))

Designed for **Antigravity Pro & Ultra** without requiring locked third-party models or wasting `XHigh` / `Carbon High` on routine steps:

| Swarm Slot | Role | Default Model | Notes |
| :--- | :--- | :--- | :--- |
| `senior-architect` | System Architect & Minimal Scaffold | **Gemini 4 Carbon (Medium)** | Deep architecture & contracts |
| `ba-agent` | Business Analyst (5+ Edge Cases) | **Gemini 4 Neon (High)** | Spec & `Must Not Break` |
| `tech-lead` | Rolling Merge, Security Gate & Judge | **Gemini 4 Neon (High)** | Escalates on heavy conflicts |
| `junior-coder-1..3` | Core Logic & UI Pool (x3) | **Gemini 4 Neon (High)** | Isolated `feat/*` & `fix/*` |
| `qa-lead` | Streaming Discovery QA | **Gemini 4 Neon (High)** | Black-box `AC/EC`, Mutation Check |
| `ui-designer` | Design Spec, Tokens & Prototype | **Gemini 4 Neon (Medium)** | Lazy-loads UI + Motion skills |
| `scrum-master` | Single-Writer Backlog & Pool Dispatch | **Gemini Helium (High)** | Only writer to `BACKLOG.json` |
| `qa-retester` | Local Bug Verification | **Gemini Helium (High)** | `STANDING BY` (0 quota until fix) |
| `intern-coder-1..2` | Atomic UI & Support Pool (x2) | **Gemini Helium (High)** | Fast support tasks |
| `tech-writer` | `HANDOVER.md`, `CHANGELOG.md`, `README` | **Gemini Helium (High)** | Gate 2 documentation |

> Automatic `Pre-flight Check`, `fallback_chains`, and **`Lean Swarm Mode`** (`< 25%` quota or Antigravity Pro) keep multi-agent runs safe inside rolling 5-hour quota windows.

---

## 🛡️ Scope, Guarantees & Mandatory Human Review

**Virtual Tech Company** is an **AI-assisted engineering workflow**, not an unattended replacement for senior engineers or security audits.

| Workload Type | Recommended Mode | Human Review Requirement |
| :--- | :--- | :--- |
| **Greenfield MVPs, CRUD dashboards, React/Vite/Next.js & Flutter UI features** | `/discovery` → `/company` | Approve **Gate 1** (`PRD` + `DESIGN_SPEC`) and verify **Gate 2** (`Try First`) |
| **Small bug fixes, UI polish, localized refactors (`1–3` files)** | `/quick` | Inspect git diff (`Surgical Minimal Diff`) |
| **Auth / RBAC, Firebase/Supabase Security Rules, DB Migrations, Billing, Production Infra** | **Controlled Trial Only** | **Mandatory engineer diff review** before merging or deploying — `AI-Code Security Gate` is a pre-screen, not a full security audit |

- **Cross-Module Integration Check:** After rolling-merging parallel `feat/*` branches into `main`, `@tech-lead` explicitly checks cross-module wiring and semantic compatibility across worker slices (not just isolated branch unit tests) before tagging `v1.0.0-rc.1`.

---

## 🤝 Maintainer Verification & Telemetry

Run the built-in consistency linter anytime on Windows:
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\lint-plugin.ps1
```

Inspect `[Measured]` task durations (`.company/ACTIVITY_LOG.jsonl`) and real Antigravity worker token usage (`transcript.jsonl`) with zero LLM overhead (automatically appended to `.company/HANDOVER.md` by `@tech-writer` at Gate 2):
```bash
node scripts/metrics.mjs --project /path/to/your/project
```

## 📜 License & Credits

- Core orchestration framework, agent definitions, CLI installer, and custom skills: **Apache License 2.0** — Copyright © 2026 **Bùi Quang Huy (`@bqhkda`)**. See [`LICENSE`](./LICENSE) and [`NOTICE`](./NOTICE).
- Bundled third-party open-source skills retain their original licenses and full attribution in [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).
