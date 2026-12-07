---
name: framer-motion-perf
description: "High-performance Motion / Framer Motion skill for React & Next.js UX interactions: AnimatePresence exit transitions for popups/modals/menus/sidebars, layoutId shared-element morphing, zero-rerender drag/swipe with useMotionValue & useTransform, LazyMotion bundle savings, and MotionConfig reducedMotion."
---

# Framer Motion / Motion Engineering Skill (React & Next.js)

Quy chuẩn triển khai chuyển động UX mượt **60–120fps** cho ứng dụng React / Next.js sử dụng `motion/react` (hoặc `framer-motion`) cho popup, modal, dropdown menu, sidebar, drawer, tabs và thao tác kéo vuốt.

## 6 Nguyên tắc Bắt buộc
1. **Exit Animation không bị giật biến mất (`<AnimatePresence>`):**
   - Mọi popup, modal, dropdown menu, tooltip, toast, sidebar overlay được mount/unmount có điều kiện **BẮT BUỘC** bọc trong `<AnimatePresence>` (kèm `key` ổn định) và định nghĩa rõ cả `initial`, `animate`, `exit`.
   - Popup/menu dùng `initial={{ opacity: 0, scale: 0.96, y: -4 }}`, `animate={{ opacity: 1, scale: 1, y: 0 }}`, `exit={{ opacity: 0, scale: 0.97, y: -2 }}` với thời lượng `0.15–0.2s` (`ease: [0.22, 1, 0.36, 1]`).
2. **Sidebar & Tab Active Morphing (`layoutId`):**
   - Dùng `layoutId` (bọc trong `<LayoutGroup>` khi có nhiều nhóm độc lập) cho thanh highlight của sidebar/tabs/segmented control để trượt mượt giữa các mục thay vì đổi màu nền đột ngột.
   - Với sidebar thu gọn/mở rộng, tránh animate `width` trực tiếp khi chứa nội dung nặng; ưu tiên `transform: translateX` cho mobile drawer và `layout` kết hợp `overflow-hidden` được kiểm soát cho desktop collapsible rail.
3. **Kéo vuốt không gây React Re-render (`useMotionValue` + `useTransform`):**
   - Tuyệt đối không dùng `useState` cập nhật tọa độ trong `onDrag`, `onPan`, hay scroll listener.
   - Dùng `useMotionValue` + `useTransform` + `useSpring` cho drag-to-dismiss bottom sheet, swipeable card, pull-to-refresh và parallax để chạy ngoài vòng đời render của React.
   - Khai báo `dragConstraints` + `dragElastic={0.18}` và kiểm tra `info.velocity.y` / `info.offset.y` trong `onDragEnd` để hỗ trợ hất nhanh đóng drawer.
4. **Chỉ animate thuộc tính GPU Compositor:**
   - Ưu tiên `x`, `y`, `scale`, `rotate`, `opacity`. Không animate `top`, `left`, `width`, `height`, `padding`, `box-shadow` mỗi frame.
5. **Tối ưu Bundle (`LazyMotion` + `domAnimation` / `domMax`):**
   - Bọc ứng dụng trong `<LazyMotion features={domAnimation}>` (hoặc `domMax` khi cần `layout`/`drag`) và dùng `m.div` thay vì `motion.div` để giảm đáng kể JS bundle.
6. **Reduced Motion Toàn cục:**
   - Bọc root bằng `<MotionConfig reducedMotion="user">` để tự động tắt chuyển động dịch chuyển dài khi người dùng bật Reduce Motion trên hệ điều hành.
7. **Tactile Press (`whileTap`), Hold-to-Confirm & Safe Haptics:**
   - Mọi CTA chính/card tương tác dùng `whileTap={{ scale: 0.97 }}` (`transition={{ duration: 0.09, ease: "easeOut" }}`); tránh dính hover ảo trên cảm ứng.
   - Với thao tác nhấn giữ (`onPointerDown` / `onPointerUp` / `onPointerLeave` / `onPointerCancel`), điều khiển tiến trình bằng `useMotionValue` + `animate(..., { ease: "linear" })` trong pha giữ (`500–800ms`) và thu hồi nhanh bằng `easeOut` khi hủy; gọi an toàn `navigator.vibrate?.(10)` đúng frame hoàn tất/snap (kèm phản hồi thị giác đồng bộ cho iOS Safari).
