---
name: company
description: >-
  [Slash Command: /company <Yêu cầu / Ý tưởng>] Kích hoạt trọn bộ dây chuyền "Công ty Công nghệ Ảo" v2.1
  hỗ trợ đa nền tảng (Web, Flutter/Dart, Python, Backend/CLI): tự động nhận diện Tech Stack (Auto-Detect),
  khởi tạo .company/ & Git, BA phản biện >= 5 Edge Cases, UI/UX Designer, họp Technical Alignment 1 vòng
  (Senior Architect -> Tech Lead -> Scrum Master), 5 Coders trên git worktree độc lập, Dual-QA Streaming
  (@qa-lead + @qa-retester, max_retries: 2), Live Telemetry và Milestone Git Tagging.
---

# `/company <Yêu cầu / Ý tưởng>` — Kích Hoạt Công Ty Công Nghệ Ảo (Polyglot v2.5)

Khi người dùng gõ `/company <nội dung yêu cầu>`, bạn đóng vai trò **Delivery Director (`@coordinator`)** tự động nhận diện nền tảng dự án, khởi tạo hạ tầng và điều phối toàn bộ dây chuyền đa nền tảng mà **không bắt người dùng chạy script thủ công**.

---

## Bước 0: Tự Động Chuẩn Bị Hạ Tầng & Auto-Detect Tech Stack

1. **Xác định thư mục dự án (`<PROJECT_ROOT>`):**
   - Nếu đang có Active Workspace: dùng ngay workspace hiện tại.
   - Nếu chưa có workspace: tạo thư mục hợp lý trong thư mục scratch của hệ điều hành (`%USERPROFILE%\.gemini\antigravity\scratch\<ten-du-an>` trên Windows, hoặc `~/.gemini/antigravity/scratch/<ten-du-an>` trên macOS/Linux) và nhắc người dùng đặt làm Active Workspace.
2. **Tự động khởi tạo `.company/` (nếu chưa có) theo đúng hệ điều hành đang chạy:**
   - **Trên Windows (PowerShell):** chạy [init_company.ps1](./scripts/init_company.ps1) với `-ExecutionPolicy Bypass` để tránh bị chặn chính sách script mặc định:
     ```powershell
     powershell -NoProfile -ExecutionPolicy Bypass -File "$env:USERPROFILE\.gemini\config\plugins\virtual-tech-company\skills\company\scripts\init_company.ps1" -ProjectPath "<PROJECT_ROOT>" -ProjectName "<Ten Du An>"
     ```
   - **Trên macOS / Linux (Bash/Zsh):** chạy [init_company.sh](./scripts/init_company.sh):
     ```bash
     bash ~/.gemini/config/plugins/virtual-tech-company/skills/company/scripts/init_company.sh "<PROJECT_ROOT>" "<Ten Du An>"
     ```
3. **Đảm bảo Git sẵn sàng cho Worktree Isolation:**
   - Kiểm tra `git status`; nếu chưa phải Git repo thì chạy `git init -b main` và đảm bảo `.worktrees/` nằm trong `.gitignore`.
4. **Auto-Detect Tech Stack & Toolchain Adapter (Kiểm tra file gốc dự án):**

| Dấu hiệu phát hiện ở `<PROJECT_ROOT>` | Nền tảng (Tech Stack) | Skills & MCP hỗ trợ tự nạp | Lệnh Gate (`Coder` / `@tech-lead`) | Phương thức QA (`@qa-lead` / `@qa-retester`) |
| :--- | :--- | :--- | :--- | :--- |
| `pubspec.yaml` | **Flutter / Dart** | `flutter-*`, `dart-*` + `flutter_dart-mcp-server` | `flutter analyze` & `flutter test --timeout 45s --reporter compact` | `flutter test --timeout 45s`, `integration_test`, `flutter_driver_command` / `get_runtime_errors` (cấm `pumpAndSettle()` trên animation lặp) |
| `package.json` | **Web / Node.js (TS/JS)** | `modern-web-guidance` + cặp `Selected UI/Motion Skill` trong `DESIGN_SPEC.md` + Playwright / `browser` | `npx tsc --noEmit`, `npm run build`, `npx vitest run --testTimeout=15000` | Playwright (`--timeout=30000`) + `browser` subagent |
| `pyproject.toml` / `requirements.txt` | **Python (FastAPI / CLI / AI)** | `pytest` / `ruff` / `mypy` | `pytest --timeout=30` & linter | API / CLI Integration tests |
| `go.mod` / `Cargo.toml` | **Go / Rust** | Native toolchain | `go test ./...` / `cargo check && cargo test` | Native Integration / E2E tests |
| *(Trống / Dự án mới hoàn toàn)* | **Greenfield** | Do `PRD.md` + Technical Alignment chọn | Theo stack được chốt | Theo stack được chốt |

---

## Bước 1: Thực Thi Theo Sổ Tay Điều Phối [references/orchestrator.md](./references/orchestrator.md)

Đọc và chạy đầy đủ [references/orchestrator.md](./references/orchestrator.md) cùng [model_routing.json](../../model_routing.json):

