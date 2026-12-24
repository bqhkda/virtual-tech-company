# Quy Trình Điều Phối "Công Ty Công Nghệ Ảo" (Virtual Tech Company Orchestrator v2.5)

Kỹ năng này hướng dẫn Agent chính đóng vai trò **Delivery Director (Giám đốc Sản xuất / `@coordinator`)** điều hành dây chuyền Multi-Agent đa nền tảng (Web, Flutter, Python, Go, Rust...) theo mô hình **Streaming Pipeline (Cuốn chiếu không chặn)**, tối ưu quota và đồng bộ qua Swarm Board (`sidecar://swarm/swarm_board/`).

---

## 1. Bốn Chuẩn Vận Hành Bắt Buộc & Technical Alignment

### Chuẩn 1: Dual-QA Streaming & Dynamic Coder Pool
- **Tách đội QA thành 2 slot độc lập để không bao giờ chen ngang luồng kiểm thử:**
  - **`@qa-lead` (`vc_qa_automation_agent` — `Gemini 4 Neon (High)`):** Chạy xuyên suốt toàn bộ bộ test chính (`AC` & `EC`) phù hợp với nền tảng dự án. Khi phát hiện bug, lập tức ghi vào `.company/QA_REPORT.md`, append `.company/ACTIVITY_LOG.jsonl`, gửi payload bug chuẩn (`expected`, `actual`, `exact_files_to_modify`, `no_scope_creep`) qua `post_message` cho `@scrum-master` ghi vào `.company/BACKLOG.json`, và **TIẾP TỤC chạy các test case còn lại** mà không dừng chờ.
  - **`@qa-retester` (`vc_qa_retester_agent` — `Gemini Helium (High)`):** Mặc định **`STANDING BY`** (0 quota). Chỉ thức dậy khi `@tech-lead` merge xong bản vá vào `main`, build lại và báo kiểm thử lại. Chỉ chạy **retest cục bộ đúng bug đó**, kiểm soát nghiêm ngặt **Circuit Breaker (`max_retries: 2`)**, báo kết quả qua `post_message` để `@scrum-master` cập nhật trạng thái (`closed` hoặc tăng `self_healing_iteration`), rồi quay về `STANDING BY`.
- **Điều phối động bởi `@scrum-master` (`Dynamic Coder Pool`):**
  - Hễ có bug mới trong `.company/BACKLOG.json`, `@scrum-master` kiểm tra ngay bể 5 coder (`junior-coder-1..3`, `intern-coder-1..2` trong `coder_pool`).
  - Nếu có coder đang rảnh (`STANDING BY`) và khớp phạm vi file, giao việc sửa bug **ngay lập tức**; chỉ đẩy bug vào hàng chờ (`queued`) khi cả 5 coder đều đang bận (`in_progress`).

### Chuẩn 2: Cô lập nhánh Git Worktree cho mọi Task & Bug Fix (`fix/<bug-id>-<worker>`)
- **CẤM TUYỆT ĐỐI sửa code trực tiếp trên nhánh `main` (kể cả lúc fix bug).**
- **Task mới:** Mỗi Coder chạy trên một git worktree độc lập nhánh `feat/<task-id>-<worker>` (ví dụ `.worktrees/junior-1` trên `feat/task-04-junior-1`).
- **Bug Fix:** Mỗi Coder khi nhận bug **BẮT BUỘC** tạo một git worktree riêng tách từ `main` tại `.worktrees/fix-<bug-id>-<worker>` (nhánh `fix/<bug-id>-<worker>`) để không làm gián đoạn bản Staging mà `@qa-lead` đang test.
- **Merge Cuốn Chiếu (`Rolling Merge`):** Coder nào fix xong và pass lệnh kiểm tra tĩnh/test cục bộ của stack (theo `.company/RULES.md`) trước thì báo `@tech-lead` merge cuốn chiếu vào `main`, dọn worktree của bug đó, build lại và báo `@qa-retester` chạy retest cục bộ.

### Chuẩn 3: Single-Writer Live Telemetry (Chống xung đột ghi file giữa 5 Worktrees)
- **Chỉ `@scrum-master` (hoặc `@coordinator`) được quyền ghi `.company/BACKLOG.json`** để tránh race condition khi nhiều worktree chạy song song.
- Ngay khi bất kỳ worker nào bắt đầu hoặc chuyển trạng thái nhiệm vụ (`in_progress`, `in_review`, `done`, `STANDING BY`), hành động **ĐẦU TIÊN (TRƯỚC KHI đọc/sửa mã nguồn)** là:
  1. Append 1 dòng JSON hợp lệ vào `.company/ACTIVITY_LOG.jsonl`.
  2. Gửi cập nhật ngắn gọn qua `post_message` trên Swarm Board (`sidecar://swarm/swarm_board/`) để `@scrum-master` đồng bộ `.company/BACKLOG.json`.

