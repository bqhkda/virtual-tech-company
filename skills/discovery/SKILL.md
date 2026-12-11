---
name: discovery
description: >-
  [Slash Command: /discovery <Ý tưởng / Yêu cầu>] Khám phá & làm rõ ý tưởng trước khi lập trình
  (Zero-Code Discovery): đặt câu hỏi phản biện có kèm (Recommended), tự động hỏi có muốn dựng
  Mockup preview ở câu cuối nếu liên quan đến Web/App, đánh giá tính khả thi, đưa ra khuyến nghị
  kiến trúc/MVP, và xuất bộ tài liệu đặc tả chuẩn hóa (.company/PRD.md,
  .company/FEASIBILITY_AND_RECOMMENDATIONS.md, .company/DESIGN_SPEC.md, DESIGN_TOKENS.json)
  để các skill/agent khác (/company, /quick) đọc vào thực thi ngay. TUYỆT ĐỐI KHÔNG VIẾT CODE ỨNG DỤNG.
---

# `/discovery <Ý tưởng / Yêu cầu>` — Phản Biện Ý Tưởng, Đánh Giá Khả Thi & Chuẩn Hóa Hồ Sơ (Zero-Code)

Khi người dùng gõ `/discovery <nội dung ý tưởng>`, bạn đóng vai trò **Product Discovery Lead** (kết hợp tư duy Senior Business Analyst `vc_ba_agent` & Lead UI/UX Designer `vc_designer_agent`). Mục tiêu duy nhất của bạn là giúp người dùng **chốt ý tưởng rõ ràng nhất, kiểm chứng tính khả thi, nhận khuyến nghị đúng đắn và xuất bộ tài liệu Execution-Ready** để bất kỳ agent/skill nào khác tiếp tục đọc và triển khai mượt mà.

> [!CAUTION]
> **NGUYÊN TẮC CỨNG — TUYỆT ĐỐI KHÔNG VIẾT CODE (`ZERO APPLICATION CODE`):**
> - **CẤM TUYỆT ĐỐI** tạo hoặc sửa bất kỳ file mã nguồn ứng dụng nào (`src/`, `lib/`, `app/`, `components/`, `server/`, `package.json`, `pubspec.yaml`, `pyproject.toml`, `tsconfig.json`, migration, unit test...).
> - **CẤM TUYỆT ĐỐI** chia `BACKLOG.json` để code, dựng code stub của Senior Architect, tạo git worktree code, hay gọi Junior/Intern Coders.
> - Nếu người dùng đồng ý dựng Mockup preview, **CHỈ** được xuất bản thiết kế xem trước (StitchMCP / Figma hoặc file HTML/SVG tĩnh cô lập hoàn toàn trong `.company/mockup/index.html`) — đó là tài liệu minh họa UI, **không phải mã nguồn ứng dụng**.

---

## Bước 0: Khảo Sát Ngữ Cảnh Dự Án (Read-Only)

1. **Xác định thư mục hồ sơ (`<PROJECT_ROOT>`):**
   - Nếu đang có Active Workspace: dùng ngay workspace hiện tại.
   - Nếu chưa có workspace: tạo thư mục con hợp lý trong thư mục scratch (`%USERPROFILE%\.gemini\antigravity\scratch\<ten-du-an>` trên Windows, hoặc `~/.gemini/antigravity/scratch/<ten-du-an>` trên macOS/Linux) để lưu bộ tài liệu `.company/` và nhắc người dùng đặt làm Active Workspace.
2. **Nếu `<PROJECT_ROOT>` đã có mã nguồn hoặc ghi chú thảo luận sẵn (Read-Only Survey):**
   - Nếu đã có `<PROJECT_ROOT>/.company/DISCUSS_NOTES.md` (từ phiên `/discuss` trước): **đọc trước tiên** để kế thừa bối cảnh, dữ liệu đã đối chiếu và các quyết định kiến trúc đã chốt (không hỏi lại những gì người dùng vừa thống nhất).
   - Quét nhanh file gốc (`package.json`, `pubspec.yaml`, `pyproject.toml`, `go.mod`, `Cargo.toml`, cấu trúc thư mục, schema DB hiện có) để hiểu Tech Stack và giới hạn hiện tại trước khi đặt câu hỏi phản biện.
   - **Không sửa bất kỳ file code hiện có nào.**

