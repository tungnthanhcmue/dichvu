/**
 * CẤU HÌNH KẾT NỐI BACKEND GOOGLE APPS SCRIPT (DÀNH CHO GITHUB PAGES / CLOUDFLARE PAGES)
 *
 * HƯỚNG DẪN CÀI ĐẶT NHANH:
 * 1. Mở Google Sheets của bạn -> Tiện ích mở rộng -> Apps Script.
 * 2. Dán toàn bộ nội dung tệp google-apps-script/Code.gs vào Code.gs trên Apps Script và Lưu.
 * 3. Bấm "Triển khai" (Deploy) -> "Tùy chọn triển khai mới" (New deployment) -> Loại: "Ứng dụng web" (Web app):
 *    - Thực thi dưới dạng (Execute as): Tôi (Me)
 *    - Ai có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 * 4. Copy URL Ứng dụng web (kết thúc bằng /exec) dán đè vào GAS_API_URL bên dưới rồi Commit lên GitHub.
 */
window.KTX_CONFIG = {
  GAS_API_URL: 'https://script.google.com/macros/s/THAY_URL_EXEC_CUA_BAN_VAO_DAY/exec',
  REQUEST_TIMEOUT_MS: 45000
};