### Chuẩn 4: Phân định Ranh giới Cứng Senior Architect vs. Junior/Intern Coders
- **`@senior-architect` (`Gemini 4 Carbon (Medium)`):** Chỉ tạo cấu trúc khung, `.company/ARCHITECTURE.md`, `.company/RULES.md` (kế thừa từ `templates/RULES.md`), các file khai báo kiểu & hợp đồng (`types.ts` / `contracts.ts`, `lib/contracts/*.dart`, `contracts.py`...), cấu hình gốc và các file component/service stub rỗng (**`<= 20 dòng` mỗi file stub**, chiếm tối đa **10–15%** tổng khối lượng code).
- **`@junior-coder` (`Gemini 4 Neon (High)`) & `@intern-coder` (`Gemini Helium (High)`):** Triển khai toàn bộ **85–90%** code logic/UI chi tiết và bị **cấm tuyệt đối sửa file hợp đồng (`contracts.*`) hay `.company/RULES.md`**.

---

## 2. Bảng Phân Tầng Model Routing, Toolchain Đa Nền Tảng & Circuit Breaker

### 2.1. Model Routing & Quy Tắc `Swarm-First Dispatch` (10 Agent Definitions — Pure-Gemini Smart-Tier)
> - **Bắt buộc `Swarm-First Dispatch`, `monitor` & Active Watchdog (`schedule` 300s):** Khi `swarm` khả dụng trong phiên, **BẮT BUỘC điều phối qua `swarm`** (`swarm{action: "title"}` $\rightarrow$ **add ngay `monitor` dùng `swarm_monitor`** $\rightarrow$ `swarm{action: "add", name: "<Swarm Slot>", model: "<Runtime Model ID>"}`) thay cho `invoke_subagent` (kể cả khi `vc_*_agent` xuất hiện sẵn trong `Available subagents`), để khóa chính xác `Runtime Model ID` từng tầng và giữ bảng tin Swarm Board chung cho Dual-QA Streaming. Trước mỗi lượt `@coordinator` dừng chờ cụm Coder hoặc `@qa-lead`, **BẮT BUỘC đặt 1 đồng hồ tự hủy** `schedule(DurationSeconds: 300, TimerCondition: "any", Prompt: "[watchdog] 5m elapsed with no swarm update — inspect swarm(action: 'status'), check stuck working/waiting workers and unblock")` (nếu có worker nhắn tin trước 5 phút thì timer tự hủy, tốn **0 quota**). Chỉ dùng `invoke_subagent` cho `browser` / `flutter_a11y_agent` hoặc fallback khi không có `swarm`.
> - **Pre-flight Check, `fallback_chains` & `Lean Swarm Mode` (Pure-Gemini & Pro/Ultra Safe):** Trước khi spawn worker Giai đoạn 2, gọi `swarm(action: "models", all: true)`. Toàn bộ quy trình dùng thuần **họ Gemini (`Gemini Helium`, `Gemini 4 Neon`, `Gemini 4 Carbon`, `Orchestrator`)** để không lệ thuộc Claude khi bị khóa; nếu model mặc định thiếu hoặc quota `< 15%`, tự động chọn model kế tiếp trong `fallback_chains` (`model_routing.json`) hoặc bỏ trống `model` (`inherit_session_model`). Nếu giữa chừng cạn quota một slot, gọi `swarm(action: "model", name: "<slot>", model: "<model_du_phong>")` để đổi model giữ nguyên hội thoại. Khi quota `< 25%` hoặc chạy gói **Antigravity Pro**, bật **`Lean Swarm`** (2–3 coder tái sử dụng qua `post_message` trên các worktree tuần tự + 1 QA slot, vẫn giữ git worktree và `max_retries: 2`).
> - **Chính sách `Smart-Tier & Escalate-on-Demand`:** Dùng `Helium (High)` cho vai trò nhanh/điều phối/retest, `Neon (Medium/High)` cho code & merge gate hàng ngày (không đặt `Neon XHigh` mặc định để tối ưu quota/tốc độ), và `Carbon (Medium)` cho `@senior-architect` / `Cross-Tier Brutal Judge`. Chỉ dùng `swarm(action: "model", model: "gemini-4-carbon-high")` (hoặc `gemini-4-neon-xhigh` nếu merge conflict nặng) để **Escalate khẩn cấp** khi 1 bug đã `FAIL` vòng 1 (`retry_count >= 1`, sắp chạm Circuit Breaker `max_retries: 2`) hoặc theo yêu cầu riêng của PM/PO.

