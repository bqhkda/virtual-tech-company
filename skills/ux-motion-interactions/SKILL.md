---
name: ux-motion-interactions
description: "UX micro-interaction and motion engineering skill (based on Emil Kowalski's animate, gestures, and animation-performance skills) for building natural popup/modal/menu/dropdown/sidebar/drawer open-close transitions, 1:1 swipe/drag gestures, origin-aware popovers, and 60/120fps compositor-only animations."
---

# UX Motion & Micro-Interactions (Popup, Menu, Sidebar, Drawer, Gestures)

Bộ kỹ năng chuyên biệt về **trải nghiệm chuyển động UX** (tổng hợp có bản quyền MIT từ `emilkowalski/skills`: `animate`, `gestures`, `animation-performance`), tập trung vào các tương tác thường xuyên nhất của sản phẩm: **vuốt chạm, đóng/mở popup, modal, dropdown menu, popover, sidebar, bottom sheet/drawer và toast**.

## Tài liệu tham chiếu chi tiết (Đọc theo đúng nhu cầu)
- **Đóng/mở Popup, Modal, Menu, Popover, Sidebar & chọn đường cong Easing:** đọc [references/animate.md](./references/animate.md)
- **Vuốt chạm 1:1, Kéo thả Drawer/Sheet, Velocity Projection & Rubber-banding:** đọc [references/gestures.md](./references/gestures.md)
- **Tối ưu hiệu năng 60/120fps, GPU Compositor & tránh Layout Thrashing:** đọc [references/animation-performance.md](./references/animation-performance.md)

## Quy tắc cốt lõi (Áp dụng ngay cho mọi thành phần UX)
1. **Popup / Menu / Dropdown / Popover:**
   - Luôn dùng **origin-aware transform** (`transform-origin` neo đúng điểm kích hoạt) kết hợp `scale(0.95 -> 1)` + `opacity(0 -> 1)`, không nhảy đột ngột từ `scale(0)`.
   - Dùng đường cong **`ease-out`** cho phần tử đi vào (phản hồi tức thì), thời lượng gọn `150ms–220ms`; exit nhanh hơn hoặc cùng nhịp để không cản thao tác tiếp theo.
2. **Sidebar / Navigation Drawer / Bottom Sheet:**
   - Trượt bằng `transform: translate3d(...)` (cấm animate `width` / `left` / `margin-left`).
   - Hỗ trợ **interruptible transitions** (đang mở dở bấm đóng hoặc kéo ngược lại phải đổi hướng mượt ngay, không giật về trạng thái cuối).
   - Backdrop mờ xuất hiện đồng bộ với sheet/sidebar và khóa scroll nền hợp lý.
3. **Vuốt chạm (Swipe / Drag Gestures):**
   - Bám ngón tay **1:1** trong vùng hợp lệ, áp dụng lực cản đàn hồi (`rubber-banding`) khi kéo vượt biên.
   - Quyết định đóng/mở dựa trên **vận tốc hất (velocity)** kết hợp ngưỡng khoảng cách — một cú hất nhẹ nhanh vẫn đóng được drawer/sheet.
4. **Hiệu năng & Accessibility:**
   - Chỉ animate thuộc tính compositor (`transform`, `opacity`, `clip-path`).
   - Bắt buộc tôn trọng `@media (prefers-reduced-motion: reduce)` (chuyển về cross-fade ngắn hoặc bỏ trượt dài, giữ nguyên phản hồi trạng thái).
