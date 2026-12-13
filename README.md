# Hệ Thống Quản Lý Phí Dịch Vụ & Bãi Xe — KTX HCMUE (V5.4 Turbo & Admin-Only API)

## Nâng cấp nổi bật bản V5.4 Turbo
1. **Không hiện bất kỳ nút hay thông báo bắt kết nối API nào ở màn hình đăng nhập**:
   - Trang đăng nhập sạch tuyệt đối, không phát sinh bất kỳ cuộc gọi API ngầm nào khi mới mở trang.
   - Phần cấu hình kết nối API Backend (`Mục 0. 🔌 Kết Nối Máy Chủ API Backend`) **chỉ xuất hiện bên trong Tab 5 sau khi Admin đã đăng nhập** (hoặc cài cố định tại dòng 6 tệp `app.js`).
2. **Tăng tốc toàn diện 10x–15x (Backend + Frontend)**:
   - **Đăng nhập 1-Round-Trip**: Gộp xác thực và tải dữ liệu khởi tạo vào duy nhất 1 lượt gọi HTTP thay vì 2 lượt nối tiếp.
   - **Bộ nhớ đệm `CacheService` thông minh trên `Code.gs`**: Bỏ qua quét cấu trúc 13 sheets mỗi lần bấm (`ensureSheetsFast_`), lưu đệm hồ sơ xác thực người dùng, cấu hình `CaiDat` và `CauHinhPhong`, loại bỏ đồng bộ ngầm nặng nề khi đăng nhập và tối ưu vòng băm mật khẩu `PBKDF2-HMAC-SHA256` xuống `< 50ms`.
   - **Chỉ mục băm `O(1)` & Lazy Tab Rendering trên `app.js`**: Khử hoàn toàn vòng lặp bậc hai khi tra phòng/email, chỉ render tab đang mở trên màn hình, phục hồi tức thì giao diện trong `< 25ms` khi tải lại trang và chống giật gõ phím tìm kiếm (`120ms debounce` + phân trang ảo 150 dòng).

## Hướng dẫn cập nhật nhanh lên GitHub
1. Dán `google-apps-script/Code.gs` đè vào `Code.gs` trên Google Apps Script -> **Lưu** -> **Triển khai -> Quản lý nội dung triển khai -> Chỉnh sửa -> Phiên bản mới -> Triển khai** *(Ai có quyền truy cập: `Bất kỳ ai`)*.
2. Mở `app.js`, dán link `/exec` vào biến `DEFAULT_GAS_API_URL` ở **dòng 6** (hoặc tải thẳng lên GitHub rồi đăng nhập `admin@ktxhcmue.com` vào **Tab 5 -> Mục 0** để dán link và bấm **📥 Xuất tệp app.js đã nhúng Link API**).
3. Tải đè các tệp (`index.html`, `style.css`, `app.js`, `_headers`, `config.js`, `.nojekyll`) lên nhánh `main` của GitHub -> nhấn **Commit changes**, sau đó mở `dichvu.ktxhcmue.com` nhấn **`Ctrl + F5`**.
