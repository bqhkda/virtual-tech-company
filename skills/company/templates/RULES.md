# Bộ Luật Dự Án — Công Ty Công Nghệ Ảo (Virtual Tech Company Standard RULES v2.0)

Tài liệu này là **hiến pháp kỹ thuật bắt buộc** cho toàn bộ đội ngũ AI Agents trong dự án. Bất kỳ hành vi vi phạm nào đều bị **Tech Lead (`@tech-lead`)** từ chối hợp nhất (merge) ngay lập tức.

---

## 1. Bốn Chuẩn Vận Hành Bắt Buộc (v2.0 Mandatory Protocols)

### Rule 1: Dual-QA Streaming & Dynamic Coder Pool (Thay thế Batch Waterfall)
- **Tách đội QA thành 2 slot độc lập để không bao giờ chen ngang luồng kiểm thử:**
  - **`@qa-lead` (Discovery QA — `Gemini 4 Neon (High)`):** Chạy xuyên suốt toàn bộ bộ test chính (`AC-xx` & `EC-xx`). Khi phát hiện lỗi (`FAIL`), lập tức ghi Bug Ticket vào `.company/BACKLOG.json` (`status: "open"`) + `.company/QA_REPORT.md` + `.company/ACTIVITY_LOG.jsonl`, phát tín hiệu cho `@scrum-master` và **TIẾP TỤC chạy các test case còn lại mà không dừng chờ**.
  - **`@qa-retester` (Retest QA — `Gemini 4 Hydrogen (High)`):** Mặc định ở trạng thái **`STANDING BY`** (0 quota). Chỉ thức dậy khi `@tech-lead` merge xong bản vá vào `main`, build lại và báo kiểm thử lại. Chỉ chạy **retest cục bộ đúng bug đó**, kiểm soát nghiêm ngặt **Circuit Breaker (`max_retries: 2`)**, cập nhật trạng thái bug (`closed` hoặc tăng `self_healing_iteration`), rồi quay về `STANDING BY`.
- **Điều phối động bởi `@scrum-master` (Dynamic Coder Pool):**
  - Hễ có bug mới xuất hiện trong `.company/BACKLOG.json`, `@scrum-master` kiểm tra ngay bể 5 coder (`junior-coder-1..3`, `intern-coder-1..2`).
  - Nếu có coder đang rảnh (`STANDING BY`) và phù hợp phạm vi file (`owned_files`), giao việc sửa bug **ngay lập tức**; chỉ đẩy bug vào hàng chờ (`queued`) khi cả 5 coder đều đang bận (`in_progress`).

### Rule 2: Cô lập nhánh Git Worktree cho mọi Task & Bug Fix (`fix/<bug-id>-<worker>`)
- **CẤM TUYỆT ĐỐI sửa code trực tiếp trên nhánh `main`** (kể cả khi sửa bug khẩn cấp!).
- **Feature Tasks:** Mỗi Coder làm việc trên worktree độc lập nhánh `feat/<task-id>-<worker>` tách từ `main` (ví dụ: `.worktrees/junior-1` trên `feat/task-04-junior-1`).
- **Bug Fix Tasks:** Khi nhận bug mới, Coder **BẮT BUỘC** tạo một git worktree riêng tách từ `main` tại `.worktrees/fix-<bug-id>-<worker>` (nhánh `fix/<bug-id>-<worker>`) để không làm gián đoạn Staging Server mà `@qa-lead` đang chạy kiểm thử.
- **Merge Cuốn Chiếu (Rolling Merge):** Coder nào sửa xong và chạy pass lệnh kiểm tra tĩnh/biên dịch của Tech Stack (ví dụ `npx tsc --noEmit`, `flutter analyze`, `pytest`, `go test`, `cargo check` theo mục Tech Stack bên dưới) trước thì báo `@tech-lead` merge cuốn chiếu vào `main`, dọn worktree bug đó, build lại và báo `@qa-retester` chạy retest cục bộ.

### Rule 3: Single-Writer Live Telemetry (Chống xung đột ghi đồng thời)
- **Chỉ `@scrum-master` (hoặc `@coordinator`) được ghi `.company/BACKLOG.json`** (ghi nguyên tử `.tmp` + `rename`) để tránh xung đột giữa các worktree chạy song song.
- Ngay khi bất kỳ worker nào nhận lệnh hoặc chuyển trạng thái (`in_progress` $\rightarrow$ `in_review` $\rightarrow$ `done`), hành động **ĐẦU TIÊN (TRƯỚC KHI đọc/sửa mã nguồn)** là:
  1. Append 1 dòng JSON hợp lệ vào `.company/ACTIVITY_LOG.jsonl`.
  2. Báo trạng thái qua `post_message` trên Swarm Board (`sidecar://swarm/swarm_board/`) để `@scrum-master` cập nhật `.company/BACKLOG.json`.

### Rule 4: Phân định Ranh giới Cứng Senior Architect vs. Junior/Intern Coders
- **`@senior-architect` (`Gemini 4 Carbon (Medium)`):**
  - **CHỈ** được phép tạo: cấu trúc thư mục, `.company/ARCHITECTURE.md`, `.company/RULES.md`, các file khai báo kiểu & hợp đồng (`src/shared/types.ts`, `src/server/contracts.ts`, `lib/contracts/*.dart`, `contracts.py`...), cấu hình gốc (`package.json`, `pubspec.yaml`, `pyproject.toml`, `tsconfig.json`...) và các file component/service stub rỗng.
  - **Giới hạn cứng cho mỗi file stub:** **$\le 20$ dòng code/file** (chỉ chữ ký hàm/props và `// TODO [TASK-XX]`), tổng lượng code khung xương của Architect chỉ được chiếm tối đa **10–15%** tổng khối lượng code toàn dự án.
