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

## Bước -1: Chọn Chế Độ Swarm (`Swarm Profile`) — HỎI TRƯỚC KHI LÀM BẤT CỨ VIỆC GÌ

Trước Bước 0 (kể cả trước khi khởi tạo `.company/` hay đọc hồ sơ), gọi `ask_question` (hoặc `/grill-me` nếu người dùng đang dùng) với **đúng 1 câu hỏi, 3 đáp án**:

> **Bạn muốn chạy chế độ nào?**
> 1. `Ultra (mặc định, ưu tiên model cao cấp cho tác vụ chuyên sâu)`
> 2. `Pro (dành cho tài khoản Pro khi muốn tối ưu Quota nhưng vẫn đảm bảo quy trình chuẩn)`
> 3. `Basic (Giảm bớt số lượng sub-agent được spawn, và sử dụng toàn bộ model Helium Low, nhưng vẫn đảm bảo quy trình tối thiểu của /company)`

- Nếu người dùng đã nêu rõ chế độ ngay trong lệnh (ví dụ `/company --mode pro ...`) hoặc đã khóa `swarm_profile` trong `.company/BACKLOG.json` của cùng đợt chạy: dùng luôn, **không hỏi lại**. Không trả lời / bỏ qua câu hỏi $\rightarrow$ `Ultra`.
- Ghi lựa chọn vào `.company/BACKLOG.json` (`swarm_profile`: `ultra` | `pro` | `basic`) khi khởi tạo `.company/`, và nhắc lại trong `brief` của mọi worker.
- Cấu hình chi tiết từng chế độ nằm ở khóa `swarm_profiles` trong [model_routing.json](../../model_routing.json) và mục **2.0** của [orchestrator.md](./references/orchestrator.md). Chọn chế độ **không** làm đổi `Gate 1`, `Gate 2`, git worktree isolation, `run_check`, `max_retries: 2`, `AI-Code Security Gate`.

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

> **FIRST-ACTION ANTI-HANG CHECKLIST (KHÔNG ĐƯỢC BỎ SÓT KHI MỞ SWARM GIAI ĐOẠN 2):**
> 1. Gọi `swarm(action: "models", all: true)` kiểm tra model & quota; áp đúng `Swarm Profile` đã chọn ở Bước -1 (`swarm_profiles` trong `model_routing.json`): `ultra` giữ nguyên model mặc định; `pro` ghi đè model từng slot về Helium Medium/Low; `basic` ghi đè toàn bộ về Helium Low và chỉ spawn tập worker rút gọn. Nếu quota `< 25%` mà đang ở `ultra`/`pro`, gợi ý người dùng chuyển `basic` (không tự đổi). Model nào không có trong danh sách `models` thì dùng `fallback_chains` / `inherit_session_model`.
> 2. Khi `swarm` khả dụng, **TUYỆT ĐỐI dùng `swarm`** (`title` $\rightarrow$ **`add` ngay `monitor` dùng `swarm_monitor`** $\rightarrow$ `add` các worker với đúng `Runtime Model ID`) — **KHÔNG dùng `invoke_subagent` để gọi `vc_*_agent`** (chỉ dùng `invoke_subagent` cho `browser` / `flutter_a11y_agent`).
> 3. **Trước mỗi lượt `@coordinator` dừng chờ worker**, BẮT BUỘC gọi `schedule(DurationSeconds: 300, TimerCondition: "any", Prompt: "[watchdog] 5m no swarm update — inspect swarm(action: 'status') & unblock stuck tasks")`. Nếu worker báo tin trước 5 phút, timer tự hủy (**0 tốn quota**).
> 4. Trong `brief` của mỗi worker: nhắc đọc `agents/vc_*_agent.md`, chạy mọi lệnh test/check qua **`.company/run_check.ps1` / `.company/run_check.sh`** (khóa OS timeout 90s), **tuyệt đối không gọi `swarm_wait` khi đang có background task chưa kết thúc**, và mọi `post_message` kết thúc turn/`[BLOCKED]` bắt buộc mở đầu bằng `@mention` (`@tech-lead` / `@scrum-master` / `@coordinator`). Cuối lượt tạo Swarm luôn đặt `[Open the Swarm UI](sidecar://swarm/swarm_board/)` trên 1 dòng riêng.

