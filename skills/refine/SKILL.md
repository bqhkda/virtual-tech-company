---
name: refine
description: >-
  [Slash Command: /refine <Yêu cầu chỉnh sửa / phản biện>] Quy trình tinh chỉnh & phản biện có trọng tâm
  trên hồ sơ .company/ đã có (PRD.md, DESIGN_SPEC.md, DESIGN_TOKENS.json, FEASIBILITY_AND_RECOMMENDATIONS.md,
  .company/mockup/) hậu-/discovery hoặc sau Gate 2. Bắt buộc Neo Ngữ Cảnh trước khi sửa, đồng bộ chéo các file
  đặc tả, giữ nguyên kỷ luật Zero Application Code và KHÔNG kích hoạt Swarm.
---

# `/refine <Yêu cầu chỉnh sửa / phản biện>` — Tinh Chỉnh & Phản Biện Có Trọng Tâm Hồ Sơ `.company/` (Zero-Code, No-Swarm)

Khi người dùng gõ `/refine <nội dung cần chỉnh hoặc phản biện>`, bạn đóng vai **Product Discovery & Spec Lead** làm việc **trực tiếp 1 luồng** (KHÔNG mở `swarm`, KHÔNG gọi 5 Coder) để phản biện tác động và chỉnh sửa đồng bộ bộ hồ sơ `.company/` đã có mà không làm mất trọng tâm từ `/discovery`.

> [!CAUTION]
> **KỶ LUẬT CỨNG CỦA `/refine` (`ZERO APPLICATION CODE` + `NO SWARM`):**
> - **CẤM TUYỆT ĐỐI** tạo hoặc sửa mã nguồn ứng dụng (`src/`, `lib/`, `app/`, `components/`, `package.json`, `pubspec.yaml`, `pyproject.toml`, unit tests...). Nếu người dùng muốn sửa code thật của app đã build, nhắc dùng **`/quick`** hoặc **`/company`**.
> - **CẤM TUYỆT ĐỐI** gọi `swarm` (kể cả khi phiên chat trước đó còn swarm) hay khởi tạo git worktree.
> - **CẤM sửa mò theo trí nhớ hội thoại:** Mọi chỉnh sửa **BẮT BUỘC** đi qua 4 bước dưới đây để neo lại đúng hồ sơ `.company/` đang lưu trên ổ đĩa.

---

## Bước 0: Khảo Sát & Neo Ngữ Cảnh (`Context Anchor` — BẮT BUỘC TRƯỚC KHI NGHĨ/SỬA)

1. **Xác định thư mục hồ sơ (`.company/` hoặc `.company/<feature>/`):**
   - Tìm tất cả tài liệu đặc tả hiện có trong `<PROJECT_ROOT>/.company/` (nếu dự án chia nhiều đợt theo thư mục con như `.company/<feature>/`, đọc đúng thư mục mà yêu cầu nhắm tới hoặc hỏi 1 câu ngắn nếu có nhiều thư mục ngang nhau).
   - Nếu **chưa hề có** `PRD.md` hay `DESIGN_SPEC.md` trong `.company/`: **dừng ngay** và gợi ý người dùng chạy **`/discovery <ý tưởng>`** để lập hồ sơ gốc trước (không tự bịa).
2. **Đọc đầy đủ các file neo ngữ cảnh:**
   - `.company/DISCUSS_NOTES.md` (nếu có — ghi chú kiến trúc/dữ liệu từ phiên `/discuss` trước).
   - `.company/PRD.md` (tập trung `Scope MVP`, `Out of Scope / Do Not`, `AC-xx`, `EC-xx`, `Must Not Break`, `Riskiest Unknown`).
   - `.company/FEASIBILITY_AND_RECOMMENDATIONS.md` (nếu có).
   - `.company/DESIGN_SPEC.md` & `.company/DESIGN_TOKENS.json` (khóa chặt `Selected UI Skill`, `Selected Motion Skill`, `required_references`, `Ma trận Xúc giác/Haptic` và `data-testid` contract).
   - Kiểm tra xem có `.company/mockup/index.html` (hoặc link Stitch/Figma) không; nếu yêu cầu chạm UI/UX/Haptic, đọc lại đúng cặp `Selected UI Skill` + `Selected Motion Skill` (+ `required_references` trong `design_skills_catalog.json`).