| STT | Agent ID | Swarm Slot | Vai trò | Model Hiển Thị | Runtime Model ID (`swarm`) | `invoke_subagent` |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `vc_ba_agent` | `ba-agent` | Business Analyst (BA) | **Gemini 4 Neon (High)** | `gemini-4-neon-high` | `pro` |
| 2 | `vc_architect_agent` | `senior-architect` | Senior Software Architect | **Gemini 4 Carbon (Medium)** | `gemini-4-carbon-medium` | `pro` |
| 3 | `vc_tech_lead_agent` | `tech-lead` | Tech Lead & Rolling Merge Gate | **Gemini 4 Neon (High)** | `gemini-4-neon-high` | `pro` |
| 4 | `vc_designer_agent` | `ui-designer` | UI/UX Designer | **Gemini 4 Neon (Medium)** | `gemini-4-neon-medium` | `pro` |
| 5 | `vc_junior_coder_agent` | `junior-coder-1..3` | Junior Coders (x3 Pool) | **Gemini 4 Neon (High)** | `gemini-4-neon-high` | `pro` |
| 6 | `vc_scrum_master_agent` | `scrum-master` | Scrum Master / Bridge BA | **Gemini Helium (High)** | `gemini-helium-high` | `flash` |
| 7 | `vc_qa_retester_agent` | `qa-retester` | Retest QA *(Default: STANDING BY)* | **Gemini Helium (High)** | `gemini-helium-high` | `flash` |
| 8 | `vc_qa_automation_agent` | `qa-lead` | Discovery QA *(Full Streaming)* | **Gemini 4 Neon (High)** | `gemini-4-neon-high` | `pro` |
| 9 | `vc_intern_coder_agent` | `intern-coder-1..2` | Intern Coders (x2 Pool) | **Gemini Helium (High)** | `gemini-helium-high` | `flash` |
| 10 | `vc_tech_writer_agent` | `tech-writer` | Technical Writer | **Gemini Helium (High)** | `gemini-helium-high` | `flash` |

### 2.0. Swarm Profiles (`ultra` / `pro` / `basic`) — chọn ở Bước -1 của `/company`
Bảng model ở 2.1 là mặc định **Ultra**. Hai chế độ còn lại **ghi đè model theo slot khi `swarm(action: "add")`** (nguồn chuẩn: `swarm_profiles` trong `model_routing.json`):

| Hạng mục | `ultra` (mặc định) | `pro` | `basic` |
| :--- | :--- | :--- | :--- |
| Model | Như bảng 2.1 (Carbon/Neon/Helium) | Không dùng High/XHigh. Slot chuyên sâu (`ba-agent`, `senior-architect`, `tech-lead`, `ui-designer`, `qa-lead`, `junior-coder-1..3`) = **Helium Medium**; slot nhẹ (`monitor`, `scrum-master`, `qa-retester`, `intern-coder-1..2`, `tech-writer`) = **Helium Low** | **Toàn bộ worker (kể cả `monitor`) = Helium Low** |
| Coder | 5 (`junior` x3 + `intern` x2) | 5 | **2** (`junior-coder-1..2`, tái dùng tuần tự qua `post_message` trên các worktree) |
| QA | `qa-lead` + `qa-retester` | `qa-lead` + `qa-retester` | `qa-lead` luôn có; `qa-retester` **chỉ spawn khi cần verify trình duyệt/thiết bị thật**, bug code/unit do `@tech-lead` fast-path đóng qua `run_check` |
| Writer | `tech-writer` đầy đủ | `tech-writer` đầy đủ | `tech-writer` **spawn tại Gate 2**, chỉ viết `HANDOVER.md` (`Try First` + `[Measured]` + `metrics.mjs`); `CHANGELOG.md`/`README.md` chỉ cập nhật nếu đợt chạy có thay đổi |
| Slot tùy chọn | — | — | `ui-designer` chỉ khi có Web/App UI; `ba-agent` bỏ qua nếu đã có `PRD.md` từ `/discovery` |
| Escalate | `Carbon High` / `Neon XHigh` khi `retry_count >= 1` | Chỉ nâng đúng slot lỗi lên Helium Medium (hoặc Neon Medium nếu có), không dùng High | Chỉ nâng đúng slot lỗi lên Helium Medium |

