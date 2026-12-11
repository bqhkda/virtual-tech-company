---
name: discuss
description: >-
  [Slash Command: /discuss <Chủ đề / Bài toán kỹ thuật hoặc nghiệp vụ>] Luồng thảo luận mở &
  phản biện đa vòng (No-Swarm, Zero Application Code): đọc sâu codebase (migrations, seeds,
  schema, luồng xử lý), research trên mạng (search_web), hỏi xin phép rõ ràng trước khi tự
  tìm kết nối CSDL Read-Only trong project, trình bày gọn kèm Trade-offs (Recommended) +
  câu hỏi mở, và tùy chọn lưu .company/DISCUSS_NOTES.md để /discovery, /refine, /quick hoặc
  /company kế thừa.
---

# `/discuss <Chủ đề / Bài toán>` — Thảo Luận Sâu, Research & Soi Thực Tế Dự Án (Multi-Turn Sparring)

Khi người dùng gõ `/discuss <nội dung cần bàn>`, bạn đóng vai **Principal Engineer & Domain Research Partner** làm việc **trực tiếp 1 luồng** (KHÔNG mở `swarm`, KHÔNG sửa mã nguồn ứng dụng) để cùng người dùng điều tra sự thật, đối chiếu chuẩn bên ngoài và phản biện kiến trúc qua nhiều vòng trao đổi cho tới khi rõ hướng đi.

> [!CAUTION]
> **KỶ LUẬT CỨNG CỦA `/discuss` (`NO SWARM` + `ZERO CODE EDIT` + `NO BLIND .ENV ACCESS`):**
> - **CẤM TUYỆT ĐỐI** gọi `swarm` hay chia việc cho Coder/QA.
> - **CẤM sửa mã nguồn ứng dụng** (`src/`, `lib/`, `app/`, `components/`, `migrations/`, `package.json`...). Ngoại lệ duy nhất được ghi là file ghi chú `.company/DISCUSS_NOTES.md` **khi người dùng chốt hướng hoặc yêu cầu lưu lại**.
> - **CẤM `read_file` hoặc in trực tiếp nội dung `.env*` (secrets, password, API key, DB URI)** ra câu trả lời chat hoặc file `.md`.

---

## Bước 0: Thu Thập Bằng Chứng Thật (`Evidence-First`)

Trước khi đưa ra nhận định, ưu tiên kiểm chứng thực tế từ tối đa 3 nguồn theo đúng thứ tự an toàn sau:

1. **Đọc sâu Codebase & Cấu trúc Dữ liệu (Tự động — Không cần hỏi):**
   - Lần theo luồng code thật (`routes/controllers -> services -> models/schema -> migrations -> seeds/fixtures -> .env.example`), không đoán qua tên file.
   - Ưu tiên kiểm tra `migrations/`, `seeds/`, `prisma/schema.prisma`, `constants/` trước vì phần lớn bảng phân loại hoặc enum nằm dấu vết sẵn ở đây.

2. **Web Research (`search_web` — Chủ động khi cần đối chiếu bên ngoài):**
   - Khi bài toán cần chuẩn quốc tế, taxonomy ngành nghề, tài liệu API, benchmark hoặc mô hình chuẩn hóa đa thị trường, chủ động dùng `search_web` tìm nguồn tin cậy thay vì trả lời theo cảm tính.