> **Kỷ luật Điều phối `Swarm-First` (BẮT BUỘC):**
> - Trước khi thêm worker đầu tiên của Giai đoạn 2, gọi `swarm(action: "models", all: true)` để kiểm tra model & quota thực tế; nếu model mặc định không có hoặc quota `< 15%`, tự động hạ theo `fallback_chains` trong `model_routing.json` (cuối cùng có thể bỏ tham số `model` để kế thừa model phiên hiện tại). Khi quota `< 25%` hoặc chạy trên gói **Antigravity Pro**, kích hoạt **`Lean Swarm`** (dùng 2–3 coder tái sử dụng qua `post_message` + 1 QA slot, vẫn giữ nguyên git worktree và `max_retries: 2`).
> - Khi công cụ `swarm` khả dụng, **TUYỆT ĐỐI dùng `swarm`** (`title`, `add` với đúng `Swarm Slot` & `Runtime Model ID` trong `model_routing.json`, **BẮT BUỘC thêm `monitor`** dùng `swarm_monitor` khi chạy Full Swarm, `post_message`, `read_board`, `swarm_wait`) cho toàn bộ dây chuyền từ Sau Gate 1 (Technical Alignment $\rightarrow$ Coders $\rightarrow$ Tech Lead $\rightarrow$ Dual-QA $\rightarrow$ Technical Writer) — **KHÔNG dùng `invoke_subagent` để gọi `vc_*_agent`** (chỉ dùng `invoke_subagent` cho `browser` / `flutter_a11y_agent`, hoặc khi môi trường không có tool `swarm`).
> - Trong `brief` của mỗi worker, yêu cầu worker đọc đúng file vai trò `agents/vc_*_agent.md` của nó, cập nhật Live Telemetry trước khi đọc/sửa code, **mọi `post_message` kết thúc turn hoặc `[BLOCKED]` bắt buộc có `@mention` rõ ràng (`@tech-lead` / `@scrum-master` / `@coordinator`)**, và mọi lệnh test đều kèm cờ `--timeout`. Trước mỗi lượt `@coordinator` dừng chờ cụm Coder hoặc `@qa-lead`, đặt sẵn `schedule(DurationSeconds: 600, TimerCondition: "any", Prompt: "[watchdog] 10m no update — check swarm status & unblock stuck worker")` để tự gỡ kẹt nếu có worker bị treo. Cuối lượt tạo Swarm, luôn đặt link `open_board` (`[Open the Swarm UI](sidecar://swarm/swarm_board/)`) trên 1 dòng riêng.

1. **Điểm chạm 1 (Gate 1):**
   - *Nếu dự án đã có sẵn hồ sơ từ `/discovery` (`.company/PRD.md`, `.company/FEASIBILITY_AND_RECOMMENDATIONS.md`, `.company/DESIGN_SPEC.md`):* Đọc trước các tài liệu này, chỉ hỏi bổ sung những điểm còn thiếu (bao gồm cặp **UI Design Skill** + **UX Animation Skill** nếu chưa chốt) và xác nhận lại với PM/PO trước khi vào Điểm chạm 1 thay vì hỏi lại từ đầu.
   - `@ba-agent` (`Gemini 4 Neon High`): Live Telemetry $\rightarrow$ đọc nhanh codebase nếu đã có code + hỏi $\ge 5$ edge cases (`ask_question`) + nếu dự án có Web/App UI thì **hỏi bắt buộc chọn 1 UI Design Skill & 1 UX Animation Skill** từ `design_skills_catalog.json` $\rightarrow$ xuất/cập nhật `.company/PRD.md`.
   - `@ui-designer` (`Gemini 4 Neon Medium`): Live Telemetry $\rightarrow$ lazy-load đúng 2 skill đã chọn, ghi `Selected UI Skill` & `Selected Motion Skill` lên đầu `.company/DESIGN_SPEC.md` + xuất `DESIGN_TOKENS.json` (+ Stitch/Figma/Prototype nếu cần).
   - **DỪNG LẠI** trình bày để PM/PO bấm duyệt Điểm chạm 1.
2. **Technical Alignment 1 Vòng & Sản Xuất Trên Git Worktrees (Sau Gate 1):**
   - **Họp Kỹ thuật 1 vòng có cấu trúc:** `@senior-architect` (`Carbon Medium`) auto-detect stack & xuất `.company/ARCHITECTURE.md` (Draft) $\rightarrow$ `@tech-lead` (`Neon High`) kiểm tra thực tế SDK/môi trường máy & chốt bộ lệnh `analyze/build/test` $\rightarrow$ `@scrum-master` (`Hydrogen High`) khóa `.company/BACKLOG.json` & `owned_files` khớp 100% kiến trúc.
   - **Dựng khung & Triển khai:** `@senior-architect` dựng khung stub $\le 20$ dòng/file (`10–15%` code) + 5 worktrees (`feat/*`) $\rightarrow$ `@tech-lead` gắn tag `v0.1.0-arch` $\rightarrow$ Bể 5 Coders (`junior-coder-1..3` Neon High + `intern-coder-1..2` Hydrogen High) viết `85–90%` code chi tiết (cấm sửa file hợp đồng & `RULES.md`) $\rightarrow$ `@tech-lead` merge cuốn chiếu + build + tag `v1.0.0-rc.1` + Staging.
   - **Dual-QA Streaming (`max_retries: 2`):** `@qa-lead` (`Neon High`) chạy xuyên suốt bộ test phù hợp với stack không dừng; `@scrum-master` giao bug ngay cho coder `STANDING BY` trên worktree `fix/<bug-id>-<worker>`; `@tech-lead` merge cuốn chiếu + build + đánh thức `@qa-retester` (`Hydrogen High`). *(Chỉ escalate lên `Carbon High` / `Neon XHigh` khi bug fail lần 1 sắp chạm `max_retries: 2` hoặc merge conflict phức tạp.)*
3. **Điểm chạm 2 (Gate 2):**
   - Đạt 100% PASS $\rightarrow$ `@tech-lead` bump version & tag `v1.0.0` (local) $\rightarrow$ `@tech-writer` (`Hydrogen High`) xuất `.company/HANDOVER.md`, `CHANGELOG.md` và `README.md`.