**Model Helium (đã kiểm chứng bằng `swarm(action: "models", all: true)` ngày 2026-12-24):** Helium được khai báo thành các runtime ID riêng `gemini-helium-low` / `-medium` / `-high` / `-xhigh`; tool `swarm` không có tham số tư duy riêng nên dùng thẳng các ID này khi `add`. Nếu một lần chạy sau không thấy ID nào trong danh sách `models` thì dùng `fallback_chains` / `inherit_session_model` (không được âm thầm dùng `high`/`xhigh` ở `pro`/`basic`).

**Bất biến ở mọi chế độ (không được cắt):** git worktree isolation, `Gate 1` + `Gate 2`, `run_check` 90s, `max_retries: 2`, `max_local_verify_attempts: 3`, `AI-Code Security Gate`, nhãn `[Measured]`/`NOT TESTED`, `monitor` + watchdog `300s`, `@scrum-master` là single-writer `BACKLOG.json`.

### 2.2. Polyglot Toolchain Adapter (Ghi cố định vào `.company/RULES.md` sau Technical Alignment)
| Tech Stack | File nhận diện | File Hợp đồng Cấm Coder sửa | Lệnh Gate (`Coder` / `@tech-lead`) | Công cụ QA (`@qa-lead` & `@qa-retester`) |
| :--- | :--- | :--- | :--- | :--- |
| **Web / Node.js (TS/JS)** | `package.json`, `tsconfig.json` | `src/shared/types.ts`, `src/server/contracts.ts`, `contracts.*` | `npx tsc --noEmit`, `npm run build`, `npx vitest run --testTimeout=15000` | Playwright (`--timeout=30000`) + `browser` subagent |
| **Flutter / Dart** | `pubspec.yaml` | `lib/contracts/**`, `lib/core/contracts/**` | `flutter analyze`, `flutter test --timeout 45s --reporter compact`, `flutter build` | `flutter test --timeout 45s`, `integration_test`, `flutter_driver_command` / `get_runtime_errors` (cấm `pumpAndSettle()` trên animation lặp) |
| **Python (FastAPI / CLI)** | `pyproject.toml`, `requirements.txt` | `**/contracts.py`, `**/interfaces.py` | `ruff check`, `mypy`, `pytest --timeout=30` | `pytest --timeout=30` API / CLI Integration tests |
| **Go / Rust** | `go.mod`, `Cargo.toml` | `**/contracts.go`, `**/contracts.rs` | `go vet ./... && go test -timeout 45s ./...` / `cargo check && cargo test` | Native Integration / E2E tests |

**Cơ chế Circuit Breaker (`max_retries: 2`), OS Timeout Wrapper (`.company/run_check.*`), Cấm Deadlock & Fast-Path Retest:**
- **Circuit Breaker QA (`max_retries: 2`):** Giới hạn cứng vòng lặp sửa lỗi cho mỗi bug: **`max_retries: 2`**. Nếu `self_healing_iteration >= 2` mà vẫn `FAIL`, **dừng ngay lập tức** (`overall_status: "circuit_breaker_tripped"`) và báo cáo trực tiếp cho PM/PO.
- **OS Timeout Wrapper (`.company/run_check.ps1` / `.sh` — Khóa 90s cấp Hệ điều hành):** Coder & QA chạy mọi lệnh analyze/test/build qua wrapper (`powershell -NoProfile -ExecutionPolicy Bypass -File .company\run_check.ps1 -WorkDir "<dir>" -TimeoutSec 90 -Command "..."` trên Windows hoặc `bash .company/run_check.sh -d "<dir>" -t 90 "..."` trên macOS/Linux) — quá 90s OS tự kill cả cây process (exit `124`), vĩnh viễn không treo background task. **Cấm `--watch`**, **cấm `tester.pumpAndSettle()` trên animation lặp**, và **cấm gọi `swarm_wait` khi đang có background task chưa xong**.
- **Verify Budget & Fail-fast `[BLOCKED]` (`max_local_verify_attempts: 3`):** Chạm 3 lần verify thất bại tổng cộng hoặc thiếu hợp đồng `contracts.*` $\rightarrow$ dừng ngay, ghi `status: "blocked"` và post **`[BLOCKED]` có `@mention` rõ ràng (`@tech-lead` `@scrum-master`)**.
- **Active Watchdog (`schedule` 300s) & Fast-Path Retest (cắt 50% nấc chuyền tay):** `@coordinator` đặt timer `300s` (`TimerCondition: "any"`) trước khi chờ; nếu worker sửa bug code/unit/widget test xong, `@tech-lead` merge vào `main` và chạy luôn `.company/run_check.*` xác minh xanh để đóng bug (`closed`) ngay, chỉ đánh thức `@qa-retester` khi cần verify trình duyệt (`browser`) hoặc thiết bị thật.