1. **Điểm chạm 1 (Gate 1):**
   - *Nếu dự án đã có sẵn hồ sơ từ `/discovery` (`.company/PRD.md`, `.company/FEASIBILITY_AND_RECOMMENDATIONS.md`, `.company/DESIGN_SPEC.md`):* Đọc trước các tài liệu này, chỉ hỏi bổ sung những điểm còn thiếu (bao gồm cặp **UI Design Skill** + **UX Animation Skill** nếu chưa chốt) và xác nhận lại với PM/PO trước khi vào Điểm chạm 1 thay vì hỏi lại từ đầu.
   - `@ba-agent` (`Gemini 4 Neon High`): Live Telemetry $\rightarrow$ đọc nhanh codebase nếu đã có code + hỏi $\ge 5$ edge cases (`ask_question`) + nếu dự án có Web/App UI thì **hỏi bắt buộc chọn 1 UI Design Skill & 1 UX Animation Skill** từ `design_skills_catalog.json` $\rightarrow$ xuất/cập nhật `.company/PRD.md`.
   - `@ui-designer` (`Gemini 4 Neon Medium`): Live Telemetry $\rightarrow$ lazy-load đúng 2 skill đã chọn, ghi `Selected UI Skill` & `Selected Motion Skill` lên đầu `.company/DESIGN_SPEC.md` + xuất `DESIGN_TOKENS.json` (+ Stitch/Figma/Prototype nếu cần).
   - **DỪNG LẠI** trình bày để PM/PO bấm duyệt Điểm chạm 1.
2. **Technical Alignment 1 Vòng & Sản Xuất Trên Git Worktrees (Sau Gate 1):**
   - **Họp Kỹ thuật 1 vòng có cấu trúc:** `@senior-architect` (`Carbon Medium`) auto-detect stack & xuất `.company/ARCHITECTURE.md` (Draft) $\rightarrow$ `@tech-lead` (`Neon High`) kiểm tra thực tế SDK/môi trường máy & chốt bộ lệnh `analyze/build/test` $\rightarrow$ `@scrum-master` (`Helium High`) khóa `.company/BACKLOG.json` & `owned_files` khớp 100% kiến trúc.
   - **Dựng khung & Triển khai:** `@senior-architect` dựng khung stub $\le 20$ dòng/file (`10–15%` code) + 5 worktrees (`feat/*`) $\rightarrow$ `@tech-lead` gắn tag `v0.1.0-arch` $\rightarrow$ Bể 5 Coders (`junior-coder-1..3` Neon High + `intern-coder-1..2` Helium High) viết `85–90%` code chi tiết (cấm sửa file hợp đồng & `RULES.md`) $\rightarrow$ `@tech-lead` merge cuốn chiếu + build + tag `v1.0.0-rc.1` + Staging.
   - **Dual-QA Streaming (`max_retries: 2`) & Fast-Path Retest:** `@qa-lead` (`Neon High`) chạy xuyên suốt bộ test qua `run_check` không dừng; `@scrum-master` giao bug cho coder `STANDING BY` trên `fix/<bug-id>-<worker>`; `@tech-lead` merge cuốn chiếu. Với bug code/unit/widget tái hiện được qua `run_check`, `@tech-lead` xác minh xanh và đóng bug luôn để giảm nấc chuyền tay; chỉ đánh thức `@qa-retester` (`Helium High`) khi cần kiểm thử trình duyệt/device thật. *(Chỉ escalate lên `Carbon High` / `Neon XHigh` khi bug fail lần 1 sắp chạm `max_retries: 2` hoặc merge conflict phức tạp.)*
3. **Điểm chạm 2 (Gate 2) & Đóng Swarm Sạch Sẽ:**
   - Đạt 100% PASS $\rightarrow$ `@tech-lead` bump version & tag `v1.0.0` (local) $\rightarrow$ `@tech-writer` (`Helium High`) xuất `.company/HANDOVER.md`, `CHANGELOG.md` và `README.md`.
   - Sau khi xác nhận không còn worktree/worker nào giữ thay đổi chưa merge về `main`: **hủy timer `schedule` dư, post `[done]` để `monitor` dừng cron, và `swarm(action: "kill")` đóng sạch toàn bộ worker của đợt chạy**; đồng thời nhắc PM/PO: vá nhỏ dùng `/quick` (No-Swarm), chỉnh đặc tả dùng `/refine`, còn làm feature lớn mới thì mở chat mới chạy `/discovery` / `/company`.