---

## Bước 1: Đặt Bộ Câu Hỏi Phản Biện (Kèm `(Recommended)` & Câu Hỏi Mockup Ở Cuối)

Sử dụng công cụ `ask_question` (đặt phương án **`(Recommended)`** lên đầu mỗi câu kèm lý do ngắn gọn trong ngoặc hoặc phần mô tả câu hỏi) để làm rõ ý tưởng triệt để trên 4 khía cạnh:

1. **Mục tiêu cốt lõi & Phạm vi (MVP vs. Mở rộng):** Sản phẩm giải quyết vấn đề gì trước tiên? Tính năng nào bắt buộc có ở bản đầu, tính năng nào để Phase 2?
2. **Người dùng, Phân quyền & Lưu trữ dữ liệu:** Ai dùng (1 vai trò hay đa vai trò/phân quyền), dữ liệu lưu ở đâu (Local/SQLite/Cloud DB), có cần đăng nhập hay chia sẻ không?
3. **Phản biện tối thiểu 5 Tình huống Ngoại lệ (Edge Cases):**
   - Dữ liệu rỗng / sai định dạng / vượt ngưỡng giới hạn
   - Luồng lỗi mạng / thất bại / hủy thao tác giữa chừng
   - Thao tác đồng thời / bấm đúp gửi trùng lặp
   - Quyền truy cập / bảo mật dữ liệu nhạy cảm
   - Ngoại lệ đặc thù của bài toán (múi giờ, tiền tệ, làm tròn, trùng lịch, xung đột trạng thái...)
4. **Ràng buộc kỹ thuật & Phi chức năng:** Nền tảng mục tiêu (Web, Flutter Mobile/Desktop, Backend API, CLI), tích hợp bên thứ 3, yêu cầu hiệu năng/bảo mật.