---

## 3. Kiến Trúc Tập Tin Quản Trị Dự Án (`.company/`)

```text
<PROJECT_ROOT>/
├── .company/
│   ├── PRD.md              # [BA Agent - Neon High] Đặc tả nghiệp vụ, >= 5 Edge Cases, AC-01..
│   ├── DESIGN_SPEC.md      # [UI/UX Designer - Neon Med] Quy chuẩn thiết kế, data-testid / Semantics keys
│   ├── DESIGN_TOKENS.json  # [UI/UX Designer - Neon Med] Design tokens JSON
│   ├── ARCHITECTURE.md     # [Senior Architect Carbon Med + Tech Lead Neon High] Technical Alignment, Stack, Schema, Hợp đồng
│   ├── RULES.md            # [Senior Architect + Tech Lead] Kế thừa templates/RULES.md + Lệnh build/test của Stack
│   ├── BACKLOG.json        # [Scrum Master - Helium High] Tickets, bugs, coder_pool, qa_slots, max_retries: 2
│   ├── COMMAND_QUEUE.json  # Hàng chờ lệnh 2 chiều từ PM/PO
│   ├── ACTIVITY_LOG.jsonl  # Nhật ký Live Telemetry (tối đa 500 dòng xoay vòng)
│   ├── QA_REPORT.md        # [@qa-lead Neon High & @qa-retester Helium High] Báo cáo kiểm thử
│   └── HANDOVER.md         # [Technical Writer - Helium High] Báo cáo nghiệm thu Gate 2
├── .worktrees/             # Các git worktree cô lập cho feat/* và fix/<bug-id>-<worker>
└── src/ (hoặc lib/...)     # Mã nguồn thực tế
```

---

## 4. Dây Chuyền Vận Hành Khép Kín 4 Giai Đoạn (Streaming Pipeline v2.1)

### Giai Đoạn 1: Điểm Chạm 1 — Chốt Đề Bài (Gate 1: Product & Design Sign-off)
1. **Bước 1.1 (`@ba-agent` — Neon High):** Cập nhật Live Telemetry $\rightarrow$ đọc nhanh codebase (nếu là project có sẵn) $\rightarrow$ phản biện $\ge 5$ tình huống ngoại lệ (`ask_question`) + **nếu dự án có Web/App UI thì hỏi bắt buộc chọn 1 UI Design Skill & 1 UX Animation Skill** theo `design_skills_catalog.json` (trừ khi đã chốt từ `/discovery`) $\rightarrow$ xuất bản `.company/PRD.md` với mã `AC-xx` và `EC-xx`.
2. **Bước 1.2 (`@ui-designer` — Neon Medium):** Cập nhật Live Telemetry $\rightarrow$ đọc `.company/PRD.md` $\rightarrow$ **lazy-load đúng cặp `Selected UI Skill` & `Selected Motion Skill` đã chọn** (ghi cố định 2 dòng này lên đầu `.company/DESIGN_SPEC.md`, chạy `Anti-Generic UI Gate`, và nạp `DESIGN.md` vào `StitchMCP` nếu chọn `design-md-presets`) $\rightarrow$ xuất bản `.company/DESIGN_SPEC.md` & `DESIGN_TOKENS.json`.
3. **Bước 1.3:** Dừng chờ PM/PO bấm **Duyệt Điểm chạm 1**.

