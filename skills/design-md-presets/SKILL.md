---
name: design-md-presets
description: "Curated brand DESIGN.md system presets (Stripe, Vercel, Notion, Apple, Figma, Airbnb, Supabase, Claude, Raycast, Framer, Cursor, Spotify) sourced from VoltAgent/awesome-design-md. Use when building a UI that needs a proven visual design language and token system, optionally syncing directly into StitchMCP."
---

# Design.md Brand System Presets

Thư viện gồm **12 file `DESIGN.md` chuẩn sản phẩm** nằm trong `presets/<brand>/DESIGN.md` (từ `VoltAgent/awesome-design-md`, MIT License), giúp xây dựng giao diện đồng bộ màu sắc, typography, spacing, elevation và quy tắc thị giác ngay từ đầu — tránh lỗi UI AI rập khuôn.

## Danh sách Preset có sẵn
| Nhóm sản phẩm | Preset (`presets/<slug>/DESIGN.md`) | Đặc trưng thị giác |
| :--- | :--- | :--- |
| **SaaS / DevTools / Dashboard** | `vercel`, `supabase`, `cursor`, `raycast` | Sắc nét, dark/light contrast cao, hairlines, mật độ thông tin chuẩn kỹ thuật |
| **Fintech / B2B / Payment** | `stripe`, `figma` | Phân cấp chữ tinh tế, hệ thống token tin cậy, bảng & form rõ ràng |
| **Workspace / Knowledge / AI** | `notion`, `claude` | Sạch sẽ, dễ đọc nội dung dài, tập trung vào typography và không gian thở |
| **Consumer / Mobile / Media** | `apple`, `airbnb`, `framer`, `spotify` | Hình ảnh/card nổi bật, cảm giác thân thiện, nhịp điệu thị giác giàu cảm xúc |

## Quy trình sử dụng (Lazy-Load — Chỉ đọc đúng 1 preset được chọn)
1. Xác định 1 preset phù hợp nhất với sản phẩm (hoặc preset PM/PO đã chọn).
2. Chỉ đọc đúng file `presets/<slug>/DESIGN.md` đó — **không đọc hàng loạt các preset khác** để tiết kiệm context.
3. Chuyển hóa tokens trong `DESIGN.md` thành `.company/DESIGN_TOKENS.json` và `.company/DESIGN_SPEC.md`, đồng thời tùy biến tên thương hiệu/nội dung theo đúng sản phẩm của người dùng (không sao chép tên hãng gốc).
4. **Tích hợp StitchMCP (nếu dự án dùng Stitch):** Có thể nạp trực tiếp nội dung `DESIGN.md` đã tùy biến qua `StitchMCP` (`create_design_system_from_design_md` / `upload_design_md`) để sinh màn hình đồng nhất 100%.