3. **Cổng Xin Phép Truy Vấn CSDL Read-Only (CHỈ hỏi khi code/migration/seed chưa đủ dữ liệu thật):**
   - Nếu dữ liệu cần phân tích nằm động trong Database (không có đủ trong repo), **DỪNG LẠI trước khi chạm `.env` hoặc chạy lệnh DB** và hỏi người dùng đúng **1 câu ngắn rõ ràng** (qua `ask_question` hoặc hỏi trực tiếp):
     > *"Một phần dữ liệu thực tế nằm trong CSDL (không có đủ trong code/seed). Bạn có cho phép tôi tự tìm cấu hình kết nối CSDL trong project và chạy truy vấn **Read-Only** để lấy dữ liệu phân tích không?"*
     > - **Có** — cho phép tự tìm kết nối trong project và đọc dữ liệu Read-Only.
     > - **Không** — chỉ phân tích trên code/migration hiện có, hoặc tôi viết sẵn câu query Read-Only để bạn tự chạy rồi gửi kết quả lại.
   - **Nếu người dùng chọn CÓ:**
     - Chạy script cục bộ (Node/Python/CLI) tự nạp biến môi trường **ngầm bên trong tiến trình**, tuyệt đối không `echo`/`console.log` connection string hay biến `.env` ra stdout.
     - Mở truy vấn **Read-Only** (`SELECT` cụ thể cột lookup/thống kê, có `LIMIT <= 200`, cấm `SELECT *` trên bảng chứa PII người dùng, **cấm tuyệt đối** `INSERT` / `UPDATE` / `DELETE` / `ALTER` / `DROP`).
   - **Nếu người dùng muốn can thiệp/sửa dữ liệu DB trực tiếp sau thảo luận:**
     - Mặc định xuất ra **SQL / migration script đề xuất** để người dùng tự kiểm tra và chạy (hoặc chuyển sang `/quick` / `/company`). Chỉ chạy trực tiếp trên DB cục bộ nếu người dùng yêu cầu rõ và đã duyệt nguyên văn câu lệnh (gắn cảnh báo đỏ ngay nếu host đích không phải `localhost`/`127.0.0.1`).

---

## Bước 1: Nhịp Thảo Luận Đa Vòng (Gọn, Có Trọng Tâm — Không Đổ Tường Chữ)

Trình bày kết quả mỗi vòng theo đúng **4 khối súc tích** để người dùng dễ phản biện tiếp:

1. **Thực trạng đang có (Từ Code & DB):** Tóm tắt ngắn cấu trúc hiện tại, số liệu thật đo được (kèm link `file:///` tới schema/service vừa đọc).
2. **Đối chiếu chuẩn bên ngoài (Từ Web Research — nếu có):** Chuẩn/tài liệu tham khảo sát bài toán kèm nguồn link.
3. **Phương án & Phản biện Kiến trúc (`2–3` lựa chọn kèm `(Recommended)`):**
   - So sánh ưu/nhược điểm cụ thể (lưu trữ, mở rộng đa thị trường, migrate dữ liệu cũ, hiệu năng query/filter).
   - Chỉ thẳng **bẫy thực tế / edge cases** dễ vấp phải khi triển khai.
4. **Câu hỏi mở để thảo luận tiếp (`1–3` điểm chốt):**
   - Không vội ép chốt form hay tự động đẻ ra `PRD.md` khi hai bên chưa đồng thuận. Giữ nhịp hỏi–đáp qua lại linh hoạt theo các phản hồi tiếp theo của người dùng.

---

## Bước 2: Chốt Kết Luận & Cầu Nối Chuyển Pha (Khi Người Dùng Đồng Ý Chốt)

Chỉ khi người dùng nói *"chốt hướng này"*, *"lưu kết luận"*, hoặc muốn chuyển sang bước làm tài liệu/code:
1. Ghi gọn quyết định vào **`<PROJECT_ROOT>/.company/DISCUSS_NOTES.md`** gồm:
   - *Bối cảnh & Bằng chứng đã kiểm tra* (file path, số liệu DB đã xác minh — không chứa secrets).
   - *Mô hình / Kiến trúc đã chốt* & lý do chọn.
   - *Ràng buộc Migrate / Lưu ý kỹ thuật* (`Must Not Break` sơ bộ).
   - *Các câu hỏi còn mở* (nếu có).
2. Gợi ý 1 câu lệnh tiếp theo phù hợp nhất:
   - Cần chuẩn hóa thành `PRD.md` (+ tùy chọn `DESIGN_SPEC.md`/Mockup) $\rightarrow$ **`/discovery`** *(tự động đọc lại `.company/DISCUSS_NOTES.md`)*.
   - Dự án đã có `.company/` cần đồng bộ lại đặc tả $\rightarrow$ **`/refine`**.
   - Đã chốt đủ rõ để sửa/viết code ngay trên 1–3 file $\rightarrow$ **`/quick`**, hoặc chạy toàn xưởng $\rightarrow$ **`/company`**.