### Giai Đoạn 2: Technical Alignment 1 Vòng & Sản Xuất Trên Git Worktrees
```mermaid
flowchart LR
    G1(["Duyệt Gate 1"]) --> A1["2.1A @senior-architect (Carbon Med): Auto-Detect Stack & ARCHITECTURE.md"]
    A1 --> T1["2.1B @tech-lead (Neon High): Check SDK/Môi trường & Lệnh Build/Test"]
    T1 --> S1["2.1C @scrum-master (Helium High): Chia BACKLOG.json khớp 100% Architecture"]
    S1 --> A2["2.2 @senior-architect: Stub <= 20 dòng/file + 5 Worktrees (Tag v0.1.0-arch)"]
```
1. **Bước 2.1 — Technical Alignment (1 Vòng Có Cấu Trúc, Chống Lệch File/Stack):**
   - **2.1A (`@senior-architect` — Carbon Medium):** Cập nhật Live Telemetry $\rightarrow$ Auto-Detect Tech Stack hiện tại (hoặc đề xuất stack tối ưu từ `PRD.md` nếu Greenfield), thiết kế cấu trúc thư mục, danh sách file/module chính xác, DB/Storage Schema, hợp đồng giao tiếp và xuất bản `.company/ARCHITECTURE.md` (Draft).
   - **2.1B (`@tech-lead` — Neon High):** Cập nhật Live Telemetry $\rightarrow$ kiểm tra thực tế SDK/runtime trên máy (`node -v`, `flutter --version`, `python --version`...), xác minh nhanh `Riskiest Unknown` (nếu `PRD.md` có giả định công nghệ/tích hợp mới chưa kiểm chứng), phản biện ngắn tối đa 1 lượt nếu có rủi ro thư viện/cổng/môi trường, và chốt bộ lệnh kiểm tra tĩnh, build, test, staging chính thức vào `.company/RULES.md` (dựa trên `templates/RULES.md`).
   - **2.1C (`@scrum-master` — Helium High):** Cập nhật Live Telemetry $\rightarrow$ đọc `.company/ARCHITECTURE.md` & `.company/RULES.md` đã thống nhất $\rightarrow$ xuất `.company/BACKLOG.json` gồm `qa_slots`, `coder_pool`, và `tickets` với `owned_files` khớp **100%** tên file trong `ARCHITECTURE.md` (`max_retries: 2`).
2. **Bước 2.2 (`Minimal Scaffold` + `Adaptive Sharding` — `@senior-architect` + `@tech-lead` tag):**
   - **Minimal Scaffold:** Chỉ tạo cấu trúc thư mục gốc, file cấu hình gốc, file khóa `types` & `contracts` (theo stack), và entrypoint/router lõi (`<= 20 dòng/file`, ~10–25 file cho khung chính); **không đẻ sẵn hàng trăm file lá** — các file feature/screen/service chi tiết sẽ do 5 Coders tự tạo theo `owned_files` trong `BACKLOG.json`.
   - **Adaptive Sharding (Linh hoạt theo độ lớn & ranh giới file):**
     - Nếu khung gọn (`<= 25` file lõi hoặc 1 stack đơn giản, hoặc đang bật `Lean Swarm Mode`): **1 `@senior-architect`** dựng thẳng trên `main` cho nhanh.
     - Nếu dự án lớn / có $\ge 2$ cụm thư mục hoặc stack độc lập (`> 25` file khung, bất kể là Monorepo đa app hay 1 app lớn có `core` vs `modules`, `api` vs `worker`...) và đủ quota: `@coordinator` tự chia thành **2–3 lát cắt `disjoint paths`** rồi gọi `swarm(action: "add", name: "architect", tasks: ["<slice-1>", "<slice-2>"], workspace: "share")` (cùng đọc chung `.company/ARCHITECTURE.md` & `contracts` đã chốt) để dựng khung và cài dependencies **song song**, sau đó `@tech-lead` merge cuốn chiếu vào `main`.
   - Cài dependencies & chạy lệnh kiểm tra tĩnh của stack đạt `0` lỗi $\rightarrow$ `git init`/`commit` trên `main` $\rightarrow$ `@tech-lead` gắn tag nền tảng `v0.1.0-arch` $\rightarrow$ tạo sẵn git worktrees (`feat/task-xx-<worker>`) cho bể Coder.
3. **Bước 2.3 (Bể 5 Coder song song — `junior-coder-1..3` [Neon High] & `intern-coder-1..2` [Helium High]):**
   - Trước khi đọc/sửa mã nguồn: cập nhật Live Telemetry (`"status": "in_progress"`, `"assignee"`, append `ACTIVITY_LOG.jsonl`).
   - Triển khai **85–90%** code logic/UI chi tiết trong git worktree riêng (tận dụng skill theo stack như `flutter-*` hoặc `modern-web-guidance` + đọc đúng cặp `Selected UI Skill` & `Selected Motion Skill` ghi trong `.company/DESIGN_SPEC.md`); **cấm sửa file hợp đồng (`contracts.*`), `.company/RULES.md` hay sửa trực tiếp trên `main`**.
   - Chạy lệnh kiểm tra tĩnh/test (chế độ 1 lần tự thoát, cấm `--watch`) của stack đạt `0` lỗi và `git commit` (Conventional Commits) trên nhánh `feat/*`. Nếu verify thất bại quá **`max_local_verify_attempts: 3`** lần tổng cộng hoặc thiếu hợp đồng `contracts.*`, dừng ngay và post **`[BLOCKED]`** gửi `@tech-lead` + `@scrum-master`.
