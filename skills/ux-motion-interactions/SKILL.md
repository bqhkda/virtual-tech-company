---
name: ux-motion-interactions
description: "UX micro-interaction and motion engineering skill (based on Emil Kowalski's animate, gestures, and animation-performance skills) for building natural popup/modal/menu/dropdown/sidebar/drawer open-close transitions, 1:1 swipe/drag gestures, origin-aware popovers, and 60/120fps compositor-only animations."
---

# UX Motion & Micro-Interactions (Popup, Menu, Sidebar, Drawer, Gestures)

Bộ kỹ năng chuyên biệt về **trải nghiệm chuyển động UX** (tổng hợp có bản quyền MIT từ `emilkowalski/skills`: `animate`, `gestures`, `animation-performance`), tập trung vào các tương tác thường xuyên nhất của sản phẩm: **vuốt chạm, đóng/mở popup, modal, dropdown menu, popover, sidebar, bottom sheet/drawer và toast**.

## Tài liệu tham chiếu chi tiết (BẮT BUỘC đọc thêm file con phù hợp)
- **Đóng/mở Popup, Modal, Menu, Popover, Sidebar & chọn đường cong Easing:** đọc [references/animate.md](./references/animate.md)
- **Vuốt chạm 1:1, Kéo thả Drawer/Sheet, Nhấn giữ (Hold-to-Confirm), Velocity Projection & Rubber-banding:** đọc [references/gestures.md](./references/gestures.md)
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
4. **Phản hồi Xúc giác, Nhấn giữ (Long-Press / Hold-to-Confirm) & Web Haptics:**
   - **Tactile Press (`:active`):** Mọi nút CTA, thẻ tương tác đều có phản hồi lún vật lý `transform: scale(0.97)` trong `90–110ms` (`ease-out`); khóa hiệu ứng hover sau `@media (hover: hover) and (pointer: fine)` để mobile không bị dính hover ảo khi chạm.
   - **Nhấn giữ bất đối xứng (`Hold-to-Confirm`):** Pha giữ dùng **`linear`** (`500–800ms`, kèm `user-select: none`, `-webkit-touch-callout: none`, `touch-action` và vòng/thanh tiến trình hiển thị trung thực thời gian); khi nhả tay trước lúc đầy thì thu hồi nhanh bằng `ease-out` (`120ms`).
   - **Web Haptic Feedback (Progressive Enhancement):** Có thể gọi an toàn `navigator.vibrate?.(10)` (chọn/snap) hoặc `navigator.vibrate?.([12, 30, 18])` (hoàn tất xác nhận/lỗi) cho Android Chrome, nhưng **luôn phải có phản hồi thị giác đồng bộ đúng frame** vì iOS Safari Web không hỗ trợ Vibration API.
   - Đảm bảo vùng chạm cảm ứng tối thiểu **`44×44px`** (mở rộng hitbox bằng `::before` nếu icon nhỏ).
5. **Hiệu năng & Accessibility:**
   - Chỉ animate thuộc tính compositor (`transform`, `opacity`, `clip-path`).
   - Bắt buộc tôn trọng `@media (prefers-reduced-motion: reduce)` (chuyển về cross-fade ngắn hoặc bỏ trượt dài, giữ nguyên phản hồi trạng thái).