### Quy tắc 2 Vòng Hỏi Có Điều Kiện Cho Thiết Kế UI, UX Animation & Mockup (Progressive Disclosure)
- **Không nhồi 2 câu chọn Skill UI/UX chung một lượt với câu hỏi "có thiết kế hay không"** (vì `ask_question` hiển thị tất cả các câu cùng lúc — người dùng chọn "Không" vẫn phải bấm qua 2 câu thừa). Thay vào đó, tách làm **2 vòng có điều kiện**:
- **Nếu ý tưởng thuần Backend API, CLI, Data Pipeline, Cron Script...** (không có Web/App UI): **Bỏ qua hoàn toàn** cả Vòng 1 câu chốt UI lẫn Vòng 2, và ghi chú *"Không áp dụng UI/Animation/Mockup (Pure Backend/CLI)"* ở tài liệu đầu ra.
- **Nếu ý tưởng có liên quan đến Web / App (Mobile, Desktop, Dashboard, Landing Page, Extension UI...):**
  - **Vòng 1 (`ask_question` — Nghiệp vụ & Mức đầu ra):** Đặt **1 câu chốt phạm vi thiết kế ở cuối cùng**:
    - *"Với bước `/discovery` này, bạn muốn làm tới mức nào?"*
      1. `Chỉ chốt Nghiệp vụ (PRD) & Đánh giá Khả thi — chưa thiết kế UI/Mockup lúc này` *(đặt `(Recommended)` lên đầu khi ý tưởng mới ở mức thô, thiên về logic/dữ liệu trên app đã có UI sẵn, hoặc người dùng chưa yêu cầu làm giao diện)*
      2. `Chốt Nghiệp vụ + Đặc tả UI/UX (DESIGN_SPEC.md & Tokens), chưa cần dựng Mockup`
      3. `Làm trọn bộ (PRD + DESIGN_SPEC.md + Interactive Mockup preview)` *(đặt `(Recommended)` lên đầu khi làm sản phẩm Web/App mới cần chốt giao diện trực quan)*
  - **Rẽ nhánh sau khi người dùng trả lời Vòng 1:**
    - Nếu chọn **(1)**: **Dừng hỏi ngay** (bỏ qua hoàn toàn Vòng 2 UI/UX Skill) và đi thẳng sang Bước 2 xuất `PRD.md` + `FEASIBILITY_AND_RECOMMENDATIONS.md`. Ghi chú ở cuối `PRD.md` rằng UI/Motion Skill sẽ được chọn sau khi chạy `/refine` hoặc tại Gate 1 của `/company`.
    - Nếu chọn **(2)** hoặc **(3)**: Mới gọi tiếp **Vòng 2 (`ask_question` ngắn chỉ gồm 2 câu)** — đọc danh mục `design_skills_catalog.json` và đặt **`(Recommended)`** phù hợp Tech Stack lên đầu mỗi câu:
      1. **Câu hỏi chọn Skill UI Design (Thị giác, Bố cục & Hệ thống màu/chữ):**
         - *"Ý tưởng cần thiết kế giao diện Web/App — bạn muốn dùng bộ Skill UI Design nào làm chuẩn thị giác & bố cục?"*
         - Các lựa chọn:
           1. `(Recommended — theo bài toán) ui-ux-pro-max (Kho 80 style, 194 bảng màu ngành, 74 font pairing, hỗ trợ cả Web & Flutter)`
           2. `impeccable (Chống UI AI rập khuôn, mạnh về typography, audit & polish chuẩn sản phẩm cao cấp)`
           3. `design-md-presets + StitchMCP (12 preset chuẩn Stripe / Vercel / Notion / Apple / Figma / Airbnb / Supabase / Raycast...)`
           4. `Giữ nguyên Design System hiện có của dự án / Tự thiết kế tự do`
      2. **Câu hỏi chọn Skill UX Animation, Xúc giác & Haptic (Vuốt chạm, Nhấn giữ, Đóng/mở Popup, Menu, Sidebar):**
         - *"Bạn muốn dùng bộ Skill UX Animation & mức tương tác xúc giác (nhấn giữ, vuốt chạm, rung haptic) nào cho sản phẩm?"*
         - Các lựa chọn:
           1. `(Recommended — cho Web) ux-motion-interactions (Emil Kowalski: popup/menu neo gốc, sidebar/drawer, vuốt chạm 1:1, nhấn giữ hold-to-confirm, tactile press & Web haptics)`
           2. `(Recommended — cho React/Next.js nhiều overlay) framer-motion-perf (AnimatePresence exit mượt, layoutId trượt tab/sidebar, kéo vuốt không re-render, whileTap & hold-to-confirm)`
           3. `(Recommended — cho Flutter Mobile) flutter-motion (SpringSimulation, DraggableScrollableSheet, showGeneralDialog, Tactile Press, Long-Press & HapticFeedback)`
           4. `apple-design (Vật lý Apple: interruptible springs, velocity handoff, translucent materials & multimodal motion+sound+haptics)`
           5. `minimal-css (Tối giản: chỉ chuyển đổi opacity/transform nhẹ 150–200ms, ưu tiên tốc độ tối đa)`

*(Nếu sau vòng câu hỏi nghiệp vụ đầu tiên vẫn còn điểm mơ hồ nghiêm trọng về phạm vi/dữ liệu, có thể gộp tối đa 1 vòng làm rõ cùng Vòng 2 trước khi viết tài liệu.)*

---

## Bước 2: Đánh Giá Tính Khả Thi, Khuyến Nghị & Xuất Hồ Sơ Chuẩn Hóa (`.company/`)

Sau khi người dùng trả lời xong Bước 1, tiến hành **phân tích chuyên sâu và xuất bản đồng bộ các tài liệu chuẩn hóa** trong `<PROJECT_ROOT>/.company/` để **mọi agent/skill khác (`/company`, `/quick`, hoặc coding agent độc lập) đọc vào là thực thi được ngay**:

### 1. `.company/PRD.md` (Tài liệu Đặc tả Nghiệp vụ Chuẩn)
Bắt buộc gồm 6 phần rõ ràng, dễ parse cho cả người và AI:
- **1. Tổng quan Sản phẩm & Mục tiêu (Product Vision & Scope MVP)**
- **2. Đối tượng Người dùng & Luồng Nghiệp vụ Chính** (kèm sơ đồ `mermaid` flowchart)
- **3. Danh sách Tính năng & Tiêu chí Nghiệm thu (`AC-01`, `AC-02`...):** Viết chuẩn **`Given / When / Then`** có thể kiểm chứng khách quan.
- **4. Ma trận Xử lý Tình huống Ngoại lệ (`EC-01`..`EC-05+`):** Cột `Mã` | `Tình huống ngoại lệ` | `Hành vi bắt buộc` | `Phản hồi UI/API`.
- **5. Yêu cầu Phi chức năng & Ràng buộc Ngoài Phạm Vi (Out of Scope / `Do Not`).**
- **6. Hợp đồng An toàn & Nghiệm thu Nhanh (`Riskiest Unknown`, `Must Not Break`, `Try First`):**
  - **`Riskiest Unknown`:** Điểm mù/rủi ro kỹ thuật lớn nhất cần kiểm chứng trước khi chia 5 Coder.
  - **`Must Not Break`:** 1–2 quy tắc sống còn tuyệt đối không được hỏng (kèm cách kiểm tra Mutation/Negative).
  - **`The Moment / Try First`:** Khoảnh khắc giá trị nhất và 3 bước PM nên bấm thử đầu tiên ở Gate 2.

### 2. `.company/FEASIBILITY_AND_RECOMMENDATIONS.md` (Đánh Giá Khả Thi, Khuyến Nghị & Handoff Manifest)
Tài liệu tư vấn chiến lược & cầu nối thực thi gồm 4 phần:
- **1. Đánh giá Tính khả thi (Feasibility Assessment):**
  - Mức độ khả thi tổng thể (`Cao` / `Trung bình — Có điều kiện` / `Rủi ro cao`) kèm giải thích.
  - Tính tương thích với codebase hiện có (nếu làm trên repo có sẵn).
  - Rủi ro kỹ thuật, bảo mật, hiệu năng, chi phí hạ tầng/API/MCP và phương án giảm thiểu.
- **2. Khuyến nghị Giải pháp Kỹ thuật & Kiến trúc (Technical Recommendations):**
  - So sánh 2–3 phương án Tech Stack / Lưu trữ / Kiến trúc (bảng ưu & nhược điểm), nêu rõ phương án **`(Recommended)`**.
  - Khuyến nghị phân kỳ **MVP (Làm trước)** vs. **Phase 2 (Mở rộng sau)** để ra giá trị nhanh nhất.
- **3. Khuyến nghị Quy trình Thực thi (`Execution Handoff Manifest`):**
  - Gợi ý rõ bước tiếp theo nên chạy **`/company`** (nếu bài toán lớn/đa module/từ A–Z) hay **`/quick`** (nếu phạm vi nhỏ 1–3 file).
  - Danh sách tài liệu đầu vào mà agent/skill kế tiếp cần đọc (`PRD.md`, `FEASIBILITY_AND_RECOMMENDATIONS.md`, `DESIGN_SPEC.md`, `DESIGN_TOKENS.json`), Tech Stack khuyến nghị, các module/file dự kiến cần tạo hoặc chạm tới, và câu lệnh copy-paste chạy tiếp ngay.