4. **Bước 2.4 (`@tech-lead` — Neon High):** Kiểm tra giới hạn stub Architect ($\le 20$ dòng) & xác nhận Coder không chạm file hợp đồng/`RULES.md` $\rightarrow$ **merge cuốn chiếu** từng nhánh `feat/*` vào `main` $\rightarrow$ chạy `run_check` tổng thể **kèm `Cross-Module Integration Check` kiểm tra điểm nối xuyên module giữa các Coder (tránh lỗi riêng lẻ xanh nhưng ghép lại lệch) và gắn cờ vùng nhạy cảm (Auth, Security Rules, DB Migration) cho PM/PO review** $\rightarrow$ gắn tag Staging `v1.0.0-rc.1` (local) $\rightarrow$ khởi chạy môi trường Staging (hoặc test runner).

### Giai Đoạn 3: Dual-QA Streaming & Dynamic Bug-Fix Pipeline (`max_retries: 2`)
```mermaid
flowchart LR
    STG["Staging / App Build (main)"] -->|"Full Suite Không Dừng"| QAL["@qa-lead (Neon High)"]
    QAL -->|"Ghi bug mới + chạy tiếp"| BL[".company/BACKLOG.json"]
    BL -->|"Có bug mới"| SM["@scrum-master (Helium High)"]
    SM -->|"Coder STANDING BY?"| POOL["Coder Pool (fix/<bug-id>-<worker>)"]
    POOL -->|"Pass Static Check"| TL["@tech-lead (Neon High -> main -> build)"]
    TL -->|"Đánh thức"| QAR["@qa-retester (Helium High - Cục bộ)"]
    QAR -->|"PASS -> closed"| STAND["@qa-retester -> STANDING BY"]
    QAR -->|"FAIL & retry == 1"| ESC["Escalate Carbon (nếu cần) -> SM"]
    QAR -->|"FAIL & retry == 2"| CB(["CIRCUIT BREAKER TRIPPED -> Báo PM/PO"])
```
1. **`@qa-lead` (`Gemini 4 Neon High`)** đọc độc lập `PRD.md`, `DESIGN_SPEC.md` & `RULES.md` (lấy lệnh/công cụ test theo stack, không đọc logic `src/`/`lib/`), chạy toàn bộ bộ test (`AC`/`EC` qua Playwright/`browser` cho Web; `flutter test`/`integration_test`/`flutter_a11y_agent` cho Flutter; `pytest`/HTTP cho Backend) **kèm Ma trận Persona & Accessibility (`320x568` font `1.4x–2.0x`, `Semantics`/label, vùng chạm `>= 48dp/44pt`, thoát & mở lại app, Dark/Locale)**, kiểm tra **Mutation Check cho `Must Not Break`**, ghi rõ mục **`NOT TESTED`** (phạm vi chưa kiểm chứng, không chỉ dựa vào ảnh chụp tĩnh cho hành vi) và gắn nhãn **`[Measured]` / `[Inferred]`** trong `QA_REPORT.md`. Khi gặp bug (`blocker`/`major`), ghi ngay vào `BACKLOG.json` (đủ `expected`, `actual`, `exact_files_to_modify`, `"no_scope_creep": true`) + `QA_REPORT.md` + `ACTIVITY_LOG.jsonl` và **tiếp tục test các case còn lại**.
2. **`@scrum-master` (`Gemini Helium High`)** theo dõi `BACKLOG.json`: ngay khi xuất hiện bug mới, kiểm tra bể 5 coder (`junior-coder-1..3`, `intern-coder-1..2`). Nếu có coder đang `STANDING BY` phù hợp phạm vi file thì giao fix ngay lập tức; nếu cả 5 đều `in_progress` thì đẩy bug vào hàng chờ. *(Nếu bug đã `retry_count >= 1`, cân nhắc escalate coder xử lý sang `Gemini 4 Carbon High` qua `swarm action: "model"`.)*
3. **Coder nhận bug** cập nhật Live Telemetry $\rightarrow$ tách git worktree mới từ `main` tại `.worktrees/fix-<bug-id>-<worker>` (nhánh `fix/<bug-id>-<worker>`, cấm sửa trực tiếp trên `main` và cấm sửa file hợp đồng/`RULES.md`) $\rightarrow$ sửa lỗi theo kỷ luật **Surgical Minimal Diff** (chỉ chạm `exact_files_to_modify`, không refactor lan man) + pass static check/unit test của stack $\rightarrow$ báo `@tech-lead`.
4. **`@tech-lead` (`Gemini 4 Neon High`)** kiểm tra diff bám sát `Surgical Minimal Diff`, merge cuốn chiếu nhánh `fix/<bug-id>-<worker>` vào `main`, dọn worktree bug đó, chạy build cập nhật Staging mà không chen ngang `@qa-lead`, và gọi **`@qa-retester` (`Gemini Helium High`)** thức dậy từ `STANDING BY`.
5. **`@qa-retester`** cập nhật Live Telemetry $\rightarrow$ chỉ test lại cục bộ đúng bug vừa sửa $\rightarrow$ nếu `PASS` thì đóng bug (`closed`) và quay về `STANDING BY`; nếu `FAIL` thì kiểm tra `max_retries: 2` (vượt ngưỡng thì kích hoạt Circuit Breaker dừng khẩn cấp báo cáo PM/PO).

