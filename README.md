# Hệ Thống Quản Lý Phí Dịch Vụ & Bãi Xe — KTX HCMUE (V5.5 Direct Turbo — Kết Nối API Trực Tiếp Không Chặn)

## Thay đổi trong bản V5.5 Direct Turbo
- **Đã gỡ bỏ 100% lớp chặn Zero-Trust / Cloudflare Security Gateway**: Mở hoàn toàn kết nối API trực tiếp (`GET` và `POST`) trên `Code.gs` và gỡ toàn bộ header chặn kết nối trong `_headers`. Khi bấm mở trực tiếp link `/exec` trên trình duyệt sẽ báo trạng thái `ONLINE` ngay lập tức.
- **Không bắt kết nối API ở trang đăng nhập**: Màn hình đăng nhập sạch gọn; hệ thống tự nhận link API bạn đã lưu trước đó trong trình duyệt, hoặc bạn dán link `/exec` tại `config.js` / dòng 6 `app.js` / **Tab 5 → Mục 0** sau khi Admin đăng nhập.
- **Giữ trọn bộ tối ưu tốc độ Turbo**: Gộp đăng nhập + nạp dữ liệu trong 1 lượt gọi, lưu đệm `CacheService` trên `Code.gs`, chỉ mục tra cứu `O(1)` và Lazy Tab Rendering cực nhanh.

## Cập nhật nhanh
1. Dán `google-apps-script/Code.gs` đè vào `Code.gs` trên Google Apps Script -> **Lưu** -> **Triển khai -> Quản lý nội dung triển khai -> Chỉnh sửa -> Phiên bản mới -> Triển khai** *(Ai có quyền truy cập: `Bất kỳ ai`)*.
2. Mở `config.js` (hoặc dòng 6 `app.js`), dán link `/exec` của bạn vào rồi đẩy các tệp ở thư mục gốc lên GitHub.