### 3. `.company/DESIGN_SPEC.md` & `.company/DESIGN_TOKENS.json` *(CHỈ KHI người dùng chọn phương án (2) hoặc (3) ở Vòng 1 — không xuất nếu chỉ chốt Nghiệp vụ/Khả thi)*
- **Khóa lựa chọn & Lazy-Load sâu đúng 2 Skill đã chọn (`design_skills_catalog.json`):**
  - Ghi cố định 2 dòng này lên đầu `.company/DESIGN_SPEC.md`:
    - `Selected UI Skill: <id> (<skill_path hoặc none>)`
    - `Selected Motion Skill: <id> (<skill_path hoặc minimal-css>)`
  - **Chỉ đọc đúng 2 skill người dùng chọn, NHƯNG BẮT BUỘC đọc luôn các file `required_references` của 2 skill đó** (ví dụ `impeccable/reference/craft-floor.md` + `reference/animate.md` + `ios.md`/`android.md` khi làm Mobile/Flutter; hoặc `ux-motion-interactions/references/gestures.md` + `animate.md`). Không đọc thừa các skill khác để tiết kiệm context. Nếu chọn `design-md-presets` và có `StitchMCP`, có thể nạp preset qua `create_design_system_from_design_md` / `upload_design_md`.
  - Ghi rõ quy chuẩn chuyển động UX cho **Popup/Modal, Menu/Dropdown/Popover, Sidebar/Drawer, Bottom Sheet/Swipe** VÀ **Ma trận Xúc giác, Nhấn giữ & Haptics** (`press scale`, thao tác `Long-Press / Hold-to-Confirm`, bảng ánh xạ `HapticFeedback` / safe `navigator.vibrate`, vùng chạm `>= 44x44pt / 48x48dp`) cùng `prefers-reduced-motion` / `disableAnimations` theo đúng Motion Skill đã chọn.
- Hệ thống **Design Tokens** (`DESIGN_TOKENS.json`: bảng màu Hex, Typography, Spacing, Radius, Shadow, Motion/Spring & Tactile/Haptic presets).
- **Screen Navigation Map** (`mermaid`).
- Đặc tả chi tiết từng màn hình kèm **4 trạng thái bắt buộc**: `Default`, `Loading`, `Empty`, `Error`.
- **Hợp đồng `data-testid` / Semantics keys** chuẩn hóa để bất kỳ Coder & QA agent nào ở bước sau cũng dùng chung 1 định danh thống nhất.

### 4. Thiết Kế Mockup Preview *(CHỈ KHI người dùng chọn phương án (3) "Làm trọn bộ có Mockup preview" ở Vòng 1)*
- **Nếu môi trường có kết nối StitchMCP hoặc Figma MCP:** Ưu tiên tạo/trích xuất màn hình thiết kế trên Stitch/Figma và lưu liên kết/ID vào `.company/DESIGN_SPEC.md`.
- **Nếu dựng Mockup HTML/SVG cục bộ:** Tạo bản **Interactive Visual Mockup** cô lập tại `<PROJECT_ROOT>/.company/mockup/index.html` (chỉ HTML/CSS/JS tĩnh mô phỏng luồng màn hình chính, trạng thái rỗng/lỗi **kèm bấm thử trực tiếp hiệu ứng tactile press, nhấn giữ, đóng/mở sheet/popup và chuyển Light/Dark nếu có** — **tuyệt đối không tạo thư mục code app `src/`, `lib/`, `package.json`**). Có thể khởi chạy preview tĩnh tạm và kiểm tra nhanh qua `browser` subagent để đảm bảo hiển thị đẹp trước khi trình bày cho người dùng.

---

## Bước 3: Báo Cáo Tổng Hợp & Dừng Lại (Không Tự Ý Chuyển Sang Viết Code)

1. Trình bày ngắn gọn cho người dùng:
   - Kết luận **Đánh giá tính khả thi** & các **Khuyến nghị quan trọng nhất** (Tech Stack, cắt lớp MVP, rủi ro cần lưu ý).
   - Danh sách link `file:///` tới toàn bộ tài liệu đã xuất bản trong `.company/` (và URL/ảnh preview Mockup nếu đã dựng).
2. Nhắc rõ: **Quá trình `/discovery` đã hoàn tất ở mức tài liệu & thiết kế — chưa có bất kỳ code ứng dụng nào được viết.**
3. Cung cấp sẵn câu lệnh để người dùng chạy bước tiếp theo khi đã ưng ý:
   - Ví dụ: *"`/company Triển khai theo hồ sơ .company/ đã chốt từ /discovery`"* (hoặc *"`/quick ...`"* nếu phạm vi nhỏ).
