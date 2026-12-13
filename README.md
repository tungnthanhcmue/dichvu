# Hệ Thống Quản Lý Phí Dịch Vụ & Bãi Xe — KTX HCMUE (V5.1 GitHub Pages Edition)

Bộ mã nguồn đã được tách chuẩn **Static Frontend (`index.html`, `config.js`, `style.css`, `app.js`)** chạy trực tiếp trên **GitHub Pages** (hoặc **Cloudflare Pages** gắn tên miền riêng `*.ktxhcmue.com`), kết nối không lỗi CORS tới **Google Apps Script (`Code.gs`) + Google Sheets** qua giao thức JSON-RPC (`POST text/plain;charset=utf-8`).

## Cấu trúc thư mục

| Tệp / Thư mục | Vai trò |
| :--- | :--- |
| `index.html` | Giao diện cổng Quản trị / Thu ngân và cổng Sinh viên tra cứu hóa đơn & quét mã VietQR |
| `config.js` | Tệp cấu hình duy nhất cần điền URL `/exec` của Google Apps Script |
| `style.css` | Giao diện chuẩn Responsive (Desktop / Tablet / Điện thoại) |
| `app.js` | Toàn bộ logic nghiệp vụ V5.1, vẽ mã VietQR EMVCo Vector SVG & kết nối API |
| `.nojekyll` | Tệp báo cho GitHub Pages phục vụ tĩnh trực tiếp, bỏ qua Jekyll |
| `_headers` | Cấu hình bảo mật & chống lưu cache cũ khi liên kết thêm Cloudflare Pages |
| `google-apps-script/Code.gs` | Mã nguồn Backend gắn vào Google Sheets (xử lý dữ liệu, gửi Gmail, nhận Webhook `bankopenapi.com`) |
| `google-apps-script/appsscript.json` | Cấu hình múi giờ `Asia/Ho_Chi_Minh` cho Google Apps Script |

## Hướng dẫn cài đặt lên GitHub Pages trong 3 bước

### Bước 1 — Triển khai Backend `Code.gs` trên Google Sheets
1. Mở bảng tính Google Sheets quản lý phí dịch vụ KTX -> vào menu **Tiện ích mở rộng (Extensions)** -> **Apps Script**.
2. Xóa mã mặc định, mở tệp `google-apps-script/Code.gs`, copy toàn bộ nội dung dán vào `Code.gs` và nhấn **Lưu** (không cần tạo tệp `Index.html` trong Apps Script nữa).
3. Bấm **Triển khai (Deploy)** -> **Tùy chọn triển khai mới (New deployment)** -> Chọn biểu tượng bánh răng -> **Ứng dụng web (Web app)**:
   - **Thực thi dưới dạng (Execute as):** `Tôi (Me)`
   - **Ai có quyền truy cập (Who has access):** `Bất kỳ ai (Anyone)` *(Bắt buộc để sinh viên tra cứu mã QR và GitHub Pages gọi được API không bị chặn CORS)*
4. Nhấn **Triển khai**, cấp quyền và sao chép **URL ứng dụng web** (có dạng `https://script.google.com/macros/s/AKfycb.../exec`).

### Bước 2 — Điền URL vào `config.js` và đẩy lên GitHub Pages
1. Mở tệp `config.js`, thay thế dòng `GAS_API_URL` bằng URL `/exec` vừa copy ở Bước 1:
   ```javascript
   window.KTX_CONFIG = {
     GAS_API_URL: 'https://script.google.com/macros/s/AKfycb.../exec',
     REQUEST_TIMEOUT_MS: 45000
   };
   ```
2. Tạo một Repository mới trên GitHub, tải toàn bộ các tệp ở thư mục gốc (`index.html`, `config.js`, `style.css`, `app.js`, `.nojekyll`, `_headers`, `README.md`) lên nhánh `main`.
3. Trên GitHub Repository, vào **Settings** -> **Pages** -> mục **Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` / `/(root)` -> bấm **Save**.
4. Sau khoảng 30–60 giây, GitHub cấp cho bạn đường dẫn chính thức `https://<ten-tai-khoan>.github.io/<ten-repo>/` (hoặc tên miền riêng như `https://dichvu.ktxhcmue.com`).

### Bước 3 — Cấu hình Link Thanh Toán Email & Webhook `bankopenapi.com`
1. Đăng nhập tài khoản Admin trên trang GitHub Pages vừa tạo -> vào tab **5. Cấu hình Giá & Hệ thống**.
2. Tại mục **4. Cấu hình Email Đề Nghị Thanh Toán**: bấm nút **Lấy link Web App hiện tại** để điền link GitHub Pages vào ô **Đường link bấm thanh toán** (khi Admin bấm gửi mail, sinh viên bấm link sẽ mở thẳng trang GitHub Pages hiện sẵn mã VietQR của phiếu đó).
3. Tại mục **6. Tích Hợp BankOpenAPI.com**: nhập API Key (`boa_live_...` hoặc `boa_test_...`), bấm **Lưu cấu hình**, sau đó copy **Webhook URL** (có dạng `https://script.google.com/macros/s/.../exec?source=bankopenapi&webhook_token=...`) dán vào mục Webhooks trên `app.bankopenapi.com` để gạch nợ tự động 24/7.
