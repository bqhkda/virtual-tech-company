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
