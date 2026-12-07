---
name: flutter-motion
description: "Flutter & Dart UX animation and gesture skill for mobile/desktop apps: spring physics (SpringSimulation), swipeable bottom sheets (DraggableScrollableSheet), custom modal/popup transitions (showGeneralDialog), drawer/sidebar choreography, Hero, AnimatedSwitcher, Dismissible, and disableAnimations accessibility."
---

# Flutter UX Motion & Gesture Engineering Skill

Quy chuẩn xây dựng chuyển động mượt **60/120fps** và tương tác vuốt chạm tự nhiên trên **Flutter / Dart** (iOS, Android, Desktop, Web) cho popup, dialog, menu, sidebar/drawer, bottom sheet và chuyển màn hình.

## 6 Nguyên tắc Triển khai Chuẩn Flutter
1. **Popup, Dialog & Menu (`showGeneralDialog` / `MenuAnchor` / `Popover`):**
   - Thay vì dùng dialog hiện cứng mặc định, ưu tiên `showGeneralDialog` với `ScaleTransition` (`0.94 -> 1.0`) + `FadeTransition` (`Curves.easeOutCubic` lúc mở `180–220ms`, `Curves.easeInCubic` lúc đóng `140–160ms`).
   - Menu/Popover bung ra theo đúng `Alignment` neo từ vị trí nút bấm (origin-aware) và dùng `barrierDismissible: true` kèm `barrierColor` chuyển mượt.
2. **Bottom Sheet & Vuốt chạm (`DraggableScrollableSheet` / `showModalBottomSheet`):**
   - Luôn bật `isScrollControlled: true`, `enableDrag: true`, `useSafeArea: true` và có thanh drag handle rõ ràng (`48x48dp` hit area tối thiểu cho nút đóng).
   - Khi cần tương tác kéo thả tùy biến (swipe-to-dismiss card, kéo mở panel), dùng `GestureDetector` (`onVerticalDragUpdate` / `onVerticalDragEnd`) gắn với `AnimationController` + `SpringSimulation` (`SpringDescription`) xét theo `details.primaryVelocity` thay vì `setState` cứng nhắc.
3. **Sidebar / Navigation Drawer / NavigationRail:**
   - Dùng `AnimatedContainer` / `AnimatedSize` kết hợp `ClipRect` và `Curves.easeOutCubic` (`220–260ms`) cho desktop collapsible sidebar; với mobile drawer, hỗ trợ vuốt từ mép (`drawerEdgeDragWidth`) và đóng mượt bằng `Navigator.pop`.
4. **Chuyển đổi Trạng thái & Phần tử chung (`AnimatedSwitcher` / `Hero`):**
   - Bọc nội dung đổi trạng thái (`Loading` / `Empty` / `Content` / `Error`, đổi icon nút) bằng `AnimatedSwitcher` (`duration: Duration(milliseconds: 200)` + `ValueKey`) để tránh nhảy layout gắt.
   - Dùng `Hero` tiết chế cho ảnh/card chuyển sang màn chi tiết, đảm bảo tag duy nhất và không vỡ text overflow khi bay (`flightShuttleBuilder`).
5. **Hiệu năng 60/120fps & Tránh Rebuild thừa:**
   - Luôn truyền tham số `child` tĩnh vào `AnimatedBuilder` / `ValueListenableBuilder` để không rebuild toàn bộ cây widget con mỗi frame.
   - Bọc vùng animate độc lập nặng trong `RepaintBoundary` khi cần; luôn `dispose()` mọi `AnimationController` trong `State.dispose()`.
6. **Tôn trọng Accessibility (`disableAnimations`):**
   - Kiểm tra `MediaQuery.disableAnimationsOf(context)` (hoặc `accessibleNavigation`): khi bật, giảm `duration` về `Duration.zero` hoặc chuyển sang `FadeTransition` ngắn, giữ nguyên phản hồi ngữ nghĩa (`Semantics`).
7. **Phản hồi Xúc giác, Nhấn giữ & Haptic Touch (`HapticFeedback` + `LongPress` + `Tactile Press`):**
   - **Tactile Press Scale:** Mọi nút CTA chính, thẻ chọn vai trò, chip bộ lọc quan trọng cần có độ lún vật lý nhẹ khi chạm (`AnimatedScale` `1.0 -> 0.96–0.97` trong `80–110ms`, `Curves.easeOutCubic`, trả về mượt khi nhả/hủy chạm) kết hợp hiệu ứng nền chuẩn OS (`InkWell` Material 3 trên Android, opacity/scale trên iOS Cupertino).
   - **Haptic Feedback (đồng bộ đúng frame chuyển động — không spam rung trên mọi tap vặt):**
     - `HapticFeedback.selectionClick()`: đổi tab, gạt switch, chọn bước/option trong Wizard hoặc cuộn snap điểm.
     - `HapticFeedback.lightImpact()`: bấm CTA chính, mở/đóng Bottom Sheet, kéo thẻ chạm ngưỡng snap.
     - `HapticFeedback.mediumImpact()` / `heavyImpact()`: hoàn tất thao tác quan trọng (xác nhận KYC/Submit, hoàn thành **Long-Press**), hoặc báo lỗi biên.
   - **Nhấn giữ bất đối xứng (`Long-Press` / Hold-to-Confirm & Context Menu):**
     - Với hành động cần chủ đích (xóa, reset, xác nhận nhạy cảm, mở preview/context menu): dùng `Listener` (`onPointerDown`/`Up`/`Cancel`) hoặc `GestureDetector` (`onLongPress*`) gắn `AnimationController` chạy **`Curves.linear`** trong pha giữ (`500–800ms`, hiển thị vòng/thanh tiến trình trung thực theo thời gian), bắn `HapticFeedback.mediumImpact()` đúng frame hoàn tất; nếu người dùng buông tay dở chừng thì thu hồi tức thì bằng `Curves.easeOutCubic` (`120–160ms`).
     - Bảo đảm vùng chạm tối thiểu `48×48dp` (Android) / `44×44pt` (iOS) và không chặn cử chỉ vuốt mép quay lại của hệ điều hành.