- **`@junior-coder` (`Gemini 4 Neon (High)`) & `@intern-coder` (`Gemini 4 Hydrogen (High)`):**
  - Chịu trách nhiệm triển khai toàn bộ **85–90% code logic nghiệp vụ và giao diện chi tiết**.
  - **CẤM TUYỆT ĐỐI sửa đổi file hợp đồng (`contracts.*`, `lib/contracts/*`, `types.ts` khóa hợp đồng) hay `.company/RULES.md`.** Nếu phát hiện thiếu hợp đồng, phải báo `@tech-lead` và `@senior-architect` xử lý chứ không tự ý phá vỡ hợp đồng.

---

## 2. Kỷ Luật Kỹ Thuật Chung (Engineering Standards)

1. **Zero File-Collision (`owned_files`), Cross-Module Integration Check & Surgical Minimal Diff (`fix/*`):** Hai ticket/bug chạy song song tuyệt đối không được sửa trùng file ngoài `owned_files`. Sau khi merge đủ nhánh `feat/*`, `@tech-lead` bắt buộc chạy **Cross-Module Integration Check** kiểm tra nối dây/ngữ nghĩa xuyên module và gắn cờ mọi thay đổi thuộc vùng nhạy cảm (**Auth, Security Rules, DB Migration, Billing**) để PM/PO review ở Gate 2. Riêng nhánh sửa bug (`fix/<bug-id>-<worker>`) chỉ sửa đúng `exact_files_to_modify` và nguyên nhân gốc, cấm refactor code hàng xóm hay mở rộng phạm vi (`no_scope_creep`).
2. **Bảo toàn `data-testid` Contract & Minh bạch `NOT TESTED`:** Mọi phần tử tương tác UI phải giữ chính xác `data-testid` / Semantics keys theo `.company/DESIGN_SPEC.md`. Mọi báo cáo `QA_REPORT.md` phải ghi rõ mục `NOT TESTED` và gắn nhãn `[Measured]` / `[Inferred]`.
3. **Xử lý Lỗi Nghiêm ngặt:** Cấm để `empty catch` (`catch (e) {}`); mọi thao tác I/O ghi cấu hình trong `.company/` phải dùng Atomic Write (`.tmp` + `rename`).
4. **Circuit Breaker (`max_retries: 2`), Fail-fast `[BLOCKED]` (`max_local_verify_attempts: 3`) & Kỷ Luật Chống Treo Test:**
   - Tổng số chu kỳ tự sửa lỗi cho một bug giữa `@qa-retester` $\rightarrow$ `@scrum-master` $\rightarrow$ Coder bị giới hạn cứng tối đa **2 lần**. Chạm ngưỡng `2` mà vẫn `FAIL` phải lập tức đặt `overall_status: "circuit_breaker_tripped"`, dừng dây chuyền và báo cáo lên PM/PO.
   - Bên trong mỗi lượt làm việc của Coder & QA, **mọi lệnh analyze/build/test phải chạy qua `powershell -NoProfile -ExecutionPolicy Bypass -File .company\run_check.ps1 -WorkDir "<dir>" -TimeoutSec 90 -Command "..."` (Windows) hoặc `bash .company/run_check.sh -d "<dir>" -t 90 "..."` (macOS/Linux)** (OS tự kill cả cây process nếu treo, trả exit `124`), **cấm chạy `--watch`**, **cấm gọi `tester.pumpAndSettle()` trên màn hình Flutter có animation lặp vô hạn** (dùng `tester.pump(Duration(...))`), và **CẤM TUYỆT ĐỐI gọi `swarm_wait` trong khi đang có background task (`task-XX`) chưa kết thúc**.
   - Chạm ngưỡng `3` hoặc thấy thiếu hợp đồng `contracts.*` phải dừng ngay và gửi `post_message` gắn **`[BLOCKED]` có `@mention` rõ ràng (`@tech-lead` `@scrum-master`)**; mọi `post_message` kết thúc turn của worker tuyệt đối không được để trống người nhận (`@mention`). Với bug code/unit/widget test tái hiện qua `run_check`, `@tech-lead` sau khi merge vào `main` xác minh xanh và chốt đóng bug (`closed`) luôn thay cho vòng chờ `@qa-retester`.
5. **Git Versioning & Milestone Tagging (Do `@tech-lead` quản lý):**
   - Áp dụng **Conventional Commits** (`feat:`, `fix(BUG-xx):`, `chore:`, `docs:`) cho mọi commit/merge vào `main`.
   - Chỉ đánh Annotated Tag ở local (`git tag -a <tag> -m "..."`, tuyệt đối không tự push tag lên remote) tại 3 cột mốc: `v0.1.0-arch` (sau khung `TASK-01`), `vX.Y.Z-rc.N` (trước khi giao `@qa-lead`), và bản phát hành `vX.Y.Z` (chỉ sau khi Dual-QA đạt 100% PASS). **Không** đánh tag hay bump version trên từng lần merge cuốn chiếu `fix/<bug-id>-<worker>`.
