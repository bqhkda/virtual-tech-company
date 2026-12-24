<div align="center">

<img src="assets/logo.svg" alt="Virtual Tech Company Logo" width="84" />

# Virtual Tech Company — Mô Hình Công Ty Công Nghệ Ảo Cho Google Antigravity

**Biến Google Antigravity thành một studio phát triển phần mềm đa-agent hoàn chỉnh — điều phối Swarm thực tế, cô lập Git worktree, Dual-QA Streaming, chặn vòng lặp `[BLOCKED]`, tối ưu quota Pro/Ultra và chọn động Skill UI + UX Animation.**

[![GitHub Release](https://img.shields.io/github/v/release/bqhkda/virtual-tech-company?color=blue&label=release)](https://github.com/bqhkda/virtual-tech-company/releases)
[![GitHub Stars](https://img.shields.io/github/stars/bqhkda/virtual-tech-company?style=flat&color=F59E0B)](https://github.com/bqhkda/virtual-tech-company/stargazers)
[![GitHub Last Commit](https://img.shields.io/github/last-commit/bqhkda/virtual-tech-company?color=0EA5E9)](https://github.com/bqhkda/virtual-tech-company/commits/main)
[![License](https://img.shields.io/github/license/bqhkda/virtual-tech-company?color=green)](./LICENSE)
[![English README](https://img.shields.io/badge/docs-English_README-0EA5E9.svg)](./README.md)

</div>

---

## 🎬 Demo Chạy Thực Tế: Xây Dựng App *Pomodoro Focus* Từ Số 0 Tới `v1.0.0`

Ảnh và video trích xuất trực tiếp từ quá trình chạy thật **`/discovery` → Duyệt Gate 1 → `/company`** (`67/67` Vitest + Chromium E2E `PASS`, `0` lỗi bảo mật tại `AI-Code Security Gate`):

<div align="center">
  <img src="./assets/screenshots/swarm-hive-replay.gif" alt="Replay đồ thị Google Antigravity Swarm Hive chạy thực tế 10 AI Agent xây dựng Pomodoro Focus" width="540" />
  <br />
  <sub><b>Replay Swarm Hive Graph thực tế:</b> Coordinator + Senior Architect (Carbon) + Tech Lead (Neon) + Scrum Master (Helium) + 5 Coder trên Git Worktree + Dual-QA</sub>
</div>

<br />

| 1. Hỏi chọn Skill UI Design & UX Animation (`/discovery`) | 2. Mockup Tương Tác Chạy Thử Trước Khi Code App (`:8765`) |
| :---: | :---: |
| <img src="./assets/screenshots/01-skill-picker.png" alt="Chọn UI Design Skill và UX Animation Skill trong quy trình Discovery của Google Antigravity" width="100%" /> | <img src="./assets/screenshots/02-discovery-mockup.png" alt="Interactive Mockup Preview chạy localhost ở bước Zero-Code Discovery trước khi viết code ứng dụng" width="100%" /> |
| **3. Bể 5 Coder Chạy Song Song Trên Git Worktrees** | **4. Sản Phẩm Hoàn Thiện Chạy Live (`127.0.0.1:5173`)** |
| <img src="./assets/screenshots/03-swarm-parallel-coders.png" alt="Bể 5 Coder AI chạy song song trên Git worktree độc lập trong Antigravity Swarm" width="100%" /> | <img src="./assets/screenshots/05-pomodoro-live-result.png" alt="Ứng dụng Pomodoro Focus hoàn chỉnh chạy thực tế được xây dựng bởi Virtual Tech Company" width="100%" /> |

<details>
<summary>🔎 Xem chi tiết cổng kiểm tra <code>AI-Code Security Gate</code> &amp; <code>Cross-Tier Judge</code> trong <code>QA_REPORT.md</code></summary>
<br />
<p align="center">
  <img src="./assets/screenshots/04-security-judge-gate.png" alt="Báo cáo AI-Code Security Gate và Cross-Tier Brutal Judge trong QA_REPORT.md" width="85%" />
</p>
</details>

---

## Vì sao bộ plugin này khác với các kho prompt trên mạng?

Đa số repo multi-agent trên GitHub chỉ dừng ở mức **tập hợp file markdown đọc cho vui** — khi chạy thật thì các agent sửa đè file của nhau, báo "PASS 100%" bằng cảm tính mà không chạy test, sửa 1 bug nhưng tự ý refactor tung cả repo, và đốt sạch quota ngay ở các bước vặt.

**Virtual Tech Company** giải quyết triệt để các lỗi đó:
- **`Swarm-First` & Cô lập `Git Worktree`:** 5 Coder làm việc trên các nhánh tách biệt (`feat/*` & `fix/<bug-id>-<worker>`), tuyệt đối không sửa trực tiếp lên `main`, merge cuốn chiếu qua `@tech-lead`.
- **Single-Writer Telemetry:** Chỉ `@scrum-master` (hoặc `@coordinator`) ghi `.company/BACKLOG.json`; toàn bộ worker khác ghi log append-only vào `ACTIVITY_LOG.jsonl` và báo qua `post_message` → không bao giờ xảy ra race condition.
- **Dual-QA Streaming (`max_retries: 2`), OS Anti-Hang Wrapper & Gate 2 Swarm Teardown (`v2.7.0`):** `init_company` sinh sẵn `.company/run_check.ps1`/`.sh` khóa cứng timeout **90 giây** cấp OS, cấm `swarm_wait` khi đang có lệnh nền, `@tech-lead` chạy `Cross-Module Integration Check` + fast-path xác minh bug code/unit, và **Gate 2 tự động đóng sạch Swarm** (`[done]` + `kill` workers) để không đánh thức nhầm Swarm khi chạy `/quick`.
- **Kỷ luật chất lượng thật & Đo lường `[Measured]` (`v2.7.1`):** `Surgical Minimal Diff` cho `/quick` & `fix/*`, `AI-Code Security Gate`, `Anti-Generic UI Gate`, Mutation Check, nhãn `[Measured]/[Inferred]`, và script **`scripts/metrics.mjs`** tự động tổng hợp thời gian từng task (`ACTIVITY_LOG.jsonl`) + token thực tế từng worker từ Antigravity `transcript.jsonl` gắn thẳng vào `HANDOVER.md` lúc Gate 2 (không tốn thêm 1 token hỏi lại AI).
- **Pure-Gemini Smart-Tier (`Pro` & `Ultra` Safe):** Không lệ thuộc Claude, không bật `Neon XHigh` hay `Carbon High` làm mặc định ở bước lặp lại; tự kích hoạt **`Lean Swarm Mode`** khi quota `< 25%` hoặc trên gói **Antigravity Pro**.

---

## ⚡ Cài Đặt Nhanh Bằng 1 Lệnh `npx` (Windows / macOS / Linux)

Yêu cầu: **Node.js >= 18** và **Git** đã cài sẵn trên máy.

```bash
# Cài đặt bản mới nhất từ GitHub
npx --yes github:bqhkda/virtual-tech-company

# Hoặc cài đúng phiên bản theo tag (tránh cache cũ của npx)
npx --yes git+https://github.com/bqhkda/virtual-tech-company.git#v2.7.2

# Gỡ cài đặt khi cần
npx --yes github:bqhkda/virtual-tech-company --uninstall
```

Script tự cài gọn vào `~/.gemini/config/plugins/virtual-tech-company` (`%USERPROFILE%\.gemini\config\plugins\virtual-tech-company` trên Windows) và tự cấp quyền chạy trên macOS/Linux. Cài xong, mở cuộc hội thoại mới trong Antigravity để dùng ngay.

---

## 🚀 Cách Sử Dụng Nhanh (Usage)

Sau khi cài xong, mở thư mục dự án trong Google Antigravity và gõ một trong 5 lệnh sau:

```text
# 0. Thảo luận sâu đa vòng, đọc codebase/migrations, search web & xin phép đọc CSDL (chưa viết code, không mở Swarm)
/discuss Đối chiếu danh mục ngành nghề VN/JP trong project với chuẩn thế giới và đề xuất cấu trúc lưu đơn tuyển dụng

# 1. Nên chạy trước cho ý tưởng mới: phản biện, chốt mức tài liệu (chỉ PRD hay kèm UI/Mockup) — chưa viết code app
/discovery Xây dựng web app quản lý chi tiêu cá nhân tối giản, hỗ trợ dark mode và biểu đồ theo tháng

# 2. Sửa & phản biện lại hồ sơ sau /discovery (neo ngữ cảnh .company/, không sửa lan man, chưa code, không mở Swarm)
/refine Đổi màn hình xác nhận KYC sang Bottom Sheet kéo 1:1 và thêm nút nhấn giữ 600ms + rung haptic

# 3. Chạy toàn bộ dây chuyền đa-agent (tự kế thừa .company/ từ /discovery + /refine, xong Gate 2 tự đóng Swarm)
/company Triển khai ứng dụng quản lý chi tiêu đã chốt trong .company/PRD.md

# 4. Fast Track cho sửa bug nhỏ / chỉnh UI sau khi đã có code (1 luồng trực tiếp, KHÔNG kích hoạt Swarm)
/quick Sửa lỗi tràn header trên màn hình mobile < 375px và chạy kiểm tra build/test
```

- **Tự động nhận diện Tech Stack:** Web / Node.js (`TypeScript`, `React`, `Vite`, `Next.js`), `Flutter / Dart`, `Python` (`FastAPI`, CLI), `Go`, `Rust`.
- **Chế độ Swarm (hỏi đầu tiên khi chạy `/company`):** `Ultra` (mặc định, model cao cấp) / `Pro` (mọi subagent dùng Helium Medium/Low, không High) / `Basic` (toàn bộ Helium Low, giảm số coder/QA/writer được spawn, vẫn giữ quy trình tối thiểu).

---

## 🛠️ Các Lệnh & Kho Skill Tích Hợp

### A. Năm Quy Trình Lõi
0. **`/discuss <Chủ đề / Bài toán>`** *(Thảo luận mở đa vòng — No-Swarm, Zero Code, Zero Secret Leak)*:
   - Đọc sâu codebase/migrations/seeds, chủ động `search_web` đối chiếu chuẩn ngoài, và **hỏi xin phép rõ 1 câu trước khi truy vấn CSDL Read-Only** từ cấu hình dự án (tuyệt đối không lộ `.env` ra chat). Phản biện Trade-offs kèm `(Recommended)` + câu hỏi mở nhiều vòng, tùy chọn chốt `.company/DISCUSS_NOTES.md`.
1. **`/discovery <Ý tưởng / Yêu cầu>`** *(Zero-Code Discovery)*:
   - Kế thừa `.company/DISCUSS_NOTES.md` (nếu có), phản biện ý tưởng (kèm `(Recommended)`), chốt ở cuối Vòng 1 xem có cần thiết kế UI/Mockup không (**chỉ mở Vòng 2 hỏi chọn 1 UI Design Skill + 1 UX Animation Skill nếu bạn chọn Có**), đánh giá khả thi và xuất bộ `.company/` — **tuyệt đối không viết code ứng dụng**.
2. **`/refine <Yêu cầu chỉnh / phản biện>`** *(Zero-Code, No-Swarm Refinement)*:
   - Bắt buộc đọc & in khối **Neo Ngữ Cảnh (`Context Anchor`)** từ bộ hồ sơ `.company/` hiện có, phản biện tác động có trọng tâm (tránh sửa lan man hay lệch scope) và cập nhật đồng bộ `PRD.md`, `DESIGN_SPEC.md`, `DESIGN_TOKENS.json`, `FEASIBILITY_AND_RECOMMENDATIONS.md` & `.company/mockup/` — không viết code app, không mở Swarm.
3. **`/company <Yêu cầu / Ý tưởng>`** *(Full v2.7 Streaming Pipeline)*:
   - Tự nhận diện Tech Stack (`Web TS/JS`, `Flutter/Dart`, `Python`, `Go/Rust`), tự khởi tạo `.company/` + Git, kế thừa hồ sơ `/discovery` + `/refine` nếu có, họp Technical Alignment 1 vòng, chạy 5 Coder trên git worktree, Dual-QA Streaming, `AI-Code Security Gate`, bàn giao Gate 2 và **tự động đóng sạch Swarm**.
4. **`/quick <Yêu cầu nhỏ>`** *(Fast Track — No-Swarm, Surgical Minimal Diff)*:
   - Chạy **trực tiếp 1 luồng** (CẤM gọi `swarm`) sửa gọn đúng phạm vi tối thiểu, chạy `.company/run_check.*` / build/test thực tế xác nhận exit code `0` (nếu dự án mới chỉ có `.company/` chưa có code thì nhắc chuyển sang `/refine`).

### B. Kho UI Design & UX Animation (Lazy-Load theo lựa chọn của bạn)
Chỉ đọc đúng **1 skill UI + 1 skill Animation** được bạn chọn tại Bước 1 (`/discovery`) hoặc Gate 1 (`/company`) và khóa cố định vào đầu `.company/DESIGN_SPEC.md`:

- **Nhóm UI Design (Thị giác, Bố cục & Hệ thống màu/chữ):**
  - `ui-ux-pro-max`: 80 style, 194 bảng màu ngành, 74 font pairings & 23 tech stack (hỗ trợ cả Web & Flutter) kèm `search.py`.
  - `impeccable`: Bộ từ vựng thiết kế, audit & polish chống UI AI rập khuôn trên Web/iOS/Android.
  - `design-md-presets`: 12 preset `DESIGN.md` chuẩn sản phẩm (`stripe`, `vercel`, `notion`, `apple`, `figma`, `airbnb`, `supabase`, `claude`, `raycast`, `framer`, `cursor`, `spotify`) nạp thẳng vào **StitchMCP**.
  - `/canvas-design`: Thiết kế poster / visual art xuất `.png` / `.pdf`.
- **Nhóm UX Animation, Xúc giác & Haptics (Vuốt chạm, Nhấn giữ, Popup, Menu, Sidebar, Drawer):**
  - `ux-motion-interactions` *(Emil Kowalski)*: Đóng/mở popup & menu neo gốc (`origin-aware`), sidebar/drawer, vuốt chạm 1:1, nhấn giữ `hold-to-confirm`, tactile press & Web haptics 60/120fps.
  - `/apple-design`: Vật lý Apple (interruptible springs, velocity handoff, translucent depth, optical typography & multimodal haptics).
  - `framer-motion-perf`: Motion / Framer Motion tối ưu cho React/Next.js (`AnimatePresence`, `layoutId`, `useMotionValue` kéo vuốt không re-render, `whileTap` & `hold-to-confirm`).
  - `flutter-motion`: Chuẩn animation, xúc giác & rung haptic Flutter (`SpringSimulation`, `DraggableScrollableSheet`, `showGeneralDialog`, `AnimatedScale`, `LongPress`, `HapticFeedback`, `disableAnimations`).

---

## 🧠 Bảng Phân Tầng Pure-Gemini Smart-Tier ([`model_routing.json`](./model_routing.json))

| Swarm Slot | Agent | Model Mặc Định | Vai trò |
| :--- | :--- | :--- | :--- |
| `senior-architect` | `vc_architect_agent` | **Gemini 4 Carbon (Medium)** | Kiến trúc, schema & stub `<= 20` dòng |
| `ba-agent` | `vc_ba_agent` | **Gemini 4 Neon (High)** | Phản biện ≥ 5 edge case, `PRD.md` |
| `tech-lead` | `vc_tech_lead_agent` | **Gemini 4 Neon (High)** | Merge Gate, Security Gate & Judge |
| `junior-coder-1..3` | `vc_junior_coder_agent` | **Gemini 4 Neon (High)** | Triển khai logic/UI trên worktree |
| `qa-lead` | `vc_qa_automation_agent` | **Gemini 4 Neon (High)** | Discovery QA chạy xuyên suốt |
| `ui-designer` | `vc_designer_agent` | **Gemini 4 Neon (Medium)** | `DESIGN_SPEC.md`, Tokens & Prototype |
| `scrum-master` | `vc_scrum_master_agent` | **Gemini Helium (High)** | Điều phối pool & Single-Writer `BACKLOG.json` |
| `qa-retester` | `vc_qa_retester_agent` | **Gemini Helium (High)** | Mặc định `STANDING BY`, retest cục bộ |
| `intern-coder-1..2` | `vc_intern_coder_agent` | **Gemini Helium (High)** | Task nhẹ & UI nguyên tử |
| `tech-writer` | `vc_tech_writer_agent` | **Gemini Helium (High)** | `HANDOVER.md`, `CHANGELOG.md`, `README.md` |

---

## 🛡️ Phạm Vi Phù Hợp & Giới Hạn Cần Kỹ Sư Review

**Virtual Tech Company** là một **quy trình điều phối kỹ thuật có AI hỗ trợ (AI-assisted engineering workflow)** — không thay thế hoàn toàn vai trò chịu trách nhiệm cuối cùng của Tech Lead / kỹ sư bảo mật trên production.

| Loại tác vụ | Chế độ khuyên dùng | Yêu cầu Con người Kiểm soát |
| :--- | :--- | :--- |
| **MVP mới, CRUD dashboard, landing page, tính năng UI React / Vite / Next.js / Flutter** | `/discovery` → `/company` | Duyệt **Gate 1** (`PRD` + `DESIGN_SPEC`) và bấm nghiệm thu **Gate 2** (`Try First`) |
| **Sửa bug nhỏ, chỉnh giao diện, refactor gọn (`1–3` file)** | `/quick` | Đọc nhanh git diff (`Surgical Minimal Diff`) |
| **Auth / Phân quyền, Firebase/Supabase Security Rules, DB Migration, Thanh toán, Hạ tầng Production** | **Thử nghiệm có kiểm soát** | **Bắt buộc kỹ sư người thật review diff** trước khi merge/deploy (`AI-Code Security Gate` chỉ là lớp lọc nhanh, không thay thế penetration test / security audit) |

- **Cross-Module Integration Check:** Sau khi merge cuốn chiếu các nhánh `feat/*` vào `main`, `@tech-lead` kiểm tra điểm nối xuyên module giữa các Coder (tránh tình trạng nhánh lẻ test xanh nhưng ghép lại lệch ngữ nghĩa) trước khi gắn tag `v1.0.0-rc.1`.

---

## 📜 Bản Quyền & Nguồn Tham Khảo
- Khung điều phối, agent definitions, bộ cài `npx` và các quy trình gốc thuộc bản quyền **© 2026 Bùi Quang Huy (`@bqhkda`)** dưới giấy phép **Apache License 2.0** (xem [`LICENSE`](./LICENSE) và [`NOTICE`](./NOTICE)).
- Mọi skill mã nguồn mở đi kèm đều giữ nguyên giấy phép gốc và ghi nhận đầy đủ tác giả tại [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md).