### Giai Đoạn 4: Điểm Chạm 2 — Đóng Gói Phiên Bản, Tài Liệu & Nghiệm Thu (Gate 2)
- Khi `@qa-lead` kết thúc toàn bộ bộ test và tất cả bug đã được `@qa-retester` xác nhận `closed` (`100% PASS`):
  1. **Cross-Tier Brutal Judge & `AI-Code Security Gate`:**
     - *(Tùy chọn khi Full Swarm — dùng `gemini-4-carbon-medium` phản biện chéo Coder `Neon`):* `@tech-lead` (hoặc worker `review-judge`) phản biện chéo diff lần cuối đối chiếu `Must Not Break`, ghi rõ **`Accept / Reject / Defer`** trong `QA_REPORT.md`.
     - *(Bắt buộc)* `@tech-lead` chạy nhanh **`AI-Code Security Gate`** (kiểm tra secret/client env prefix, DB RLS / `user_metadata` auth, prompt-injection sink nếu có LLM) và xác nhận rescan sạch.
  2. **`@tech-lead` (`Neon High`):** Bump version trong manifest (`package.json` / `pubspec.yaml`...), dọn sạch dev server thừa/secret, xác nhận **không còn worktree/nhánh chưa merge vào `main`**, và đánh Annotated Tag local `v1.0.0` (hoặc SemVer kế tiếp, ghi kèm kết quả QA & số vòng Self-Healing trong tag message).
  3. **`@tech-writer` (`Helium High`):** Cập nhật Live Telemetry, xuất bản `.company/HANDOVER.md` (đủ nhãn `[Measured]` & mục **`Try First`** 3 bước nghiệm thu nhanh cho PM/PO), chạy `scripts/metrics.mjs --project "<PROJECT_ROOT>" --append-handover` để gắn bảng đo Thời gian (`ACTIVITY_LOG.jsonl`) & Token thực tế (`transcript.jsonl`) vào `HANDOVER.md`, và cập nhật `CHANGELOG.md` + `README.md` để bàn giao cho PM/PO.
  4. **Đóng Vòng Đời Swarm (`Gate 2 Swarm Teardown` — BẮT BUỘC sau khi mọi edit đã về `main`):**
     - Hủy các timer `schedule` watchdog còn dư (qua `manage_task`).
     - Gửi `post_message` kết thúc có chuỗi **`[done]`** lên Swarm Board để `monitor` tự động dừng cron (`Going dormant`), rồi gọi **`swarm(action: "kill", name: "<worker>")`** giải phóng toàn bộ worker của đợt `/company` vừa xong — tránh tình trạng sửa vặt ở bước sau vô tình đánh thức lại cả bầy Swarm cũ.
     - Trong tin nhắn bàn giao Gate 2 cho PM/PO, ghi rõ lối đi tiếp theo: chỉnh sửa nhỏ code/UI dùng **`/quick`** (không Swarm); tinh chỉnh/phản biện hồ sơ dùng **`/refine`**; triển khai feature lớn hoàn toàn mới nên **mở chat mới** chạy `/discovery` hoặc `/company`.
