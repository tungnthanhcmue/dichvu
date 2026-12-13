# Hệ Thống Quản Lý Phí Dịch Vụ & Bãi Xe — KTX HCMUE (V5.3 GitHub / Cloudflare Edition)

## Đặc điểm bản V5.3
- **Không hiện nút hay hộp thoại Kết nối API trên giao diện web**, không hiện nhãn hay nút đăng nhập Dữ liệu mẫu, không điền sẵn tài khoản/mật khẩu.
- **Cài link Web App duy nhất tại dòng 5 của tệp `app.js`** (`const GAS_API_URL = 'https://script.google.com/macros/s/.../exec';`) — không chặn gọi API từ `app.js` nên hoạt động ngay lập tức trên cả **GitHub Pages** lẫn **Cloudflare Pages / Workers (`dichvu.ktxhcmue.com`)** mà không cần cấu hình biến môi trường phức tạp.
- **Bảo mật toàn diện trên `Code.gs` & `_headers`**:
  - Mật khẩu nhân sự tự động băm một chiều `PBKDF2-HMAC-SHA256 (2.500 vòng + Salt 128-bit)` (tự động chuyển đổi mật khẩu cũ trong sheet `Users` không làm gián đoạn đăng nhập).
  - Chống dò mật khẩu & OTP: Khóa tạm 15 phút sau 7 lần nhập sai mật khẩu (có nút mở khóa ngay trong menu `🏢 KTX HCMUE` trên Google Sheets); tự hủy mã OTP sau 5 lần nhập sai.
  - Phiên làm việc ký số `HMAC-SHA256` lưu trong `sessionStorage` (tự xóa khi đóng trình duyệt), thu hồi ngay trên máy chủ khi bấm **Thoát** và tự khóa sau 30 phút không thao tác.
  - Đối chứng Webhook `bankopenapi.com` chế độ Fail-Closed, chống chèn công thức bảng tính (`=IMPORTDATA`, `@SUM`), che giấu thông tin cá nhân (PII Masking) trên cổng tra cứu QR sinh viên, và khóa `CSP connect-src` chỉ cho phép kết nối tới Google Apps Script.

## Cài đặt trong 3 bước đơn giản

1. **Cập nhật `Code.gs` trên Google Apps Script**:
   - Dán toàn bộ nội dung `google-apps-script/Code.gs` đè vào `Code.gs` trên Google Sheets -> **Lưu**.
   - Vào **Triển khai -> Quản lý nội dung triển khai -> Chỉnh sửa (cây bút) -> Phiên bản mới -> Triển khai** *(Thực thi dưới dạng: `Tôi`, Ai có quyền truy cập: `Bất kỳ ai`)*.
2. **Dán link `/exec` vào dòng 5 tệp `app.js`**:
   - Mở tệp `app.js`, thay dòng 5 bằng link `/exec` của bạn:
     ```javascript
     const GAS_API_URL = 'https://script.google.com/macros/s/AKfycb.../exec';
     ```
3. **Tải đè các tệp lên GitHub Repository**:
   - Chọn toàn bộ các tệp ở thư mục gốc (`index.html`, `style.css`, `app.js`, `_headers`, `config.js`, `.nojekyll`, `README.md`) tải đè lên nhánh `main` của GitHub -> nhấn **Commit changes**, sau đó mở `https://dichvu.ktxhcmue.com` nhấn **`Ctrl + F5`**.