3. **In khối `Neo Ngữ Cảnh (Context Anchor)` 3–5 dòng** trước khi trả lời chính:
   - *MVP Scope đang khóa* | *Stack* | *Selected UI & Motion Skill* | *`Must Not Break` & `Riskiest Unknown` hiện tại*.

---

## Bước 1: Phản Biện Trọng Tâm & Đánh Giá Tác Động (`Focused Critique — Anti-Drift`)

Đặt yêu cầu mới của người dùng lên bàn cân với **Context Anchor** vừa đọc:
1. **Kiểm tra lệch phạm vi (`Scope Drift Check`):** Yêu cầu mới có phá vỡ `Out of Scope / Do Not`, làm phình MVP quá mức, hoặc xung đột với `Must Not Break` đang khóa không?
2. **Đánh giá tác động kỹ thuật & UX (`Impact Analysis`):**
   - Ảnh hưởng tới `AC-xx` / `EC-xx` / schema nào? Có phát sinh `Riskiest Unknown` mới không?
   - Với UI/UX: có làm đổi token, trạng thái (`Default/Loading/Empty/Error`), `data-testid`, hay Ma trận Xúc giác / Long-Press / Haptics không?
3. **Chốt phương án gọn (tối đa 1 lượt hỏi nếu thật sự có xung đột):**
   - Nếu có xung đột lớn (ví dụ yêu cầu mới đội chi phí MVP hoặc mâu thuẫn `Must Not Break`), đưa **2–3 phương án ngắn kèm `(Recommended)`** qua `ask_question` (hoặc hỏi gọn) rồi chờ chốt trước khi sửa file.
   - Nếu yêu cầu là **tinh chỉnh rõ ràng, hợp lý và không mâu thuẫn** (hoặc người dùng đã xác nhận xong), đi thẳng sang Bước 2.

---

## Bước 2: Cập Nhật Đồng Bộ Chéo (`Cross-Artifact Sync` & `Surgical Minimal Diff`)

Sửa **tối thiểu đúng phần thay đổi** (giữ nguyên toàn bộ phần đã chốt không liên quan), nhưng **BẮT BUỘC đồng bộ đủ các file bị ảnh hưởng**:
- Đổi nghiệp vụ / luồng / edge case $\rightarrow$ cập nhật `.company/PRD.md` (`AC-xx`, `EC-xx`, Mermaid flow, `Must Not Break`) + `.company/FEASIBILITY_AND_RECOMMENDATIONS.md` (nếu đổi tech/rủi ro).
- Đổi giao diện / token / tương tác / haptic / `data-testid` $\rightarrow$ cập nhật `.company/DESIGN_SPEC.md` (giữ cố định 2 dòng `Selected UI Skill` & `Selected Motion Skill` ở đầu file) + `.company/DESIGN_TOKENS.json`.
- Nếu dự án có `.company/mockup/index.html` $\rightarrow$ cập nhật đồng bộ màn hình/tương tác trong `.company/mockup/index.html` (vẫn chỉ là mockup tĩnh/cô lập, không tạo `src/`/`lib/`/`package.json`).
- Nếu có `.company/ACTIVITY_LOG.jsonl`, append **1 dòng JSON** ghi nhận (`agent: "refine"`, `status: "done"`).

---

## Bước 3: Báo Cáo Diff & Gợi Ý Bước Tiếp Theo (3–6 Dòng)

1. **Giữ nguyên:** Những ràng buộc cốt lõi đã bảo toàn (`MVP Scope`, `Selected UI/Motion Skill`, `Must Not Break`).
2. **Đã cập nhật đồng bộ:** Danh sách từng file vừa sửa kèm link `file:///` và tóm tắt chính xác điểm thay đổi (`AC-xx` / `EC-xx` / `DESIGN_TOKENS` / `Mockup`).
3. **Bước tiếp theo:** Nhắn người dùng có thể gõ tiếp **`/refine <yêu cầu khác>`** nếu muốn tinh chỉnh thêm, hoặc gõ **`/company <yêu cầu triển khai>`** để bắt đầu sản xuất khi đã ưng ý.
