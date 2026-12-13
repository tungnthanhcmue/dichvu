# Hệ Thống Quản Lý Phí Dịch Vụ & Bãi Xe — KTX HCMUE (V5.2 Zero-Trust Security Edition)

Kiến trúc **Zero-Trust Server-to-Server** dành cho **GitHub + Cloudflare Pages (`dichvu.ktxhcmue.com`)**:
- **Không kết nối API trực tiếp từ trình duyệt**: Đã loại bỏ hoàn toàn `config.js`, nút `⚙️ Kết nối API`, chế độ dữ liệu mẫu và mọi đường dẫn `script.google.com` khỏi mã nguồn phía trình duyệt (`index.html`, `app.js`). Mở `F12 -> Network` chỉ thấy duy nhất đường dẫn nội bộ `POST https://dichvu.ktxhcmue.com/api` (khóa cứng bằng `CSP connect-src 'self'`).
- **Chữ ký số `HMAC-SHA256` + Chống phát lại (`Timestamp 60s + Nonce`)**: Tệp `functions/api.js` chạy trên máy chủ Cloudflare Edge ký xác thực từng gói tin trước khi chuyển ngầm sang `Code.gs`. Mọi hành vi dùng Postman / cURL / Bot bắn trực tiếp vào link `script.google.com/.../exec` đều bị `Code.gs` chặn ngay lập tức (`DIRECT_API_ACCESS_FORBIDDEN`).
- **Bảo mật dữ liệu đa lớp**: Mật khẩu nhân sự tự động băm một chiều `PBKDF2-HMAC-SHA256 (2.500 vòng + Salt 128-bit)`; khóa tạm 15 phút sau 5 lần đăng nhập sai; tự hủy OTP sau 5 lần đoán sai; thu hồi token trên máy chủ ngay khi bấm Thoát hoặc sau 30 phút không thao tác; đối chứng Webhook `bankopenapi.com` chế độ Fail-Closed; chặn 100% Google Sheets Formula Injection (`=IMPORTDATA`, `@SUM`...) và ẩn thông tin cá nhân (PII Masking) trên cổng tra cứu QR công khai.

## Cấu trúc thư mục đẩy lên GitHub

| Tệp / Thư mục | Vai trò |
| :--- | :--- |
| `index.html` | Giao diện cổng Quản trị & cổng Sinh viên tra cứu VietQR (không chứa bất kỳ URL backend hay mật khẩu mẫu nào) |
| `style.css` | Giao diện chuẩn Responsive |
| `app.js` | Mã nguồn Frontend sạch 100% Production, chỉ gọi `POST /api` cùng tên miền |
| `functions/api.js` | **Cloudflare Pages Function** làm cổng bảo mật `/api` (kiểm tra Origin, chống CSRF, Rate-Limit IP, ký HMAC-SHA256 gọi ngầm `Code.gs`) |
| `_headers` | Cấu hình HSTS, CSP (`connect-src 'self'`), `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer` |
| `.nojekyll` | Tệp chuẩn tĩnh trên GitHub |
| `google-apps-script/Code.gs` | Mã nguồn Backend gắn vào Google Sheets (chỉ cài trên Google Apps Script, không cần lộ ra công khai) |

## Hướng dẫn cài đặt chuẩn Zero-Trust trong 3 bước

### Bước 1 — Cập nhật `Code.gs` và lấy cặp khóa bảo mật trong Google Sheets
1. Mở Google Sheets -> **Tiện ích mở rộng** -> **Apps Script**, dán toàn bộ `google-apps-script/Code.gs` đè vào `Code.gs` và bấm **Lưu**.
2. Bấm **Triển khai (Deploy)** -> **Quản lý nội dung triển khai (Manage deployments)** -> bấm biểu tượng **Chỉnh sửa (cây bút)** -> chọn **Phiên bản mới (New version)** -> **Triển khai** *(Thực thi dưới dạng: `Tôi`, Ai có quyền truy cập: `Bất kỳ ai`)*.
3. Quay lại bảng tính Google Sheets (Tải lại trang F5 nếu chưa thấy menu), bấm menu **`🏢 KTX HCMUE`** -> **`🛡️ Lấy khóa bảo mật Cloudflare Gateway (GAS_API_URL & GATEWAY_SECRET)`**. Hộp thoại sẽ hiện sẵn 3 giá trị `GAS_API_URL`, `GATEWAY_SECRET` (64 ký tự ngẫu nhiên) và `ALLOWED_ORIGINS`.

### Bước 2 — Cài biến môi trường bí mật trên Cloudflare Pages (`dichvu.ktxhcmue.com`)
1. Mở **Cloudflare Dashboard** -> **Workers & Pages** -> chọn dự án **`dichvu`** -> tab **Settings** -> **Variables and Secrets**.
2. Bấm **Add** và thêm 3 biến sau (bấm chọn **Encrypt** cho `GAS_API_URL` và `GATEWAY_SECRET` để ẩn kín tuyệt đối trên máy chủ Cloudflare):
   - `GAS_API_URL` = *(Dán link `https://script.google.com/macros/s/.../exec` của bạn)*
   - `GATEWAY_SECRET` = *(Dán chuỗi 64 ký tự lấy ở Bước 1)*
   - `ALLOWED_ORIGINS` = `https://dichvu.ktxhcmue.com`
3. Bấm **Save**.

### Bước 3 — Đẩy mã nguồn lên GitHub Repository
1. Xóa tệp `config.js` cũ trên GitHub repo (nếu có từ bản trước) để không còn lưu link `/exec` trên GitHub.
2. Đẩy toàn bộ các tệp trong gói nén này (`index.html`, `style.css`, `app.js`, thư mục `functions/api.js`, `_headers`, `.nojekyll`, `README.md`) lên nhánh `main` của GitHub.
3. Cloudflare Pages sẽ tự động nhận diện thư mục `functions/api.js` và kích hoạt cổng bảo mật `https://dichvu.ktxhcmue.com/api`. Sau khi đăng nhập Admin lần đầu, hãy bấm nút **🔒 Đổi mật khẩu** trên thanh công cụ để đổi sang mật khẩu mạnh riêng của bạn.
