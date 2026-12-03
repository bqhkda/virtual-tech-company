---
name: quick
description: >-
  [Slash Command: /quick <Yêu cầu đơn giản>] Quy trình Fast Track tinh gọn cho các yêu cầu nhỏ,
  sửa bug cục bộ, chỉnh UI/CSS, thêm hàm/tiện ích nhỏ hoặc refactor nhẹ. Không chạy BA/Designer/PRD/Architect/Dual-QA;
  chỉ dùng 1 Coder Gemini 4 Neon (High) xử lý gọn + chạy kiểm tra build/test, và chỉ ghi 1 dòng log nhẹ nếu dự án đã có .company/.
---

# `/quick <Yêu cầu>` — Quy Trình Fast Track Cho Tác Vụ Đơn Giản

Khi người dùng gõ `/quick <nội dung yêu cầu>`, kích hoạt luồng xử lý nhanh **3 bước** tối ưu tốc độ và quota — bỏ qua hoàn toàn các bước phỏng vấn 5 edge cases, viết `PRD.md`, dựng `DESIGN_SPEC.md`, chia `BACKLOG.json` nhiều tầng hay gọi Dual-QA.

---

## Khi nào dùng `/quick` (và khi nào nên nhắc nâng lên `/company`)
- **Phù hợp với `/quick`:** Sửa lỗi UI/logic nhỏ, đổi màu/layout/text, thêm 1 API endpoint hoặc 1 component phụ trợ, tối ưu query, viết thêm unit test, cập nhật config.
- **Nên hỏi ngắn để chuyển `/company`:** Nếu yêu cầu thực chất là dựng app/website mới từ đầu, thiết kế lại kiến trúc đa bảng DB, hoặc đụng nhiều module nghiệp vụ phức tạp chưa rõ ràng.

---

## Quy Trình Thực Thi 3 Bước (Fast Track)

### Bước 1: Định Vị Nhanh Phạm Vi Ảnh Hưởng
- Tìm và đọc **chỉ các file liên quan trực tiếp** (thường 1–4 file).
- Kiểm tra xem dự án có sẵn thư mục `.company/` hay không:
  - Nếu **có `.company/RULES.md`**, tuân thủ nhanh các quy tắc kỹ thuật cốt lõi (giữ `data-testid`, không sửa `contracts.ts` nếu không thật sự cần, không `empty catch`).
  - Nếu **chưa có `.company/`**, **TUYỆT ĐỐI KHÔNG tự tạo `.company/`** để giữ sạch workspace.

### Bước 2: Triển Khai Gọn Với 1 Coder `Gemini 4 Neon (High)` *(Smart-Tier Pure-Gemini & Surgical Minimal Diff)*
- Giao đúng **1 worker** (`swarm` với `model: "gemini-4-neon-high"` hoặc `invoke_subagent` `Model: "pro"`) — hoặc thực hiện trực tiếp nếu là chỉnh sửa cực nhỏ 1 file khi chưa mở swarm — hoàn thành trọn vẹn yêu cầu theo kỷ luật **Surgical Minimal Diff**:
  - **Diff nhỏ nhất giải quyết đúng vấn đề:** Chỉ chạm file thật sự cần thiết; **cấm refactor code hàng xóm dù thấy xấu**, cấm "tiện tay dọn hộ", cấm thêm config/flag/abstraction cho tương lai giả định (*3 dòng giống nhau còn hơn tách helper quá sớm*).
  - **Tự soát từng dòng diff trước khi kết thúc:** Nếu dòng nào không bắt buộc để yêu cầu/bug pass thì bỏ ra (có thể ghi chú gợi ý riêng ở báo cáo cuối thay vì tự ý sửa).
  - Nếu dự án đang chạy Staging Server hoặc có quy tắc không sửa thẳng `main`, ưu tiên tạo nhánh/worktree ngắn `fix/quick-<slug>` rồi merge sạch sau khi pass build; nếu là chỉnh sửa nhỏ trên repo phát triển thường thì sửa trực tiếp và giữ working tree gọn gàng.
- Bắt buộc chạy lệnh kiểm tra thực tế phù hợp của dự án (`npx tsc --noEmit`, `npm run build`, `npm test`, `pytest`, `flutter analyze`...) và xác nhận **exit code `0`** sau lần sửa cuối.

### Bước 3: Ghi Log Nhẹ (Nếu Có `.company/`) & Báo Cáo Ngắn
- **Nếu dự án ĐÃ có `.company/ACTIVITY_LOG.jsonl`:** Append thêm đúng **1 dòng JSON** ghi nhận thao tác `/quick` vừa hoàn thành (không cần ép tạo ticket mới trong `BACKLOG.json` nếu người dùng không yêu cầu).
- Trả lời người dùng cực kỳ ngắn gọn (3–5 dòng):
  1. Đã sửa/thêm gì (kèm link `file:///...` tới các file thay đổi).
  2. Kết quả chạy kiểm tra (`typecheck` / `build` / `test`).
