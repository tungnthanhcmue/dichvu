/**
 * HỆ THỐNG QUẢN LÝ ĐÓNG TIỀN DỊCH VỤ KÝ TÚC XÁ - HCMUE (V4.5)
 * Tích hợp:
 * - Cấu hình chữ bắt đầu thẻ xe nội trú (T: T001-T399 / S: S001-S999) tự động theo Phòng ở (Sheet CauHinhPhong)
 * - Xe ngoài Loại 1, Loại 2, Loại 3, Loại 4 (Sacombank - 200K/tháng thanh toán chung) dùng chung dải thẻ T401 - T599
 * - 2 loại xe khách học Tiếng Anh: ký hiệu đầu AV (AV001-AV999) và TA (TA001-TA999) — Đơn giá 0đ (không thu phí) và Không hết hạn
 * - DataXe tinh gọn (16 cột): Thống nhất Mã xe & Số thẻ xe làm 1 cột duy nhất (Cột A: SoTheXe), bỏ SĐT & Email khỏi DataXe, có cột NgayHuy
 * - Đồng bộ thường xuyên DS Xe Cũ -> DataXe: Khi DS Xe Cũ bị xóa vẫn giữ nguyên ở DataXe trừ khi Admin thực hiện lệnh Hủy xe (ghi rõ Ngày hủy)
 * - Đồng bộ tự động từ hàng thứ 4 của DataSV -> DataSinhVien (A->A:MSSV, B->B:HoTen, E->C:Phong, C->D:Email, L->E:SĐT, D->F:Khoa, O->I:GhiChu)
 * - Thu tiền sạc điện xe điện theo tháng (SAC_DIEN) & Lập phiếu thu tiền xe hàng loạt (Excel / Xe hết hạn / Xe mới).
 */

const SHEETS = {
  USERS: 'Users',
  DATA_SV_SOURCE: 'DataSV',
  OLD_VEHICLES_SOURCE: 'DS Xe Cũ',
  STUDENTS: 'DataSinhVien',
  ROOMS: 'CauHinhPhong',
  SYNC_META: '_SyncMeta',
  VEHICLES: 'DataXe',
  TRANSACTIONS: 'GiaoDichDichVu',
  PAYMENT_HISTORY: 'LichSuThanhToan',
  WEBHOOK_EVENTS: '_WebhookEvents',
  SECURITY_LOGS: '_SecurityAuditLog',
  SETTINGS: 'CaiDat',
  EMAIL_LOGS: 'LogEmail'
};

const SERVICE_LABELS = {
  XE_NOI_TRU_T: 'Tiền xe nội trú - Thẻ T (Bãi trước)',
  XE_NOI_TRU_S: 'Tiền xe nội trú - Thẻ S (Bãi sau)',
  XE_NOI_TRU_NAM: 'Tiền xe nội trú - Thẻ T (Bãi trước)',
  XE_NOI_TRU_NU: 'Tiền xe nội trú - Thẻ S (Bãi sau)',
  XE_NOI_TRU: 'Tiền xe nội trú',
  SAC_DIEN: 'Tiền sạc xe điện (Theo tháng)',
  XE_NGOAI_1: 'Tiền xe ngoài - Loại 1',
  XE_NGOAI_2: 'Tiền xe ngoài - Loại 2',
  XE_NGOAI_3: 'Tiền xe ngoài - Loại 3',
  XE_NGOAI_4: 'Tiền xe ngoài - Loại 4 (Sacombank)',
  XE_NGOAI: 'Tiền xe ngoài (Loại 1)',
  XE_KHACH_AV: 'Xe khách học Tiếng Anh (AV - Miễn phí)',
  XE_KHACH_TA: 'Xe khách học Tiếng Anh (TA - Miễn phí)',
  TU_LANH: 'Tiền tủ lạnh',
  HS_MOI: 'Hồ sơ sinh viên mới',
  MAY_GIAT: 'Tiền máy giặt',
  XE_LUOT: 'Tiền xe lượt'
};

const VEHICLE_TYPE_LABELS = {
  XE_NOI_TRU_T: 'Xe nội trú - Thẻ T (T001–T399)',
  XE_NOI_TRU_S: 'Xe nội trú - Thẻ S (S001–S999)',
  XE_NOI_TRU_NAM: 'Xe nội trú - Thẻ T (T001–T399)',
  XE_NOI_TRU_NU: 'Xe nội trú - Thẻ S (S001–S999)',
  XE_NGOAI_1: 'Xe ngoài - Loại 1 (T401–T599)',
  XE_NGOAI_2: 'Xe ngoài - Loại 2 (T401–T599)',
  XE_NGOAI_3: 'Xe ngoài - Loại 3 (T401–T599)',
  XE_NGOAI_4: 'Xe ngoài - Loại 4 - Sacombank (T401–T599)',
  XE_KHACH_AV: 'Xe khách Tiếng Anh - AV (Miễn phí • Không hết hạn)',
  XE_KHACH_TA: 'Xe khách Tiếng Anh - TA (Miễn phí • Không hết hạn)'
};

const MODE_LABELS = {
  LE: 'Thu theo lượt / hồ sơ',
  MOT_THANG: 'Thu từng tháng (1 tháng)',
  NHIEU_THANG: 'Thu gộp nhiều tháng',
  HOC_KY: 'Thu theo học kỳ'
};

const PARKING_SERVICE_CODES = [
  'XE_NOI_TRU_T',
  'XE_NOI_TRU_S',
  'XE_NOI_TRU_NAM',
  'XE_NOI_TRU_NU',
  'XE_NOI_TRU',
  'XE_NGOAI_1',
  'XE_NGOAI_2',
  'XE_NGOAI_3',
  'XE_NGOAI_4',
  'XE_NGOAI'
];

function isParkingType_(code) {
  return PARKING_SERVICE_CODES.indexOf(safeStr_(code)) !== -1;
}

function isExternalType_(code) {
  return ['XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4', 'XE_NGOAI'].indexOf(safeStr_(code)) !== -1;
}

function isFreeGuestType_(code) {
  const c = safeStr_(code).toUpperCase();
  return c === 'XE_KHACH_AV' || c === 'XE_KHACH_TA';
}

function normalizeRoomCode_(phong) {
  return String(phong || '').trim().toUpperCase().replace(/\s+/g, '');
}

function resolveNoiTruCategoryByRoom_(phong, roomPrefixMap, defaultPrefix) {
  const normP = normalizeRoomCode_(phong);
  const map = roomPrefixMap || {};
  const defP = String(defaultPrefix || 'T').trim().toUpperCase();
  const letter = (normP && map[normP]) ? map[normP] : defP;
  return letter === 'S' ? 'XE_NOI_TRU_S' : 'XE_NOI_TRU_T';
}

function normalizeVehicleCategory_(rawType, soTheXe, phong, roomPrefixMap, defaultPrefix) {
  const t = safeStr_(rawType).toUpperCase();
  const card = normalizeCardCode_(soTheXe);

  if (t === 'XE_KHACH_AV' || t === 'AV') return 'XE_KHACH_AV';
  if (t === 'XE_KHACH_TA' || t === 'TA') return 'XE_KHACH_TA';

  if (card) {
    if (/^AV\d+$/i.test(card)) return 'XE_KHACH_AV';
    if (/^TA\d+$/i.test(card)) return 'XE_KHACH_TA';
  }

  if (t === 'XE_NOI_TRU_T' || t === 'XE_NOI_TRU_NAM' || t === 'T' || t === 'NAM') return 'XE_NOI_TRU_T';
  if (t === 'XE_NOI_TRU_S' || t === 'XE_NOI_TRU_NU' || t === 'S' || t === 'NU') return 'XE_NOI_TRU_S';
  if (t === 'XE_NGOAI_1' || t === 'NGOAI1' || t === 'XE_NGOAI') return 'XE_NGOAI_1';
  if (t === 'XE_NGOAI_2' || t === 'NGOAI2') return 'XE_NGOAI_2';
  if (t === 'XE_NGOAI_3' || t === 'NGOAI3') return 'XE_NGOAI_3';
  if (t === 'XE_NGOAI_4' || t === 'NGOAI4' || t.indexOf('SACOMBANK') !== -1 || t.indexOf('LOAI 4') !== -1 || t.indexOf('LOẠI 4') !== -1) return 'XE_NGOAI_4';
  if (safeStr_(phong).toUpperCase().indexOf('SACOMBANK') !== -1) return 'XE_NGOAI_4';

  if (card) {
    if (/^S\d+$/i.test(card)) return 'XE_NOI_TRU_S';
    const mT = card.match(/^T(\d+)$/i);
    if (mT) {
      const n = parseInt(mT[1], 10);
      if (n >= 401 && n <= 599) return 'XE_NGOAI_1';
      return 'XE_NOI_TRU_T';
    }
  }
  return resolveNoiTruCategoryByRoom_(phong, roomPrefixMap, defaultPrefix);
}

/* ================= TRIGGERS TỰ ĐỘNG ĐỒNG BỘ THƯỜNG XUYÊN ================= */

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('🏢 KTX HCMUE')
      .addItem('🔄 Đồng bộ DataSV & DS Xe Cũ ngay', 'runManualSyncAll')
      .addItem('🚗 Chỉ đồng bộ DS Xe Cũ -> DataXe', 'runManualSyncDsXeCu')
      .addItem('👨‍🎓 Chỉ đồng bộ DataSV -> DataSinhVien', 'runManualSyncDataSV')
      .addItem('⏰ Bật tự động đồng bộ thường xuyên (10 phút/lần)', 'installAutoSyncTrigger')
      .addSeparator()
      .addItem('🔓 Xóa khóa tạm đăng nhập (Mở khóa Brute-force)', 'adminClearAllLoginLocksMenu')
      .addToUi();
  } catch (e) {}
}

function adminClearAllLoginLocksMenu() {
  ensureSheets_();
  const props = PropertiesService.getScriptProperties();
  props.setProperty('KTX_LOCK_EPOCH', String(Date.now()));
  const msg = 'Đã mở khóa toàn bộ các tài khoản/IP bị tạm khóa do nhập sai mật khẩu quá số lần quy định.';
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) {}
  return msg;
}

function onEdit(e) {
  try {
    if (!e || !e.range) return;
    const ss = e.source || SpreadsheetApp.getActiveSpreadsheet();
    const shNameNorm = stripVnAccents_(e.range.getSheet().getName()).replace(/\s+/g, '');
    if (shNameNorm === 'datasv') {
      syncFromDataSV_(ss, { silent: true });
    } else if (shNameNorm === 'dsxecu') {
      syncFromDsXeCu_(ss, { silent: true });
    }
  } catch (err) {}
}

function scheduledSyncDataSV() {
  ensureSheets_();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  try { syncFromDataSV_(ss, { silent: true }); } catch (e) {}
  try { syncFromDsXeCu_(ss, { silent: true }); } catch (e) {}
  try {
    const c = CacheService.getScriptCache();
    if (!c.get('BOA_AUTO_POLL_25S')) {
      c.put('BOA_AUTO_POLL_25S', '1', 25);
      syncBankOpenApiPaymentsInternal_(ss, { silent: true });
    }
  } catch (e) {}
}

function runManualSyncAll() {
  ensureSheets_();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const repSv = syncFromDataSV_(ss, { silent: false });
  const repXe = syncFromDsXeCu_(ss, { silent: false });
  const msg = repSv.summaryText + '\n' + repXe.summaryText;
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) {}
  return msg;
}

function runManualSyncDataSV() {
  ensureSheets_();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rep = syncFromDataSV_(ss, { silent: false });
  try { SpreadsheetApp.getUi().alert(rep.summaryText); } catch (e) {}
  return rep.summaryText;
}

function runManualSyncDsXeCu() {
  ensureSheets_();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const rep = syncFromDsXeCu_(ss, { silent: false });
  try { SpreadsheetApp.getUi().alert(rep.summaryText); } catch (e) {}
  return rep.summaryText;
}

function installAutoSyncTrigger() {
  const res = installAutoSyncTrigger_();
  try { SpreadsheetApp.getUi().alert(res.message); } catch (e) {}
  return res.message;
}

function doGet(e) {
  ensureSheets_();
  const p = (e && e.parameter) ? e.parameter : {};
  const params = {
    pay: safeStr_(p.pay || p.maGD).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40),
    mssv: safeStr_(p.mssv || p.q).replace(/[^A-Za-z0-9._-]/g, '').slice(0, 40)
  };

  // Chuyển hướng an toàn nếu sinh viên bấm đường link email cũ trỏ về /exec?pay=... sang cổng chính thức (VD: https://dichvu.ktxhcmue.com)
  const settings = getSettingsMap_(SpreadsheetApp.getActiveSpreadsheet());
  const configuredPortal = safeStr_(settings.LINK_THANH_TOAN);
  if ((params.pay || params.mssv) && /^https:\/\/[a-zA-Z0-9.-]+(\/.*)?$/.test(configuredPortal) && configuredPortal.indexOf('script.google.com') === -1) {
    const sep = configuredPortal.indexOf('?') === -1 ? '?' : '&';
    const targetUrl = configuredPortal + sep +
      (params.pay ? 'pay=' + encodeURIComponent(params.pay) : '') +
      (params.pay && params.mssv ? '&' : '') +
      (params.mssv ? 'mssv=' + encodeURIComponent(params.mssv) : '');
    const safeHref = targetUrl.replace(/"/g, '&quot;');
    return HtmlService.createHtmlOutput(
      '<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8">' +
      '<meta http-equiv="refresh" content="0;url=' + safeHref + '">' +
      '<title>Chuyển hướng an toàn...</title></head><body style="font-family:sans-serif;padding:24px;text-align:center;">' +
      '<p>Đang chuyển hướng sang cổng chính thức... <a href="' + safeHref + '">Bấm vào đây</a>.</p></body></html>'
    ).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DENY);
  }

  // Không tiết lộ bất kỳ thông tin phiên bản / cấu trúc nội bộ nào khi truy cập trực tiếp bằng trình duyệt
  return ContentService.createTextOutput(JSON.stringify({
    ok: false,
    code: 'DIRECT_ACCESS_FORBIDDEN',
    message: 'Truy cập trực tiếp bị từ chối. Hệ thống chỉ chấp nhận kết nối nội bộ đã ký xác thực từ Cloudflare Security Gateway.'
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const rawBody = (e && e.postData && e.postData.contents) ? String(e.postData.contents) : '';
    if (!rawBody || rawBody.length > 300000) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, code: 'PAYLOAD_REJECTED', message: 'Yêu cầu không hợp lệ hoặc vượt giới hạn dung lượng.' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    const req = JSON.parse(rawBody);
    assertNoDangerousKeys_(req, 0);
    const urlParams = (e && e.parameter) ? e.parameter : {};

    // 1. Luồng Webhook BankOpenAPI.com (Xác thực Fail-Closed bằng webhook_token hằng thời gian + đối chiếu Server-to-Server)
    if (
      urlParams.source === 'bankopenapi' ||
      (req && req.type && (
        String(req.type).indexOf('payment_request.') === 0 ||
        String(req.type).indexOf('transaction.') === 0 ||
        req.type === 'webhook.test'
      ))
    ) {
      ensureSheetsFast_();
      const whRes = handleBankOpenApiWebhook_(rawBody, req, urlParams);
      return ContentService.createTextOutput(JSON.stringify(whRes))
        .setMimeType(ContentService.MimeType.JSON);
    }

    // 2. Xử lý JSON-RPC siêu tốc từ app.js (Bỏ qua quét lại 13 sheets mỗi request nhờ cờ CacheService 6 giờ)
    ensureSheetsFast_();
    const clientTag = safeStr_(req && req.clientTag).slice(0, 64) || 'web-app';
    const res = callApiInternal_(req, { clientIp: clientTag, origin: '' });
    return ContentService.createTextOutput(JSON.stringify(res))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, message: 'Yêu cầu bị từ chối hoặc dữ liệu không hợp lệ.' }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function setupDatabase() {
  ensureSheets_();
  const sec = ensureGatewaySecretAndTokens_();
  return 'Đã nâng cấp Zero-Trust V5.2: Mã hóa mật khẩu PBKDF2-SHA256, khóa cổng Cloudflare HMAC Gateway (GATEWAY_SECRET đã sẵn sàng), chống Brute-force/Formula Injection & Fail-Closed Webhook!';
}

// Hàm nội bộ cho phép google.script.run (nếu chạy nội bộ trong Google Workspace)
function callApi(req) {
  ensureSheetsFast_();
  assertNoDangerousKeys_(req, 0);
  return callApiInternal_(req, { viaGateway: false, clientIp: 'gas-internal', origin: 'script.google.com' });
}

function callApiInternal_(req, reqCtx) {
  try {
    const ctx = reqCtx || { clientIp: 'unknown', origin: '' };
    const action = req && req.action ? String(req.action).trim() : '';
    const payload = (req && req.payload && typeof req.payload === 'object') ? req.payload : {};

    if (action === 'loginPassword') return loginPassword_(payload, ctx);
    if (action === 'requestOtp') return requestOtp_(payload, ctx);
    if (action === 'verifyOtp') return verifyOtp_(payload, ctx);

    // Các API công khai phục vụ Sinh viên tra cứu hóa đơn chưa thanh toán & lấy mã VietQR (Có Rate-Limit theo IP & che giấu PII)
    if (action === 'publicLookupInvoices') return publicLookupInvoices_(payload, ctx);
    if (action === 'publicGetInvoiceQr') return publicGetInvoiceQr_(payload, ctx);
    if (action === 'publicCheckInvoicePaid') return publicCheckInvoicePaid_(payload, ctx);

    const authUser = authenticateToken_(req && req.token);
    if (!authUser) {
      return { ok: false, code: 'UNAUTHORIZED', message: 'Phiên đăng nhập hết hạn hoặc đã bị thu hồi. Vui lòng đăng nhập lại.' };
    }

    if (action === 'logoutSession') {
      return logoutSession_(req && req.token, authUser, ctx);
    }
    if (action === 'changeMyPassword') {
      return changeMyPassword_(authUser, payload, ctx);
    }

    switch (action) {
      case 'getInitialData':
        return getInitialData_(authUser);
      case 'createTransaction':
        requireRoles_(authUser, ['admin', 'ke_toan', 'chuyen_vien', 'nguoi_thanh_toan', 'nhan_vien']);
        return createTransaction_(authUser, payload);
      case 'createBatchTransactions':
        requireRoles_(authUser, ['admin', 'ke_toan', 'chuyen_vien', 'nguoi_thanh_toan', 'nhan_vien']);
        return createBatchTransactions_(authUser, payload);
      case 'confirmTransactionsPayment':
        return confirmTransactionsPayment_(authUser, payload);
      case 'sendPaymentRequestEmails':
        requireRoles_(authUser, ['admin']);
        return sendPaymentRequestEmails_(authUser, payload);
      case 'syncBankOpenApiPayments':
        requireRoles_(authUser, ['admin', 'ke_toan', 'nguoi_thanh_toan']);
        return syncBankOpenApiPaymentsAction_(authUser, payload);
      case 'testBankOpenApiConnection':
        requireRoles_(authUser, ['admin']);
        return testBankOpenApiConnection_(authUser, payload);
      case 'simulateBankOpenApiSandboxPay':
        requireRoles_(authUser, ['admin']);
        return simulateBankOpenApiSandboxPay_(authUser, payload);
      case 'deleteTransaction':
        requireRoles_(authUser, ['admin', 'ke_toan']);
        return deleteTransaction_(authUser, payload);
      case 'syncFromDataSV':
        requireRoles_(authUser, ['admin', 'ke_toan', 'chuyen_vien']);
        return syncFromDataSVAction_(authUser, payload);
      case 'syncFromDsXeCu':
        requireRoles_(authUser, ['admin', 'ke_toan', 'chuyen_vien']);
        return syncFromDsXeCuAction_(authUser, payload);
      case 'installAutoSyncTrigger':
        requireRoles_(authUser, ['admin']);
        return installAutoSyncTrigger_();
      case 'saveStudent':
        requireRoles_(authUser, ['admin', 'ke_toan', 'chuyen_vien']);
        return saveStudent_(authUser, payload);
      case 'deleteStudent':
        requireRoles_(authUser, ['admin', 'ke_toan']);
        return deleteStudent_(authUser, payload);
      case 'saveRoomConfig':
        requireRoles_(authUser, ['admin', 'ke_toan', 'chuyen_vien']);
        return saveRoomConfig_(authUser, payload);
      case 'saveBatchRoomConfigs':
        requireRoles_(authUser, ['admin', 'ke_toan', 'chuyen_vien']);
        return saveBatchRoomConfigs_(authUser, payload);
      case 'deleteRoomConfig':
        requireRoles_(authUser, ['admin', 'ke_toan']);
        return deleteRoomConfig_(authUser, payload);
      case 'saveVehicle':
        requireRoles_(authUser, ['admin', 'ke_toan', 'chuyen_vien']);
        return saveVehicle_(authUser, payload);
      case 'cancelVehicle':
        requireRoles_(authUser, ['admin']);
        return cancelVehicle_(authUser, payload);
      case 'restoreVehicle':
        requireRoles_(authUser, ['admin']);
        return restoreVehicle_(authUser, payload);
      case 'deleteVehicle':
        requireRoles_(authUser, ['admin']);
        return deleteVehicle_(authUser, payload);
      case 'sendParkingReminders':
        requireRoles_(authUser, ['admin', 'ke_toan', 'chuyen_vien']);
        return sendParkingReminders_(authUser, payload);
      case 'saveSettings':
        requireRoles_(authUser, ['admin']);
        return saveSettings_(authUser, payload, ctx);
      case 'saveUser':
        requireRoles_(authUser, ['admin']);
        return saveUser_(authUser, payload, ctx);
      case 'deleteUser':
        requireRoles_(authUser, ['admin']);
        return deleteUser_(authUser, payload, ctx);
      case 'rotateSessionSecret':
        requireRoles_(authUser, ['admin']);
        return rotateSessionSecret_(authUser, ctx);
      case 'unlockLoginLocks':
        requireRoles_(authUser, ['admin']);
        return unlockLoginLocksAction_(authUser, ctx);
      case 'getSyncSourcePreviews':
        requireRoles_(authUser, ['admin', 'ke_toan', 'chuyen_vien']);
        return getSyncSourcePreviewsAction_(authUser, payload);
      case 'adminPing':
        requireRoles_(authUser, ['admin']);
        return { ok: true, version: 'V5.4-Turbo', serverTime: formatNow_() };
      default:
        return { ok: false, message: 'Hành động không được phép.' };
    }
  } catch (err) {
    return { ok: false, message: err.message || 'Lỗi xử lý yêu cầu.' };
  }
}

/* ================= KHỞI TẠO & TỰ ĐỘNG NÂNG CẤP CẤU TRÚC SHEETS (KHÔNG MẤT DỮ LIỆU) ================= */

const DATA_XE_HEADERS = [
  'SoTheXe',        // 0  (Cột A) <- Đồng bộ từ cột F của DS Xe Cũ
  'PhanLoaiXe',     // 1  (Cột B) <- Tự nhận diện theo Số thẻ xe / Phòng
  'MSSV',           // 2  (Cột C) <- Đồng bộ từ cột E của DS Xe Cũ
  'HoTen',          // 3  (Cột D) <- Đồng bộ từ cột B của DS Xe Cũ
  'Phong',          // 4  (Cột E) <- Đồng bộ từ cột A của DS Xe Cũ (ai không có bỏ trống)
  'BienSoXe',       // 5  (Cột F) <- Đồng bộ từ cột G của DS Xe Cũ
  'TenXe',          // 6  (Cột G) <- Đồng bộ từ cột H của DS Xe Cũ
  'MucPhiThang',    // 7  (Cột H) <- Lấy theo đơn giá cấu hình
  'ThuDenNgay',     // 8  (Cột I) <- Để Admin điền tay (hoặc tự cập nhật khi lập phiếu thu)
  'LanNhacCuoi',    // 9  (Cột J)
  'TrangThaiXe',    // 10 (Cột K) - DANG_GUI / DA_HUY
  'NgayHuy',        // 11 (Cột L) - Note lại ngày Admin hủy xe
  'GhiChu',         // 12 (Cột M) <- Để Admin điền tay
  'LaXeDien',       // 13 (Cột N)
  'MucPhiSacThang', // 14 (Cột O)
  'SacDenNgay',     // 15 (Cột P)
  'NgayDangKy'      // 16 (Cột Q) <- Bổ sung mới: Đồng bộ từ cột M của DS Xe Cũ
];

const SCHEMA_CACHE_KEY_ = 'KTX_SCHEMA_READY_V54';
const SETTINGS_CACHE_KEY_ = 'KTX_SETTINGS_MAP_V54';
const ROOMS_CACHE_KEY_ = 'KTX_ROOMS_LIST_V54';

function ensureSheetsFast_() {
  const cache = CacheService.getScriptCache();
  if (cache.get(SCHEMA_CACHE_KEY_) === '1') return;
  ensureSheets_();
  try { cache.put(SCHEMA_CACHE_KEY_, '1', 21600); } catch (e) {}
}

function invalidateSettingsCache_() {
  try { CacheService.getScriptCache().remove(SETTINGS_CACHE_KEY_); } catch (e) {}
}

function invalidateRoomsCache_() {
  try { CacheService.getScriptCache().remove(ROOMS_CACHE_KEY_); } catch (e) {}
}

function invalidateUserCache_(email) {
  if (!email) return;
  try {
    const k = 'KTX_USR_V54_' + sha256Hex_(String(email).trim().toLowerCase()).slice(0, 28);
    CacheService.getScriptCache().remove(k);
  } catch (e) {}
}

function ensureSheets_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // 1. Users
  let shUsers = ss.getSheetByName(SHEETS.USERS);
  if (!shUsers) {
    shUsers = ss.insertSheet(SHEETS.USERS);
    shUsers.appendRow(['Email', 'HoTen', 'VaiTro', 'MatKhau', 'TrangThai', 'NgayTao']);
    shUsers.getRange('A1:F1').setFontWeight('bold').setBackground('#dbeafe');
    shUsers.getRange('A:F').setNumberFormat('@');

    const now = formatNow_();
    let ownerEmail = '';
    try { ownerEmail = (Session.getActiveUser().getEmail() || '').trim().toLowerCase(); } catch (e) {}
    if (ownerEmail) {
      shUsers.appendRow([ownerEmail, 'Quản trị viên KTX', 'admin', '123456', 'HOAT_DONG', now]);
    }
    shUsers.appendRow(['admin@ktxhcmue.com', 'Admin Hệ Thống', 'admin', '123456', 'HOAT_DONG', now]);
    shUsers.appendRow(['ketoan@ktxhcmue.com', 'Kế Toán KTX', 'ke_toan', '123456', 'HOAT_DONG', now]);
    shUsers.appendRow(['chuyenvien@ktxhcmue.com', 'Chuyên Viên QLSV', 'chuyen_vien', '123456', 'HOAT_DONG', now]);
    shUsers.appendRow(['nhanvien@ktxhcmue.com', 'Nhân Viên Dịch Vụ', 'nhan_vien', '123456', 'HOAT_DONG', now]);
  }

  // 2. CaiDat
  let shSet = ss.getSheetByName(SHEETS.SETTINGS);
  const existingMapBefore = shSet ? getSettingsMap_(ss) : {};
  const legacyXeNgoaiPrice = existingMapBefore.GIA_XE_NGOAI || '150000';

  const defaultSettings = [
    ['GIA_HS_MOI', '100000'],
    ['GIA_MAY_GIAT', '15000'],
    ['GIA_TU_LANH', '120000'],
    ['GIA_XE_NOI_TRU', '90000'],
    ['GIA_SAC_DIEN', '100000'],
    ['GIA_XE_LUOT', '5000'],
    ['GIA_XE_NGOAI_1', legacyXeNgoaiPrice],
    ['GIA_XE_NGOAI_2', '200000'],
    ['GIA_XE_NGOAI_3', '250000'],
    ['GIA_XE_NGOAI_4', '200000'],
    ['GIA_XE_NGOAI', legacyXeNgoaiPrice],
    ['PHONG_MAC_DINH_THE', 'T'],
    ['THE_NAM_TIEN_TO', 'T'],
    ['THE_NAM_TU', '1'],
    ['THE_NAM_DEN', '399'],
    ['THE_NU_TIEN_TO', 'S'],
    ['THE_NU_TU', '1'],
    ['THE_NU_DEN', '999'],
    ['THE_NGOAI_TIEN_TO', 'T'],
    ['THE_NGOAI_TU', '401'],
    ['THE_NGOAI_DEN', '599'],
    ['THE_AV_TIEN_TO', 'AV'],
    ['THE_AV_TU', '1'],
    ['THE_AV_DEN', '999'],
    ['THE_TA_TIEN_TO', 'TA'],
    ['THE_TA_TU', '1'],
    ['THE_TA_DEN', '999'],
    ['HK1_TEN', 'Học kỳ 1 (2026-2027)'],
    ['HK1_TU_NGAY', '01/09/2026'],
    ['HK1_DEN_NGAY', '31/01/2027'],
    ['HK1_SO_THANG', '5'],
    ['HK2_TEN', 'Học kỳ 2 (2026-2027)'],
    ['HK2_TU_NGAY', '01/02/2027'],
    ['HK2_DEN_NGAY', '30/06/2027'],
    ['HK2_SO_THANG', '5'],
    ['HKHE_TEN', 'Học kỳ Hè (2027)'],
    ['HKHE_TU_NGAY', '01/07/2027'],
    ['HKHE_DEN_NGAY', '31/08/2027'],
    ['HKHE_SO_THANG', '2'],
    ['TIEU_DE_MAIL_XE', '[KTX HCMUE] Nhắc nhở gia hạn phí xe / sạc điện - Thẻ {{SO_THE_XE}} ({{BIEN_SO}})'],
    ['NOI_DUNG_MAIL_XE',
      'Xin chào {{HO_TEN}},\n\n' +
      'Ban Quản lý Ký túc xá Trường Đại học Sư phạm TP.HCM thông báo:\n' +
      'Phương tiện có Số thẻ xe: {{SO_THE_XE}} - Biển số: {{BIEN_SO}} ({{LOAI_XE}} - Phòng {{PHONG}}) có hạn đóng phí {{HANG_MUC_NHAC}} gần nhất đến ngày: {{THU_DEN_NGAY}} (Hiện đã quá hạn / chưa đóng kỳ mới).\n' +
      'Đơn giá theo tháng: {{SO_TIEN}} VNĐ/tháng.\n\n' +
      'Vui lòng liên hệ Tổ Tài chính - Dịch vụ KTX để hoàn tất gia hạn.\n' +
      'Trân trọng,\nBan Quản lý Ký túc xá HCMUE.'
    ],
    ['LINK_THANH_TOAN', ''],
    ['TIEU_DE_MAIL_THANH_TOAN', '[KTX HCMUE] Đề nghị thanh toán phí dịch vụ - Phiếu {{MA_PHIEU}} ({{DICH_VU}})'],
    ['NOI_DUNG_MAIL_THANH_TOAN',
      'Xin chào {{HO_TEN}} (MSSV: {{MSSV}} - Phòng: {{PHONG}}),\n\n' +
      'Ban Quản lý Ký túc xá Trường Đại học Sư phạm TP.HCM gửi đề nghị thanh toán hóa đơn dịch vụ:\n' +
      '• Mã phiếu thu: {{MA_PHIEU}}\n' +
      '• Dịch vụ: {{DICH_VU}} ({{SO_THE_XE}} - {{BIEN_SO}})\n' +
      '• Kỳ thu: {{KY_MO_TA}} (Hạn mới sau thanh toán: {{HAN_MOI}})\n' +
      '• Số tiền cần thanh toán: {{SO_TIEN}} VNĐ\n\n' +
      'Vui lòng bấm vào đường link thanh toán dưới đây để xem mã VietQR và hoàn tất chuyển khoản (hệ thống tự động gạch nợ ngay khi nhận đủ tiền):\n' +
      '{{LINK_THANH_TOAN}}\n\n' +
      'Trân trọng,\nBan Quản lý Ký túc xá HCMUE.'
    ],
    ['QUYEN_BAM_THANH_TOAN', 'admin,ke_toan,nguoi_thanh_toan'],
    ['DS_USER_BAM_THANH_TOAN', ''],
    ['BANKOPENAPI_ENABLED', 'KHONG'],
    ['BANKOPENAPI_BASE_URL', 'https://app.bankopenapi.com/api/v1'],
    ['BANKOPENAPI_BANK_ACCOUNT_ID', ''],
    ['NGAN_HANG_BIN', '970403'],
    ['NGAN_HANG_TEN', 'Sacombank'],
    ['NGAN_HANG_STK', '060123456789'],
    ['NGAN_HANG_CHU_TK', 'KY TUC XA DH SU PHAM TPHCM'],
    ['BAT_KHOA_CONG_GATEWAY', 'CO'],
    ['ALLOWED_ORIGINS', 'https://dichvu.ktxhcmue.com']
  ];

  if (!shSet) {
    shSet = ss.insertSheet(SHEETS.SETTINGS);
    shSet.appendRow(['Khoa', 'GiaTri']);
    shSet.getRange('A1:B1').setFontWeight('bold').setBackground('#dbeafe');
    shSet.getRange('A:B').setNumberFormat('@');
    shSet.getRange(2, 1, defaultSettings.length, 2).setValues(defaultSettings);
  } else {
    const existingMap = getSettingsMap_(ss);
    defaultSettings.forEach(([k, v]) => {
      if (!Object.prototype.hasOwnProperty.call(existingMap, k)) {
        shSet.appendRow([k, v]);
      }
    });
  }

  // 2B. Sheet nguồn DataSV (Dữ liệu bắt đầu từ HÀNG THỨ 4; A=Mã NV/MSSV, B=Họ tên, C=Email, D=Khoa, E=Phòng, L=SĐT, O=Ghi chú)
  let shSourceSv = getDataSvSheet_(ss);
  if (!shSourceSv) {
    shSourceSv = ss.insertSheet(SHEETS.DATA_SV_SOURCE);
    shSourceSv.getRange('A:O').setNumberFormat('@');
    shSourceSv.appendRow(['DANH SÁCH SINH VIÊN NỘI TRÚ KÝ TÚC XÁ HCMUE', '', '', '', '', '', '', '', '', '', '', '', '', '', '']);
    shSourceSv.appendRow(['Dữ liệu gốc đồng bộ từ hàng thứ 4 sang DataSinhVien', '', '', '', '', '', '', '', '', '', '', '', '', '', '']);
    shSourceSv.appendRow(['Mã NV', 'Họ và tên', 'Email', 'Khoa', 'Phòng', 'Giới tính', '', '', '', '', '', 'SĐT', '', '', 'Ghi chú']);
    shSourceSv.getRange('A3:O3').setFontWeight('bold').setBackground('#dcfce7');
    shSourceSv.appendRow(['49.01.104.001', 'Nguyễn Văn Minh', '4901104001@student.hcmue.edu.vn', 'CNTT', 'A302', 'Nam', '', '', '', '', '', '0901234567', '', '', '']);
    shSourceSv.appendRow(['49.01.601.025', 'Lê Hoàng Ngọc Trâm', '4901601025@student.hcmue.edu.vn', 'Ngữ Văn', 'A002', 'Nữ', '', '', '', '', '', '0908889999', '', '', 'Phòng A002 cấu hình thẻ S']);
    shSourceSv.appendRow(['49.01.104.099', 'Trần Quốc Tuấn', '4901104099@student.hcmue.edu.vn', 'CNTT', 'A202', 'Nam', '', '', '', '', '', '0905556677', '', '', 'Phòng A202 cấu hình thẻ T']);
    shSourceSv.appendRow(['50.01.101.088', 'Phạm Quốc Bảo', '5001101088@student.hcmue.edu.vn', 'Toán - Tin', 'A410', 'Nam', '', '', '', '', '', '0933445566', '', '', 'Tân sinh viên']);
  }

  ensureSyncMetaSheet_(ss);

  // 3. DataSinhVien (10 cột)
  let shSv = getStudentSheet_(ss);
  if (!shSv) {
    shSv = ss.insertSheet(SHEETS.STUDENTS);
    shSv.appendRow(['MSSV', 'HoTen', 'Phong', 'Email', 'SoDienThoai', 'Khoa', 'HanTuLanh', 'TrangThaiO', 'GhiChu', 'GioiTinh']);
    shSv.getRange('A1:J1').setFontWeight('bold').setBackground('#dbeafe');
    shSv.getRange('A:J').setNumberFormat('@');

    shSv.appendRow(['49.01.104.001', 'Nguyễn Văn Minh', 'A302', '4901104001@student.hcmue.edu.vn', '0901234567', 'CNTT', '30/11/2026', 'DANG_O', '', 'NAM']);
    shSv.appendRow(['49.01.601.025', 'Lê Hoàng Ngọc Trâm', 'A002', '4901601025@student.hcmue.edu.vn', '0908889999', 'Ngữ Văn', '31/01/2027', 'DANG_O', 'Phòng A002 cài chữ S', 'NU']);
    shSv.appendRow(['49.01.104.099', 'Trần Quốc Tuấn', 'A202', '4901104099@student.hcmue.edu.vn', '0905556677', 'CNTT', '', 'DANG_O', 'Phòng A202 cài chữ T', 'NAM']);
    shSv.appendRow(['50.01.101.088', 'Phạm Quốc Bảo', 'A410', '5001101088@student.hcmue.edu.vn', '0933445566', 'Toán - Tin', '', 'DANG_O', 'Tân sinh viên', 'NAM']);
  } else {
    const colJHeader = safeStr_(shSv.getRange(1, 10).getValue());
    if (colJHeader !== 'GioiTinh') {
      shSv.getRange(1, 10).setValue('GioiTinh').setFontWeight('bold').setBackground('#dbeafe');
      shSv.getRange('J:J').setNumberFormat('@');
    }
  }

  try { syncFromDataSV_(ss, { silent: true }); } catch (syncErr) {}

  // 3B. Sheet CauHinhPhong (Cài đặt chữ bắt đầu thẻ xe T hoặc S theo từng Phòng: VD A002 -> S, A202 -> T)
  let shRooms = ss.getSheetByName(SHEETS.ROOMS);
  if (!shRooms) {
    shRooms = ss.insertSheet(SHEETS.ROOMS);
    shRooms.appendRow(['Phong', 'KyHieuThe', 'GhiChu', 'CapNhatCuoi']);
    shRooms.getRange('A1:D1').setFontWeight('bold').setBackground('#dbeafe');
    shRooms.getRange('A:D').setNumberFormat('@');

    const nowR = formatNow_();
    const seedRooms = [
      ['A002', 'S', 'Phòng cấu hình thẻ chữ S (Bãi sau S001-S999)', nowR],
      ['A202', 'T', 'Phòng cấu hình thẻ chữ T (Bãi trước T001-T399)', nowR],
      ['A302', 'T', 'Bãi trước thẻ T', nowR],
      ['A410', 'T', 'Bãi trước thẻ T', nowR],
      ['B205', 'S', 'Bãi sau thẻ S', nowR],
      ['B310', 'S', 'Bãi sau thẻ S', nowR]
    ];
    const seededMap = {};
    seedRooms.forEach(r => { seededMap[r[0]] = true; });

    const svRowsForRooms = shSv.getDataRange().getValues();
    for (let i = 1; i < svRowsForRooms.length; i++) {
      const ph = normalizeRoomCode_(svRowsForRooms[i][2]);
      if (ph && !seededMap[ph]) {
        seededMap[ph] = true;
        const letter = ph.indexOf('B') === 0 ? 'S' : 'T';
        seedRooms.push([ph, letter, 'Tự động trích xuất từ DataSinhVien', nowR]);
      }
    }
    if (seedRooms.length > 0) {
      shRooms.getRange(2, 1, seedRooms.length, 4).setValues(seedRooms);
    }
  }

  const roomPrefixMap = getRoomPrefixMap_(ss);
  const settingsNow = getSettingsMap_(ss);
  const defRoomPrefix = settingsNow.PHONG_MAC_DINH_THE || 'T';
  const svRoomMap = {};
  const svRows = shSv.getDataRange().getValues();
  for (let i = 1; i < svRows.length; i++) {
    const mKey = safeStr_(svRows[i][0]).toLowerCase();
    if (mKey) svRoomMap[mKey] = safeStr_(svRows[i][2]);
  }

  // 4. DataXe (17 cột chuẩn V4.6: Cột A = SoTheXe duy nhất, BỎ Email & SĐT, I & M để Admin điền tay, Cột Q = NgayDangKy)
  let shVeh = ss.getSheetByName(SHEETS.VEHICLES);
  if (!shVeh) {
    shVeh = ss.insertSheet(SHEETS.VEHICLES);
    shVeh.appendRow(DATA_XE_HEADERS);
    shVeh.getRange('A1:Q1').setFontWeight('bold').setBackground('#dbeafe');
    formatDataXeColumns_(shVeh);

    shVeh.appendRow([
      'T001', 'XE_NOI_TRU_T', '49.01.104.001', 'Nguyễn Văn Minh', 'A302',
      '59-X3 123.45', 'Honda Vision Trắng', 90000, '30/11/2026', '',
      'DANG_GUI', '', '', 'KHONG', 0, '', '01/09/2026'
    ]);
    shVeh.appendRow([
      'S001', 'XE_NOI_TRU_S', '49.01.601.025', 'Lê Hoàng Ngọc Trâm', 'A002',
      '59-MĐ1 888.68', 'VinFast Feliz S Xanh', 90000, '31/01/2027', '',
      'DANG_GUI', '', '', 'CO', 100000, '30/11/2026', '05/09/2026'
    ]);
    shVeh.appendRow([
      'T401', 'XE_NGOAI_1', '', 'Trần Thị Thu Hà', '',
      '59-G2 678.90', 'Yamaha Sirius Đỏ', 150000, '05/12/2026', '',
      'DANG_GUI', '', '', 'KHONG', 0, '', '10/09/2026'
    ]);
    shVeh.appendRow([
      'AV001', 'XE_KHACH_AV', '', 'Nguyễn Quốc Huy', '',
      '59-P1 334.45', 'Honda AirBlade Đen', 0, '', '',
      'DANG_GUI', '', '', 'KHONG', 0, '', '15/10/2026'
    ]);
    shVeh.appendRow([
      'TA001', 'XE_KHACH_TA', '', 'Phạm Minh Thư', '',
      '59-F1 778.89', 'Yamaha Grande Trắng', 0, '', '',
      'DANG_GUI', '', '', 'KHONG', 0, '', '20/10/2026'
    ]);
  } else {
    migrateDataXeSchemaIfNeeded_(shVeh, roomPrefixMap, defRoomPrefix, svRoomMap);
  }

  // 4B. Sheet nguồn DS Xe Cũ (Cột A->E:Phòng, B->D:Họ tên, E->C:MSSV, F->A:Số thẻ, G->F:Biển số, H->G:Tên xe, M->Q:Ngày đăng ký)
  let shOldVeh = getDsXeCuSheet_(ss);
  if (!shOldVeh) {
    shOldVeh = ss.insertSheet(SHEETS.OLD_VEHICLES_SOURCE);
    shOldVeh.getRange('A:M').setNumberFormat('@');
    shOldVeh.appendRow(['Phòng', 'Họ và tên', 'Cột C', 'Cột D', 'MSSV', 'Số thẻ xe', 'Biển số xe', 'Tên xe', 'Cột I', 'Cột J', 'Cột K', 'Cột L', 'Ngày đăng ký']);
    shOldVeh.getRange('A1:M1').setFontWeight('bold').setBackground('#fef3c7');
    shOldVeh.appendRow(['A302', 'Nguyễn Văn Minh', '', '', '49.01.104.001', 'T001', '59-X3 123.45', 'Honda Vision Trắng', '', '', '', '', '01/09/2026']);
    shOldVeh.appendRow(['', 'Lê Anh Khoa', '', '', '', 'AV002', '59-K2 909.19', 'Honda Vario Xanh', '', '', '', '', '12/11/2026']);
  }

  try { syncFromDsXeCu_(ss, { silent: true }); } catch (syncXeErr) {}

  // 5. GiaoDichDichVu (25 cột A..Y: mở rộng thêm U:NgayThanhToan, V:NguoiBamThanhToan, W:BoaPrId, X:BoaCode, Y:LanGuiMailTT không ảnh hưởng 20 cột cũ)
  const TX_EXTRA_HEADERS = ['NgayThanhToan', 'NguoiBamThanhToan', 'BoaPrId', 'BoaCode', 'LanGuiMailTT'];
  let shTx = ss.getSheetByName(SHEETS.TRANSACTIONS);
  if (!shTx) {
    shTx = ss.insertSheet(SHEETS.TRANSACTIONS);
    shTx.appendRow([
      'MaGD', 'NgayThu', 'LoaiDichVu', 'CheDoThu', 'KyMoTa', 'TuNgay', 'DenNgay',
      'MSSV', 'HoTen', 'Phong', 'Email', 'SoTheXe', 'BienSoXe',
      'SoLuong', 'DonGia', 'ThanhTien', 'PhuongThuc', 'TrangThai', 'GhiChu', 'NguoiThu',
      'NgayThanhToan', 'NguoiBamThanhToan', 'BoaPrId', 'BoaCode', 'LanGuiMailTT'
    ]);
    shTx.getRange('A1:Y1').setFontWeight('bold').setBackground('#dbeafe');
    shTx.getRange('A:M').setNumberFormat('@');
    shTx.getRange('Q:Y').setNumberFormat('@');

    shTx.appendRow([
      'PT261101083011', '01/11/2026 08:30', 'XE_NOI_TRU_T', 'MOT_THANG', '1 tháng (01/11/2026 - 30/11/2026)',
      '01/11/2026', '30/11/2026', '49.01.104.001', 'Nguyễn Văn Minh', 'A302',
      '4901104001@student.hcmue.edu.vn', 'T001', '59-X3 123.45', 1, 90000, 90000,
      'CHUYEN_KHOAN', 'DA_THU', 'Thu tiền xe thẻ T tháng 11', 'ketoan@ktxhcmue.com',
      '01/11/2026 08:35', 'Kế Toán KTX (ketoan@ktxhcmue.com)', '', '', ''
    ]);
    shTx.appendRow([
      'PT260905091522', '05/09/2026 09:15', 'XE_NOI_TRU_S', 'HOC_KY', 'Học kỳ 1 (01/09/2026 - 31/01/2027)',
      '01/09/2026', '31/01/2027', '49.01.601.025', 'Lê Hoàng Ngọc Trâm', 'A002',
      '4901601025@student.hcmue.edu.vn', 'S001', '59-MĐ1 888.68', 5, 90000, 450000,
      'CHUYEN_KHOAN', 'DA_THU', 'Thu tiền xe thẻ S trọn gói HK1', 'ketoan@ktxhcmue.com',
      '05/09/2026 09:20', 'Kế Toán KTX (ketoan@ktxhcmue.com)', '', '', ''
    ]);
    shTx.appendRow([
      'PT261102101500', '02/11/2026 10:15', 'SAC_DIEN', 'MOT_THANG', '1 tháng (01/11/2026 - 30/11/2026)',
      '01/11/2026', '30/11/2026', '49.01.601.025', 'Lê Hoàng Ngọc Trâm', 'A002',
      '4901601025@student.hcmue.edu.vn', 'S001', '59-MĐ1 888.68', 1, 100000, 100000,
      'CHUYEN_KHOAN', 'DA_THU', 'Thu tiền sạc xe điện tháng 11/2026', 'ketoan@ktxhcmue.com',
      '02/11/2026 10:18', 'Kế Toán KTX (ketoan@ktxhcmue.com)', '', '', ''
    ]);
  } else {
    const lastCol = shTx.getLastColumn();
    if (lastCol === 19 && safeStr_(shTx.getRange(1, 12).getValue()) === 'BienSoXe') {
      shTx.insertColumnBefore(12);
      shTx.getRange(1, 12).setValue('SoTheXe').setFontWeight('bold').setBackground('#dbeafe');
      shTx.getRange('L:L').setNumberFormat('@');
    }
    if (shTx.getLastColumn() < 25 || safeStr_(shTx.getRange(1, 21).getValue()) !== 'NgayThanhToan') {
      shTx.getRange(1, 21, 1, 5).setValues([TX_EXTRA_HEADERS]).setFontWeight('bold').setBackground('#dbeafe');
      shTx.getRange('U:Y').setNumberFormat('@');
    }
  }

  // 5B. LichSuThanhToan (16 cột A..P lưu chi tiết từng lần gạch nợ thủ công & tự động BankOpenAPI + User người bấm thanh toán)
  let shPayHist = ss.getSheetByName(SHEETS.PAYMENT_HISTORY);
  if (!shPayHist) {
    shPayHist = ss.insertSheet(SHEETS.PAYMENT_HISTORY);
    shPayHist.appendRow([
      'MaLichSu', 'ThoiGianThanhToan', 'MaGD', 'LoaiDichVu', 'SoTheXe', 'BienSoXe',
      'MSSV', 'HoTen', 'Phong', 'SoTien', 'HanCu', 'HanMoi',
      'KenhGachNo', 'EmailNguoiBam', 'TenNguoiBamThanhToan', 'MaThamChieuNH'
    ]);
    shPayHist.getRange('A1:P1').setFontWeight('bold').setBackground('#dcfce7');
    shPayHist.getRange('A:I').setNumberFormat('@');
    shPayHist.getRange('K:P').setNumberFormat('@');
  }

  // 5C. _WebhookEvents (sheet ẩn chống xử lý trùng sự kiện webhook BankOpenAPI theo chuẩn Standard Webhooks)
  let shWh = ss.getSheetByName(SHEETS.WEBHOOK_EVENTS);
  if (!shWh) {
    shWh = ss.insertSheet(SHEETS.WEBHOOK_EVENTS);
    shWh.appendRow(['EventKey', 'EventType', 'MaGD', 'ReceivedAt', 'RawSummary']);
    shWh.getRange('A:E').setNumberFormat('@');
    try { shWh.hideSheet(); } catch (e) {}
  }

  // 6. LogEmail
  let shLog = ss.getSheetByName(SHEETS.EMAIL_LOGS);
  if (!shLog) {
    shLog = ss.insertSheet(SHEETS.EMAIL_LOGS);
    shLog.appendRow(['ThoiGian', 'NguoiGui', 'EmailNhan', 'HoTen', 'SoTheXe', 'BienSoXe', 'ThuDenNgayCu', 'TrangThai']);
    shLog.getRange('A1:H1').setFontWeight('bold').setBackground('#dbeafe');
    shLog.getRange('A:H').setNumberFormat('@');
  }

  // 7. _SecurityAuditLog (sheet ẩn lưu vết an ninh, đăng nhập sai, khóa brute-force, từ chối webhook/gateway)
  let shSec = ss.getSheetByName(SHEETS.SECURITY_LOGS);
  if (!shSec) {
    shSec = ss.insertSheet(SHEETS.SECURITY_LOGS);
    shSec.appendRow(['ThoiGian', 'SuKien', 'TaiKhoan', 'DiaChiIP', 'ChiTiet']);
    shSec.getRange('A1:E1').setFontWeight('bold').setBackground('#fee2e2');
    shSec.getRange('A:E').setNumberFormat('@');
    try { shSec.hideSheet(); } catch (e) {}
  }

  // Khởi tạo khóa bí mật phiên, khóa Cloudflare Gateway & tự động nâng cấp mật khẩu thô trong sheet Users sang băm PBKDF2-SHA256
  ensureGatewaySecretAndTokens_();
  migratePlaintextUserPasswords_(ss);
}

function formatDataXeColumns_(shVeh) {
  shVeh.getRange('A:G').setNumberFormat('@');
  shVeh.getRange('I:N').setNumberFormat('@');
  shVeh.getRange('P:Q').setNumberFormat('@');
}

function migrateDataXeSchemaIfNeeded_(shVeh, roomPrefixMap, defRoomPrefix, svRoomMap) {
  const lastCol = Math.max(shVeh.getLastColumn(), 17);
  const hdrs = shVeh.getRange(1, 1, 1, lastCol).getValues()[0].map(h => safeStr_(h));

  let isExactV46 = hdrs.length >= 17;
  for (let c = 0; c < DATA_XE_HEADERS.length; c++) {
    if (hdrs[c] !== DATA_XE_HEADERS[c]) {
      isExactV46 = false;
      break;
    }
  }
  if (isExactV46 && shVeh.getLastColumn() === 17) return;

  // Nếu đã là bản 16 cột V4.5 (chỉ thiếu cột thứ 17 = NgayDangKy ở cột Q) thì chỉ cần thêm tiêu đề cột Q nhanh gọn
  let isExactV45 = true;
  for (let c = 0; c < 16; c++) {
    if (hdrs[c] !== DATA_XE_HEADERS[c]) {
      isExactV45 = false;
      break;
    }
  }
  if (isExactV45 && shVeh.getLastColumn() === 16) {
    shVeh.getRange(1, 17).setValue('NgayDangKy').setFontWeight('bold').setBackground('#dbeafe');
    shVeh.getRange('Q:Q').setNumberFormat('@');
    return;
  }

  // Nâng cấp từ các bản cũ hơn (có MaXe, Email, SoDienThoai...) lên chuẩn 17 cột A..Q
  const colIdx = {};
  hdrs.forEach((h, i) => {
    if (h) colIdx[h.toLowerCase()] = i;
  });

  const idxSoThe = colIdx['sothexe'] !== undefined ? colIdx['sothexe'] : (colIdx['maxe'] !== undefined ? colIdx['maxe'] : 0);
  const idxMaXeOld = colIdx['maxe'] !== undefined ? colIdx['maxe'] : -1;
  const idxLoai = colIdx['phanloaixe'] !== undefined ? colIdx['phanloaixe'] : 1;
  const idxMssv = colIdx['mssv'] !== undefined ? colIdx['mssv'] : 2;
  const idxHoTen = colIdx['hoten'] !== undefined ? colIdx['hoten'] : 3;
  const idxPhong = colIdx['phong'] !== undefined ? colIdx['phong'] : 4;
  const idxBienSo = colIdx['biensoxe'] !== undefined ? colIdx['biensoxe'] : 5;
  const idxTenXe = colIdx['tenxe'] !== undefined ? colIdx['tenxe'] : 6;
  const idxMucPhi = colIdx['mucphithang'] !== undefined ? colIdx['mucphithang'] : 7;
  const idxThuDen = colIdx['thudenngay'] !== undefined ? colIdx['thudenngay'] : 8;
  const idxLanNhac = colIdx['lannhaccuoi'] !== undefined ? colIdx['lannhaccuoi'] : 9;
  const idxTrangThai = colIdx['trangthaixe'] !== undefined ? colIdx['trangthaixe'] : 10;
  const idxNgayHuy = colIdx['ngayhuy'] !== undefined ? colIdx['ngayhuy'] : -1;
  const idxGhiChu = colIdx['ghichu'] !== undefined ? colIdx['ghichu'] : -1;
  const idxLaXeDien = colIdx['laxedien'] !== undefined ? colIdx['laxedien'] : -1;
  const idxPhiSac = colIdx['mucphisacthang'] !== undefined ? colIdx['mucphisacthang'] : -1;
  const idxSacDen = colIdx['sacdenngay'] !== undefined ? colIdx['sacdenngay'] : -1;
  const idxNgayDk = colIdx['ngaydangky'] !== undefined ? colIdx['ngaydangky'] : -1;

  const lastRow = shVeh.getLastRow();
  const oldRows = lastRow >= 2 ? shVeh.getRange(2, 1, lastRow - 1, lastCol).getValues() : [];

  const usedExtCards = {};
  oldRows.forEach(r => {
    const c = normalizeCardCode_(r[idxSoThe]);
    if (c && !/^N\d+$/i.test(c)) usedExtCards[c] = true;
  });
  let nextExt = 401;
  const allocExt = () => {
    while (nextExt <= 599 && usedExtCards['T' + String(nextExt).padStart(3, '0')]) nextExt++;
    const code = 'T' + String(nextExt).padStart(3, '0');
    usedExtCards[code] = true;
    return code;
  };

  const migratedRows = [];
  for (let i = 0; i < oldRows.length; i++) {
    const r = oldRows[i];
    let card = normalizeCardCode_(r[idxSoThe]) || (idxMaXeOld >= 0 ? normalizeCardCode_(r[idxMaXeOld]) : '');
    if (!card && !safeStr_(r[idxBienSo])) continue;

    const mssv = safeStr_(r[idxMssv]);
    const phong = safeStr_(r[idxPhong]);
    const rawLoai = safeStr_(r[idxLoai]);
    const phanLoai = normalizeVehicleCategory_(rawLoai, card, phong, roomPrefixMap, defRoomPrefix);

    if (isExternalType_(phanLoai) && (!card || /^N\d+$/i.test(card))) {
      card = allocExt();
    }

    const isFree = isFreeGuestType_(phanLoai);
    const mucPhi = isFree ? 0 : (Number(r[idxMucPhi]) || 0);
    const thuDen = safeDateStr_(r[idxThuDen]);
    const rawSt = safeStr_(r[idxTrangThai]).toUpperCase();
    const trangThai = (rawSt === 'DA_HUY' || rawSt === 'NGUNG_GUI') ? 'DA_HUY' : 'DANG_GUI';
    const ngayHuy = idxNgayHuy >= 0 ? safeDateStr_(r[idxNgayHuy]) : '';
    const rawNote = idxGhiChu >= 0 ? safeStr_(r[idxGhiChu]) : '';
    const ghiChu = rawNote === 'Đồng bộ từ DS Xe Cũ' ? '' : rawNote;
    const laXeDien = (idxLaXeDien >= 0 && safeStr_(r[idxLaXeDien]).toUpperCase() === 'CO') ? 'CO' : 'KHONG';
    const phiSac = idxPhiSac >= 0 ? (Number(r[idxPhiSac]) || 0) : 0;
    const sacDen = idxSacDen >= 0 ? safeDateStr_(r[idxSacDen]) : '';
    const ngayDk = idxNgayDk >= 0 ? safeDateStr_(r[idxNgayDk]) : '';

    migratedRows.push([
      card,
      phanLoai,
      mssv,
      safeStr_(r[idxHoTen]),
      phong,
      safeStr_(r[idxBienSo]).toUpperCase(),
      safeStr_(r[idxTenXe]),
      mucPhi,
      thuDen,
      safeStr_(r[idxLanNhac]),
      trangThai,
      ngayHuy,
      ghiChu,
      laXeDien,
      phiSac,
      sacDen,
      ngayDk
    ]);
  }

  shVeh.clearContents();
  shVeh.getRange(1, 1, 1, 17).setValues([DATA_XE_HEADERS]).setFontWeight('bold').setBackground('#dbeafe');
  formatDataXeColumns_(shVeh);
  if (migratedRows.length > 0) {
    shVeh.getRange(2, 1, migratedRows.length, 17).setValues(migratedRows);
  }
}

/* ================= XÁC THỰC & PHÂN QUYỀN ================= */

/* ================= LỚP BẢO MẬT ZERO-TRUST V5.2: MÃ HÓA MẬT KHẨU PBKDF2-SHA256, CHỮ KÝ GATEWAY, CHỐNG BRUTE-FORCE & FORMULA INJECTION ================= */

const PASSWORD_HASH_PREFIX = 'pbkdf2_sha256$';
const PASSWORD_HASH_ROUNDS = 300;
const SESSION_MAX_TTL_MS = 8 * 3600 * 1000; // Tối đa 8 giờ làm việc

function bytesToHex_(bytes) {
  const out = [];
  for (let i = 0; i < bytes.length; i++) {
    const b = (bytes[i] < 0 ? bytes[i] + 256 : bytes[i]);
    out.push((b < 16 ? '0' : '') + b.toString(16));
  }
  return out.join('');
}

function sha256Hex_(text) {
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(text || ''), Utilities.Charset.UTF_8);
  return bytesToHex_(digest);
}

function hmacSha256Hex_(message, secret) {
  const sig = Utilities.computeHmacSha256Signature(String(message || ''), String(secret || ''), Utilities.Charset.UTF_8);
  return bytesToHex_(sig);
}

function timingSafeEqual_(a, b) {
  const sa = String(a || '');
  const sb = String(b || '');
  if (sa.length !== sb.length || sa.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < sa.length; i++) {
    diff |= (sa.charCodeAt(i) ^ sb.charCodeAt(i));
  }
  return diff === 0;
}

function generateCryptoHex_(numChars) {
  let hex = '';
  while (hex.length < numChars) {
    hex += sha256Hex_(Utilities.getUuid() + ':' + Utilities.getUuid() + ':' + Date.now() + ':' + Math.random());
  }
  return hex.slice(0, numChars);
}

function safeSheetCell_(val) {
  if (val === null || val === undefined) return '';
  if (typeof val === 'number' || typeof val === 'boolean') return val;
  const cleaned = String(val).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();
  if (!cleaned) return '';
  // Chặn 100% tấn công CSV / Google Sheets Formula Injection (=IMPORTDATA, +cmd, -cmd, @SUM...)
  if (/^[=+\-@]/.test(cleaned) && !/^[+-]?\d+([.,]\d+)?$/.test(cleaned)) {
    return "'" + cleaned;
  }
  return cleaned;
}

function assertNoDangerousKeys_(obj, depth) {
  if (!obj || typeof obj !== 'object') return;
  if ((depth || 0) > 12) throw new Error('Cấu trúc dữ liệu vượt quá độ sâu cho phép.');
  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') {
      throw new Error('Phát hiện khóa dữ liệu không hợp lệ.');
    }
    const v = obj[k];
    if (v && typeof v === 'object') {
      assertNoDangerousKeys_(v, (depth || 0) + 1);
    }
  }
}

function ensureGatewaySecretAndTokens_() {
  const props = PropertiesService.getScriptProperties();
  let appSecret = props.getProperty('KTX_APP_SECRET_V52');
  if (!appSecret || appSecret.length < 48) {
    appSecret = generateCryptoHex_(64);
    props.setProperty('KTX_APP_SECRET_V52', appSecret);
  }
  let gwSecret = props.getProperty('KTX_CLOUDFLARE_GATEWAY_SECRET');
  if (!gwSecret || gwSecret.length < 32) {
    gwSecret = generateCryptoHex_(64);
    props.setProperty('KTX_CLOUDFLARE_GATEWAY_SECRET', gwSecret);
  }
  let whUrlToken = props.getProperty('BANKOPENAPI_URL_TOKEN');
  if (!whUrlToken || whUrlToken.length < 24) {
    whUrlToken = generateCryptoHex_(40);
    props.setProperty('BANKOPENAPI_URL_TOKEN', whUrlToken);
  }
  return { appSecret: appSecret, gatewaySecret: gwSecret, webhookUrlToken: whUrlToken };
}

function getSecret_() {
  return ensureGatewaySecretAndTokens_().appSecret;
}

function verifyCloudflareGatewayRequest_(req) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = getSettingsMap_(ss);
  const sec = ensureGatewaySecretAndTokens_();
  const lockEnabled = safeStr_(settings.BAT_KHOA_CONG_GATEWAY || 'CO').toUpperCase() !== 'KHONG';

  const gw = (req && req._gateway && typeof req._gateway === 'object') ? req._gateway : null;
  if (!gw) {
    if (!lockEnabled) return { ok: true, clientIp: 'unlocked-direct', origin: '' };
    return { ok: false, reason: 'MISSING_GATEWAY_ENVELOPE', clientIp: 'direct' };
  }

  const ts = Number(gw.ts) || 0;
  const nonce = safeStr_(gw.nonce);
  const clientIp = safeStr_(gw.clientIp || 'unknown').slice(0, 64);
  const origin = safeStr_(gw.origin || '').slice(0, 120);
  const bodyHash = safeStr_(gw.bodyHash);
  const sig = safeStr_(gw.sig).toLowerCase();

  if (!ts || Math.abs(Date.now() - ts) > 60000) {
    return { ok: false, reason: 'TIMESTAMP_EXPIRED_OR_SKEWED', clientIp: clientIp };
  }
  if (!nonce || nonce.length < 16 || nonce.length > 80) {
    return { ok: false, reason: 'INVALID_NONCE', clientIp: clientIp };
  }

  // Kiểm tra Origin được phép nếu Admin có cấu hình ALLOWED_ORIGINS
  const allowedRaw = safeStr_(settings.ALLOWED_ORIGINS);
  if (allowedRaw && origin) {
    const allowedList = allowedRaw.split(/[,;\s]+/).map(s => s.trim().toLowerCase().replace(/\/+$/, '')).filter(Boolean);
    const normOrigin = origin.toLowerCase().replace(/\/+$/, '');
    if (allowedList.length > 0 && allowedList.indexOf('*') === -1 && allowedList.indexOf(normOrigin) === -1) {
      return { ok: false, reason: 'ORIGIN_NOT_ALLOWED:' + normOrigin, clientIp: clientIp };
    }
  }

  const action = safeStr_(req && req.action);
  const payloadJson = JSON.stringify((req && req.payload && typeof req.payload === 'object') ? req.payload : {});
  const expectedBodyHash = sha256Hex_(action + '|' + safeStr_(req && req.token) + '|' + payloadJson);
  if (!timingSafeEqual_(expectedBodyHash, bodyHash)) {
    return { ok: false, reason: 'PAYLOAD_HASH_MISMATCH', clientIp: clientIp };
  }

  const canonical = ts + '.' + nonce + '.' + clientIp + '.' + origin + '.' + expectedBodyHash;
  const expectedSig = hmacSha256Hex_(canonical, sec.gatewaySecret);
  if (!timingSafeEqual_(expectedSig, sig)) {
    return { ok: false, reason: 'INVALID_GATEWAY_HMAC', clientIp: clientIp };
  }

  // Chống tấn công phát lại (Anti-Replay Attack) bằng CacheService
  const cache = CacheService.getScriptCache();
  const nonceKey = 'GW_NONCE_' + sha256Hex_(nonce).slice(0, 32);
  if (cache.get(nonceKey)) {
    return { ok: false, reason: 'REPLAY_NONCE_DETECTED', clientIp: clientIp };
  }
  cache.put(nonceKey, '1', 120);

  return { ok: true, clientIp: clientIp, origin: origin };
}

function hashPasswordSecure_(plainPassword, customSalt, customRounds) {
  const salt = customSalt || generateCryptoHex_(32);
  const rounds = Number(customRounds) || PASSWORD_HASH_ROUNDS;
  const pw = String(plainPassword || '');
  let acc = Utilities.computeHmacSha256Signature(pw, salt, Utilities.Charset.UTF_8);
  let hex = bytesToHex_(acc);
  for (let r = 1; r < rounds; r++) {
    acc = Utilities.computeHmacSha256Signature(hex + '|' + r, salt + '|' + pw, Utilities.Charset.UTF_8);
    hex = bytesToHex_(acc);
  }
  return PASSWORD_HASH_PREFIX + rounds + '$' + salt + '$' + hex;
}

function isPasswordHashed_(storedVal) {
  return String(storedVal || '').indexOf(PASSWORD_HASH_PREFIX) === 0;
}

function verifyPasswordSecure_(plainPassword, storedVal) {
  const stored = String(storedVal || '');
  const plain = String(plainPassword || '');
  if (!stored || !plain) return false;
  if (isPasswordHashed_(stored)) {
    const parts = stored.split('$');
    if (parts.length !== 4) return false;
    const rounds = parseInt(parts[1], 10);
    const salt = parts[2];
    if (!rounds || rounds < 100 || rounds > 20000 || !salt) return false;
    const candidate = hashPasswordSecure_(plain, salt, rounds);
    return timingSafeEqual_(candidate, stored);
  }
  return timingSafeEqual_(plain, stored);
}

function validateStrongPasswordPolicy_(pw) {
  const s = String(pw || '');
  if (s.length < 8 || s.length > 128) {
    throw new Error('Mật khẩu phải có từ 8 đến 128 ký tự.');
  }
  if (!/[A-Za-z]/.test(s) || !/\d/.test(s)) {
    throw new Error('Mật khẩu bảo mật phải bao gồm cả chữ cái và chữ số.');
  }
  const weakList = ['12345678', '123456789', 'password1', 'admin123', 'ktx12345', 'qwerty123', '11111111'];
  if (weakList.indexOf(s.toLowerCase()) !== -1) {
    throw new Error('Mật khẩu quá phổ biến, vui lòng chọn mật khẩu mạnh hơn.');
  }
}

function migratePlaintextUserPasswords_(ss) {
  try {
    const sh = ss.getSheetByName(SHEETS.USERS);
    if (!sh || sh.getLastRow() < 2) return;
    const lastRow = sh.getLastRow();
    const pwRange = sh.getRange(2, 4, lastRow - 1, 1);
    const pwVals = pwRange.getValues();
    let changed = false;
    for (let i = 0; i < pwVals.length; i++) {
      const cur = safeStr_(pwVals[i][0]);
      if (cur && !isPasswordHashed_(cur)) {
        pwVals[i][0] = hashPasswordSecure_(cur);
        changed = true;
      }
    }
    if (changed) {
      pwRange.setValues(pwVals);
    }
  } catch (e) {}
}

function getPasswordFingerprint_(user) {
  return hmacSha256Hex_(user.email + '|' + user.vaiTro + '|' + user.matKhau, getSecret_()).slice(0, 16);
}

function createSignedToken_(user) {
  const now = Date.now();
  const exp = now + SESSION_MAX_TTL_MS;
  const jti = generateCryptoHex_(24);
  const pwdFp = getPasswordFingerprint_(user);
  const raw = [user.email, user.vaiTro, String(now), String(exp), jti, pwdFp].join('|');
  const sig = hmacSha256Hex_(raw, getSecret_());
  return Utilities.base64EncodeWebSafe(raw, Utilities.Charset.UTF_8) + '.' + sig;
}

function authenticateToken_(token) {
  if (!token || typeof token !== 'string' || token.length > 600 || token.indexOf('.') === -1) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  let raw = '';
  try {
    raw = Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0])).getDataAsString('UTF-8');
  } catch (e) {
    return null;
  }
  const expectedSig = hmacSha256Hex_(raw, getSecret_());
  if (!timingSafeEqual_(expectedSig, parts[1])) return null;

  const segs = raw.split('|');
  if (segs.length !== 6) return null;
  const email = segs[0];
  const exp = Number(segs[3]) || 0;
  const jti = segs[4];
  const tokenPwdFp = segs[5];

  if (!email || !jti || Date.now() > exp) return null;

  // Kiểm tra danh sách thu hồi phiên (Revoked JTI khi bấm Thoát)
  if (CacheService.getScriptCache().get('REVOKED_JTI_' + jti)) return null;

  const user = findUserByEmail_(email);
  if (!user || user.trangThai !== 'HOAT_DONG') return null;

  // Nếu mật khẩu hoặc vai trò của tài khoản vừa thay đổi -> vô hiệu hóa tức thì mọi token cũ!
  const currentFp = getPasswordFingerprint_(user);
  if (!timingSafeEqual_(currentFp, tokenPwdFp)) return null;

  user._jti = jti;
  return user;
}

function logoutSession_(token, authUser, ctx) {
  if (authUser && authUser._jti) {
    CacheService.getScriptCache().put('REVOKED_JTI_' + authUser._jti, '1', 9 * 3600);
  }
  appendSecurityAuditLog_('LOGOUT', authUser ? authUser.email : '', (ctx && ctx.clientIp) || '', 'Đăng xuất và thu hồi phiên trên máy chủ.');
  return { ok: true, message: 'Đã đăng xuất và hủy hiệu lực phiên làm việc an toàn.' };
}

function rotateSessionSecret_(authUser, ctx) {
  const props = PropertiesService.getScriptProperties();
  props.setProperty('KTX_APP_SECRET_V52', generateCryptoHex_(64));
  appendSecurityAuditLog_('SESSION_SECRET_ROTATED', authUser.email, (ctx && ctx.clientIp) || '', 'Admin xoay khóa bí mật phiên — đăng xuất bắt buộc toàn bộ thiết bị.');
  const freshUser = findUserByEmail_(authUser.email);
  return {
    ok: true,
    newToken: createSignedToken_(freshUser),
    message: 'Đã xoay vòng khóa bí mật phiên và đăng xuất bắt buộc mọi thiết bị khác!'
  };
}

function unlockLoginLocksAction_(authUser, ctx) {
  PropertiesService.getScriptProperties().setProperty('KTX_LOCK_EPOCH', String(Date.now()));
  appendSecurityAuditLog_('LOGIN_LOCKS_CLEARED', authUser.email, (ctx && ctx.clientIp) || '', 'Admin mở khóa toàn bộ tài khoản bị tạm khóa Brute-force.');
  return { ok: true, message: 'Đã mở khóa toàn bộ các tài khoản bị khóa tạm thời!' };
}

function checkRateLimitBucket_(bucketKey, maxHits, windowSec) {
  const cache = CacheService.getScriptCache();
  const key = 'RL_' + sha256Hex_(bucketKey).slice(0, 32);
  const cur = parseInt(cache.get(key) || '0', 10) || 0;
  if (cur >= maxHits) return { allowed: false, count: cur };
  cache.put(key, String(cur + 1), windowSec);
  return { allowed: true, count: cur + 1 };
}

function clearRateLimitBucket_(bucketKey) {
  try {
    const key = 'RL_' + sha256Hex_(bucketKey).slice(0, 32);
    CacheService.getScriptCache().remove(key);
  } catch (e) {}
}

function appendSecurityAuditLog_(eventCode, actorEmail, clientIp, detail) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEETS.SECURITY_LOGS);
    if (!sh) return;
    sh.appendRow([
      formatNow_(),
      safeSheetCell_(String(eventCode || '').slice(0, 60)),
      safeSheetCell_(String(actorEmail || '').slice(0, 120)),
      safeSheetCell_(String(clientIp || '').slice(0, 64)),
      safeSheetCell_(String(detail || '').slice(0, 350))
    ]);
    // Giữ tối đa 1500 dòng gần nhất để bảng tính luôn nhẹ
    const lr = sh.getLastRow();
    if (lr > 1550) {
      sh.deleteRows(2, lr - 1500);
    }
  } catch (e) {}
}

function getSecurityAuditLogsList_(ss, limit) {
  const sh = ss.getSheetByName(SHEETS.SECURITY_LOGS);
  if (!sh || sh.getLastRow() < 2) return [];
  const lr = sh.getLastRow();
  const take = Math.min(lr - 1, limit || 30);
  const startRow = lr - take + 1;
  const vals = sh.getRange(startRow, 1, take, 5).getValues();
  const out = [];
  for (let i = vals.length - 1; i >= 0; i--) {
    out.push({
      thoiGian: safeStr_(vals[i][0]),
      suKien: safeStr_(vals[i][1]),
      taiKhoan: safeStr_(vals[i][2]),
      diaChiIp: safeStr_(vals[i][3]),
      chiTiet: safeStr_(vals[i][4])
    });
  }
  return out;
}

function requireRoles_(user, allowedRoles) {
  if (!user || allowedRoles.indexOf(user.vaiTro) === -1) {
    throw new Error('Tài khoản của bạn không có quyền thực hiện thao tác này.');
  }
}

function findUserByEmail_(email, bypassCache) {
  const target = String(email || '').trim().toLowerCase();
  if (!target || target.length > 120) return null;
  const cache = CacheService.getScriptCache();
  const cacheKey = 'KTX_USR_V54_' + sha256Hex_(target).slice(0, 28);
  if (!bypassCache) {
    try {
      const hit = cache.get(cacheKey);
      if (hit) return JSON.parse(hit);
    } catch (e) {}
  }
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEETS.USERS);
  if (!sh) return null;
  const data = sh.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    const rowEmail = safeStr_(data[i][0]).toLowerCase();
    if (rowEmail === target) {
      const u = {
        rowIndex: i + 1,
        email: rowEmail,
        hoTen: safeStr_(data[i][1]),
        vaiTro: safeStr_(data[i][2]) || 'nhan_vien',
        matKhau: safeStr_(data[i][3]),
        trangThai: safeStr_(data[i][4]) || 'HOAT_DONG'
      };
      try { cache.put(cacheKey, JSON.stringify(u), 300); } catch (e) {}
      return u;
    }
  }
  return null;
}

function loginPassword_(payload, ctx) {
  const email = String((payload && payload.email) || '').trim().toLowerCase().slice(0, 120);
  const password = String((payload && payload.password) || '');
  const ip = (ctx && ctx.clientIp) || 'unknown';

  if (!email || !password || password.length > 150) {
    return { ok: false, message: 'Vui lòng nhập đầy đủ Email và Mật khẩu.' };
  }

  // Chống Brute-force theo tài khoản Email (Tối đa 7 lần sai liên tiếp / 15 phút; có thể mở khóa tức thì từ menu Google Sheets)
  const cache = CacheService.getScriptCache();
  const lockEpoch = PropertiesService.getScriptProperties().getProperty('KTX_LOCK_EPOCH') || 'v53';
  const lockEmailKey = 'V53_LOCK_EM_' + lockEpoch + '_' + sha256Hex_(email).slice(0, 24);
  if (cache.get(lockEmailKey)) {
    return { ok: false, message: 'Tài khoản tạm khóa 15 phút để chống dò mật khẩu (đã nhập sai 7 lần). Hãy đợi 15 phút hoặc mở menu KTX HCMUE trên Google Sheets để mở khóa.' };
  }

  const user = findUserByEmail_(email, true);
  const dummyHash = PASSWORD_HASH_PREFIX + '300$0123456789abcdef0123456789abcdef$0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
  const pwOk = user ? verifyPasswordSecure_(password, user.matKhau) : verifyPasswordSecure_(password, dummyHash);

  if (!user || user.trangThai !== 'HOAT_DONG' || !pwOk) {
    const failBucket = 'V53_FAIL_EM_' + lockEpoch + '_' + email;
    const rlEm = checkRateLimitBucket_(failBucket, 7, 900);
    if (rlEm.count >= 7) {
      cache.put(lockEmailKey, '1', 900);
      appendSecurityAuditLog_('LOGIN_LOCKED', email, ip, 'Khóa đăng nhập 15 phút sau 7 lần nhập sai mật khẩu.');
    } else {
      appendSecurityAuditLog_('LOGIN_FAILED', email, ip, 'Đăng nhập thất bại (Lần ' + rlEm.count + '/7).');
    }
    return { ok: false, message: 'Email hoặc mật khẩu không chính xác.' };
  }

  // Tự động chuẩn hóa sang băm nhanh 300 vòng nếu còn ở dạng thô hoặc 2500 vòng cũ
  if (!isPasswordHashed_(user.matKhau) || user.matKhau.indexOf('pbkdf2_sha256$2500$') === 0) {
    const upgraded = hashPasswordSecure_(password);
    SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEETS.USERS).getRange(user.rowIndex, 4).setValue(upgraded);
    user.matKhau = upgraded;
    invalidateUserCache_(user.email);
  }

  clearRateLimitBucket_('V53_FAIL_EM_' + (PropertiesService.getScriptProperties().getProperty('KTX_LOCK_EPOCH') || 'v53') + '_' + email);

  const token = createSignedToken_(user);
  let bundledData = null;
  if (!payload || payload.skipInitialData !== true) {
    try { bundledData = getInitialData_(user); } catch (e) {}
  }

  return {
    ok: true,
    token: token,
    user: { email: user.email, hoTen: user.hoTen, vaiTro: user.vaiTro },
    initialData: bundledData
  };
}

function requestOtp_(payload, ctx) {
  const email = String((payload && payload.email) || '').trim().toLowerCase().slice(0, 120);
  const ip = (ctx && ctx.clientIp) || 'unknown';
  if (!email || email.indexOf('@') === -1) {
    return { ok: false, message: 'Vui lòng nhập địa chỉ Email hợp lệ.' };
  }

  const cache = CacheService.getScriptCache();
  const cooldownKey = 'OTP_CD_' + sha256Hex_(email).slice(0, 28);
  if (cache.get(cooldownKey)) {
    return { ok: false, message: 'Vui lòng đợi 60 giây trước khi yêu cầu gửi lại mã OTP.' };
  }
  const rlEm = checkRateLimitBucket_('OTP_REQ_EM_' + email, 5, 3600);
  const rlIp = checkRateLimitBucket_('OTP_REQ_IP_' + ip, 8, 3600);
  if (!rlEm.allowed || !rlIp.allowed) {
    appendSecurityAuditLog_('OTP_RATE_LIMITED', email, ip, 'Chặn spam yêu cầu gửi OTP quá 5 lần/giờ.');
    return { ok: false, message: 'Bạn đã yêu cầu OTP quá số lần cho phép trong 1 giờ. Vui lòng thử lại sau.' };
  }

  cache.put(cooldownKey, '1', 60);
  const user = findUserByEmail_(email);
  if (!user || user.trangThai !== 'HOAT_DONG') {
    // Không tiết lộ email có tồn tại hay không và không tốn quota gửi mail rác
    appendSecurityAuditLog_('OTP_UNKNOWN_EMAIL', email, ip, 'Yêu cầu OTP cho email không thuộc danh sách hoạt động.');
    return { ok: true, message: 'Nếu email thuộc danh sách được phân quyền, mã xác thực OTP 6 số đã được gửi tới hộp thư của bạn.' };
  }

  const randHex = generateCryptoHex_(8);
  const otpNum = (parseInt(randHex, 16) % 900000) + 100000;
  const otp = String(otpNum);
  const otpKey = 'OTP_VAL_' + sha256Hex_(email).slice(0, 28);
  const otpTryKey = 'OTP_TRY_' + sha256Hex_(email).slice(0, 28);
  cache.put(otpKey, sha256Hex_(email + '|' + otp), 300);
  cache.remove(otpTryKey);

  MailApp.sendEmail({
    to: email,
    subject: '[KTX HCMUE] Mã xác thực đăng nhập bảo mật',
    body: 'Xin chào ' + user.hoTen + ',\n\nMã xác thực OTP 6 số của bạn là: ' + otp + ' (hiệu lực 5 phút, tự hủy nếu nhập sai quá 5 lần).\nTuyệt đối không chia sẻ mã này cho bất kỳ ai.'
  });
  appendSecurityAuditLog_('OTP_SENT', user.email, ip, 'Đã gửi mã OTP đăng nhập qua Gmail.');

  return { ok: true, message: 'Nếu email thuộc danh sách được phân quyền, mã xác thực OTP 6 số đã được gửi tới hộp thư của bạn.' };
}

function verifyOtp_(payload, ctx) {
  const email = String((payload && payload.email) || '').trim().toLowerCase().slice(0, 120);
  const otp = String((payload && payload.otp) || '').trim();
  const ip = (ctx && ctx.clientIp) || 'unknown';
  if (!email || !/^\d{6}$/.test(otp)) {
    return { ok: false, message: 'Mã OTP phải gồm đúng 6 chữ số.' };
  }

  const cache = CacheService.getScriptCache();
  const otpKey = 'OTP_VAL_' + sha256Hex_(email).slice(0, 28);
  const otpTryKey = 'OTP_TRY_' + sha256Hex_(email).slice(0, 28);
  const cachedHash = cache.get(otpKey);
  if (!cachedHash) {
    return { ok: false, message: 'Mã OTP không đúng hoặc đã hết hạn.' };
  }

  const tries = (parseInt(cache.get(otpTryKey) || '0', 10) || 0) + 1;
  const candidateHash = sha256Hex_(email + '|' + otp);
  if (!timingSafeEqual_(candidateHash, cachedHash)) {
    if (tries >= 5) {
      cache.remove(otpKey);
      cache.remove(otpTryKey);
      appendSecurityAuditLog_('OTP_BRUTEFORCE_DESTROYED', email, ip, 'Đã hủy mã OTP do nhập sai 5 lần liên tiếp.');
      return { ok: false, message: 'Mã OTP đã bị hủy tự động do nhập sai 5 lần. Vui lòng yêu cầu mã mới.' };
    }
    cache.put(otpTryKey, String(tries), 300);
    return { ok: false, message: 'Mã OTP không chính xác (Còn ' + (5 - tries) + ' lần thử).' };
  }

  cache.remove(otpKey);
  cache.remove(otpTryKey);

  const user = findUserByEmail_(email);
  if (!user || user.trangThai !== 'HOAT_DONG') {
    return { ok: false, message: 'Tài khoản không hợp lệ.' };
  }
  let bundledData = null;
  try { bundledData = getInitialData_(user); } catch (e) {}

  return {
    ok: true,
    token: createSignedToken_(user),
    user: { email: user.email, hoTen: user.hoTen, vaiTro: user.vaiTro },
    initialData: bundledData
  };
}

function changeMyPassword_(authUser, payload, ctx) {
  const curPass = String((payload && payload.currentPassword) || '');
  const newPass = String((payload && payload.newPassword) || '');
  const ip = (ctx && ctx.clientIp) || '';

  const user = findUserByEmail_(authUser.email);
  if (!user) throw new Error('Không tìm thấy tài khoản.');
  if (!verifyPasswordSecure_(curPass, user.matKhau)) {
    appendSecurityAuditLog_('PASSWORD_CHANGE_FAILED', authUser.email, ip, 'Nhập sai mật khẩu hiện tại khi đổi mật khẩu.');
    return { ok: false, message: 'Mật khẩu hiện tại không chính xác.' };
  }
  validateStrongPasswordPolicy_(newPass);
  if (verifyPasswordSecure_(newPass, user.matKhau)) {
    return { ok: false, message: 'Mật khẩu mới phải khác mật khẩu hiện tại.' };
  }

  const hashed = hashPasswordSecure_(newPass);
  SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEETS.USERS).getRange(user.rowIndex, 4).setValue(hashed);
  user.matKhau = hashed;
  invalidateUserCache_(user.email);
  appendSecurityAuditLog_('PASSWORD_CHANGED', user.email, ip, 'Đổi mật khẩu thành công (mọi phiên cũ trên thiết bị khác đã tự động thu hồi).');

  return {
    ok: true,
    newToken: createSignedToken_(user),
    message: 'Đã đổi mật khẩu mã hóa bảo mật thành công!'
  };
}

/* ================= TẢI DỮ LIỆU ĐỒNG BỘ (CHẠY CẢ ĐỒNG BỘ DataSV & DS Xe Cũ) ================= */

function getInitialData_(authUser) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const isAdmin = authUser.vaiTro === 'admin';
  let users = [];
  if (isAdmin) {
    const shU = ss.getSheetByName(SHEETS.USERS);
    if (shU) {
      const uVals = shU.getDataRange().getValues();
      for (let i = 1; i < uVals.length; i++) {
        if (!uVals[i][0]) continue;
        users.push({
          email: safeStr_(uVals[i][0]),
          hoTen: safeStr_(uVals[i][1]),
          vaiTro: safeStr_(uVals[i][2]),
          trangThai: safeStr_(uVals[i][4]),
          ngayTao: safeStr_(uVals[i][5])
        });
      }
    }
  }

  // Đọc 1 lượt duy nhất (Single-Pass Read) — KHÔNG chạy ngầm đồng bộ nặng hay gọi HTTP ra ngoài làm chậm đăng nhập!
  const settingsMap = getSettingsMap_(ss);
  const roomsList = getRoomsConfigList_(ss);
  const roomMap = {};
  roomsList.forEach(r => { roomMap[r.phong] = r.kyHieuThe; });

  const studentsList = getStudentsList_(ss);
  const vehiclesList = getVehiclesList_(ss, settingsMap, roomMap);
  const transactionsList = getTransactionsList_(ss);
  const paymentHistoryList = getPaymentHistoryList_(ss, transactionsList);

  let mailQuota = 0;
  try { mailQuota = MailApp.getRemainingDailyQuota(); } catch (e) {}
  const boaInfo = isAdmin ? getBankOpenApiConfigMeta_(settingsMap) : {};

  return {
    ok: true,
    todayStr: Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy'),
    webAppUrl: '',
    webhookUrl: isAdmin ? (boaInfo.webhookUrl || '') : '',
    bankOpenApiMeta: isAdmin ? {
      hasApiKey: !!boaInfo.hasApiKey,
      maskedApiKey: boaInfo.maskedApiKey || '',
      isSandboxKey: !!boaInfo.isSandboxKey,
      hasWebhookSecret: !!boaInfo.hasWebhookSecret
    } : {},
    securityMeta: isAdmin ? getSecurityCenterMeta_(ss, settingsMap) : null,
    securityAuditLogs: isAdmin ? getSecurityAuditLogsList_(ss, 25) : [],
    user: {
      email: authUser.email,
      hoTen: authUser.hoTen,
      vaiTro: authUser.vaiTro,
      canConfirmPayment: canUserConfirmPayment_(authUser, settingsMap)
    },
    settings: settingsMap,
    rooms: roomsList,
    students: studentsList,
    vehicles: vehiclesList,
    transactions: transactionsList,
    paymentHistory: paymentHistoryList,
    users: users,
    mailQuota: mailQuota,
    syncReport: null,
    oldVehSyncReport: null,
    dataSvPreview: [],
    dsXeCuPreview: []
  };
}

function getSyncSourcePreviewsAction_(authUser, payload) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const which = safeStr_(payload && payload.source).toUpperCase();
  if (which === 'DATASV') {
    return { ok: true, dataSvPreview: getDataSvPreviewList_(ss) };
  }
  if (which === 'DSXECU') {
    return { ok: true, dsXeCuPreview: getDsXeCuPreviewList_(ss) };
  }
  return {
    ok: true,
    dataSvPreview: getDataSvPreviewList_(ss),
    dsXeCuPreview: getDsXeCuPreviewList_(ss)
  };
}

function boaMetaSafe_(b) { return b || {}; }

function getSecurityCenterMeta_(ss, settingsMap) {
  const sec = ensureGatewaySecretAndTokens_();
  const maskedGw = sec.gatewaySecret.slice(0, 6) + '••••••••••••••••••••••••' + sec.gatewaySecret.slice(-4);
  return {
    gatewayLockEnabled: safeStr_(settingsMap.BAT_KHOA_CONG_GATEWAY || 'CO').toUpperCase() !== 'KHONG',
    hasGatewaySecret: !!sec.gatewaySecret,
    maskedGatewaySecret: maskedGw,
    allowedOrigins: safeStr_(settingsMap.ALLOWED_ORIGINS || 'https://dichvu.ktxhcmue.com'),
    passwordHashAlgo: 'PBKDF2-HMAC-SHA256 (2.500 vòng + Salt 128-bit)',
    sessionMaxHours: 8
  };
}

function getSettingsMap_(ss, bypassCache) {
  const cache = CacheService.getScriptCache();
  if (!bypassCache) {
    try {
      const hit = cache.get(SETTINGS_CACHE_KEY_);
      if (hit) return JSON.parse(hit);
    } catch (e) {}
  }
  const sh = ss.getSheetByName(SHEETS.SETTINGS);
  if (!sh) return {};
  const vals = sh.getDataRange().getValues();
  const map = {};
  for (let i = 1; i < vals.length; i++) {
    const k = safeStr_(vals[i][0]);
    if (k) map[k] = safeStr_(vals[i][1]);
  }
  try { cache.put(SETTINGS_CACHE_KEY_, JSON.stringify(map), 180); } catch (e) {}
  return map;
}

function getStudentsList_(ss) {
  const sh = getStudentSheet_(ss);
  const vals = sh.getDataRange().getValues();
  const list = [];
  for (let i = 1; i < vals.length; i++) {
    if (!vals[i][0] && !vals[i][1]) continue;
    list.push({
      mssv: safeStr_(vals[i][0]),
      hoTen: safeStr_(vals[i][1]),
      phong: safeStr_(vals[i][2]),
      email: safeStr_(vals[i][3]),
      soDienThoai: safeStr_(vals[i][4]),
      khoa: safeStr_(vals[i][5]),
      hanTuLanh: safeDateStr_(vals[i][6]),
      trangThaiO: safeStr_(vals[i][7]) || 'DANG_O',
      ghiChu: safeStr_(vals[i][8]),
      gioiTinh: safeStr_(vals[i][9]).toUpperCase() === 'NU' ? 'NU' : 'NAM'
    });
  }
  return list;
}

function getVehiclesList_(ss, optSettings, optRoomMap) {
  const sh = ss.getSheetByName(SHEETS.VEHICLES);
  if (!sh || sh.getLastRow() < 2) return [];
  const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 17).getValues();
  const settings = optSettings || getSettingsMap_(ss);
  const roomMap = optRoomMap || getRoomPrefixMap_(ss);
  const defPrefix = settings.PHONG_MAC_DINH_THE || 'T';
  const todayTs = getTodayStartTs_();
  const list = [];

  for (let i = 0; i < vals.length; i++) {
    const soTheXe = normalizeCardCode_(vals[i][0]);
    const bienSoXe = safeStr_(vals[i][5]);
    if (!soTheXe && !bienSoXe) continue;

    const phanLoaiXe = normalizeVehicleCategory_(vals[i][1], soTheXe, vals[i][4], roomMap, defPrefix);
    const isFreeGuest = isFreeGuestType_(phanLoaiXe);
    const rawSt = safeStr_(vals[i][10]).toUpperCase();
    const trangThaiXe = (rawSt === 'DA_HUY' || rawSt === 'NGUNG_GUI') ? 'DA_HUY' : 'DANG_GUI';
    const isCancelled = trangThaiXe === 'DA_HUY';
    const ngayHuy = safeDateStr_(vals[i][11]);
    const ngayDangKy = safeDateStr_(vals[i][16]);

    const rawThuDen = safeDateStr_(vals[i][8]);
    const thuDenNgay = rawThuDen === 'KHONG_HET_HAN' ? '' : rawThuDen;
    const paidUntilTs = isFreeGuest ? Number.MAX_SAFE_INTEGER : parseVnDateTs_(thuDenNgay);
    const conHan = isCancelled ? false : (isFreeGuest ? true : (paidUntilTs !== null && paidUntilTs >= todayTs));

    const laXeDien = safeStr_(vals[i][13]).toUpperCase() === 'CO';
    const mucPhiSacThang = Number(vals[i][14]) || (laXeDien ? Number(settings.GIA_SAC_DIEN || 100000) : 0);
    const sacDenNgay = safeDateStr_(vals[i][15]);
    const sacUntilTs = parseVnDateTs_(sacDenNgay);
    const conHanSac = isCancelled ? true : (laXeDien ? (sacUntilTs !== null && sacUntilTs >= todayTs) : true);

    list.push({
      rowKey: soTheXe + '|' + normalizePlate_(bienSoXe) + '|' + trangThaiXe,
      soTheXe: soTheXe,
      phanLoaiXe: phanLoaiXe,
      isFreeGuest: isFreeGuest,
      mssv: safeStr_(vals[i][2]),
      hoTen: safeStr_(vals[i][3]),
      phong: safeStr_(vals[i][4]),
      bienSoXe: bienSoXe,
      tenXe: safeStr_(vals[i][6]),
      mucPhiThang: isFreeGuest ? 0 : (Number(vals[i][7]) || getDefaultVehicleFee_(settings, phanLoaiXe)),
      thuDenNgay: thuDenNgay,
      conHan: conHan,
      trangThaiDong: isCancelled ? 'DA_HUY' : (conHan ? 'CON_HAN' : 'QUA_HAN'),
      lanNhacCuoi: safeStr_(vals[i][9]),
      trangThaiXe: trangThaiXe,
      ngayHuy: ngayHuy,
      ghiChu: safeStr_(vals[i][12]),
      laXeDien: laXeDien,
      mucPhiSacThang: mucPhiSacThang,
      sacDenNgay: sacDenNgay,
      conHanSac: conHanSac,
      trangThaiSac: !laXeDien ? 'KHONG_SAC' : (conHanSac ? 'CON_HAN_SAC' : 'QUA_HAN_SAC'),
      ngayDangKy: ngayDangKy
    });
  }
  return list;
}

function getTransactionsList_(ss) {
  const sh = ss.getSheetByName(SHEETS.TRANSACTIONS);
  const vals = sh.getDataRange().getValues();
  const list = [];
  for (let i = vals.length - 1; i >= 1; i--) {
    if (!vals[i][0]) continue;
    const st = safeStr_(vals[i][17]) || 'DA_THU';
    list.push({
      maGD: safeStr_(vals[i][0]),
      ngayThu: safeStr_(vals[i][1]),
      loaiDichVu: safeStr_(vals[i][2]),
      cheDoThu: safeStr_(vals[i][3]),
      kyMoTa: safeStr_(vals[i][4]),
      tuNgay: safeDateStr_(vals[i][5]),
      denNgay: safeDateStr_(vals[i][6]),
      mssv: safeStr_(vals[i][7]),
      hoTen: safeStr_(vals[i][8]),
      phong: safeStr_(vals[i][9]),
      email: safeStr_(vals[i][10]),
      soTheXe: normalizeCardCode_(vals[i][11]),
      bienSoXe: safeStr_(vals[i][12]),
      soLuong: Number(vals[i][13]) || 1,
      donGia: Number(vals[i][14]) || 0,
      thanhTien: Number(vals[i][15]) || 0,
      phuongThuc: safeStr_(vals[i][16]),
      trangThai: st,
      ghiChu: safeStr_(vals[i][18]),
      nguoiThu: safeStr_(vals[i][19]),
      ngayThanhToan: safeStr_(vals[i][20]) || (st === 'DA_THU' ? safeStr_(vals[i][1]) : ''),
      nguoiBamThanhToan: safeStr_(vals[i][21]) || (st === 'DA_THU' ? safeStr_(vals[i][19]) : ''),
      boaPrId: safeStr_(vals[i][22]),
      boaCode: safeStr_(vals[i][23]),
      lanGuiMailTT: safeStr_(vals[i][24])
    });
  }
  return list;
}

function getPaymentHistoryList_(ss, optTransactionsList) {
  const sh = ss.getSheetByName(SHEETS.PAYMENT_HISTORY);
  const list = [];
  const loggedMaGDs = {};

  if (sh && sh.getLastRow() >= 2) {
    const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 16).getValues();
    for (let i = vals.length - 1; i >= 0; i--) {
      if (!vals[i][0] && !vals[i][2]) continue;
      const maGD = safeStr_(vals[i][2]);
      if (maGD) loggedMaGDs[maGD] = true;
      list.push({
        maLichSu: safeStr_(vals[i][0]),
        thoiGianThanhToan: safeStr_(vals[i][1]),
        maGD: maGD,
        loaiDichVu: safeStr_(vals[i][3]),
        soTheXe: normalizeCardCode_(vals[i][4]),
        bienSoXe: safeStr_(vals[i][5]),
        mssv: safeStr_(vals[i][6]),
        hoTen: safeStr_(vals[i][7]),
        phong: safeStr_(vals[i][8]),
        soTien: Number(vals[i][9]) || 0,
        hanCu: safeStr_(vals[i][10]),
        hanMoi: safeStr_(vals[i][11]),
        kenhGachNo: safeStr_(vals[i][12]) || 'THU_CONG',
        emailNguoiBam: safeStr_(vals[i][13]),
        tenNguoiBamThanhToan: safeStr_(vals[i][14]) || safeStr_(vals[i][13]),
        maThamChieuNH: safeStr_(vals[i][15])
      });
    }
  }

  const txs = optTransactionsList || getTransactionsList_(ss);
  txs.forEach(t => {
    if (t.trangThai !== 'CHO_THANH_TOAN' && !loggedMaGDs[t.maGD]) {
      list.push({
        maLichSu: 'LS-' + t.maGD,
        thoiGianThanhToan: t.ngayThanhToan || t.ngayThu,
        maGD: t.maGD,
        loaiDichVu: t.loaiDichVu,
        soTheXe: t.soTheXe,
        bienSoXe: t.bienSoXe,
        mssv: t.mssv,
        hoTen: t.hoTen,
        phong: t.phong,
        soTien: t.thanhTien,
        hanCu: t.tuNgay || '',
        hanMoi: t.denNgay || '',
        kenhGachNo: t.nguoiBamThanhToan.indexOf('BankOpenAPI') !== -1 ? 'BANKOPENAPI_SYNC' : 'THU_CONG',
        emailNguoiBam: t.nguoiThu,
        tenNguoiBamThanhToan: t.nguoiBamThanhToan || t.nguoiThu,
        maThamChieuNH: t.boaCode || ''
      });
    }
  });

  return list;
}

/* ================= QUẢN LÝ DẢI SỐ THẺ XE TỰ ĐỘNG (T, S, T401-T599, AV, TA) ================= */

function getCardRangeRule_(settings, phanLoaiXe) {
  const cat = normalizeVehicleCategory_(phanLoaiXe, '', '');
  if (cat === 'XE_KHACH_AV') {
    return {
      prefix: (safeStr_(settings.THE_AV_TIEN_TO) || 'AV').toUpperCase(),
      min: Number(settings.THE_AV_TU) || 1,
      max: Number(settings.THE_AV_DEN) || 999,
      label: 'Xe khách học Tiếng Anh (AV)'
    };
  }
  if (cat === 'XE_KHACH_TA') {
    return {
      prefix: (safeStr_(settings.THE_TA_TIEN_TO) || 'TA').toUpperCase(),
      min: Number(settings.THE_TA_TU) || 1,
      max: Number(settings.THE_TA_DEN) || 999,
      label: 'Xe khách học Tiếng Anh (TA)'
    };
  }
  if (cat === 'XE_NOI_TRU_S') {
    return {
      prefix: (safeStr_(settings.THE_NU_TIEN_TO) || 'S').toUpperCase(),
      min: Number(settings.THE_NU_TU) || 1,
      max: Number(settings.THE_NU_DEN) || 999,
      label: 'Bãi sau - Thẻ chữ S'
    };
  }
  if (isExternalType_(cat)) {
    return {
      prefix: (safeStr_(settings.THE_NGOAI_TIEN_TO) || 'T').toUpperCase(),
      min: Number(settings.THE_NGOAI_TU) || 401,
      max: Number(settings.THE_NGOAI_DEN) || 599,
      label: 'Xe ngoài (Loại 1, 2, 3, 4 - Sacombank)'
    };
  }
  return {
    prefix: (safeStr_(settings.THE_NAM_TIEN_TO) || 'T').toUpperCase(),
    min: Number(settings.THE_NAM_TU) || 1,
    max: Number(settings.THE_NAM_DEN) || 399,
    label: 'Bãi trước - Thẻ chữ T'
  };
}

function formatCardCode_(prefix, num) {
  return String(prefix).toUpperCase() + String(num).padStart(3, '0');
}

function getDefaultVehicleFee_(settings, phanLoaiXe) {
  const cat = normalizeVehicleCategory_(phanLoaiXe, '', '');
  if (isFreeGuestType_(cat)) return 0;
  if (cat === 'XE_NGOAI_1') return Number(settings.GIA_XE_NGOAI_1 || settings.GIA_XE_NGOAI || 150000);
  if (cat === 'XE_NGOAI_2') return Number(settings.GIA_XE_NGOAI_2 || 200000);
  if (cat === 'XE_NGOAI_3') return Number(settings.GIA_XE_NGOAI_3 || 250000);
  if (cat === 'XE_NGOAI_4') return Number(settings.GIA_XE_NGOAI_4 || 200000);
  return Number(settings.GIA_XE_NOI_TRU || 90000);
}

function validateCardCodeInRange_(settings, phanLoaiXe, soTheXe) {
  const rule = getCardRangeRule_(settings, phanLoaiXe);
  const code = normalizeCardCode_(soTheXe);
  const escPrefix = rule.prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = code.match(new RegExp('^' + escPrefix + '(\\d+)$', 'i'));
  const rangeStr = formatCardCode_(rule.prefix, rule.min) + ' - ' + formatCardCode_(rule.prefix, rule.max);

  if (!m) {
    throw new Error('Số thẻ "' + code + '" không hợp lệ cho ' + rule.label + '. Vui lòng dùng dải thẻ ' + rangeStr + '.');
  }
  const num = parseInt(m[1], 10);
  if (num < rule.min || num > rule.max) {
    throw new Error('Số thẻ "' + code + '" nằm ngoài dải quy định của ' + rule.label + ' (' + rangeStr + ').');
  }
  return formatCardCode_(rule.prefix, num);
}

function generateNextCardCode_(ss, phanLoaiXe) {
  const settings = getSettingsMap_(ss);
  const rule = getCardRangeRule_(settings, phanLoaiXe);
  const shVeh = ss.getSheetByName(SHEETS.VEHICLES);
  const lastRow = shVeh.getLastRow();
  const vals = lastRow >= 2 ? shVeh.getRange(2, 1, lastRow - 1, 17).getValues() : [];
  const escPrefix = rule.prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp('^' + escPrefix + '(\\d+)$', 'i');

  const usedNums = {};
  for (let i = 0; i < vals.length; i++) {
    const st = safeStr_(vals[i][10]).toUpperCase();
    if (st === 'DA_HUY' || st === 'NGUNG_GUI') continue;
    const code = normalizeCardCode_(vals[i][0]);
    const m = code.match(regex);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n >= rule.min && n <= rule.max) {
        usedNums[n] = true;
      }
    }
  }

  for (let num = rule.min; num <= rule.max; num++) {
    if (!usedNums[num]) {
      return formatCardCode_(rule.prefix, num);
    }
  }

  throw new Error(
    rule.label + ' (' + formatCardCode_(rule.prefix, rule.min) + ' - ' + formatCardCode_(rule.prefix, rule.max) + ') đã đầy, không còn số thẻ trống!'
  );
}

/* ================= NGHIỆP VỤ LẬP PHIẾU THU ĐƠN LẺ ================= */

function createTransaction_(authUser, p) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = getSettingsMap_(ss);
  const roomMap = getRoomPrefixMap_(ss);
  const defPrefix = settings.PHONG_MAC_DINH_THE || 'T';

  let loai = safeStr_(p.loaiDichVu);
  if (isFreeGuestType_(loai)) {
    throw new Error('Xe khách học Tiếng Anh (AV / TA) thuộc diện không thu phí và không hết hạn. Vui lòng cấp thẻ trực tiếp tại mục DataXe.');
  }

  const mssv = safeStr_(p.mssv);
  const phongInput = safeStr_(p.phong) || findStudentRoomByMssv_(ss, mssv);

  if (loai === 'XE_NOI_TRU' || loai === 'XE_NOI_TRU_NAM' || loai === 'XE_NOI_TRU_NU') {
    loai = normalizeVehicleCategory_(p.phanLoaiXe || loai, p.soTheXe, phongInput, roomMap, defPrefix);
  } else if (loai === 'XE_NGOAI') {
    loai = 'XE_NGOAI_1';
  }

  if (!SERVICE_LABELS[loai]) throw new Error('Loại dịch vụ không hợp lệ: ' + loai);

  const cheDoThu = safeStr_(p.cheDoThu) || 'LE';
  const kyMoTa = safeStr_(p.kyMoTa) || MODE_LABELS[cheDoThu] || '';
  const tuNgay = safeDateStr_(p.tuNgay);
  const denNgay = safeDateStr_(p.denNgay);

  const isParking = isParkingType_(loai);
  const isCharging = loai === 'SAC_DIEN';

  if (tuNgay && parseVnDateTs_(tuNgay) === null) {
    throw new Error('Định dạng "Từ ngày" phải là dd/MM/yyyy.');
  }
  if (denNgay && parseVnDateTs_(denNgay) === null) {
    throw new Error('Định dạng "Thu đến ngày" phải là dd/MM/yyyy.');
  }
  if (tuNgay && denNgay) {
    const tsStart = parseVnDateTs_(tuNgay);
    const tsEnd = parseVnDateTs_(denNgay);
    if (tsEnd < tsStart) throw new Error('"Thu đến ngày" không được nhỏ hơn "Từ ngày".');
  }

  let soTheXe = normalizeCardCode_(p.soTheXe);
  let bienSo = safeStr_(p.bienSoXe).toUpperCase();
  let matchedVeh = null;

  if (isParking) {
    matchedVeh = findVehicleByCardOrPlate_(ss, soTheXe, bienSo) || (mssv ? findVehicleByMssv_(ss, mssv) : null);
    if (matchedVeh && isFreeGuestType_(matchedVeh.phanLoaiXe)) {
      throw new Error('Thẻ ' + matchedVeh.soTheXe + ' là xe khách học Tiếng Anh (AV/TA) không thu phí gửi xe.');
    }
    if (!bienSo && matchedVeh && matchedVeh.bienSoXe) {
      bienSo = safeStr_(matchedVeh.bienSoXe).toUpperCase();
    }
    if (!bienSo && (soTheXe || mssv)) {
      bienSo = 'KHÔNG';
    }
    if (!bienSo) throw new Error('Vui lòng nhập Biển số xe (hoặc ghi KHÔNG đối với xe đạp / xe điện chưa biển số).');

    const uPlateNew = uniquePlateKey_(bienSo);
    if (soTheXe) {
      soTheXe = validateCardCodeInRange_(settings, loai, soTheXe);
      const uPlateOld = matchedVeh ? uniquePlateKey_(matchedVeh.bienSoXe) : '';
      if (matchedVeh && matchedVeh.soTheXe === soTheXe && uPlateOld && uPlateNew && uPlateOld !== uPlateNew) {
        throw new Error('Số thẻ "' + soTheXe + '" đang cấp cho xe biển số ' + matchedVeh.bienSoXe + '.');
      }
    } else if (matchedVeh && matchedVeh.soTheXe) {
      try {
        soTheXe = validateCardCodeInRange_(settings, loai, matchedVeh.soTheXe);
      } catch (e) {
        soTheXe = generateNextCardCode_(ss, loai);
      }
    } else {
      soTheXe = generateNextCardCode_(ss, loai);
    }
  } else if (isCharging) {
    if (!soTheXe && !bienSo && !mssv) {
      throw new Error('Vui lòng nhập Số thẻ xe (VD: T001, S001), Biển số xe hoặc MSSV để thu tiền sạc điện.');
    }
    matchedVeh = findVehicleByCardOrPlate_(ss, soTheXe, bienSo) || findVehicleByMssv_(ss, mssv);
    if (matchedVeh) {
      if (!soTheXe) soTheXe = matchedVeh.soTheXe;
      if (!bienSo) bienSo = matchedVeh.bienSoXe || 'KHÔNG';
    } else {
      const inferredCat = normalizeVehicleCategory_(p.phanLoaiXe || 'XE_NOI_TRU', soTheXe, phongInput, roomMap, defPrefix);
      if (soTheXe) {
        soTheXe = validateCardCodeInRange_(settings, inferredCat, soTheXe);
      } else {
        soTheXe = generateNextCardCode_(ss, inferredCat);
      }
      if (!bienSo) bienSo = 'XE-DIEN-' + soTheXe;
    }
  }

  const soLuong = parseMonthQty_(p.soLuong, 1);
  const donGia = Math.max(0, Number(p.donGia) || 0);
  const thanhTien = Math.round(soLuong * donGia);
  const thuKemSacDien = Boolean(p.thuKemSacDien) && isParking;
  const laXeDienFlag = Boolean(p.laXeDien) || isCharging || thuKemSacDien;

  // Chuẩn hóa Hạn dự kiến cấp mới & Kiểm tra chặn tạo phiếu khi Hạn mới <= Hạn cũ (hoặc đã có phiếu chờ thanh toán đạt hạn)
  let resolvedDenNgay = denNgay;
  const todayVn = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy');
  const allTxs = getTransactionsList_(ss);

  if (isParking) {
    const curPaidStr = matchedVeh ? safeDateStr_(matchedVeh.thuDenNgay) : '';
    const curPaidTs = parseVnDateTs_(curPaidStr);
    if (!resolvedDenNgay) {
      resolvedDenNgay = curPaidStr
        ? addCalendarMonthsVn_(curPaidStr, soLuong)
        : addCalendarMonthsVn_((matchedVeh && matchedVeh.ngayDangKy) ? matchedVeh.ngayDangKy : todayVn, soLuong);
    }
    const newEndTs = parseVnDateTs_(resolvedDenNgay);
    if (curPaidTs !== null && (newEndTs === null || newEndTs <= curPaidTs)) {
      throw new Error('Bạn đã đạt hạn tối đa trong học kỳ nên không thể tạo phiếu thu mới (Thẻ ' + soTheXe + ' đã có hạn đến ' + curPaidStr + ').');
    }
    const uP = uniquePlateKey_(bienSo);
    const pendingDup = allTxs.find(t =>
      t.trangThai === 'CHO_THANH_TOAN' &&
      isParkingType_(t.loaiDichVu) &&
      ((soTheXe && t.soTheXe === soTheXe) || (uP && uniquePlateKey_(t.bienSoXe) === uP))
    );
    if (pendingDup) {
      const pendTs = parseVnDateTs_(pendingDup.denNgay);
      if (pendTs === null || newEndTs === null || newEndTs <= pendTs) {
        throw new Error('Bạn đã đạt hạn tối đa trong học kỳ nên không thể tạo phiếu thu mới (Thẻ ' + soTheXe + ' đang có phiếu chờ thanh toán ' + pendingDup.maGD + (pendingDup.denNgay ? ' đến hạn ' + pendingDup.denNgay : '') + '). Vui lòng bấm Thanh toán tại mục Phiếu thu!');
      }
    }
  } else if (isCharging) {
    const curSacStr = matchedVeh ? safeDateStr_(matchedVeh.sacDenNgay) : '';
    const curSacTs = parseVnDateTs_(curSacStr);
    if (!resolvedDenNgay) {
      resolvedDenNgay = curSacStr ? addCalendarMonthsVn_(curSacStr, soLuong) : addCalendarMonthsVn_(todayVn, soLuong);
    }
    const newSacTs = parseVnDateTs_(resolvedDenNgay);
    if (curSacTs !== null && (newSacTs === null || newSacTs <= curSacTs)) {
      throw new Error('Bạn đã đạt hạn tối đa trong học kỳ nên không thể tạo phiếu thu mới (Thẻ ' + soTheXe + ' đã có hạn sạc đến ' + curSacStr + ').');
    }
    const pendingSac = allTxs.find(t =>
      t.trangThai === 'CHO_THANH_TOAN' && t.loaiDichVu === 'SAC_DIEN' && soTheXe && t.soTheXe === soTheXe
    );
    if (pendingSac) {
      const pendSacTs = parseVnDateTs_(pendingSac.denNgay);
      if (pendSacTs === null || newSacTs === null || newSacTs <= pendSacTs) {
        throw new Error('Bạn đã đạt hạn tối đa trong học kỳ nên không thể tạo phiếu thu mới (Đang có phiếu sạc chờ thanh toán ' + pendingSac.maGD + ').');
      }
    }
  } else if (loai === 'TU_LANH') {
    const svList = getStudentsList_(ss);
    const svRec = svList.find(s => (mssv && s.mssv.toLowerCase() === mssv.toLowerCase()) || (!mssv && phongInput && s.phong.toUpperCase() === phongInput.toUpperCase()));
    const curFridgeStr = svRec ? safeDateStr_(svRec.hanTuLanh) : '';
    const curFridgeTs = parseVnDateTs_(curFridgeStr);
    if (!resolvedDenNgay) {
      resolvedDenNgay = curFridgeStr ? addCalendarMonthsVn_(curFridgeStr, soLuong) : addCalendarMonthsVn_(todayVn, soLuong);
    }
    const newFridgeTs = parseVnDateTs_(resolvedDenNgay);
    if (curFridgeTs !== null && (newFridgeTs === null || newFridgeTs <= curFridgeTs)) {
      throw new Error('Bạn đã đạt hạn tối đa trong học kỳ nên không thể tạo phiếu thu mới (Hạn tủ lạnh hiện tại: ' + curFridgeStr + ').');
    }
  }

  let resolvedSacDenNgay = safeDateStr_(p.sacDenNgay) || resolvedDenNgay;
  if (thuKemSacDien) {
    const soThangSacCheck = parseMonthQty_(p.soThangSac, soLuong);
    const curSacStr = matchedVeh ? safeDateStr_(matchedVeh.sacDenNgay) : '';
    const curSacTs = parseVnDateTs_(curSacStr);
    if (!resolvedSacDenNgay) {
      resolvedSacDenNgay = curSacStr ? addCalendarMonthsVn_(curSacStr, soThangSacCheck) : addCalendarMonthsVn_(todayVn, soThangSacCheck);
    }
    const newSacTs = parseVnDateTs_(resolvedSacDenNgay);
    if (curSacTs !== null && (newSacTs === null || newSacTs <= curSacTs)) {
      throw new Error('Xe điện thẻ ' + soTheXe + ' đã đạt hạn sạc tối đa trong học kỳ (' + curSacStr + ') nên không thể tạo phiếu sạc mới.');
    }
  }

  const maGD = 'PT' + Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyMMddHHmmss') + Math.floor(Math.random() * 90 + 10);
  const ngayThu = formatNow_();
  const hoTen = safeStr_(p.hoTen) || (loai === 'XE_LUOT' ? 'Khách gửi xe lượt' : '');
  const phong = phongInput;
  const email = safeStr_(p.email).toLowerCase() || findStudentEmailByMssv_(ss, mssv);
  const phuongThuc = safeStr_(p.phuongThuc) || 'CHUYEN_KHOAN';
  const ghiChu = safeStr_(p.ghiChu);

  // Chỉ tạo phiếu ở trạng thái CHO_THANH_TOAN — CHƯA cập nhật hạn mới vào DataXe / DataSinhVien cho đến khi bấm Thanh toán!
  const shTx = ss.getSheetByName(SHEETS.TRANSACTIONS);
  shTx.appendRow([
    maGD, ngayThu, loai, cheDoThu, kyMoTa, tuNgay, resolvedDenNgay,
    mssv, hoTen, phong, email, soTheXe, bienSo,
    soLuong, donGia, thanhTien,
    phuongThuc, 'CHO_THANH_TOAN', ghiChu, authUser.email
  ]);

  // Nếu là xe mới chưa có trong DataXe thì chỉ đăng ký giữ chỗ Số thẻ xe với ThuDenNgay = '' (chưa cấp hạn mới)
  if ((isParking || isCharging) && !matchedVeh) {
    const inferredCat = isParking ? loai : normalizeVehicleCategory_(p.phanLoaiXe || 'XE_NOI_TRU', soTheXe, phongInput, roomMap, defPrefix);
    upsertVehicleRecordOnTx_(ss, {
      mode: isParking ? 'PARKING' : 'CHARGING',
      applyExpiry: false,
      soTheXe: soTheXe,
      phanLoaiXe: inferredCat,
      mssv: mssv,
      hoTen: hoTen,
      phong: phong,
      bienSoXe: bienSo,
      donGia: isParking ? donGia : getDefaultVehicleFee_(settings, inferredCat),
      denNgay: '',
      sacDenNgay: '',
      laXeDien: laXeDienFlag,
      mucPhiSacThang: Number(p.donGiaSac) || (isCharging ? donGia : Number(settings.GIA_SAC_DIEN || 100000))
    });
  }

  let extraMsg = '';
  if (thuKemSacDien) {
    const soThangSac = parseMonthQty_(p.soThangSac, soLuong);
    const donGiaSac = Math.max(0, Number(p.donGiaSac) || Number(settings.GIA_SAC_DIEN || 100000));
    const thanhTienSac = Math.round(soThangSac * donGiaSac);
    const sacTuNgay = safeDateStr_(p.sacTuNgay) || tuNgay;
    const sacRangeTxt = (sacTuNgay && resolvedSacDenNgay) ? (' (' + sacTuNgay + ' - ' + resolvedSacDenNgay + ')') : (resolvedSacDenNgay ? (' (Đến ' + resolvedSacDenNgay + ')') : '');
    const sacKyMoTa = safeStr_(p.sacKyMoTa) || (formatMonthsVn_(soThangSac) + ' tháng sạc điện' + sacRangeTxt);
    const maGDSac = 'PT' + Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyMMddHHmmss') + Math.floor(Math.random() * 90 + 10) + 'E';

    shTx.appendRow([
      maGDSac, ngayThu, 'SAC_DIEN', soThangSac > 1 ? 'NHIEU_THANG' : 'MOT_THANG', sacKyMoTa, sacTuNgay, resolvedSacDenNgay,
      mssv, hoTen, phong, email, soTheXe, bienSo,
      soThangSac, donGiaSac, thanhTienSac,
      phuongThuc, 'CHO_THANH_TOAN', ghiChu ? (ghiChu + ' (Thu kèm sạc xe điện)') : 'Thu kèm phí sạc xe điện theo tháng', authUser.email
    ]);

    extraMsg = ' & Phiếu sạc ' + maGDSac;
  }

  return {
    ok: true,
    message: 'Đã tạo phiếu thu ' + maGD + (soTheXe ? ' [Thẻ ' + soTheXe + ']' : '') + extraMsg + ' (Chờ thanh toán — Bấm "Thanh toán" tại Sổ cái phiếu thu sau khi khách nộp tiền để cập nhật hạn mới).',
    transactions: getTransactionsList_(ss),
    vehicles: getVehiclesList_(ss),
    students: getStudentsList_(ss)
  };
}

/* ================= NGHIỆP VỤ LẬP PHIẾU THU HÀNG LOẠT (16 CỘT DataXe CHUẨN V4.5) ================= */

function createBatchTransactions_(authUser, payload) {
  const items = Array.isArray(payload.items) ? payload.items : [];
  if (items.length === 0) throw new Error('Danh sách lập phiếu hàng loạt đang trống.');
  if (items.length > 500) throw new Error('Mỗi lần lập hàng loạt tối đa 500 dòng.');

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) {
    throw new Error('Hệ thống đang xử lý một lô giao dịch khác, vui lòng thử lại sau vài giây.');
  }

  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const settings = getSettingsMap_(ss);
    const roomMap = getRoomPrefixMap_(ss);
    const defPrefix = settings.PHONG_MAC_DINH_THE || 'T';
    const shVeh = ss.getSheetByName(SHEETS.VEHICLES);
    const shTx = ss.getSheetByName(SHEETS.TRANSACTIONS);
    const shSv = getStudentSheet_(ss);

    const svMap = {};
    const svVals = shSv.getDataRange().getValues();
    for (let i = 1; i < svVals.length; i++) {
      const mKey = safeStr_(svVals[i][0]).toLowerCase();
      if (mKey) {
        svMap[mKey] = {
          mssv: safeStr_(svVals[i][0]),
          hoTen: safeStr_(svVals[i][1]),
          phong: safeStr_(svVals[i][2]),
          email: safeStr_(svVals[i][3]).toLowerCase()
        };
      }
    }

    // Đọc DataXe (16 cột: 0:SoTheXe, 1:PhanLoaiXe, 2:MSSV, 3:HoTen, 4:Phong, 5:BienSoXe, 6:TenXe, 7:MucPhiThang, 8:ThuDenNgay, 9:LanNhacCuoi, 10:TrangThaiXe, 11:NgayHuy, 12:GhiChu, 13:LaXeDien, 14:MucPhiSacThang, 15:SacDenNgay)
    const vehLastRow = shVeh.getLastRow();
    const existingVehRows = vehLastRow >= 2 ? shVeh.getRange(2, 1, vehLastRow - 1, 17).getValues() : [];
    let existingVehModified = false;

    const newVehRows = [];
    const usedCards = {};
    const cardToRec = {};
    const plateToRec = {};
    const mssvToRec = {};

    const registerRecInMemory = (rowArr, isExisting) => {
      const st = safeStr_(rowArr[10]).toUpperCase();
      if (st === 'DA_HUY' || st === 'NGUNG_GUI') return null;
      const c = normalizeCardCode_(rowArr[0]);
      const pKey = uniquePlateKey_(rowArr[5]);
      const m = safeStr_(rowArr[2]).toLowerCase();
      const rec = { row: rowArr, isExisting: isExisting };
      if (c) {
        usedCards[c] = true;
        cardToRec[c] = rec;
      }
      if (pKey) plateToRec[pKey] = rec;
      if (m && !mssvToRec[m]) mssvToRec[m] = rec;
      return rec;
    };

    existingVehRows.forEach(r => registerRecInMemory(r, true));

    const allocNextCardInBatch = (cat) => {
      const rule = getCardRangeRule_(settings, cat);
      for (let num = rule.min; num <= rule.max; num++) {
        const candidate = formatCardCode_(rule.prefix, num);
        if (!usedCards[candidate]) {
          usedCards[candidate] = true;
          return candidate;
        }
      }
      throw new Error(
        rule.label + ' (' + formatCardCode_(rule.prefix, rule.min) + ' - ' + formatCardCode_(rule.prefix, rule.max) + ') đã hết số thẻ trống!'
      );
    };

    const phuongThucChung = safeStr_(payload.phuongThuc) || 'CHUYEN_KHOAN';
    const ghiChuChung = safeStr_(payload.ghiChuChung);
    const advanceExistingExpiry = payload.advanceExistingExpiry !== false;
    const ngayThu = formatNow_();
    const todayVn = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy');
    const batchTsPrefix = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyMMddHHmmss');

    // Bản đồ các phiếu đang CHO_THANH_TOAN hiện có để chống tạo phiếu trùng hạn khi chưa thanh toán
    const existingPendingParkingByCard = {};
    const existingPendingChargingByCard = {};
    const allExistingTxs = getTransactionsList_(ss);
    allExistingTxs.forEach(t => {
      if (t.trangThai !== 'CHO_THANH_TOAN' || !t.soTheXe) return;
      if (isParkingType_(t.loaiDichVu) && !existingPendingParkingByCard[t.soTheXe]) {
        existingPendingParkingByCard[t.soTheXe] = t;
      } else if (t.loaiDichVu === 'SAC_DIEN' && !existingPendingChargingByCard[t.soTheXe]) {
        existingPendingChargingByCard[t.soTheXe] = t;
      }
    });

    const newTxRows = [];
    let totalBatchAmount = 0;

    for (let idx = 0; idx < items.length; idx++) {
      const item = items[idx] || {};
      const rowLabel = 'Dòng #' + (idx + 1);

      const mssvRaw = safeStr_(item.mssv);
      const svInfo = mssvRaw ? svMap[mssvRaw.toLowerCase()] : null;

      let soTheXe = normalizeCardCode_(item.soTheXe);
      let bienSo = safeStr_(item.bienSoXe).toUpperCase();
      const plateKey = uniquePlateKey_(bienSo);

      let matchedRec = (soTheXe && cardToRec[soTheXe])
        || (plateKey && plateToRec[plateKey])
        || (mssvRaw && mssvToRec[mssvRaw.toLowerCase()])
        || null;

      const itemPhong = safeStr_(item.phong) || (svInfo ? svInfo.phong : '') || (matchedRec ? safeStr_(matchedRec.row[4]) : '');

      let loai = safeStr_(item.loaiDichVu).toUpperCase();
      if (!loai || loai === 'XE_NOI_TRU' || loai === 'XE_NOI_TRU_NAM' || loai === 'XE_NOI_TRU_NU') {
        loai = normalizeVehicleCategory_(
          item.phanLoaiXe || (matchedRec ? matchedRec.row[1] : loai),
          soTheXe || (matchedRec ? matchedRec.row[0] : ''),
          itemPhong,
          roomMap,
          defPrefix
        );
      } else if (loai === 'XE_NGOAI') {
        loai = 'XE_NGOAI_1';
      }

      if (isFreeGuestType_(loai)) {
        throw new Error(rowLabel + ': Xe khách học Tiếng Anh (AV / TA) miễn phí và không hết hạn, không lập phiếu thu tiền.');
      }

      const isParking = isParkingType_(loai);
      const isCharging = loai === 'SAC_DIEN';
      if (!isParking && !isCharging) {
        throw new Error(rowLabel + ': Thu xe hàng loạt chỉ áp dụng cho dịch vụ Gửi xe và Sạc xe điện.');
      }

      const tuNgay = safeDateStr_(item.tuNgay);
      const denNgay = safeDateStr_(item.denNgay);
      const ngayDangKyItem = safeDateStr_(item.ngayDangKy);
      const tsStart = tuNgay ? parseVnDateTs_(tuNgay) : null;
      const tsEnd = denNgay ? parseVnDateTs_(denNgay) : null;

      if (tuNgay && tsStart === null) {
        throw new Error(rowLabel + ': "Từ ngày" (' + tuNgay + ') không đúng định dạng dd/MM/yyyy.');
      }
      if (denNgay && tsEnd === null) {
        throw new Error(rowLabel + ': "Thu đến ngày" (' + denNgay + ') không đúng định dạng dd/MM/yyyy.');
      }
      if (tsStart !== null && tsEnd !== null && tsEnd < tsStart) {
        throw new Error(rowLabel + ': "Thu đến ngày" (' + denNgay + ') nhỏ hơn "Từ ngày" (' + tuNgay + ').');
      }

      const phanLoaiXe = isParking
        ? loai
        : normalizeVehicleCategory_(item.phanLoaiXe || (matchedRec ? matchedRec.row[1] : 'XE_NOI_TRU'), soTheXe, itemPhong || (matchedRec ? matchedRec.row[4] : ''), roomMap, defPrefix);

      if (isParking) {
        if (!bienSo && matchedRec && safeStr_(matchedRec.row[5])) {
          bienSo = safeStr_(matchedRec.row[5]).toUpperCase();
        }
        if (!bienSo && Boolean(item.laXeDien || item.thuKemSacDien)) {
          if (!soTheXe) soTheXe = matchedRec ? normalizeCardCode_(matchedRec.row[0]) : allocNextCardInBatch(phanLoaiXe);
          bienSo = 'XE-DIEN-' + soTheXe;
        }
        if (!bienSo && (soTheXe || matchedRec || mssvRaw)) {
          bienSo = 'KHÔNG';
        }
        if (!bienSo) throw new Error(rowLabel + ': Thiếu Biển số xe.');

        const uPlateNow = uniquePlateKey_(bienSo);
        if (soTheXe) {
          soTheXe = validateCardCodeInRange_(settings, phanLoaiXe, soTheXe);
          const cardOwner = cardToRec[soTheXe];
          const uCardOwnerPlate = cardOwner ? uniquePlateKey_(cardOwner.row[5]) : '';
          if (cardOwner && uCardOwnerPlate && uPlateNow && uCardOwnerPlate !== uPlateNow) {
            throw new Error(rowLabel + ': Số thẻ "' + soTheXe + '" đang cấp cho xe biển số ' + safeStr_(cardOwner.row[5]) + '.');
          }
          if (uPlateNow) {
            const plateOwner = plateToRec[uPlateNow];
            if (plateOwner && normalizeCardCode_(plateOwner.row[0]) && normalizeCardCode_(plateOwner.row[0]) !== soTheXe) {
              throw new Error(rowLabel + ': Biển số "' + bienSo + '" đã mang số thẻ ' + safeStr_(plateOwner.row[0]) + '.');
            }
          }
          usedCards[soTheXe] = true;
        } else if (matchedRec && matchedRec.row[0]) {
          const oldCard = normalizeCardCode_(matchedRec.row[0]);
          try {
            soTheXe = validateCardCodeInRange_(settings, phanLoaiXe, oldCard);
          } catch (e) {
            soTheXe = allocNextCardInBatch(phanLoaiXe);
          }
        } else {
          soTheXe = allocNextCardInBatch(phanLoaiXe);
        }
      } else {
        if (!soTheXe && !bienSo && !matchedRec) {
          throw new Error(rowLabel + ': Cần có Số thẻ xe, Biển số xe hoặc MSSV để thu tiền sạc điện.');
        }
        if (matchedRec) {
          if (!soTheXe) soTheXe = normalizeCardCode_(matchedRec.row[0]);
          if (!bienSo) bienSo = safeStr_(matchedRec.row[5]) || 'KHÔNG';
        } else {
          if (soTheXe) {
            soTheXe = validateCardCodeInRange_(settings, phanLoaiXe, soTheXe);
            usedCards[soTheXe] = true;
          } else {
            soTheXe = allocNextCardInBatch(phanLoaiXe);
          }
          if (!bienSo) bienSo = 'XE-DIEN-' + soTheXe;
        }
      }

      const hoTen = safeStr_(item.hoTen) || (matchedRec ? safeStr_(matchedRec.row[3]) : '') || (svInfo ? svInfo.hoTen : '');
      if (!hoTen) throw new Error(rowLabel + ' (Thẻ ' + soTheXe + '): Thiếu Họ và tên người nộp.');

      const mssv = mssvRaw || (matchedRec ? safeStr_(matchedRec.row[2]) : '') || (svInfo ? svInfo.mssv : '');
      const phong = itemPhong || (matchedRec ? safeStr_(matchedRec.row[4]) : '');
      const emailForTx = (safeStr_(item.email) || (svInfo ? svInfo.email : '')).toLowerCase();
      const tenXe = safeStr_(item.tenXe) || (matchedRec ? safeStr_(matchedRec.row[6]) : '');

      const soLuong = parseMonthQty_(item.soLuong, 1);
      const defaultPrice = isCharging ? Number(settings.GIA_SAC_DIEN || 100000) : getDefaultVehicleFee_(settings, phanLoaiXe);
      const donGia = item.donGia !== undefined && item.donGia !== '' ? Math.max(0, Number(item.donGia) || 0) : defaultPrice;
      const thanhTien = Math.round(soLuong * donGia);
      totalBatchAmount += thanhTien;

      // Xác định Hạn mới dự kiến sẽ cấp sau khi thanh toán & Chặn tạo phiếu nếu Hạn mới <= Hạn cũ (không thể tăng hạn)
      const oldEndStr = matchedRec ? safeDateStr_(isCharging ? matchedRec.row[15] : matchedRec.row[8]) : '';
      const curEndTs = parseVnDateTs_(oldEndStr);
      let resolvedDenNgay = denNgay;
      if (!resolvedDenNgay) {
        if (oldEndStr) {
          resolvedDenNgay = advanceExistingExpiry ? addCalendarMonthsVn_(oldEndStr, soLuong) : oldEndStr;
        } else {
          const baseStartForNew = ngayDangKyItem || (matchedRec ? safeDateStr_(matchedRec.row[16]) : '') || todayVn;
          resolvedDenNgay = addCalendarMonthsVn_(baseStartForNew, soLuong);
        }
      }
      const targetEndTs = parseVnDateTs_(resolvedDenNgay);

      if (curEndTs !== null && (targetEndTs === null || targetEndTs <= curEndTs)) {
        throw new Error(rowLabel + ' (Thẻ ' + soTheXe + '): Bạn đã đạt hạn tối đa trong học kỳ nên không thể tạo phiếu thu mới (Hạn hiện tại: ' + oldEndStr + ').');
      }

      const pendingHit = isCharging ? existingPendingChargingByCard[soTheXe] : existingPendingParkingByCard[soTheXe];
      if (pendingHit) {
        const pendTs = parseVnDateTs_(pendingHit.denNgay);
        if (pendTs === null || targetEndTs === null || targetEndTs <= pendTs) {
          throw new Error(rowLabel + ' (Thẻ ' + soTheXe + '): Bạn đã đạt hạn tối đa trong học kỳ nên không thể tạo phiếu thu mới (Đang có phiếu chờ thanh toán ' + pendingHit.maGD + (pendingHit.denNgay ? ' đến hạn ' + pendingHit.denNgay : '') + ').');
        }
      }

      const thuKemSacDien = Boolean(item.thuKemSacDien) && isParking;
      const laXeDienFlag = Boolean(item.laXeDien) || isCharging || thuKemSacDien;
      const donGiaSac = Math.max(0, Number(item.donGiaSac) || Number(settings.GIA_SAC_DIEN || 100000));
      const soThangSac = parseMonthQty_(item.soThangSac, soLuong);
      let resolvedSacDenNgay = safeDateStr_(item.sacDenNgay) || resolvedDenNgay;

      if (thuKemSacDien) {
        const oldSacStr = matchedRec ? safeDateStr_(matchedRec.row[15]) : '';
        const curSacTs = parseVnDateTs_(oldSacStr);
        if (!safeDateStr_(item.sacDenNgay) && oldSacStr && !denNgay) {
          resolvedSacDenNgay = advanceExistingExpiry ? addCalendarMonthsVn_(oldSacStr, soThangSac) : oldSacStr;
        }
        const targetSacTs = parseVnDateTs_(resolvedSacDenNgay);
        if (curSacTs !== null && (targetSacTs === null || targetSacTs <= curSacTs)) {
          throw new Error(rowLabel + ' (Thẻ ' + soTheXe + '): Đã đạt hạn sạc điện tối đa trong học kỳ (' + oldSacStr + ') nên không thể tạo phiếu sạc mới.');
        }
      }

      const cheDoThu = safeStr_(item.cheDoThu) || (soLuong > 1 ? 'NHIEU_THANG' : 'MOT_THANG');
      const slTxt = formatMonthsVn_(soLuong);
      const rangeSuffix = (tuNgay && resolvedDenNgay)
        ? (' (' + tuNgay + ' - ' + resolvedDenNgay + ')')
        : (resolvedDenNgay ? (' (Đến ' + resolvedDenNgay + ')') : '');
      const kyMoTa = safeStr_(item.kyMoTa) || ((isCharging ? 'Sạc điện ' : '') + slTxt + ' tháng' + rangeSuffix);
      const rowGhiChu = [safeStr_(item.ghiChu), ghiChuChung].filter(Boolean).join(' | ') || 'Lập phiếu hàng loạt';
      const maGD = 'PT' + batchTsPrefix + String(idx + 1).padStart(3, '0');

      // Lưu phiếu ở trạng thái CHO_THANH_TOAN — CHƯA cập nhật ThuDenNgay / SacDenNgay vào DataXe!
      newTxRows.push([
        maGD, ngayThu, loai, cheDoThu, kyMoTa, tuNgay, resolvedDenNgay,
        mssv, hoTen, phong, emailForTx, soTheXe, bienSo,
        soLuong, donGia, thanhTien,
        phuongThucChung, 'CHO_THANH_TOAN', rowGhiChu, authUser.email
      ]);

      if (matchedRec) {
        const r = matchedRec.row;
        let rowMetaChanged = false;
        if (r[0] !== soTheXe) { r[0] = soTheXe; rowMetaChanged = true; }
        if (isParking && r[1] !== phanLoaiXe) { r[1] = phanLoaiXe; rowMetaChanged = true; }
        if (isParking && donGia > 0 && Number(r[7]) !== donGia) { r[7] = donGia; rowMetaChanged = true; }
        if (laXeDienFlag && r[13] !== 'CO') { r[13] = 'CO'; rowMetaChanged = true; }
        if (laXeDienFlag && !Number(r[14])) { r[14] = isCharging ? donGia : donGiaSac; rowMetaChanged = true; }
        if (mssv && !r[2]) { r[2] = mssv; rowMetaChanged = true; }
        if (hoTen && !r[3]) { r[3] = hoTen; rowMetaChanged = true; }
        if (phong && !r[4]) { r[4] = phong; rowMetaChanged = true; }
        if (bienSo && !r[5]) { r[5] = bienSo; rowMetaChanged = true; }
        if (tenXe && !r[6]) { r[6] = tenXe; rowMetaChanged = true; }
        if (ngayDangKyItem && (!safeStr_(r[16]) || item.updateNgayDangKy) && safeDateStr_(r[16]) !== ngayDangKyItem) {
          r[16] = ngayDangKyItem;
          rowMetaChanged = true;
        }
        // TUYỆT ĐỐI KHÔNG CẬP NHẬT r[8] (ThuDenNgay) VÀ r[15] (SacDenNgay) KHI MỚI TẠO PHIẾU (CHỜ THANH TOÁN)

        cardToRec[soTheXe] = matchedRec;
        const uAfter = uniquePlateKey_(bienSo);
        if (uAfter) plateToRec[uAfter] = matchedRec;
        if (rowMetaChanged && matchedRec.isExisting) existingVehModified = true;
      } else {
        // Xe mới chưa có trong DataXe: cấp giữ chỗ Số thẻ xe nhưng để trống ThuDenNgay & SacDenNgay cho đến khi bấm Thanh toán
        const newVehRow = [
          soTheXe,
          phanLoaiXe,
          mssv,
          hoTen,
          phong,
          bienSo,
          tenXe || (laXeDienFlag ? 'Xe điện sinh viên' : ''),
          isParking ? donGia : getDefaultVehicleFee_(settings, phanLoaiXe),
          '',
          '',
          'DANG_GUI',
          '',
          '',
          laXeDienFlag ? 'CO' : 'KHONG',
          laXeDienFlag ? (isCharging ? donGia : donGiaSac) : 0,
          '',
          ngayDangKyItem || todayVn
        ];
        newVehRows.push(newVehRow);
        matchedRec = registerRecInMemory(newVehRow, false);
      }

      if (isCharging) {
        existingPendingChargingByCard[soTheXe] = { maGD: maGD, denNgay: resolvedDenNgay };
      } else {
        existingPendingParkingByCard[soTheXe] = { maGD: maGD, denNgay: resolvedDenNgay };
      }

      if (thuKemSacDien) {
        const thanhTienSac = Math.round(soThangSac * donGiaSac);
        totalBatchAmount += thanhTienSac;
        const sacTu = safeDateStr_(item.sacTuNgay) || tuNgay;
        const sacSuffix = (sacTu && resolvedSacDenNgay)
          ? (' (' + sacTu + ' - ' + resolvedSacDenNgay + ')')
          : (resolvedSacDenNgay ? (' (Đến ' + resolvedSacDenNgay + ')') : '');
        const sacKyMoTa = formatMonthsVn_(soThangSac) + ' tháng sạc điện' + sacSuffix;
        const maGDSac = maGD + 'E';

        newTxRows.push([
          maGDSac, ngayThu, 'SAC_DIEN', soThangSac > 1 ? 'NHIEU_THANG' : 'MOT_THANG', sacKyMoTa, sacTu, resolvedSacDenNgay,
          mssv, hoTen, phong, emailForTx, soTheXe, bienSo,
          soThangSac, donGiaSac, thanhTienSac,
          phuongThucChung, 'CHO_THANH_TOAN', rowGhiChu + ' (Thu kèm sạc xe điện)', authUser.email
        ]);
        existingPendingChargingByCard[soTheXe] = { maGD: maGDSac, denNgay: resolvedSacDenNgay };
      }
    }

    if (existingVehModified && existingVehRows.length > 0) {
      shVeh.getRange(2, 1, existingVehRows.length, 17).setValues(existingVehRows);
    }
    if (newVehRows.length > 0) {
      shVeh.getRange(shVeh.getLastRow() + 1, 1, newVehRows.length, 17).setValues(newVehRows);
    }
    if (newTxRows.length > 0) {
      shTx.getRange(shTx.getLastRow() + 1, 1, newTxRows.length, 20).setValues(newTxRows);
    }

    return {
      ok: true,
      message: 'Đã tạo ' + newTxRows.length + ' phiếu thu (Chờ thanh toán)' +
        (newVehRows.length ? ' & cấp giữ chỗ ' + newVehRows.length + ' thẻ xe mới' : '') +
        ' — Tổng tiền: ' + totalBatchAmount.toLocaleString('vi-VN') + ' VNĐ. Khi khách thanh toán xong, hãy tích chọn thanh toán tại mục Phiếu thu để cập nhật hạn mới.',
      createdTxCount: newTxRows.length,
      createdVehCount: newVehRows.length,
      totalAmount: totalBatchAmount,
      transactions: getTransactionsList_(ss),
      vehicles: getVehiclesList_(ss),
      students: getStudentsList_(ss)
    };
  } finally {
    lock.releaseLock();
  }
}

/* ================= XÁC NHẬN THANH TOÁN PHIẾU THU (ĐƠN LẺ & HÀNG LOẠT -> CẬP NHẬT HẠN MỚI) ================= */

function canUserConfirmPayment_(authUser, settings) {
  if (!authUser) return false;
  const role = safeStr_(authUser.vaiTro).toLowerCase();
  if (role === 'admin') return true;
  const st = settings || {};
  const allowedRolesRaw = safeStr_(st.QUYEN_BAM_THANH_TOAN || 'admin,ke_toan,nguoi_thanh_toan').toLowerCase();
  const allowedRoles = allowedRolesRaw.split(/[,;\s]+/).filter(Boolean);
  if (allowedRoles.indexOf(role) !== -1) return true;

  const extraEmailsRaw = safeStr_(st.DS_USER_BAM_THANH_TOAN).toLowerCase();
  if (extraEmailsRaw) {
    const allowedEmails = extraEmailsRaw.split(/[,;\s\n]+/).map(s => s.trim()).filter(Boolean);
    if (allowedEmails.indexOf(safeStr_(authUser.email).toLowerCase()) !== -1) return true;
  }
  return false;
}

function confirmTransactionsPayment_(authUser, payload) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = getSettingsMap_(ss);
  if (!canUserConfirmPayment_(authUser, settings)) {
    throw new Error('Tài khoản của bạn chưa được cấp quyền bấm Thanh toán. Vui lòng liên hệ Admin cài đặt User người bấm thanh toán.');
  }

  const maGDsRaw = Array.isArray(payload.maGDs) ? payload.maGDs : (payload.maGD ? [payload.maGD] : []);
  const targetMap = {};
  maGDsRaw.forEach(id => {
    const k = safeStr_(id);
    if (k) targetMap[k] = { refCode: '' };
  });
  if (Object.keys(targetMap).length === 0) {
    throw new Error('Vui lòng chọn ít nhất 1 phiếu thu chờ thanh toán.');
  }

  return reconcileInvoicesByMap_(ss, targetMap, {
    kenhGachNo: 'THU_CONG',
    actorEmail: authUser.email,
    actorDisplay: authUser.hoTen + ' (' + authUser.email + ')',
    overridePhuongThuc: safeStr_(payload.phuongThuc)
  });
}

function reconcileInvoicesByMap_(ss, targetMap, actorInfo) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) {
    throw new Error('Hệ thống đang xử lý giao dịch khác, vui lòng thử lại sau vài giây.');
  }

  try {
    const settings = getSettingsMap_(ss);
    const roomMap = getRoomPrefixMap_(ss);
    const defPrefix = settings.PHONG_MAC_DINH_THE || 'T';
    const shTx = ss.getSheetByName(SHEETS.TRANSACTIONS);
    const shVeh = ss.getSheetByName(SHEETS.VEHICLES);
    const shPayHist = ss.getSheetByName(SHEETS.PAYMENT_HISTORY);

    const txLastRow = shTx.getLastRow();
    if (txLastRow < 2) return { ok: false, paidCount: 0, message: 'Sổ cái phiếu thu đang trống.' };
    const txColCount = Math.max(shTx.getLastColumn(), 25);
    const txRows = shTx.getRange(2, 1, txLastRow - 1, txColCount).getValues();

    const vehLastRow = shVeh.getLastRow();
    const vehRows = vehLastRow >= 2 ? shVeh.getRange(2, 1, vehLastRow - 1, 17).getValues() : [];
    let vehModified = false;
    const newVehRows = [];
    const newHistRows = [];

    const cardToVeh = {};
    const plateToVeh = {};
    const mssvToVeh = {};
    vehRows.forEach(r => {
      const st = safeStr_(r[10]).toUpperCase();
      if (st === 'DA_HUY' || st === 'NGUNG_GUI') return;
      const c = normalizeCardCode_(r[0]);
      const p = uniquePlateKey_(r[5]);
      const m = safeStr_(r[2]).toLowerCase();
      if (c) cardToVeh[c] = r;
      if (p) plateToVeh[p] = r;
      if (m && !mssvToVeh[m]) mssvToVeh[m] = r;
    });

    const svList = getStudentsList_(ss);
    const svFridgeMap = {};
    svList.forEach(s => {
      if (s.mssv) svFridgeMap[s.mssv.toLowerCase()] = s.hanTuLanh || '';
    });

    const nowStr = formatNow_();
    const todayVn = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy');
    const tsCode = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyMMddHHmmss');
    const kenh = actorInfo.kenhGachNo || 'THU_CONG';
    const actorEmail = actorInfo.actorEmail || 'system@bankopenapi.com';
    const actorDisplay = actorInfo.actorDisplay || actorEmail;
    const overridePhuongThuc = safeStr_(actorInfo.overridePhuongThuc);

    let paidCount = 0;
    let totalPaidAmount = 0;

    for (let i = 0; i < txRows.length; i++) {
      const tRow = txRows[i];
      while (tRow.length < 25) tRow.push('');
      const maGD = safeStr_(tRow[0]);
      if (!maGD || !targetMap[maGD]) continue;

      const curStatus = safeStr_(tRow[17]) || 'DA_THU';
      if (curStatus !== 'CHO_THANH_TOAN') continue;

      const matchMeta = targetMap[maGD] || {};
      const loai = safeStr_(tRow[2]);
      const mssv = safeStr_(tRow[7]);
      const hoTen = safeStr_(tRow[8]);
      const phong = safeStr_(tRow[9]);
      const soTheXe = normalizeCardCode_(tRow[11]);
      const bienSo = safeStr_(tRow[12]).toUpperCase();
      const soLuong = parseMonthQty_(tRow[13], 1);
      const donGia = Number(tRow[14]) || 0;
      const thanhTien = Number(tRow[15]) || Math.round(soLuong * donGia);
      let denNgay = safeDateStr_(tRow[6]);
      let hanCu = '';

      const isParking = isParkingType_(loai);
      const isCharging = loai === 'SAC_DIEN';
      const uPlate = uniquePlateKey_(bienSo);

      if (isParking || isCharging) {
        let vRow = (soTheXe && cardToVeh[soTheXe])
          || (uPlate && plateToVeh[uPlate])
          || (mssv && mssvToVeh[mssv.toLowerCase()])
          || null;

        if (vRow) {
          if (isParking && !isFreeGuestType_(vRow[1])) {
            hanCu = safeDateStr_(vRow[8]);
            if (!denNgay) {
              denNgay = hanCu ? addCalendarMonthsVn_(hanCu, soLuong) : addCalendarMonthsVn_(safeDateStr_(vRow[16]) || todayVn, soLuong);
              tRow[6] = denNgay;
            }
            const curTs = parseVnDateTs_(hanCu);
            const newTs = parseVnDateTs_(denNgay);
            if (newTs !== null && (curTs === null || newTs > curTs)) {
              vRow[8] = denNgay;
              vehModified = true;
            }
            if (donGia > 0 && Number(vRow[7]) !== donGia) {
              vRow[7] = donGia;
              vehModified = true;
            }
          } else if (isCharging) {
            hanCu = safeDateStr_(vRow[15]);
            if (!denNgay) {
              denNgay = hanCu ? addCalendarMonthsVn_(hanCu, soLuong) : addCalendarMonthsVn_(todayVn, soLuong);
              tRow[6] = denNgay;
            }
            const curSacTs = parseVnDateTs_(hanCu);
            const newSacTs = parseVnDateTs_(denNgay);
            vRow[13] = 'CO';
            if (donGia > 0) vRow[14] = donGia;
            if (newSacTs !== null && (curSacTs === null || newSacTs > curSacTs)) {
              vRow[15] = denNgay;
            }
            vehModified = true;
          }
        } else {
          const cat = isParking ? loai : normalizeVehicleCategory_('XE_NOI_TRU', soTheXe, phong, roomMap, defPrefix);
          const cardCode = soTheXe || generateNextCardCode_(ss, cat);
          if (!denNgay) {
            denNgay = addCalendarMonthsVn_(todayVn, soLuong);
            tRow[6] = denNgay;
          }
          const createdV = [
            cardCode, cat, mssv, hoTen, phong, bienSo || 'KHÔNG',
            isCharging ? 'Xe điện sinh viên' : '',
            isParking ? (donGia || getDefaultVehicleFee_(settings, cat)) : getDefaultVehicleFee_(settings, cat),
            isParking ? denNgay : '',
            '', 'DANG_GUI', '', '',
            isCharging ? 'CO' : 'KHONG',
            isCharging ? (donGia || Number(settings.GIA_SAC_DIEN || 100000)) : 0,
            isCharging ? denNgay : '',
            todayVn
          ];
          newVehRows.push(createdV);
          cardToVeh[cardCode] = createdV;
          if (uPlate) plateToVeh[uPlate] = createdV;
        }
      } else if (loai === 'TU_LANH') {
        hanCu = mssv ? (svFridgeMap[mssv.toLowerCase()] || '') : '';
        if (!denNgay) {
          denNgay = addCalendarMonthsVn_(hanCu || todayVn, soLuong);
          tRow[6] = denNgay;
        }
        updateStudentFridgeUntil_(ss, mssv, phong, denNgay);
      }

      if (overridePhuongThuc) tRow[16] = overridePhuongThuc;
      else if (kenh.indexOf('BANKOPENAPI') === 0) tRow[16] = 'CHUYEN_KHOAN';

      tRow[17] = 'DA_THU';
      const oldNote = safeStr_(tRow[18]);
      const refSuffix = matchMeta.refCode ? (' • ' + matchMeta.refCode) : '';
      const payTag = '[Đã TT ' + nowStr + ' bởi ' + actorDisplay + refSuffix + ']';
      tRow[18] = oldNote ? (oldNote + ' ' + payTag) : payTag;
      tRow[20] = nowStr;
      tRow[21] = actorDisplay;
      if (matchMeta.prId && !tRow[22]) tRow[22] = matchMeta.prId;
      if (matchMeta.boaCode && !tRow[23]) tRow[23] = matchMeta.boaCode;

      paidCount++;
      totalPaidAmount += thanhTien;

      newHistRows.push([
        'LSTT' + tsCode + String(paidCount).padStart(3, '0'),
        nowStr,
        maGD,
        loai,
        soTheXe,
        bienSo,
        mssv,
        hoTen,
        phong,
        thanhTien,
        hanCu || '(Chưa có hạn cũ)',
        denNgay || '-',
        kenh,
        actorEmail,
        actorDisplay,
        matchMeta.refCode || safeStr_(tRow[23]) || ''
      ]);
    }

    if (paidCount === 0) {
      return {
        ok: false,
        paidCount: 0,
        message: 'Không có phiếu chờ thanh toán nào mới cần gạch nợ.',
        transactions: getTransactionsList_(ss),
        paymentHistory: getPaymentHistoryList_(ss),
        vehicles: getVehiclesList_(ss),
        students: getStudentsList_(ss)
      };
    }

    shTx.getRange(2, 1, txRows.length, txColCount).setValues(txRows);
    if (vehModified && vehRows.length > 0) {
      shVeh.getRange(2, 1, vehRows.length, 17).setValues(vehRows);
    }
    if (newVehRows.length > 0) {
      shVeh.getRange(shVeh.getLastRow() + 1, 1, newVehRows.length, 17).setValues(newVehRows);
    }
    if (shPayHist && newHistRows.length > 0) {
      shPayHist.getRange(shPayHist.getLastRow() + 1, 1, newHistRows.length, 16).setValues(newHistRows);
    }

    return {
      ok: true,
      paidCount: paidCount,
      totalPaidAmount: totalPaidAmount,
      message: 'Đã xác nhận thanh toán ' + paidCount + ' phiếu thu (' + totalPaidAmount.toLocaleString('vi-VN') + ' VNĐ) — Người thực hiện: ' + actorDisplay + ' — Đã cập nhật ngày hạn mới!',
      transactions: getTransactionsList_(ss),
      paymentHistory: getPaymentHistoryList_(ss),
      vehicles: getVehiclesList_(ss),
      students: getStudentsList_(ss)
    };
  } finally {
    lock.releaseLock();
  }
}

/* ================= GỬI MAIL ĐỀ NGHỊ THANH TOÁN (CHỈ GỬI KHI ADMIN BẤM, KÈM LINK CÀI ĐẶT) ================= */

function buildInvoicePaymentUrl_(settings, webAppUrl, maGD, mssv) {
  let base = safeStr_(settings.LINK_THANH_TOAN) || safeStr_(webAppUrl);
  if (!base) return '';
  if (base.indexOf('{{MA_PHIEU}}') !== -1 || base.indexOf('{{MSSV}}') !== -1) {
    return base
      .replace(/\{\{MA_PHIEU\}\}/g, encodeURIComponent(maGD || ''))
      .replace(/\{\{MSSV\}\}/g, encodeURIComponent(mssv || ''));
  }
  const sep = base.indexOf('?') !== -1 ? '&' : '?';
  return base + sep + 'pay=' + encodeURIComponent(maGD || '') + (mssv ? ('&mssv=' + encodeURIComponent(mssv)) : '');
}

function sendPaymentRequestEmails_(authUser, payload) {
  const maGDs = Array.isArray(payload.maGDs) ? payload.maGDs.map(x => safeStr_(x)).filter(Boolean) : [];
  if (maGDs.length === 0) throw new Error('Vui lòng chọn ít nhất 1 phiếu chờ thanh toán để gửi email đề nghị thanh toán.');

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = getSettingsMap_(ss);
  const shTx = ss.getSheetByName(SHEETS.TRANSACTIONS);
  const shLog = ss.getSheetByName(SHEETS.EMAIL_LOGS);
  const lastRow = shTx.getLastRow();
  if (lastRow < 2) return { ok: false, message: 'Sổ cái phiếu thu đang trống.' };

  let webAppUrl = '';
  try { webAppUrl = ScriptApp.getService().getUrl() || ''; } catch (e) {}

  const svEmailMap = {};
  const shSv = getStudentSheet_(ss);
  if (shSv && shSv.getLastRow() >= 2) {
    const sVals = shSv.getRange(2, 1, shSv.getLastRow() - 1, 4).getValues();
    sVals.forEach(r => {
      const k = safeStr_(r[0]).toLowerCase();
      const em = safeStr_(r[3]).trim();
      if (k && em) svEmailMap[k] = em;
    });
  }

  const colCount = Math.max(shTx.getLastColumn(), 25);
  const txRows = shTx.getRange(2, 1, lastRow - 1, colCount).getValues();
  const targetSet = {};
  maGDs.forEach(id => { targetSet[id] = true; });

  const subjectTpl = settings.TIEU_DE_MAIL_THANH_TOAN || '[KTX HCMUE] Đề nghị thanh toán phí dịch vụ - Phiếu {{MA_PHIEU}} ({{DICH_VU}})';
  const bodyTpl = settings.NOI_DUNG_MAIL_THANH_TOAN ||
    'Xin chào {{HO_TEN}},\nĐề nghị thanh toán phiếu {{MA_PHIEU}} - Số tiền: {{SO_TIEN}} VNĐ.\nLink thanh toán QR: {{LINK_THANH_TOAN}}';

  let quota = MailApp.getRemainingDailyQuota();
  let sentCount = 0;
  let skippedCount = 0;
  let txModified = false;
  const nowStr = formatNow_();

  for (let i = 0; i < txRows.length; i++) {
    const r = txRows[i];
    while (r.length < 25) r.push('');
    const maGD = safeStr_(r[0]);
    if (!maGD || !targetSet[maGD]) continue;

    const st = safeStr_(r[17]) || 'DA_THU';
    if (st !== 'CHO_THANH_TOAN') {
      skippedCount++;
      continue;
    }

    const mssv = safeStr_(r[7]);
    const hoTen = safeStr_(r[8]) || 'Sinh viên / Quý khách';
    const phong = safeStr_(r[9]) || 'N/A';
    const email = safeStr_(r[10]).trim() || (mssv ? (svEmailMap[mssv.toLowerCase()] || '') : '');
    if (!email) {
      skippedCount++;
      continue;
    }
    if (quota <= 0) {
      throw new Error('Đã hết hạn mức gửi Gmail trong ngày (Đã gửi ' + sentCount + ' email).');
    }

    const loai = safeStr_(r[2]);
    const dichVuLabel = SERVICE_LABELS[loai] || loai;
    const kyMoTa = safeStr_(r[4]);
    const hanMoi = safeDateStr_(r[6]) || '-';
    const soTheXe = normalizeCardCode_(r[11]) || '-';
    const bienSo = safeStr_(r[12]) || '-';
    const thanhTien = Number(r[15]) || 0;
    const soTienStr = thanhTien.toLocaleString('vi-VN');
    const payUrl = buildInvoicePaymentUrl_(settings, webAppUrl, maGD, mssv);

    const replaceTokens = (str) => String(str || '')
      .replace(/\{\{MA_PHIEU\}\}/g, maGD)
      .replace(/\{\{HO_TEN\}\}/g, hoTen)
      .replace(/\{\{MSSV\}\}/g, mssv || 'N/A')
      .replace(/\{\{PHONG\}\}/g, phong)
      .replace(/\{\{DICH_VU\}\}/g, dichVuLabel)
      .replace(/\{\{SO_THE_XE\}\}/g, soTheXe)
      .replace(/\{\{BIEN_SO\}\}/g, bienSo)
      .replace(/\{\{KY_MO_TA\}\}/g, kyMoTa)
      .replace(/\{\{HAN_MOI\}\}/g, hanMoi)
      .replace(/\{\{SO_TIEN\}\}/g, soTienStr)
      .replace(/\{\{LINK_THANH_TOAN\}\}/g, payUrl || '(Tra cứu mã QR tại trang chủ Hệ thống Phí dịch vụ KTX)');

    const plainBody = replaceTokens(bodyTpl);
    const htmlParagraphs = plainBody
      .split(/\r?\n/)
      .map(line => line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'))
      .join('<br>');

    const ctaHtml = payUrl
      ? '<div style="margin:20px 0;"><a href="' + payUrl + '" target="_blank" style="display:inline-block;background:#0f4c81;color:#ffffff;font-weight:bold;text-decoration:none;padding:12px 22px;border-radius:8px;font-size:14px;">👉 BẤM VÀO ĐÂY ĐỂ XEM MÃ QR &amp; THANH TOÁN HÓA ĐƠN ' + maGD + '</a></div>'
      : '';

    const htmlBody =
      '<div style="font-family:Arial,sans-serif;font-size:14px;color:#1e293b;line-height:1.6;max-width:640px;border:1px solid #e2e8f0;border-radius:10px;padding:20px;">' +
      '<h3 style="color:#0f4c81;margin-top:0;">KÝ TÚC XÁ TRƯỜNG ĐẠI HỌC SƯ PHẠM TP.HCM</h3>' +
      '<div>' + htmlParagraphs + '</div>' +
      ctaHtml +
      '<div style="font-size:12px;color:#64748b;border-top:1px solid #e2e8f0;padding-top:10px;margin-top:16px;">Email tự động từ Hệ thống Quản lý Phí dịch vụ KTX HCMUE. Khi quét mã VietQR và giữ nguyên nội dung chuyển khoản, hệ thống tự động gạch nợ và gia hạn.</div>' +
      '</div>';

    MailApp.sendEmail({
      to: email,
      subject: replaceTokens(subjectTpl),
      body: plainBody,
      htmlBody: htmlBody
    });

    r[24] = nowStr;
    txModified = true;
    shLog.appendRow([nowStr, authUser.email, email, hoTen, soTheXe, bienSo, 'Đề nghị TT ' + maGD + ' (' + soTienStr + 'đ)', 'THANH_CONG']);
    sentCount++;
    quota--;
  }

  if (txModified) {
    shTx.getRange(2, 1, txRows.length, colCount).setValues(txRows);
  }

  return {
    ok: true,
    sentCount: sentCount,
    skippedCount: skippedCount,
    message: 'Đã gửi ' + sentCount + ' email đề nghị thanh toán kèm nút bấm thanh toán QR' +
      (skippedCount ? ' (Bỏ qua ' + skippedCount + ' phiếu đã thu hoặc thiếu email).' : '.'),
    transactions: getTransactionsList_(ss),
    mailQuota: MailApp.getRemainingDailyQuota()
  };
}

/* ================= TÍCH HỢP BANKOPENAPI.COM (VIETQR, WEBHOOK & GẠCH NỢ TỰ ĐỘNG) + TRA CỨU CÔNG KHAI ================= */

function getBankOpenApiSecrets_() {
  const props = PropertiesService.getScriptProperties();
  let whToken = props.getProperty('BANKOPENAPI_URL_TOKEN') || '';
  if (!whToken) {
    whToken = Utilities.getUuid().replace(/-/g, '').slice(0, 20);
    props.setProperty('BANKOPENAPI_URL_TOKEN', whToken);
  }
  return {
    apiKey: safeStr_(props.getProperty('BANKOPENAPI_API_KEY')),
    webhookSecret: safeStr_(props.getProperty('BANKOPENAPI_WEBHOOK_SECRET')),
    urlToken: whToken
  };
}

function getBankOpenApiConfigMeta_(settings) {
  const sec = getBankOpenApiSecrets_();
  let webAppUrl = '';
  try { webAppUrl = ScriptApp.getService().getUrl() || ''; } catch (e) {}
  const webhookUrl = webAppUrl
    ? (webAppUrl + (webAppUrl.indexOf('?') !== -1 ? '&' : '?') + 'source=bankopenapi&webhook_token=' + sec.urlToken)
    : '';
  const k = sec.apiKey;
  const masked = k ? (k.slice(0, 9) + '••••••••' + k.slice(-4)) : '';
  return {
    hasApiKey: Boolean(k),
    maskedApiKey: masked,
    isSandboxKey: k.indexOf('boa_test_') === 0,
    hasWebhookSecret: Boolean(sec.webhookSecret),
    webhookUrl: webhookUrl
  };
}

function callBankOpenApiRest_(method, path, bodyObj, idempotencyKey, customApiKey, customBaseUrl) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = getSettingsMap_(ss);
  const sec = getBankOpenApiSecrets_();
  const apiKey = safeStr_(customApiKey) || sec.apiKey;
  if (!apiKey) {
    throw new Error('Chưa cấu hình API Key của BankOpenAPI.com trong mục Cài đặt.');
  }
  const baseUrl = (safeStr_(customBaseUrl) || safeStr_(settings.BANKOPENAPI_BASE_URL) || 'https://app.bankopenapi.com/api/v1').replace(/\/+$/, '');
  const url = baseUrl + (path.indexOf('/') === 0 ? path : ('/' + path));

  const headers = {
    'Authorization': 'Bearer ' + apiKey,
    'Accept': 'application/json'
  };
  if (idempotencyKey) {
    headers['Idempotency-Key'] = String(idempotencyKey).slice(0, 250);
  }

  const opts = {
    method: String(method || 'get').toLowerCase(),
    headers: headers,
    muteHttpExceptions: true
  };
  if (bodyObj !== undefined && bodyObj !== null) {
    opts.contentType = 'application/json';
    opts.payload = JSON.stringify(bodyObj);
  }

  const resp = UrlFetchApp.fetch(url, opts);
  const code = resp.getResponseCode();
  const text = resp.getContentText() || '{}';
  let data = {};
  try { data = JSON.parse(text); } catch (e) { data = { rawText: text }; }
  if (code < 200 || code >= 300) {
    const errMsg = (data && data.error && (data.error.code + ': ' + data.error.message)) || ('HTTP ' + code + ' từ BankOpenAPI');
    throw new Error(errMsg);
  }
  return data;
}

// Chuẩn EMVCo NAPAS VietQR TLV + CRC16 chính thức (theo tài liệu bankopenapi.com/tai-lieu/vietqr)
function tlvEmv_(id, value) {
  const v = String(value || '');
  return id + String(v.length).padStart(2, '0') + v;
}

function crc16Ccitt_(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000) ? (((crc << 1) ^ 0x1021) & 0xffff) : ((crc << 1) & 0xffff);
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function buildEmvVietQrPayload_(bankBin, accountNumber, amount, content) {
  const bin = safeStr_(bankBin) || '970403';
  const acc = safeStr_(accountNumber).replace(/\s+/g, '');
  if (!acc) return '';
  const amt = Math.max(0, Math.round(Number(amount) || 0));
  const cleanContent = stripVnAccents_(safeStr_(content)).toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 25);

  const merchant = tlvEmv_('00', 'A000000727') +
    tlvEmv_('01', tlvEmv_('00', bin) + tlvEmv_('01', acc)) +
    tlvEmv_('02', 'QRIBFTTA');

  const payload =
    tlvEmv_('00', '01') +
    tlvEmv_('01', amt > 0 ? '12' : '11') +
    tlvEmv_('38', merchant) +
    tlvEmv_('53', '704') +
    (amt > 0 ? tlvEmv_('54', String(amt)) : '') +
    tlvEmv_('58', 'VN') +
    (cleanContent ? tlvEmv_('62', tlvEmv_('08', cleanContent)) : '') +
    '6304';

  return payload + crc16Ccitt_(payload);
}

function testBankOpenApiConnection_(authUser, payload) {
  const inputKey = safeStr_(payload && payload.apiKey);
  const inputBase = safeStr_(payload && payload.baseUrl);
  const accInfo = callBankOpenApiRest_('GET', '/account', null, '', inputKey, inputBase);
  let bankAccounts = [];
  try {
    const baRes = callBankOpenApiRest_('GET', '/bank-accounts', null, '', inputKey, inputBase);
    bankAccounts = Array.isArray(baRes.data) ? baRes.data : (Array.isArray(baRes) ? baRes : []);
  } catch (e) {}

  return {
    ok: true,
    account: accInfo,
    bankAccounts: bankAccounts,
    message: 'Kết nối BankOpenAPI.com thành công! Đã tìm thấy ' + bankAccounts.length + ' tài khoản ngân hàng liên kết.'
  };
}

function isWebhookEventProcessed_(ss, eventKey) {
  if (!eventKey) return false;
  const sh = ss.getSheetByName(SHEETS.WEBHOOK_EVENTS);
  if (!sh || sh.getLastRow() < 2) return false;
  const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
  for (let i = vals.length - 1; i >= 0; i--) {
    if (safeStr_(vals[i][0]) === eventKey) return true;
  }
  return false;
}

function recordWebhookEventProcessed_(ss, eventKey, eventType, maGD, summary) {
  if (!eventKey) return;
  const sh = ss.getSheetByName(SHEETS.WEBHOOK_EVENTS);
  if (!sh) return;
  sh.appendRow([eventKey, safeStr_(eventType), safeStr_(maGD), formatNow_(), safeStr_(summary).slice(0, 250)]);
}

function handleBankOpenApiWebhook_(rawBody, eventObj, urlParams) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sec = getBankOpenApiSecrets_();

  // 1. BẮT BUỘC khớp webhook_token bằng thuật toán so sánh hằng thời gian (Fail-Closed: thiếu hoặc sai token -> từ chối ngay!)
  const providedToken = safeStr_(urlParams && urlParams.webhook_token);
  if (!sec.urlToken || !providedToken || !timingSafeEqual_(providedToken, sec.urlToken)) {
    appendSecurityAuditLog_('WEBHOOK_TOKEN_REJECTED', 'webhook', 'external', 'Từ chối Webhook do thiếu hoặc sai webhook_token.');
    return { ok: false, code: 'UNAUTHORIZED_WEBHOOK', message: 'Webhook token không hợp lệ.' };
  }

  const evType = safeStr_(eventObj && eventObj.type);
  const evId = safeStr_(eventObj && eventObj.id);
  if (evType === 'webhook.test') {
    return { ok: true, message: 'KTX HCMUE Webhook endpoint đã xác thực thành công!' };
  }
  if (!evId || !/^evt_[A-Za-z0-9_-]+$/.test(evId)) {
    return { ok: false, code: 'INVALID_EVENT_ID', message: 'Mã sự kiện Webhook không hợp lệ.' };
  }
  if (isWebhookEventProcessed_(ss, evId)) {
    return { ok: true, duplicate: true, message: 'Sự kiện đã được xử lý trước đó.' };
  }

  // 2. BẮT BUỘC có API Key để gọi ngược lên máy chủ BankOpenAPI kiểm chứng giao dịch thật 100% (Tuyệt đối không tin dữ liệu POST thô!)
  if (!sec.apiKey) {
    appendSecurityAuditLog_('WEBHOOK_NO_APIKEY', 'webhook', 'external', 'Từ chối xử lý Webhook vì chưa cấu hình BANKOPENAPI_API_KEY để đối chứng.');
    return { ok: false, code: 'API_KEY_REQUIRED', message: 'Chưa cấu hình khóa đối chứng BankOpenAPI.' };
  }

  const data = (eventObj && eventObj.data) || {};
  const targetMap = {};

  if (evType === 'payment_request.paid') {
    const prId = safeStr_(data.id);
    if (!/^pr_[A-Za-z0-9_-]+$/.test(prId)) {
      return { ok: false, code: 'INVALID_PR_ID', message: 'Mã payment_request không hợp lệ.' };
    }
    let verifiedPr = null;
    try {
      verifiedPr = callBankOpenApiRest_('GET', '/payment-requests/' + encodeURIComponent(prId));
    } catch (verifyErr) {
      appendSecurityAuditLog_('WEBHOOK_VERIFY_FAILED', 'webhook', 'external', 'Đối chứng GET /payment-requests/' + prId + ' thất bại: ' + verifyErr.message);
      return { ok: false, code: 'UPSTREAM_VERIFY_FAILED', message: 'Không xác thực được giao dịch trên BankOpenAPI.' };
    }
    if (verifiedPr && (verifiedPr.status === 'paid' || verifiedPr.status === 'overpaid')) {
      const verifiedPaidAmt = Number(verifiedPr.amountReceived) || 0;
      if (verifiedPaidAmt > 0) {
        const matchedMaGD = findUnpaidMaGdByOrderOrBoaCode_(ss, safeStr_(verifiedPr.orderId), safeStr_(verifiedPr.id), safeStr_(verifiedPr.code), verifiedPaidAmt);
        if (matchedMaGD) {
          targetMap[matchedMaGD] = {
            prId: safeStr_(verifiedPr.id),
            boaCode: safeStr_(verifiedPr.code),
            refCode: 'BankOpenAPI ' + (safeStr_(verifiedPr.code) || safeStr_(verifiedPr.id))
          };
        }
      }
    }
  } else if (evType === 'transaction.received') {
    const txnId = safeStr_(data.id);
    if (!/^txn_[A-Za-z0-9_-]+$/.test(txnId)) {
      return { ok: false, code: 'INVALID_TXN_ID', message: 'Mã giao dịch ngân hàng không hợp lệ.' };
    }
    let verifiedTxn = null;
    try {
      verifiedTxn = callBankOpenApiRest_('GET', '/transactions/' + encodeURIComponent(txnId));
    } catch (verifyErr) {
      appendSecurityAuditLog_('WEBHOOK_VERIFY_FAILED', 'webhook', 'external', 'Đối chứng GET /transactions/' + txnId + ' thất bại: ' + verifyErr.message);
      return { ok: false, code: 'UPSTREAM_VERIFY_FAILED', message: 'Không xác thực được biến động số dư trên BankOpenAPI.' };
    }
    if (verifiedTxn && safeStr_(verifiedTxn.type) === 'credit' && (Number(verifiedTxn.amount) || 0) > 0) {
      const matchedMaGD = findUnpaidMaGdFromBankTransaction_(ss, verifiedTxn);
      if (matchedMaGD) {
        targetMap[matchedMaGD] = {
          prId: safeStr_(verifiedTxn.paymentRequestId),
          boaCode: '',
          refCode: 'BankOpenAPI ' + safeStr_(verifiedTxn.id)
        };
      }
    }
  }

  const matchedKeys = Object.keys(targetMap);
  if (matchedKeys.length > 0) {
    const recRes = reconcileInvoicesByMap_(ss, targetMap, {
      kenhGachNo: 'BANKOPENAPI_WEBHOOK',
      actorEmail: 'webhook@bankopenapi.com',
      actorDisplay: 'BankOpenAPI (Gạch nợ tự động)'
    });
    if (evId) recordWebhookEventProcessed_(ss, evId, evType, matchedKeys.join(','), 'Paid ' + recRes.paidCount);
    return { ok: true, paidCount: recRes.paidCount, matched: matchedKeys };
  }

  if (evId) recordWebhookEventProcessed_(ss, evId, evType, '', 'No unpaid match');
  return { ok: true, paidCount: 0, message: 'Đã ghi nhận sự kiện.' };
}

function findUnpaidMaGdByOrderOrBoaCode_(ss, orderId, prId, boaCode, amountPaid) {
  const txs = getTransactionsList_(ss);
  const ordUp = safeStr_(orderId).toUpperCase();
  const codeUp = safeStr_(boaCode).toUpperCase();
  for (let i = 0; i < txs.length; i++) {
    const t = txs[i];
    if (t.trangThai !== 'CHO_THANH_TOAN') continue;
    const byOrder = ordUp && t.maGD.toUpperCase() === ordUp;
    const byPr = prId && t.boaPrId === prId;
    const byCode = codeUp && t.boaCode.toUpperCase() === codeUp;
    if (byOrder || byPr || byCode) {
      const requiredAmt = Number(t.thanhTien || 0);
      if (requiredAmt > 0 && Number(amountPaid || 0) >= requiredAmt) {
        return t.maGD;
      }
    }
  }
  return '';
}

function findUnpaidMaGdFromBankTransaction_(ss, txn) {
  const prId = safeStr_(txn.paymentRequestId);
  const amt = Number(txn.amount) || 0;
  const contentClean = safeStr_(txn.content).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const txs = getTransactionsList_(ss);

  for (let i = 0; i < txs.length; i++) {
    const t = txs[i];
    if (t.trangThai !== 'CHO_THANH_TOAN') continue;
    const needed = Number(t.thanhTien) || 0;
    if (amt < needed) continue;

    if (prId && t.boaPrId === prId) return t.maGD;
    if (t.boaCode && contentClean.indexOf(t.boaCode.toUpperCase().replace(/[^A-Z0-9]/g, '')) !== -1) return t.maGD;
    if (t.maGD && contentClean.indexOf(t.maGD.toUpperCase().replace(/[^A-Z0-9]/g, '')) !== -1) return t.maGD;
  }
  return '';
}

function syncBankOpenApiPaymentsInternal_(ss, opts) {
  const settings = getSettingsMap_(ss);
  const sec = getBankOpenApiSecrets_();
  if (safeStr_(settings.BANKOPENAPI_ENABLED).toUpperCase() !== 'CO' || !sec.apiKey) {
    return { ok: false, skipped: true, paidCount: 0, message: 'Chưa bật tích hợp hoặc chưa nhập API Key BankOpenAPI.' };
  }

  const unpaidTxs = getTransactionsList_(ss).filter(t => t.trangThai === 'CHO_THANH_TOAN');
  if (unpaidTxs.length === 0) {
    return { ok: true, paidCount: 0, message: 'Hiện không có hóa đơn nào đang chờ thanh toán cần gạch nợ.' };
  }

  const targetMap = {};

  // 1. Đối soát qua danh sách yêu cầu thanh toán đã trả đủ: GET /v1/payment-requests?status=paid&limit=100
  try {
    const prListRes = callBankOpenApiRest_('GET', '/payment-requests?status=paid&limit=100');
    const prs = Array.isArray(prListRes.data) ? prListRes.data : (Array.isArray(prListRes) ? prListRes : []);
    prs.forEach(pr => {
      if (pr.status !== 'paid' && pr.status !== 'overpaid') return;
      const hitMaGD = findUnpaidMaGdByOrderOrBoaCode_(ss, safeStr_(pr.orderId), safeStr_(pr.id), safeStr_(pr.code), Number(pr.amountReceived || pr.amount) || 0);
      if (hitMaGD && !targetMap[hitMaGD]) {
        targetMap[hitMaGD] = {
          prId: safeStr_(pr.id),
          boaCode: safeStr_(pr.code),
          refCode: 'BankOpenAPI ' + (safeStr_(pr.code) || safeStr_(pr.id))
        };
      }
    });
  } catch (e) {
    if (!opts || !opts.silent) throw e;
  }

  // 2. Đối soát bổ sung qua sao kê giao dịch tiền vào: GET /v1/transactions?type=credit&limit=100
  try {
    const txListRes = callBankOpenApiRest_('GET', '/transactions?type=credit&limit=100');
    const bankTxs = Array.isArray(txListRes.data) ? txListRes.data : (Array.isArray(txListRes) ? txListRes : []);
    bankTxs.forEach(btx => {
      if (safeStr_(btx.type) === 'debit') return;
      const hitMaGD = findUnpaidMaGdFromBankTransaction_(ss, btx);
      if (hitMaGD && !targetMap[hitMaGD]) {
        targetMap[hitMaGD] = {
          prId: safeStr_(btx.paymentRequestId),
          boaCode: '',
          refCode: 'BankOpenAPI ' + (safeStr_(btx.id) || 'Giao dịch NH')
        };
      }
    });
  } catch (e) {}

  if (Object.keys(targetMap).length === 0) {
    return {
      ok: true,
      paidCount: 0,
      message: 'Đã đối soát với BankOpenAPI.com: Chưa phát sinh giao dịch chuyển khoản mới khớp với ' + unpaidTxs.length + ' hóa đơn đang chờ.'
    };
  }

  return reconcileInvoicesByMap_(ss, targetMap, {
    kenhGachNo: 'BANKOPENAPI_SYNC',
    actorEmail: 'auto@bankopenapi.com',
    actorDisplay: 'BankOpenAPI (Gạch nợ tự động)'
  });
}

function syncBankOpenApiPaymentsAction_(authUser, payload) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const res = syncBankOpenApiPaymentsInternal_(ss, { silent: false });
  if (res.skipped) {
    return {
      ok: false,
      message: 'Vui lòng bật "Kích hoạt BankOpenAPI.com" và lưu API Key trong tab Cấu hình trước khi chạy đối soát tự động.'
    };
  }
  return {
    ok: true,
    paidCount: res.paidCount || 0,
    message: res.message,
    transactions: getTransactionsList_(ss),
    paymentHistory: getPaymentHistoryList_(ss),
    vehicles: getVehiclesList_(ss),
    students: getStudentsList_(ss)
  };
}

function simulateBankOpenApiSandboxPay_(authUser, payload) {
  const maGD = safeStr_(payload && payload.maGD);
  if (!maGD) throw new Error('Thiếu mã phiếu thu cần giả lập thanh toán Sandbox.');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sec = getBankOpenApiSecrets_();
  if (!sec.apiKey || sec.apiKey.indexOf('boa_test_') !== 0) {
    throw new Error('Chức năng giả lập thanh toán qua máy chủ BankOpenAPI chỉ áp dụng cho khóa Sandbox (bắt đầu bằng boa_test_...).');
  }
  // Đảm bảo phiếu đã có Payment Request trên Sandbox
  const qrRes = publicGetInvoiceQr_({ maGD: maGD });
  if (!qrRes.ok || !qrRes.boaPrId) {
    throw new Error(qrRes.message || 'Không tạo được yêu cầu thanh toán Sandbox trên BankOpenAPI.');
  }
  callBankOpenApiRest_('POST', '/test/payment-requests/' + encodeURIComponent(qrRes.boaPrId) + '/pay', {}, 'sim-pay-' + maGD + '-' + Date.now());
  return syncBankOpenApiPaymentsAction_(authUser, {});
}

/* ----- TRA CỨU CÔNG KHAI HÓA ĐƠN CHƯA THANH TOÁN & LẤY MÃ VIETQR CHO SINH VIÊN TẠI MÀN HÌNH ĐĂNG NHẬP ----- */

function maskPublicName_(fullName) {
  const parts = safeStr_(fullName).split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return parts[0] ? (parts[0].slice(0, 1) + '***') : '';
  if (parts.length === 2) return parts[0] + ' ' + parts[1].slice(0, 1) + '***';
  return parts[0] + ' *** ' + parts[parts.length - 1];
}

function maskPublicMssv_(mssv) {
  const s = safeStr_(mssv);
  if (s.length <= 4) return s;
  return s.slice(0, 3) + '***' + s.slice(-3);
}

function publicLookupInvoices_(payload, ctx) {
  const ip = (ctx && ctx.clientIp) || 'public';
  const rl = checkRateLimitBucket_('PUB_LOOKUP_GLOBAL', 180, 60);
  if (!rl.allowed) {
    return { ok: false, message: 'Bạn thao tác tra cứu quá nhanh. Vui lòng đợi 1 phút rồi thử lại.' };
  }

  const qRaw = safeStr_(payload && payload.query).slice(0, 50);
  if (!qRaw || qRaw.length < 3) {
    return { ok: false, message: 'Vui lòng nhập chính xác MSSV, Số thẻ xe (VD: T001, S001), Biển số xe hoặc Mã phiếu thu (PT...).' };
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  try {
    const c = CacheService.getScriptCache();
    if (!c.get('BOA_AUTO_POLL_25S')) {
      c.put('BOA_AUTO_POLL_25S', '1', 25);
      syncBankOpenApiPaymentsInternal_(ss, { silent: true });
    }
  } catch (e) {}

  const qLow = qRaw.toLowerCase();
  const qCard = normalizeCardCode_(qRaw);
  const qPlate = uniquePlateKey_(qRaw);

  const txs = getTransactionsList_(ss);
  const matchedUnpaid = [];
  const matchedPaidRecent = [];

  for (let i = 0; i < txs.length; i++) {
    const t = txs[i];
    const isMatch =
      (t.maGD && t.maGD.toLowerCase() === qLow) ||
      (t.mssv && t.mssv.toLowerCase() === qLow) ||
      (qCard && t.soTheXe && t.soTheXe === qCard) ||
      (qPlate && uniquePlateKey_(t.bienSoXe) === qPlate);

    if (!isMatch) continue;

    // Che giấu dữ liệu cá nhân nhạy cảm (PII Masking) trên cổng công khai không đăng nhập
    const publicItem = {
      maGD: t.maGD,
      ngayLap: t.ngayThu,
      loaiDichVu: t.loaiDichVu,
      tenDichVu: SERVICE_LABELS[t.loaiDichVu] || t.loaiDichVu,
      kyMoTa: t.kyMoTa,
      hanMoi: t.denNgay || '-',
      mssv: maskPublicMssv_(t.mssv),
      hoTen: maskPublicName_(t.hoTen),
      phong: t.phong ? (t.phong.slice(0, 1) + '**' + t.phong.slice(-1)) : '',
      soTheXe: t.soTheXe,
      bienSoXe: t.bienSoXe,
      soLuong: t.soLuong,
      thanhTien: t.thanhTien,
      trangThai: t.trangThai,
      ngayThanhToan: t.ngayThanhToan
    };

    if (t.trangThai === 'CHO_THANH_TOAN') {
      matchedUnpaid.push(publicItem);
    } else if (matchedPaidRecent.length < 5) {
      matchedPaidRecent.push(publicItem);
    }
  }

  if (matchedUnpaid.length === 0 && matchedPaidRecent.length === 0) {
    return {
      ok: false,
      message: 'Không tìm thấy hóa đơn nào khớp với mã "' + qRaw + '". Vui lòng kiểm tra lại MSSV, Số thẻ xe hoặc Mã phiếu thu.'
    };
  }

  return {
    ok: true,
    query: qRaw,
    unpaidInvoices: matchedUnpaid,
    recentPaidInvoices: matchedPaidRecent,
    message: matchedUnpaid.length > 0
      ? ('Tìm thấy ' + matchedUnpaid.length + ' hóa đơn chưa thanh toán. Bấm "Xem mã QR Thanh toán" để quét VietQR.')
      : 'Tất cả hóa đơn của bạn đều đã được thanh toán!'
  };
}

function publicGetInvoiceQr_(payload, ctx) {
  const ip = (ctx && ctx.clientIp) || 'public';
  if (!checkRateLimitBucket_('PUB_QR_GLOBAL', 180, 60).allowed) {
    return { ok: false, message: 'Thao tác quá nhanh, vui lòng thử lại sau ít giây.' };
  }
  const maGD = safeStr_(payload && payload.maGD).slice(0, 40);
  if (!maGD) return { ok: false, message: 'Thiếu mã phiếu thu.' };

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = getSettingsMap_(ss);
  const sec = getBankOpenApiSecrets_();
  const shTx = ss.getSheetByName(SHEETS.TRANSACTIONS);
  const lastRow = shTx.getLastRow();
  if (lastRow < 2) return { ok: false, message: 'Không tìm thấy hóa đơn.' };

  const colCount = Math.max(shTx.getLastColumn(), 25);
  const txRows = shTx.getRange(2, 1, lastRow - 1, colCount).getValues();
  let targetIdx = -1;
  for (let i = 0; i < txRows.length; i++) {
    if (safeStr_(txRows[i][0]).toUpperCase() === maGD.toUpperCase()) {
      targetIdx = i;
      break;
    }
  }
  if (targetIdx === -1) return { ok: false, message: 'Không tìm thấy mã hóa đơn ' + maGD + '.' };

  const r = txRows[targetIdx];
  while (r.length < 25) r.push('');
  const realMaGD = safeStr_(r[0]);
  const trangThai = safeStr_(r[17]) || 'DA_THU';
  const thanhTien = Math.round(Number(r[15]) || 0);
  const hoTen = maskPublicName_(r[8]);
  const mssv = maskPublicMssv_(r[7]);
  const rawPhong = safeStr_(r[9]);
  const phong = rawPhong ? (rawPhong.slice(0, 1) + '**' + rawPhong.slice(-1)) : '';
  const soTheXe = normalizeCardCode_(r[11]);
  const bienSo = safeStr_(r[12]);
  const loai = safeStr_(r[2]);
  const tenDichVu = SERVICE_LABELS[loai] || loai;
  const hanMoi = safeDateStr_(r[6]);

  if (trangThai !== 'CHO_THANH_TOAN') {
    return {
      ok: true,
      alreadyPaid: true,
      maGD: realMaGD,
      hanMoi: hanMoi,
      ngayThanhToan: safeStr_(r[20]),
      message: 'Hóa đơn ' + realMaGD + ' đã được thanh toán thành công!'
    };
  }

  const boaEnabled = safeStr_(settings.BANKOPENAPI_ENABLED).toUpperCase() === 'CO' && Boolean(sec.apiKey);

  // Nhánh 1: Tạo / lấy Yêu cầu thanh toán VietQR chính thức qua BankOpenAPI.com
  if (boaEnabled && thanhTien >= 1000) {
    try {
      let pr = null;
      const savedPrId = safeStr_(r[22]);
      if (savedPrId) {
        try {
          pr = callBankOpenApiRest_('GET', '/payment-requests/' + encodeURIComponent(savedPrId));
        } catch (e) { pr = null; }
      }

      if (pr && (pr.status === 'paid' || pr.status === 'overpaid')) {
        const mapPaid = {};
        mapPaid[realMaGD] = { prId: safeStr_(pr.id), boaCode: safeStr_(pr.code), refCode: 'BankOpenAPI ' + safeStr_(pr.code) };
        reconcileInvoicesByMap_(ss, mapPaid, {
          kenhGachNo: 'BANKOPENAPI_SYNC',
          actorEmail: 'auto@bankopenapi.com',
          actorDisplay: 'BankOpenAPI (Gạch nợ tự động)'
        });
        return {
          ok: true,
          alreadyPaid: true,
          maGD: realMaGD,
          hanMoi: hanMoi,
          message: 'Hóa đơn ' + realMaGD + ' vừa được xác nhận thanh toán & gạch nợ tự động thành công!'
        };
      }

      if (!pr || pr.status === 'canceled') {
        const reqBody = {
          amount: thanhTien,
          orderId: realMaGD,
          description: ('KTX HCMUE ' + realMaGD + (soTheXe ? ' ' + soTheXe : '') + (mssv ? ' ' + mssv : '')).slice(0, 180)
        };
        if (safeStr_(settings.BANKOPENAPI_BANK_ACCOUNT_ID)) {
          reqBody.bankAccountId = safeStr_(settings.BANKOPENAPI_BANK_ACCOUNT_ID);
        }
        pr = callBankOpenApiRest_('POST', '/payment-requests', reqBody, 'ktx-pr-' + realMaGD);
        if (pr && pr.id) {
          shTx.getRange(targetIdx + 2, 23, 1, 2).setValues([[safeStr_(pr.id), safeStr_(pr.code)]]);
        }
      }

      if (pr && pr.transfer) {
        const qrPayload = (pr.qr && pr.qr.payload)
          ? safeStr_(pr.qr.payload)
          : buildEmvVietQrPayload_(pr.transfer.bankBin, pr.transfer.accountNumber, pr.transfer.amount || thanhTien, pr.transfer.content);
        const bankName = (pr.bankAccount && pr.bankAccount.bank && pr.bankAccount.bank.name) || settings.NGAN_HANG_TEN || 'Ngân hàng liên kết';

        return {
          ok: true,
          alreadyPaid: false,
          provider: 'BANKOPENAPI',
          isSandbox: sec.apiKey.indexOf('boa_test_') === 0,
          boaPrId: safeStr_(pr.id),
          maGD: realMaGD,
          hoTen: hoTen,
          mssv: mssv,
          phong: phong,
          soTheXe: soTheXe,
          bienSoXe: bienSo,
          tenDichVu: tenDichVu,
          hanMoi: hanMoi,
          bankName: bankName,
          bankBin: safeStr_(pr.transfer.bankBin),
          accountNumber: safeStr_(pr.transfer.accountNumber),
          accountName: safeStr_(pr.transfer.accountName),
          amount: Number(pr.transfer.amount || thanhTien),
          transferContent: safeStr_(pr.transfer.content || pr.code),
          qrPayload: qrPayload,
          hostedUrl: safeStr_(pr.hostedUrl)
        };
      }
    } catch (boaErr) {
      // Nếu tài khoản BankOpenAPI tạm lỗi hoặc chưa liên kết xong ngân hàng, chuyển mượt sang VietQR cấu hình dự phòng
    }
  }

  // Nhánh 2: Dựng mã VietQR chuẩn EMVCo NAPAS từ Tài khoản ngân hàng KTX trong Cài đặt
  const bankBin = safeStr_(settings.NGAN_HANG_BIN) || '970403';
  const bankName = safeStr_(settings.NGAN_HANG_TEN) || 'Sacombank';
  const bankAcc = safeStr_(settings.NGAN_HANG_STK) || '060123456789';
  const bankOwner = safeStr_(settings.NGAN_HANG_CHU_TK) || 'KY TUC XA DH SU PHAM TPHCM';
  const content = ('KTX ' + realMaGD).slice(0, 25);
  const qrPayload = buildEmvVietQrPayload_(bankBin, bankAcc, thanhTien, content);

  return {
    ok: true,
    alreadyPaid: false,
    provider: 'VIETQR_DIRECT',
    isSandbox: false,
    boaPrId: '',
    maGD: realMaGD,
    hoTen: hoTen,
    mssv: mssv,
    phong: phong,
    soTheXe: soTheXe,
    bienSoXe: bienSo,
    tenDichVu: tenDichVu,
    hanMoi: hanMoi,
    bankName: bankName,
    bankBin: bankBin,
    accountNumber: bankAcc,
    accountName: bankOwner,
    amount: thanhTien,
    transferContent: content,
    qrPayload: qrPayload,
    hostedUrl: ''
  };
}

function publicCheckInvoicePaid_(payload, ctx) {
  const ip = (ctx && ctx.clientIp) || 'public';
  if (!checkRateLimitBucket_('PUB_CHK_GLOBAL', 300, 60).allowed) {
    return { ok: false, paid: false, message: 'Vui lòng đợi ít giây.' };
  }
  const maGD = safeStr_(payload && payload.maGD).slice(0, 40);
  if (!maGD) return { ok: false, paid: false };
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  try {
    const c = CacheService.getScriptCache();
    if (!c.get('BOA_AUTO_POLL_25S')) {
      c.put('BOA_AUTO_POLL_25S', '1', 25);
      syncBankOpenApiPaymentsInternal_(ss, { silent: true });
    }
  } catch (e) {}

  const txs = getTransactionsList_(ss);
  const hit = txs.find(t => t.maGD.toUpperCase() === maGD.toUpperCase());
  if (!hit) return { ok: false, paid: false, message: 'Không tìm thấy phiếu thu.' };
  const isPaid = hit.trangThai !== 'CHO_THANH_TOAN';
  return {
    ok: true,
    paid: isPaid,
    maGD: hit.maGD,
    hanMoi: hit.denNgay,
    ngayThanhToan: hit.ngayThanhToan,
    nguoiBamThanhToan: hit.nguoiBamThanhToan,
    message: isPaid
      ? ('Hóa đơn ' + hit.maGD + ' đã được thanh toán thành công! Hạn mới: ' + (hit.denNgay || 'Đã cập nhật'))
      : 'Hệ thống đang chờ giao dịch chuyển khoản từ ngân hàng...'
  };
}

/* ================= CẤU HÌNH PHÒNG & TRA CỨU SINH VIÊN ================= */

function findStudentRoomByMssv_(ss, mssv) {
  const target = safeStr_(mssv).toLowerCase();
  if (!target) return '';
  const shSv = getStudentSheet_(ss);
  const vals = shSv.getDataRange().getValues();
  for (let i = 1; i < vals.length; i++) {
    if (safeStr_(vals[i][0]).toLowerCase() === target) return safeStr_(vals[i][2]);
  }
  return '';
}

function findStudentEmailByMssv_(ss, mssv) {
  const target = safeStr_(mssv).toLowerCase();
  if (!target) return '';
  const shSv = getStudentSheet_(ss);
  const vals = shSv.getDataRange().getValues();
  for (let i = 1; i < vals.length; i++) {
    if (safeStr_(vals[i][0]).toLowerCase() === target) return safeStr_(vals[i][3]).toLowerCase();
  }
  return '';
}

function getRoomsConfigList_(ss, bypassCache) {
  const cache = CacheService.getScriptCache();
  if (!bypassCache) {
    try {
      const hit = cache.get(ROOMS_CACHE_KEY_);
      if (hit) return JSON.parse(hit);
    } catch (e) {}
  }
  const sh = ss.getSheetByName(SHEETS.ROOMS);
  if (!sh || sh.getLastRow() < 2) return [];
  const vals = sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues();
  const list = [];
  for (let i = 0; i < vals.length; i++) {
    const phong = normalizeRoomCode_(vals[i][0]);
    if (!phong) continue;
    const kyHieu = safeStr_(vals[i][1]).toUpperCase() === 'S' ? 'S' : 'T';
    list.push({
      phong: phong,
      kyHieuThe: kyHieu,
      ghiChu: safeStr_(vals[i][2]),
      capNhatCuoi: safeStr_(vals[i][3])
    });
  }
  list.sort((a, b) => a.phong.localeCompare(b.phong, 'vi'));
  try { cache.put(ROOMS_CACHE_KEY_, JSON.stringify(list), 180); } catch (e) {}
  return list;
}

function getRoomPrefixMap_(ss) {
  const list = getRoomsConfigList_(ss);
  const map = {};
  list.forEach(r => { map[r.phong] = r.kyHieuThe; });
  return map;
}

function saveRoomConfig_(authUser, p) {
  invalidateRoomsCache_();
  const phong = normalizeRoomCode_(p.phong);
  if (!phong) throw new Error('Vui lòng nhập Mã phòng (VD: A002, A202).');
  const kyHieuThe = safeStr_(p.kyHieuThe).toUpperCase() === 'S' ? 'S' : 'T';
  const ghiChu = safeStr_(p.ghiChu);
  const nowStr = formatNow_();

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEETS.ROOMS);
  const vals = sh.getDataRange().getValues();

  for (let i = 1; i < vals.length; i++) {
    if (normalizeRoomCode_(vals[i][0]) === phong) {
      sh.getRange(i + 1, 1, 1, 4).setValues([[phong, kyHieuThe, ghiChu, nowStr]]);
      return {
        ok: true,
        message: 'Đã cập nhật Phòng ' + phong + ' -> Chữ bắt đầu thẻ xe: ' + kyHieuThe,
        rooms: getRoomsConfigList_(ss)
      };
    }
  }

  sh.appendRow([phong, kyHieuThe, ghiChu, nowStr]);
  return {
    ok: true,
    message: 'Đã thêm cấu hình Phòng ' + phong + ' -> Chữ bắt đầu thẻ xe: ' + kyHieuThe,
    rooms: getRoomsConfigList_(ss)
  };
}

function saveBatchRoomConfigs_(authUser, p) {
  invalidateRoomsCache_();
  invalidateSettingsCache_();
  const items = Array.isArray(p.items) ? p.items : [];
  const syncFromStudents = Boolean(p.syncFromStudents);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = getSettingsMap_(ss);
  const defPrefix = (safeStr_(p.defaultPrefix) || settings.PHONG_MAC_DINH_THE || 'T').toUpperCase() === 'S' ? 'S' : 'T';

  if (p.defaultPrefix) {
    updateSingleSetting_(ss, 'PHONG_MAC_DINH_THE', defPrefix);
  }

  const sh = ss.getSheetByName(SHEETS.ROOMS);
  const lastRow = sh.getLastRow();
  const existing = lastRow >= 2 ? sh.getRange(2, 1, lastRow - 1, 4).getValues() : [];
  const idxMap = {};
  for (let i = 0; i < existing.length; i++) {
    const k = normalizeRoomCode_(existing[i][0]);
    if (k) idxMap[k] = i;
  }

  const nowStr = formatNow_();
  let updatedCount = 0;
  let addedCount = 0;
  let modifiedExisting = false;
  const toAppend = [];

  items.forEach(it => {
    const ph = normalizeRoomCode_(it.phong);
    if (!ph) return;
    const kh = safeStr_(it.kyHieuThe).toUpperCase() === 'S' ? 'S' : 'T';
    const gc = safeStr_(it.ghiChu);
    if (Object.prototype.hasOwnProperty.call(idxMap, ph)) {
      const rIdx = idxMap[ph];
      if (rIdx >= 0) {
        existing[rIdx][0] = ph;
        existing[rIdx][1] = kh;
        if (gc) existing[rIdx][2] = gc;
        existing[rIdx][3] = nowStr;
        modifiedExisting = true;
        updatedCount++;
      }
    } else {
      idxMap[ph] = -1;
      toAppend.push([ph, kh, gc, nowStr]);
      addedCount++;
    }
  });

  if (syncFromStudents) {
    const svList = getStudentsList_(ss);
    svList.forEach(s => {
      const ph = normalizeRoomCode_(s.phong);
      if (ph && !Object.prototype.hasOwnProperty.call(idxMap, ph)) {
        idxMap[ph] = -1;
        toAppend.push([ph, defPrefix, 'Trích xuất từ DataSinhVien', nowStr]);
        addedCount++;
      }
    });
  }

  if (modifiedExisting && existing.length > 0) {
    sh.getRange(2, 1, existing.length, 4).setValues(existing);
  }
  if (toAppend.length > 0) {
    sh.getRange(sh.getLastRow() + 1, 1, toAppend.length, 4).setValues(toAppend);
  }

  return {
    ok: true,
    message: 'Đã lưu cấu hình phòng: Thêm mới ' + addedCount + ' phòng, cập nhật ' + updatedCount + ' phòng.',
    rooms: getRoomsConfigList_(ss),
    settings: getSettingsMap_(ss)
  };
}

function deleteRoomConfig_(authUser, p) {
  invalidateRoomsCache_();
  const phong = normalizeRoomCode_(p.phong);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEETS.ROOMS);
  const vals = sh.getDataRange().getValues();
  for (let i = 1; i < vals.length; i++) {
    if (normalizeRoomCode_(vals[i][0]) === phong) {
      sh.deleteRow(i + 1);
      return { ok: true, message: 'Đã xóa cấu hình phòng ' + phong, rooms: getRoomsConfigList_(ss) };
    }
  }
  return { ok: false, message: 'Không tìm thấy mã phòng.' };
}

/* ================= CẬP NHẬT HẠN TRÊN DataXe (16 CỘT) & XÓA PHIẾU ================= */

function findVehicleByCardOrPlate_(ss, soTheXe, bienSo) {
  const targetCard = normalizeCardCode_(soTheXe);
  const targetPlate = uniquePlateKey_(bienSo);
  if (!targetCard && !targetPlate) return null;
  const list = getVehiclesList_(ss);
  for (let i = 0; i < list.length; i++) {
    if (list[i].trangThaiXe === 'DA_HUY') continue;
    if (targetCard && list[i].soTheXe === targetCard) return list[i];
    if (targetPlate && uniquePlateKey_(list[i].bienSoXe) === targetPlate) return list[i];
  }
  return null;
}

function findVehicleByMssv_(ss, mssv) {
  const target = safeStr_(mssv).toLowerCase();
  if (!target) return null;
  const list = getVehiclesList_(ss);
  for (let i = 0; i < list.length; i++) {
    if (list[i].trangThaiXe === 'DA_HUY') continue;
    if (list[i].mssv.toLowerCase() === target) return list[i];
  }
  return null;
}

function upsertVehicleRecordOnTx_(ss, info) {
  const shVeh = ss.getSheetByName(SHEETS.VEHICLES);
  const settings = getSettingsMap_(ss);
  const roomMap = getRoomPrefixMap_(ss);
  const defPrefix = settings.PHONG_MAC_DINH_THE || 'T';
  const lastRow = shVeh.getLastRow();
  const vals = lastRow >= 2 ? shVeh.getRange(2, 1, lastRow - 1, 17).getValues() : [];

  const targetPlate = uniquePlateKey_(info.bienSoXe);
  const targetCard = normalizeCardCode_(info.soTheXe);

  for (let i = 0; i < vals.length; i++) {
    const st = safeStr_(vals[i][10]).toUpperCase();
    if (st === 'DA_HUY' || st === 'NGUNG_GUI') continue;
    const rowCard = normalizeCardCode_(vals[i][0]);
    const rowPlate = uniquePlateKey_(vals[i][5]);

    if ((targetCard && rowCard === targetCard) || (targetPlate && rowPlate === targetPlate)) {
      const r = i + 2;
      if (info.mode === 'PARKING') {
        if (!isFreeGuestType_(vals[i][1])) {
          const newEndTs = parseVnDateTs_(info.denNgay);
          const curEndTs = parseVnDateTs_(safeDateStr_(vals[i][8]));
          if (curEndTs === null || (newEndTs !== null && newEndTs >= curEndTs)) {
            shVeh.getRange(r, 9).setValue(info.denNgay);
          }
        }
        if (targetCard) shVeh.getRange(r, 1).setValue(targetCard);
        if (info.phanLoaiXe) shVeh.getRange(r, 2).setValue(info.phanLoaiXe);
        if (info.donGia > 0) shVeh.getRange(r, 8).setValue(info.donGia);
        if (info.laXeDien) {
          shVeh.getRange(r, 14).setValue('CO');
          if (!Number(vals[i][14])) {
            shVeh.getRange(r, 15).setValue(info.mucPhiSacThang || Number(settings.GIA_SAC_DIEN || 100000));
          }
        }
      } else if (info.mode === 'CHARGING') {
        const newSacTs = parseVnDateTs_(info.sacDenNgay);
        const curSacTs = parseVnDateTs_(safeDateStr_(vals[i][15]));
        shVeh.getRange(r, 14).setValue('CO');
        if (info.donGiaSac > 0) shVeh.getRange(r, 15).setValue(info.donGiaSac);
        if (curSacTs === null || (newSacTs !== null && newSacTs >= curSacTs)) {
          shVeh.getRange(r, 16).setValue(info.sacDenNgay);
        }
      }

      if (info.mssv && !vals[i][2]) shVeh.getRange(r, 3).setValue(info.mssv);
      if (info.hoTen && !vals[i][3]) shVeh.getRange(r, 4).setValue(info.hoTen);
      if (info.phong && !vals[i][4]) shVeh.getRange(r, 5).setValue(info.phong);
      if (info.bienSoXe && !rowPlate) shVeh.getRange(r, 6).setValue(info.bienSoXe);
      return;
    }
  }

  const phanLoai = normalizeVehicleCategory_(info.phanLoaiXe, targetCard, info.phong, roomMap, defPrefix);
  const cardCode = targetCard || generateNextCardCode_(ss, phanLoai);
  const isFree = isFreeGuestType_(phanLoai);
  const mucPhiXe = isFree ? 0 : (info.mode === 'PARKING' ? (info.donGia || getDefaultVehicleFee_(settings, phanLoai)) : getDefaultVehicleFee_(settings, phanLoai));
  const allowExpiry = info.applyExpiry !== false;
  const thuDenNgay = isFree ? 'KHONG_HET_HAN' : ((allowExpiry && info.mode === 'PARKING') ? (info.denNgay || '') : '');
  const laXeDien = (info.laXeDien || info.mode === 'CHARGING') ? 'CO' : 'KHONG';
  const mucPhiSac = laXeDien === 'CO' ? (info.donGiaSac || info.mucPhiSacThang || Number(settings.GIA_SAC_DIEN || 100000)) : 0;
  const sacDenNgay = (allowExpiry && info.mode === 'CHARGING') ? (info.sacDenNgay || '') : '';

  const todayVn = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy');
  shVeh.appendRow([
    cardCode, phanLoai, info.mssv || '', info.hoTen || '', info.phong || '',
    info.bienSoXe || ('XE-DIEN-' + cardCode), laXeDien === 'CO' ? 'Xe điện sinh viên' : '',
    mucPhiXe, isFree ? '' : thuDenNgay, '', 'DANG_GUI', '', '',
    laXeDien, mucPhiSac, sacDenNgay, todayVn
  ]);
}

function updateStudentFridgeUntil_(ss, mssv, phong, denNgay) {
  const shSv = getStudentSheet_(ss);
  const vals = shSv.getDataRange().getValues();
  for (let i = 1; i < vals.length; i++) {
    const rowMssv = safeStr_(vals[i][0]);
    const rowPhong = safeStr_(vals[i][2]);
    if ((mssv && rowMssv === mssv) || (!mssv && phong && rowPhong.toUpperCase() === phong.toUpperCase())) {
      shSv.getRange(i + 1, 7).setValue(denNgay);
      if (mssv && rowMssv === mssv) break;
    }
  }
}

function deleteTransaction_(authUser, p) {
  const maGD = safeStr_(p.maGD);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEETS.TRANSACTIONS);
  const vals = sh.getDataRange().getValues();

  for (let i = 1; i < vals.length; i++) {
    if (safeStr_(vals[i][0]) === maGD) {
      const loai = safeStr_(vals[i][2]);
      const soTheXe = safeStr_(vals[i][11]);
      const bienSo = safeStr_(vals[i][12]);
      sh.deleteRow(i + 1);

      if (isParkingType_(loai) && (bienSo || soTheXe)) {
        recalculateVehiclePaidUntil_(ss, soTheXe, bienSo);
      } else if (loai === 'SAC_DIEN' && (bienSo || soTheXe)) {
        recalculateVehicleChargingUntil_(ss, soTheXe, bienSo);
      }

      return {
        ok: true,
        message: 'Đã xóa phiếu thu ' + maGD + ' và đồng bộ lại hạn đóng phí.',
        transactions: getTransactionsList_(ss),
        vehicles: getVehiclesList_(ss)
      };
    }
  }
  return { ok: false, message: 'Không tìm thấy mã phiếu thu.' };
}

function recalculateVehiclePaidUntil_(ss, soTheXe, bienSo) {
  const targetPlate = uniquePlateKey_(bienSo);
  const targetCard = normalizeCardCode_(soTheXe);
  const txs = getTransactionsList_(ss);
  let maxTs = null;
  let maxDateStr = '';

  txs.forEach(t => {
    if (t.trangThai === 'CHO_THANH_TOAN') return;
    if (isParkingType_(t.loaiDichVu)) {
      const matchPlate = targetPlate && uniquePlateKey_(t.bienSoXe) === targetPlate;
      const matchCard = targetCard && normalizeCardCode_(t.soTheXe) === targetCard;
      if ((matchPlate || matchCard) && t.denNgay) {
        const ts = parseVnDateTs_(t.denNgay);
        if (ts !== null && (maxTs === null || ts > maxTs)) {
          maxTs = ts;
          maxDateStr = t.denNgay;
        }
      }
    }
  });

  const shVeh = ss.getSheetByName(SHEETS.VEHICLES);
  const lastRow = shVeh.getLastRow();
  if (lastRow < 2) return;
  const vals = shVeh.getRange(2, 1, lastRow - 1, 17).getValues();
  for (let i = 0; i < vals.length; i++) {
    if (safeStr_(vals[i][10]) === 'DA_HUY' || isFreeGuestType_(vals[i][1])) continue;
    const matchPlate = targetPlate && uniquePlateKey_(vals[i][5]) === targetPlate;
    const matchCard = targetCard && normalizeCardCode_(vals[i][0]) === targetCard;
    if (matchPlate || matchCard) {
      shVeh.getRange(i + 2, 9).setValue(maxDateStr);
    }
  }
}

function recalculateVehicleChargingUntil_(ss, soTheXe, bienSo) {
  const targetPlate = uniquePlateKey_(bienSo);
  const targetCard = normalizeCardCode_(soTheXe);
  const txs = getTransactionsList_(ss);
  let maxTs = null;
  let maxDateStr = '';

  txs.forEach(t => {
    if (t.trangThai === 'CHO_THANH_TOAN') return;
    if (t.loaiDichVu === 'SAC_DIEN') {
      const matchPlate = targetPlate && uniquePlateKey_(t.bienSoXe) === targetPlate;
      const matchCard = targetCard && normalizeCardCode_(t.soTheXe) === targetCard;
      if ((matchPlate || matchCard) && t.denNgay) {
        const ts = parseVnDateTs_(t.denNgay);
        if (ts !== null && (maxTs === null || ts > maxTs)) {
          maxTs = ts;
          maxDateStr = t.denNgay;
        }
      }
    }
  });

  const shVeh = ss.getSheetByName(SHEETS.VEHICLES);
  const lastRow = shVeh.getLastRow();
  if (lastRow < 2) return;
  const vals = shVeh.getRange(2, 1, lastRow - 1, 17).getValues();
  for (let i = 0; i < vals.length; i++) {
    if (safeStr_(vals[i][10]) === 'DA_HUY') continue;
    const matchPlate = targetPlate && uniquePlateKey_(vals[i][5]) === targetPlate;
    const matchCard = targetCard && normalizeCardCode_(vals[i][0]) === targetCard;
    if (matchPlate || matchCard) {
      shVeh.getRange(i + 2, 16).setValue(maxDateStr);
    }
  }
}

/* ================= QUẢN LÝ SHEET DataSinhVien & ĐỒNG BỘ TỪ HÀNG 4 DataSV ================= */

function saveStudent_(authUser, p) {
  const mssv = safeStr_(p.mssv);
  const hoTen = safeStr_(p.hoTen);
  if (!mssv || !hoTen) throw new Error('Vui lòng nhập đầy đủ MSSV và Họ tên sinh viên.');

  const gioiTinh = safeStr_(p.gioiTinh).toUpperCase() === 'NU' ? 'NU' : 'NAM';
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = getStudentSheet_(ss);
  const vals = sh.getDataRange().getValues();
  const newPhong = safeStr_(p.phong);

  const rowData = [
    mssv, hoTen, newPhong, safeStr_(p.email).toLowerCase(),
    safeStr_(p.soDienThoai), safeStr_(p.khoa), safeDateStr_(p.hanTuLanh),
    safeStr_(p.trangThaiO) || 'DANG_O', safeStr_(p.ghiChu), gioiTinh
  ];

  markSyncMetaStatus_(ss, [mssv], 'DA_DONG_BO');

  for (let i = 1; i < vals.length; i++) {
    if (safeStr_(vals[i][0]).toLowerCase() === mssv.toLowerCase()) {
      sh.getRange(i + 1, 1, 1, 10).setValues([rowData]);
      return {
        ok: true,
        message: 'Đã cập nhật sinh viên ' + hoTen + ' (' + mssv + ')',
        students: getStudentsList_(ss),
        dataSvPreview: getDataSvPreviewList_(ss)
      };
    }
  }

  sh.appendRow(rowData);
  return {
    ok: true,
    message: 'Đã thêm sinh viên mới vào DataSinhVien.',
    students: getStudentsList_(ss),
    dataSvPreview: getDataSvPreviewList_(ss)
  };
}

function deleteStudent_(authUser, p) {
  const mssv = safeStr_(p.mssv);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = getStudentSheet_(ss);
  const vals = sh.getDataRange().getValues();
  for (let i = 1; i < vals.length; i++) {
    if (safeStr_(vals[i][0]).toLowerCase() === mssv.toLowerCase()) {
      sh.deleteRow(i + 1);
      markSyncMetaStatus_(ss, [mssv], 'DA_XOA_KHOI_DATASINHVIEN');
      return {
        ok: true,
        message: 'Đã xóa sinh viên ' + mssv + ' khỏi DataSinhVien (Giữ nguyên trong DataSV và không tự động thêm lại).',
        students: getStudentsList_(ss),
        dataSvPreview: getDataSvPreviewList_(ss)
      };
    }
  }
  return { ok: false, message: 'Không tìm thấy MSSV.' };
}

function stripVnAccents_(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function findSheetByAliases_(ss, aliases) {
  const sheets = ss.getSheets();
  for (let a = 0; a < aliases.length; a++) {
    const exact = ss.getSheetByName(aliases[a]);
    if (exact) return exact;
  }
  const normTargets = aliases.map(x => stripVnAccents_(x).replace(/\s+/g, ''));
  for (let i = 0; i < sheets.length; i++) {
    const sNorm = stripVnAccents_(sheets[i].getName()).replace(/\s+/g, '');
    if (normTargets.indexOf(sNorm) !== -1) return sheets[i];
  }
  return null;
}

function getDataSvSheet_(ss) {
  return findSheetByAliases_(ss, ['DataSV', 'datasv', 'DATASV']);
}

function getDsXeCuSheet_(ss) {
  return findSheetByAliases_(ss, ['DS Xe Cũ', 'DS Xe Cu', 'DSXeCu', 'ds xe cũ', 'ds xe cu', 'DS_Xe_Cu']);
}

function getStudentSheet_(ss) {
  return findSheetByAliases_(ss, ['DataSinhVien', 'Datasinhviên', 'datasinhvien', 'datasinhviên']);
}

function ensureSyncMetaSheet_(ss) {
  let shMeta = ss.getSheetByName(SHEETS.SYNC_META);
  if (!shMeta) {
    shMeta = ss.insertSheet(SHEETS.SYNC_META);
    shMeta.appendRow(['MSSV_DaDongBo', 'CapNhatCuoi', 'TrangThai']);
    shMeta.getRange('A1:C1').setFontWeight('bold');
    shMeta.getRange('A:C').setNumberFormat('@');
    try { shMeta.hideSheet(); } catch (e) {}
  }
  return shMeta;
}

function markSyncMetaStatus_(ss, mssvList, statusLabel) {
  if (!mssvList || !mssvList.length) return;
  const shMeta = ensureSyncMetaSheet_(ss);
  const lastRow = shMeta.getLastRow();
  const vals = lastRow >= 2 ? shMeta.getRange(2, 1, lastRow - 1, 3).getValues() : [];
  const idxMap = {};
  for (let i = 0; i < vals.length; i++) {
    const k = safeStr_(vals[i][0]).toLowerCase();
    if (k) idxMap[k] = i;
  }
  const nowStr = formatNow_();
  let modifiedExisting = false;
  const toAppend = [];

  mssvList.forEach(rawM => {
    const m = safeStr_(rawM);
    const k = m.toLowerCase();
    if (!k) return;
    if (Object.prototype.hasOwnProperty.call(idxMap, k)) {
      const rowIdx = idxMap[k];
      if (vals[rowIdx][2] !== statusLabel) {
        vals[rowIdx][1] = nowStr;
        vals[rowIdx][2] = statusLabel;
        modifiedExisting = true;
      }
    } else {
      idxMap[k] = -1;
      toAppend.push([m, nowStr, statusLabel]);
    }
  });

  if (modifiedExisting && vals.length > 0) {
    shMeta.getRange(2, 1, vals.length, 3).setValues(vals);
  }
  if (toAppend.length > 0) {
    shMeta.getRange(shMeta.getLastRow() + 1, 1, toAppend.length, 3).setValues(toAppend);
  }
}

function parseDataSvRecords_(shSource) {
  if (!shSource) return { records: [], headerColAValues: [] };
  const lastRow = shSource.getLastRow();
  const lastCol = shSource.getLastColumn();
  if (lastRow < 1 || lastCol < 1) return { records: [], headerColAValues: [] };

  const numCols = Math.max(lastCol, 15);
  const vals = shSource.getRange(1, 1, lastRow, numCols).getValues();

  const headerColAValues = [];
  for (let r = 0; r < Math.min(3, vals.length); r++) {
    const hVal = safeStr_(vals[r][0]);
    if (hVal) headerColAValues.push(hVal);
  }
  if (lastRow < 4) return { records: [], headerColAValues: headerColAValues };

  let colGioiTinh = -1;
  const freeCols = [5, 6, 7, 8, 9, 10, 12, 13];
  for (let r = 0; r < 3; r++) {
    for (let f = 0; f < freeCols.length; f++) {
      const cIdx = freeCols[f];
      const h = stripVnAccents_(vals[r][cIdx]);
      if (h === 'gioi tinh' || h === 'phai' || h === 'gender' || h === 'nam nu') {
        colGioiTinh = cIdx;
        break;
      }
    }
    if (colGioiTinh !== -1) break;
  }

  const dedupMap = {};
  const orderedKeys = [];

  for (let i = 3; i < vals.length; i++) {
    const row = vals[i];
    const mssv = safeStr_(row[0]);
    if (!mssv) continue;
    const mKey = mssv.toLowerCase();

    const hoTen = safeStr_(row[1]);
    const email = safeStr_(row[2]).toLowerCase();
    const khoa = safeStr_(row[3]);
    const phong = safeStr_(row[4]);
    const soDienThoai = safeStr_(row[11]);
    const ghiChu = safeStr_(row[14]);

    const rawGt = colGioiTinh !== -1 ? stripVnAccents_(row[colGioiTinh]) : '';
    let gioiTinh = 'NAM';
    if (rawGt === 'nu' || rawGt === 'f' || rawGt === 'female') {
      gioiTinh = 'NU';
    } else if (!rawGt) {
      const lowName = ' ' + hoTen.toLowerCase() + ' ';
      if (lowName.indexOf(' thị ') !== -1 || lowName.indexOf(' ngọc ') !== -1 || lowName.indexOf(' trâm ') !== -1 || lowName.indexOf(' thảo ') !== -1 || lowName.indexOf(' hương ') !== -1) {
        gioiTinh = 'NU';
      }
    }

    if (!Object.prototype.hasOwnProperty.call(dedupMap, mKey)) {
      orderedKeys.push(mKey);
      dedupMap[mKey] = { mssv, hoTen, phong, email, soDienThoai, khoa, ghiChu, gioiTinh };
    } else {
      const cur = dedupMap[mKey];
      if (hoTen) cur.hoTen = hoTen;
      if (phong) cur.phong = phong;
      if (email) cur.email = email;
      if (soDienThoai) cur.soDienThoai = soDienThoai;
      if (khoa) cur.khoa = khoa;
      if (ghiChu) cur.ghiChu = ghiChu;
      if (rawGt) cur.gioiTinh = gioiTinh;
    }
  }

  return { records: orderedKeys.map(k => dedupMap[k]), headerColAValues: headerColAValues };
}

function syncFromDataSV_(ss, options) {
  const opts = options || {};
  const restoreDeleted = Boolean(opts.restoreDeleted);
  let lock = null;
  try { lock = LockService.getScriptLock(); lock.tryLock(10000); } catch (e) { lock = null; }

  try {
    const shSource = getDataSvSheet_(ss);
    const shTarget = getStudentSheet_(ss);
    if (!shSource || !shTarget) {
      return {
        hasDataSV: Boolean(shSource), dataSvTotal: 0, addedCount: 0,
        updatedRoomCount: 0, repairedCount: 0, skippedRemovedCount: 0,
        lastSyncAt: formatNow_(), summaryText: 'Chưa tìm thấy sheet DataSV để đồng bộ.'
      };
    }

    const settings = getSettingsMap_(ss);
    const SCHEMA_TAG = 'ROW4_A_B_E_C_L_D_O_V1';
    const isFirstSchemaMigration = settings.SYNC_DATASV_SCHEMA_V !== SCHEMA_TAG;
    const repairColumns = Boolean(opts.repairColumns) || isFirstSchemaMigration;

    const parsed = parseDataSvRecords_(shSource);
    const sourceList = parsed.records;
    const validRow4Keys = {};
    sourceList.forEach(s => { validRow4Keys[s.mssv.toLowerCase()] = true; });

    const junkHeaderKeys = {};
    parsed.headerColAValues.forEach(h => {
      const hk = h.toLowerCase();
      if (hk && !validRow4Keys[hk]) junkHeaderKeys[hk] = true;
    });

    if (repairColumns && shTarget.getLastRow() >= 2) {
      const checkRows = shTarget.getRange(2, 1, shTarget.getLastRow() - 1, 10).getValues();
      for (let i = checkRows.length - 1; i >= 0; i--) {
        const mk = safeStr_(checkRows[i][0]).toLowerCase();
        const note = safeStr_(checkRows[i][8]);
        const looksLikeHeader = junkHeaderKeys[mk] || mk === 'mã nv' || mk === 'ma nv' || mk === 'manv' || mk === 'mssv' || mk === 'stt';
        if (looksLikeHeader && (note === 'Đồng bộ từ DataSV' || !validRow4Keys[mk])) {
          shTarget.deleteRow(i + 2);
        }
      }
    }

    const shMeta = ensureSyncMetaSheet_(ss);
    const metaLastRow = shMeta.getLastRow();
    const metaVals = metaLastRow >= 2 ? shMeta.getRange(2, 1, metaLastRow - 1, 3).getValues() : [];
    const metaMap = {};
    for (let i = 0; i < metaVals.length; i++) {
      const k = safeStr_(metaVals[i][0]).toLowerCase();
      if (k && !junkHeaderKeys[k]) metaMap[k] = { idx: i, status: safeStr_(metaVals[i][2]) || 'DA_DONG_BO' };
    }
    let metaModified = false;
    const metaToAppend = [];
    const nowStr = formatNow_();

    const targetLastRow = shTarget.getLastRow();
    const targetRows = targetLastRow >= 2 ? shTarget.getRange(2, 1, targetLastRow - 1, 10).getValues() : [];
    const activeTargetMap = {};

    for (let i = 0; i < targetRows.length; i++) {
      const m = safeStr_(targetRows[i][0]);
      const k = m.toLowerCase();
      if (!k) continue;
      activeTargetMap[k] = i;
      if (!Object.prototype.hasOwnProperty.call(metaMap, k)) {
        metaMap[k] = { idx: -1, status: 'DA_DONG_BO' };
        metaToAppend.push([m, nowStr, 'DA_DONG_BO']);
      }
    }

    Object.keys(metaMap).forEach(k => {
      if (!Object.prototype.hasOwnProperty.call(activeTargetMap, k)) {
        const entry = metaMap[k];
        if (entry.status !== 'DA_XOA_KHOI_DATASINHVIEN' && entry.idx >= 0) {
          metaVals[entry.idx][1] = nowStr;
          metaVals[entry.idx][2] = 'DA_XOA_KHOI_DATASINHVIEN';
          entry.status = 'DA_XOA_KHOI_DATASINHVIEN';
          metaModified = true;
        }
      }
    });

    let targetModified = false;
    const rowsToAppendTarget = [];
    const roomUpdatesByMssv = {};

    let addedCount = 0;
    let updatedRoomCount = 0;
    let repairedCount = 0;
    let skippedRemovedCount = 0;

    for (let i = 0; i < sourceList.length; i++) {
      const src = sourceList[i];
      const k = src.mssv.toLowerCase();

      if (Object.prototype.hasOwnProperty.call(activeTargetMap, k)) {
        const tIdx = activeTargetMap[k];
        const rowT = targetRows[tIdx];
        const curPhong = safeStr_(rowT[2]);

        if (src.phong && src.phong !== curPhong) {
          rowT[2] = src.phong;
          targetModified = true;
          updatedRoomCount++;
          roomUpdatesByMssv[k] = src.phong;
        }

        if (repairColumns) {
          let rowRepaired = false;
          if (src.hoTen && safeStr_(rowT[1]) !== src.hoTen) { rowT[1] = src.hoTen; rowRepaired = true; }
          if (src.phong !== curPhong && src.phong !== '') { rowT[2] = src.phong; roomUpdatesByMssv[k] = src.phong; rowRepaired = true; }
          if (safeStr_(rowT[3]).toLowerCase() !== src.email) { rowT[3] = src.email; rowRepaired = true; }
          if (safeStr_(rowT[4]) !== src.soDienThoai) { rowT[4] = src.soDienThoai; rowRepaired = true; }
          if (safeStr_(rowT[5]) !== src.khoa) { rowT[5] = src.khoa; rowRepaired = true; }
          const curNote = safeStr_(rowT[8]);
          if (curNote === 'Đồng bộ từ DataSV' || (src.ghiChu && curNote !== src.ghiChu)) {
            rowT[8] = src.ghiChu;
            rowRepaired = true;
          }
          if (rowRepaired) {
            targetModified = true;
            repairedCount++;
          }
        }
      } else {
        const wasPreviouslySyncedOrDeleted = Object.prototype.hasOwnProperty.call(metaMap, k);
        if (wasPreviouslySyncedOrDeleted && !restoreDeleted) {
          skippedRemovedCount++;
          continue;
        }

        rowsToAppendTarget.push([
          src.mssv, src.hoTen || ('Sinh viên ' + src.mssv), src.phong || '',
          src.email || '', src.soDienThoai || '', src.khoa || '',
          '', 'DANG_O', src.ghiChu || '', src.gioiTinh || 'NAM'
        ]);
        activeTargetMap[k] = -1;
        addedCount++;

        if (Object.prototype.hasOwnProperty.call(metaMap, k)) {
          const entry = metaMap[k];
          if (entry.idx >= 0) {
            metaVals[entry.idx][1] = nowStr;
            metaVals[entry.idx][2] = 'DA_DONG_BO';
            entry.status = 'DA_DONG_BO';
            metaModified = true;
          }
        } else {
          metaMap[k] = { idx: -1, status: 'DA_DONG_BO' };
          metaToAppend.push([src.mssv, nowStr, 'DA_DONG_BO']);
        }
      }
    }

    if (targetModified && targetRows.length > 0) {
      shTarget.getRange(2, 1, targetRows.length, 10).setValues(targetRows);
    }
    if (rowsToAppendTarget.length > 0) {
      shTarget.getRange(shTarget.getLastRow() + 1, 1, rowsToAppendTarget.length, 10).setValues(rowsToAppendTarget);
    }

    // Đồng bộ số phòng mới sang cột E (index 4) của DataXe (16 cột) nếu SV có gửi xe
    const changedMssvKeys = Object.keys(roomUpdatesByMssv);
    if (changedMssvKeys.length > 0) {
      const shVeh = ss.getSheetByName(SHEETS.VEHICLES);
      if (shVeh && shVeh.getLastRow() >= 2) {
        const vRows = shVeh.getRange(2, 1, shVeh.getLastRow() - 1, 17).getValues();
        let vehChanged = false;
        for (let v = 0; v < vRows.length; v++) {
          const vmKey = safeStr_(vRows[v][2]).toLowerCase();
          if (vmKey && Object.prototype.hasOwnProperty.call(roomUpdatesByMssv, vmKey)) {
            if (safeStr_(vRows[v][4]) !== roomUpdatesByMssv[vmKey]) {
              vRows[v][4] = roomUpdatesByMssv[vmKey];
              vehChanged = true;
            }
          }
        }
        if (vehChanged) {
          shVeh.getRange(2, 1, vRows.length, 17).setValues(vRows);
        }
      }
    }

    if (metaModified && metaVals.length > 0) {
      shMeta.getRange(2, 1, metaVals.length, 3).setValues(metaVals);
    }
    if (metaToAppend.length > 0) {
      shMeta.getRange(shMeta.getLastRow() + 1, 1, metaToAppend.length, 3).setValues(metaToAppend);
    }
    if (isFirstSchemaMigration) {
      updateSingleSetting_(ss, 'SYNC_DATASV_SCHEMA_V', SCHEMA_TAG);
    }

    const summaryText =
      'Đồng bộ từ hàng 4 DataSV -> DataSinhVien: Bổ sung mới ' + addedCount + ' SV, cập nhật đổi phòng ' + updatedRoomCount + ' SV' +
      (repairedCount ? ', chuẩn hóa cột ' + repairedCount + ' SV' : '') +
      (skippedRemovedCount ? ' (Bỏ qua ' + skippedRemovedCount + ' SV đã xóa khỏi DataSinhVien).' : '.');

    return {
      hasDataSV: true,
      dataSvTotal: sourceList.length,
      addedCount: addedCount,
      updatedRoomCount: updatedRoomCount,
      repairedCount: repairedCount,
      skippedRemovedCount: skippedRemovedCount,
      lastSyncAt: nowStr,
      summaryText: summaryText
    };
  } finally {
    if (lock) { try { lock.releaseLock(); } catch (e) {} }
  }
}

function getDataSvPreviewList_(ss) {
  const shSource = getDataSvSheet_(ss);
  if (!shSource) return [];
  const sourceList = parseDataSvRecords_(shSource).records;
  const shTarget = getStudentSheet_(ss);
  const targetMap = {};
  if (shTarget && shTarget.getLastRow() >= 2) {
    const tVals = shTarget.getRange(2, 1, shTarget.getLastRow() - 1, 10).getValues();
    for (let i = 0; i < tVals.length; i++) {
      const k = safeStr_(tVals[i][0]).toLowerCase();
      if (k) targetMap[k] = { phong: safeStr_(tVals[i][2]) };
    }
  }
  const shMeta = ensureSyncMetaSheet_(ss);
  const metaSet = {};
  if (shMeta.getLastRow() >= 2) {
    const mVals = shMeta.getRange(2, 1, shMeta.getLastRow() - 1, 3).getValues();
    for (let i = 0; i < mVals.length; i++) {
      const k = safeStr_(mVals[i][0]).toLowerCase();
      if (k) metaSet[k] = safeStr_(mVals[i][2]);
    }
  }

  return sourceList.slice(0, 300).map((src, idx) => {
    const k = src.mssv.toLowerCase();
    let syncState = 'NEW';
    let targetPhong = '';
    if (Object.prototype.hasOwnProperty.call(targetMap, k)) {
      targetPhong = targetMap[k].phong;
      syncState = (src.phong && src.phong !== targetPhong) ? 'ROOM_DIFF' : 'SYNCED';
    } else if (Object.prototype.hasOwnProperty.call(metaSet, k)) {
      syncState = 'REMOVED_IN_TARGET';
    }
    return {
      rowNum: idx + 4,
      mssv: src.mssv,
      hoTen: src.hoTen,
      phong: src.phong,
      email: src.email,
      soDienThoai: src.soDienThoai,
      khoa: src.khoa,
      ghiChu: src.ghiChu,
      gioiTinh: src.gioiTinh,
      targetPhong: targetPhong,
      syncState: syncState
    };
  });
}

function syncFromDataSVAction_(authUser, payload) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const restoreDeleted = Boolean(payload && payload.restoreDeleted);
  const repairColumns = Boolean(payload && payload.repairColumns);
  if (restoreDeleted || repairColumns) {
    requireRoles_(authUser, ['admin', 'ke_toan', 'chuyen_vien']);
  }
  const rep = syncFromDataSV_(ss, { restoreDeleted: restoreDeleted, repairColumns: repairColumns });
  return {
    ok: true,
    message: rep.summaryText,
    syncReport: rep,
    students: getStudentsList_(ss),
    vehicles: getVehiclesList_(ss),
    dataSvPreview: getDataSvPreviewList_(ss)
  };
}

/* ================= ĐỒNG BỘ THƯỜNG XUYÊN: SHEET "DS Xe Cũ" -> "DataXe" ================= */
/*
 * Nguyên tắc bắt buộc:
 * 1. Thường xuyên đồng bộ bổ sung các xe từ sheet "DS Xe Cũ" sang "DataXe" (bỏ Email & SĐT, thống nhất 1 cột SoTheXe).
 * 2. Khi "DS Xe Cũ" bị xóa dòng (hoặc xóa sạch): VẪN GIỮ NGUYÊN ở "DataXe" (tuyệt đối không xóa/hủy theo).
 * 3. Chỉ khi Admin thực hiện lệnh "Hủy xe" trên DataXe thì xe mới chuyển sang DA_HUY (ghi rõ NgayHuy),
 *    và các xe đã bị Admin hủy (DA_HUY) sẽ không bị tự động thêm lại từ "DS Xe Cũ".
 */

/*
 * ÁNH XẠ CỘT CỐ ĐỊNH KHI ĐỒNG BỘ TỪ SHEET "DS Xe Cũ" SANG "DataXe" (17 cột A..Q):
 * - Cột A (index 0)  của DS Xe Cũ -> Cột E (index 4 - Phong)     của DataXe (ai không có bỏ trống '')
 * - Cột B (index 1)  của DS Xe Cũ -> Cột D (index 3 - HoTen)     của DataXe
 * - Cột E (index 4)  của DS Xe Cũ -> Cột C (index 2 - MSSV)      của DataXe
 * - Cột F (index 5)  của DS Xe Cũ -> Cột A (index 0 - SoTheXe)   của DataXe
 * - Cột G (index 6)  của DS Xe Cũ -> Cột F (index 5 - BienSoXe)  của DataXe
 * - Cột H (index 7)  của DS Xe Cũ -> Cột G (index 6 - TenXe)     của DataXe
 * - Cột M (index 12) của DS Xe Cũ -> Cột Q (index 16 - NgayDangKy) của DataXe
 * - Cột H (index 7 - MucPhiThang) của DataXe: Lấy theo đơn giá cấu hình
 * - Cột I (index 8 - ThuDenNgay)  của DataXe: Để trống '' cho Admin điền tay (giữ nguyên nếu Admin đã điền / lập phiếu)
 * - Cột M (index 12 - GhiChu)     của DataXe: Để trống '' cho Admin điền tay (giữ nguyên nếu Admin đã điền)
 */
function parseDsXeCuRecords_(shOld, roomMap, defPrefix, settings) {
  if (!shOld) return [];
  const lastRow = shOld.getLastRow();
  const lastCol = shOld.getLastColumn();
  if (lastRow < 1 || lastCol < 1) return [];

  // Đọc tối thiểu 13 cột (A..M) để luôn lấy đủ cột M (index 12 = Ngày đăng ký)
  const numCols = Math.max(lastCol, 13);
  const vals = shOld.getRange(1, 1, lastRow, numCols).getValues();

  // Tự động xác định dòng tiêu đề cuối cùng trong 5 dòng đầu để bỏ qua mọi dòng tiêu đề (kể cả sheet có 1, 2, 3 hay 4 dòng tiêu đề)
  let lastHeaderRowIdx = -1;
  for (let r = 0; r < Math.min(5, vals.length); r++) {
    const fStr = stripVnAccents_(vals[r][5]); // Cột F (Số thẻ xe)
    const gStr = stripVnAccents_(vals[r][6]); // Cột G (Biển số xe)
    const bStr = stripVnAccents_(vals[r][1]); // Cột B (Họ tên)
    const eStr = stripVnAccents_(vals[r][4]); // Cột E (MSSV)
    const mStr = stripVnAccents_(vals[r][12]); // Cột M (Ngày đăng ký)

    const isHeaderRow = (
      fStr.indexOf('so the') !== -1 || fStr.indexOf('so xe') !== -1 || fStr.indexOf('ma xe') !== -1 || fStr.indexOf('ma the') !== -1 || fStr === 'the xe' ||
      gStr.indexOf('bien so') !== -1 || gStr === 'bsx' ||
      bStr.indexOf('ho ten') !== -1 || bStr.indexOf('ho va ten') !== -1 ||
      eStr === 'mssv' || eStr.indexOf('ma sv') !== -1 || eStr.indexOf('ma so') !== -1 ||
      mStr.indexOf('ngay dang ky') !== -1 || mStr.indexOf('ngay dk') !== -1
    );
    if (isHeaderRow) {
      lastHeaderRowIdx = r;
    }
  }

  const startIdx = lastHeaderRowIdx >= 0 ? (lastHeaderRowIdx + 1) : 1;
  const list = [];

  for (let i = startIdx; i < vals.length; i++) {
    const row = vals[i];
    const phong = safeStr_(row[0]);                  // Cột A DS Xe Cũ -> Cột E DataXe (ai không có bỏ trống '')
    const hoTen = safeStr_(row[1]);                  // Cột B DS Xe Cũ -> Cột D DataXe
    const mssv = safeStr_(row[4]);                   // Cột E DS Xe Cũ -> Cột C DataXe
    const soTheXe = normalizeCardCode_(row[5]);      // Cột F DS Xe Cũ -> Cột A DataXe
    const bienSoXe = safeStr_(row[6]).toUpperCase(); // Cột G DS Xe Cũ -> Cột F DataXe
    const tenXe = safeStr_(row[7]);                  // Cột H DS Xe Cũ -> Cột G DataXe
    const ngayDangKy = safeDateStr_(row[12]);        // Cột M DS Xe Cũ -> Cột Q DataXe

    // Bỏ qua dòng trống hoặc dòng đánh số thứ tự cột (1), (2)...
    if (!soTheXe && !bienSoXe && !hoTen) continue;
    if (/^\(\d+\)$/.test(soTheXe) || /^\(\d+\)$/.test(bienSoXe)) continue;

    const phanLoaiXe = normalizeVehicleCategory_('', soTheXe, phong, roomMap, defPrefix);
    const mucPhiThang = getDefaultVehicleFee_(settings, phanLoaiXe); // Mức phí lấy theo đơn giá

    list.push({
      rowNum: i + 1,
      soTheXe: soTheXe,
      phanLoaiXe: phanLoaiXe,
      mssv: mssv,
      hoTen: hoTen,
      phong: phong, // Ai không có để trống ''
      bienSoXe: bienSoXe,
      tenXe: tenXe,
      mucPhiThang: mucPhiThang,
      ngayDangKy: ngayDangKy
    });
  }
  return list;
}

function syncFromDsXeCu_(ss, options) {
  const opts = options || {};
  let lock = null;
  try { lock = LockService.getScriptLock(); lock.tryLock(10000); } catch (e) { lock = null; }

  try {
    const shOld = getDsXeCuSheet_(ss);
    const shVeh = ss.getSheetByName(SHEETS.VEHICLES);
    if (!shOld || !shVeh) {
      return {
        hasDsXeCu: Boolean(shOld),
        oldTotal: 0,
        addedCount: 0,
        updatedCount: 0,
        skippedCancelledCount: 0,
        lastSyncAt: formatNow_(),
        summaryText: 'Chưa tìm thấy sheet "DS Xe Cũ" để đồng bộ.'
      };
    }

    const settings = getSettingsMap_(ss);
    const roomMap = getRoomPrefixMap_(ss);
    const defPrefix = settings.PHONG_MAC_DINH_THE || 'T';

    const SCHEMA_TAG = 'DSXECU_FIXED_ABEFGHM_V1';
    const isFirstSchemaFix = settings.SYNC_DSXECU_SCHEMA_V !== SCHEMA_TAG;
    const forceRealign = Boolean(opts.forceRealign) || isFirstSchemaFix;

    const oldRecords = parseDsXeCuRecords_(shOld, roomMap, defPrefix, settings);

    // Đảm bảo DataXe đủ 17 cột A..Q
    if (shVeh.getLastColumn() < 17 || safeStr_(shVeh.getRange(1, 17).getValue()) !== 'NgayDangKy') {
      shVeh.getRange(1, 17).setValue('NgayDangKy').setFontWeight('bold').setBackground('#dbeafe');
      shVeh.getRange('Q:Q').setNumberFormat('@');
    }

    // Nếu là lần chạy sửa sai cột đầu tiên (từ V4.5 lên V4.6), dọn sạch các dòng bị đồng bộ sai cột có GhiChu === 'Đồng bộ từ DS Xe Cũ'
    if (forceRealign && shVeh.getLastRow() >= 2) {
      const preRows = shVeh.getRange(2, 1, shVeh.getLastRow() - 1, 17).getValues();
      const validSourceCards = {};
      oldRecords.forEach(r => { if (r.soTheXe) validSourceCards[r.soTheXe] = true; });

      for (let i = preRows.length - 1; i >= 0; i--) {
        const c = normalizeCardCode_(preRows[i][0]);
        const note = safeStr_(preRows[i][12]);
        if (note === 'Đồng bộ từ DS Xe Cũ') {
          if (!c || !validSourceCards[c]) {
            // Dòng rác do V4.5 đọc nhầm cột A (Phòng) làm Số thẻ xe -> Xóa sạch để đồng bộ lại đúng cột F!
            shVeh.deleteRow(i + 2);
          } else {
            // Xóa dòng chữ tự động ở cột M để trả cột M sạch cho Admin điền tay
            shVeh.getRange(i + 2, 13).setValue('');
          }
        }
      }
    }

    const lastRow = shVeh.getLastRow();
    const vehRows = lastRow >= 2 ? shVeh.getRange(2, 1, lastRow - 1, 17).getValues() : [];

    const activeCards = {};
    const activePlates = {};
    const cancelledPairs = {};
    const cancelledCardsOnly = {};

    for (let i = 0; i < vehRows.length; i++) {
      const c = normalizeCardCode_(vehRows[i][0]);
      const p = uniquePlateKey_(vehRows[i][5]);
      const st = safeStr_(vehRows[i][10]).toUpperCase();
      if (st === 'DA_HUY' || st === 'NGUNG_GUI') {
        if (c && p) cancelledPairs[c + '|' + p] = safeDateStr_(vehRows[i][11]) || 'Đã hủy';
        else if (c) cancelledCardsOnly[c] = true;
        else if (p) cancelledPairs['|' + p] = true;
      } else {
        if (c) activeCards[c] = i;
        if (p) activePlates[p] = i;
      }
    }

    const allocCardInSync = (cat) => {
      const rule = getCardRangeRule_(settings, cat);
      for (let num = rule.min; num <= rule.max; num++) {
        const code = formatCardCode_(rule.prefix, num);
        if (!Object.prototype.hasOwnProperty.call(activeCards, code)) {
          activeCards[code] = -1;
          return code;
        }
      }
      return '';
    };

    let addedCount = 0;
    let updatedCount = 0;
    let skippedCancelledCount = 0;
    let existingModified = false;
    const toAppend = [];

    for (let i = 0; i < oldRecords.length; i++) {
      const rec = oldRecords[i];
      let c = rec.soTheXe;
      const p = uniquePlateKey_(rec.bienSoXe);

      const matchIdx = (c && Object.prototype.hasOwnProperty.call(activeCards, c) && activeCards[c] >= 0)
        ? activeCards[c]
        : ((p && Object.prototype.hasOwnProperty.call(activePlates, p) && activePlates[p] >= 0) ? activePlates[p] : -1);

      if (matchIdx >= 0) {
        const vRow = vehRows[matchIdx];
        let rowChanged = false;

        // Bổ sung Ngày đăng ký ở cột Q (index 16) từ cột M của DS Xe Cũ nếu chưa có hoặc đang chuẩn hóa lại
        if (rec.ngayDangKy && (!safeStr_(vRow[16]) || forceRealign) && safeDateStr_(vRow[16]) !== rec.ngayDangKy) {
          vRow[16] = rec.ngayDangKy;
          rowChanged = true;
        }

        // Khi chạy chuẩn hóa lại cột từ DS Xe Cũ (forceRealign): cập nhật chuẩn A<-F, B, C<-E, D<-B, E<-A(trống nếu ko có), F<-G, G<-H, H<-Đơn giá, Q<-M
        // TUYỆT ĐỐI GIỮ NGUYÊN Cột I (index 8 - ThuDenNgay) và Cột M (index 12 - GhiChu) do Admin điền tay!
        if (forceRealign) {
          if (c && normalizeCardCode_(vRow[0]) !== c) { vRow[0] = c; rowChanged = true; }
          // Giữ nguyên XE_NGOAI_2 / XE_NGOAI_3 / XE_NGOAI_4 (Sacombank) nếu Admin đã phân loại chi tiết, còn lại chuẩn hóa theo thẻ/phòng
          const curCat = safeStr_(vRow[1]);
          const nextCat = (curCat === 'XE_NGOAI_2' || curCat === 'XE_NGOAI_3' || curCat === 'XE_NGOAI_4') ? curCat : rec.phanLoaiXe;
          const nextFee = getDefaultVehicleFee_(settings, nextCat);
          if (curCat !== nextCat) { vRow[1] = nextCat; rowChanged = true; }
          if (safeStr_(vRow[2]) !== rec.mssv) { vRow[2] = rec.mssv; rowChanged = true; }
          if (rec.hoTen && safeStr_(vRow[3]) !== rec.hoTen) { vRow[3] = rec.hoTen; rowChanged = true; }
          if (safeStr_(vRow[4]) !== rec.phong) { vRow[4] = rec.phong; rowChanged = true; } // Ai không có bỏ trống
          if (rec.bienSoXe && safeStr_(vRow[5]) !== rec.bienSoXe) { vRow[5] = rec.bienSoXe; rowChanged = true; }
          if (safeStr_(vRow[6]) !== rec.tenXe) { vRow[6] = rec.tenXe; rowChanged = true; }
          if (Number(vRow[7]) !== nextFee) { vRow[7] = nextFee; rowChanged = true; }
          if (safeStr_(vRow[8]) === 'KHONG_HET_HAN') { vRow[8] = ''; rowChanged = true; }
          if (safeStr_(vRow[12]) === 'Đồng bộ từ DS Xe Cũ') { vRow[12] = ''; rowChanged = true; }
        }

        if (rowChanged) {
          existingModified = true;
          updatedCount++;
        }
        continue;
      }

      // Nếu xe đã bị Admin hủy (DA_HUY) -> bỏ qua không tự thêm lại
      if (
        (c && p && cancelledPairs[c + '|' + p]) ||
        (!p && c && cancelledCardsOnly[c]) ||
        (!c && p && cancelledPairs['|' + p])
      ) {
        skippedCancelledCount++;
        continue;
      }

      if (!c) {
        c = allocCardInSync(rec.phanLoaiXe);
        if (!c) continue;
      } else {
        activeCards[c] = -1;
      }
      if (p) activePlates[p] = -1;

      const mucPhi = getDefaultVehicleFee_(settings, rec.phanLoaiXe); // Mức phí lấy theo đơn giá

      // Thêm dòng mới 17 cột A..Q:
      // Cột E (index 4) = rec.phong (trống nếu cột A DS Xe Cũ trống)
      // Cột I (index 8) = '' (để Admin điền tay)
      // Cột M (index 12) = '' (để Admin điền tay)
      // Cột Q (index 16) = rec.ngayDangKy (từ cột M DS Xe Cũ)
      toAppend.push([
        c,               // A: SoTheXe (<- Cột F DS Xe Cũ)
        rec.phanLoaiXe,  // B: PhanLoaiXe
        rec.mssv,        // C: MSSV (<- Cột E DS Xe Cũ)
        rec.hoTen,       // D: HoTen (<- Cột B DS Xe Cũ)
        rec.phong,       // E: Phong (<- Cột A DS Xe Cũ, ai không có bỏ trống)
        rec.bienSoXe,    // F: BienSoXe (<- Cột G DS Xe Cũ)
        rec.tenXe,       // G: TenXe (<- Cột H DS Xe Cũ)
        mucPhi,          // H: MucPhiThang (theo đơn giá)
        '',              // I: ThuDenNgay (để Admin điền tay)
        '',              // J: LanNhacCuoi
        'DANG_GUI',      // K: TrangThaiXe
        '',              // L: NgayHuy
        '',              // M: GhiChu (để Admin điền tay)
        'KHONG',         // N: LaXeDien
        0,               // O: MucPhiSacThang
        '',              // P: SacDenNgay
        rec.ngayDangKy   // Q: NgayDangKy (<- Cột M DS Xe Cũ)
      ]);
      addedCount++;
    }

    if (existingModified && vehRows.length > 0) {
      shVeh.getRange(2, 1, vehRows.length, 17).setValues(vehRows);
    }
    if (toAppend.length > 0) {
      shVeh.getRange(shVeh.getLastRow() + 1, 1, toAppend.length, 17).setValues(toAppend);
    }
    if (isFirstSchemaFix) {
      updateSingleSetting_(ss, 'SYNC_DSXECU_SCHEMA_V', SCHEMA_TAG);
    }

    const nowStr = formatNow_();
    const summaryText =
      'Đồng bộ DS Xe Cũ -> DataXe (F->A, E->C, B->D, A->E, G->F, H->G, M->Q): Bổ sung mới ' + addedCount + ' xe' +
      (updatedCount ? ', cập nhật chuẩn hóa ' + updatedCount + ' xe' : '') +
      (skippedCancelledCount ? ' (Bỏ qua ' + skippedCancelledCount + ' xe Admin đã hủy)' : '') + '.';

    return {
      hasDsXeCu: true,
      oldTotal: oldRecords.length,
      addedCount: addedCount,
      updatedCount: updatedCount,
      skippedCancelledCount: skippedCancelledCount,
      lastSyncAt: nowStr,
      summaryText: summaryText
    };
  } finally {
    if (lock) { try { lock.releaseLock(); } catch (e) {} }
  }
}

function getDsXeCuPreviewList_(ss) {
  const shOld = getDsXeCuSheet_(ss);
  if (!shOld) return [];
  const settings = getSettingsMap_(ss);
  const roomMap = getRoomPrefixMap_(ss);
  const defPrefix = settings.PHONG_MAC_DINH_THE || 'T';
  const oldList = parseDsXeCuRecords_(shOld, roomMap, defPrefix, settings);
  const vehs = getVehiclesList_(ss);

  return oldList.slice(0, 250).map(r => {
    const p = uniquePlateKey_(r.bienSoXe);
    const activeHit = vehs.find(v => v.trangThaiXe !== 'DA_HUY' && ((r.soTheXe && v.soTheXe === r.soTheXe) || (p && uniquePlateKey_(v.bienSoXe) === p)));
    const cancelledHit = !activeHit ? vehs.find(v => v.trangThaiXe === 'DA_HUY' && ((r.soTheXe && v.soTheXe === r.soTheXe) || (p && uniquePlateKey_(v.bienSoXe) === p))) : null;
    return {
      rowNum: r.rowNum,
      phong: r.phong,
      hoTen: r.hoTen,
      mssv: r.mssv,
      soTheXe: r.soTheXe,
      bienSoXe: r.bienSoXe,
      tenXe: r.tenXe,
      mucPhiThang: r.mucPhiThang,
      ngayDangKy: r.ngayDangKy,
      phanLoaiXe: r.phanLoaiXe,
      syncState: activeHit ? 'ACTIVE_IN_DATAXE' : (cancelledHit ? 'CANCELLED_BY_ADMIN' : 'NEW_TO_SYNC'),
      ngayHuy: cancelledHit ? cancelledHit.ngayHuy : ''
    };
  });
}

function syncFromDsXeCuAction_(authUser, payload) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const forceRealign = Boolean(payload && payload.forceRealign);
  if (forceRealign) {
    requireRoles_(authUser, ['admin', 'ke_toan', 'chuyen_vien']);
  }
  const rep = syncFromDsXeCu_(ss, { silent: false, forceRealign: forceRealign });
  return {
    ok: true,
    message: rep.summaryText,
    oldVehSyncReport: rep,
    vehicles: getVehiclesList_(ss),
    dsXeCuPreview: getDsXeCuPreviewList_(ss)
  };
}

function installAutoSyncTrigger_() {
  const triggers = ScriptApp.getProjectTriggers();
  for (let i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'scheduledSyncDataSV') {
      return { ok: true, message: 'Trigger tự động đồng bộ thường xuyên (DataSV -> DataSinhVien & DS Xe Cũ -> DataXe mỗi 10 phút) đã được bật sẵn.' };
    }
  }
  ScriptApp.newTrigger('scheduledSyncDataSV')
    .timeBased()
    .everyMinutes(10)
    .create();
  return { ok: true, message: 'Đã bật đồng bộ tự động thường xuyên mỗi 10 phút cho cả DataSV -> DataSinhVien và DS Xe Cũ -> DataXe!' };
}

/* ================= QUẢN LÝ DataXe (1 CỘT SoTheXe DUY NHẤT, BỎ EMAIL/SĐT, LỆNH HỦY XE GHI NGÀY HỦY) ================= */

function saveVehicle_(authUser, p) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEETS.VEHICLES);
  const lastRow = sh.getLastRow();
  const vals = lastRow >= 2 ? sh.getRange(2, 1, lastRow - 1, 17).getValues() : [];
  const settings = getSettingsMap_(ss);

  const mssv = safeStr_(p.mssv);
  const roomMap = getRoomPrefixMap_(ss);
  const defPrefix = settings.PHONG_MAC_DINH_THE || 'T';
  const phongResolved = safeStr_(p.phong) || findStudentRoomByMssv_(ss, mssv);
  const phanLoai = normalizeVehicleCategory_(p.phanLoaiXe, p.soTheXe, phongResolved, roomMap, defPrefix);
  const isFree = isFreeGuestType_(phanLoai);

  const origSoTheXe = normalizeCardCode_(p.origSoTheXe);
  let soTheXe = normalizeCardCode_(p.soTheXe);
  if (!soTheXe) {
    soTheXe = generateNextCardCode_(ss, phanLoai);
  } else {
    soTheXe = validateCardCodeInRange_(settings, phanLoai, soTheXe);
  }

  const mucPhi = isFree ? 0 : (Number(p.mucPhiThang) || getDefaultVehicleFee_(settings, phanLoai));
  const thuDenNgay = safeDateStr_(p.thuDenNgay);
  const ngayDangKyInput = safeDateStr_(p.ngayDangKy);

  const laXeDien = (p.laXeDien === true || safeStr_(p.laXeDien).toUpperCase() === 'CO') ? 'CO' : 'KHONG';
  const mucPhiSac = laXeDien === 'CO' ? (Number(p.mucPhiSacThang) || Number(settings.GIA_SAC_DIEN || 100000)) : 0;
  const sacDenNgay = laXeDien === 'CO' ? safeDateStr_(p.sacDenNgay) : '';

  let bienSo = safeStr_(p.bienSoXe).toUpperCase();
  if (!bienSo && (laXeDien === 'CO' || isFree)) {
    bienSo = (isFree ? 'KHACH-' : 'XE-DIEN-') + soTheXe;
  }
  if (!bienSo) throw new Error('Vui lòng nhập Biển số xe.');

  // Tìm dòng đang sửa (chỉ xét trên các xe đang gửi DANG_GUI)
  let editRowIdx = -1;
  if (origSoTheXe) {
    for (let i = 0; i < vals.length; i++) {
      const st = safeStr_(vals[i][10]).toUpperCase();
      if (st === 'DA_HUY' || st === 'NGUNG_GUI') continue;
      if (normalizeCardCode_(vals[i][0]) === origSoTheXe) {
        editRowIdx = i;
        break;
      }
    }
  }

  // Kiểm tra trùng Số thẻ xe hoặc Biển số xe trên các xe đang gửi khác (Bỏ qua biển số KHÔNG / xe đạp)
  const uPlateNew = uniquePlateKey_(bienSo);
  for (let i = 0; i < vals.length; i++) {
    if (i === editRowIdx) continue;
    const st = safeStr_(vals[i][10]).toUpperCase();
    if (st === 'DA_HUY' || st === 'NGUNG_GUI') continue;

    if (normalizeCardCode_(vals[i][0]) === soTheXe) {
      throw new Error('Số thẻ xe "' + soTheXe + '" đang cấp cho xe biển số ' + safeStr_(vals[i][5]) + ' (' + safeStr_(vals[i][3]) + ').');
    }
    if (uPlateNew && uniquePlateKey_(vals[i][5]) === uPlateNew) {
      throw new Error('Biển số xe "' + bienSo + '" đã tồn tại trong DataXe (Số thẻ ' + safeStr_(vals[i][0]) + ').');
    }
  }

  if (editRowIdx >= 0) {
    const oldRow = vals[editRowIdx];
    const nextNgayDk = ngayDangKyInput || safeDateStr_(oldRow[16]);
    sh.getRange(editRowIdx + 2, 1, 1, 17).setValues([[
      soTheXe,
      phanLoai,
      mssv,
      safeStr_(p.hoTen),
      phongResolved,
      bienSo,
      safeStr_(p.tenXe),
      mucPhi,
      thuDenNgay,
      safeStr_(oldRow[9]),
      'DANG_GUI',
      '',
      safeStr_(p.ghiChu),
      laXeDien,
      mucPhiSac,
      sacDenNgay,
      nextNgayDk
    ]]);
    return { ok: true, message: 'Đã cập nhật Số thẻ xe ' + soTheXe + ' - Biển số ' + bienSo, vehicles: getVehiclesList_(ss) };
  }

  const todayVn = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy');
  sh.appendRow([
    soTheXe, phanLoai, mssv, safeStr_(p.hoTen), phongResolved,
    bienSo, safeStr_(p.tenXe), mucPhi, thuDenNgay, '',
    'DANG_GUI', '', safeStr_(p.ghiChu),
    laXeDien, mucPhiSac, sacDenNgay, ngayDangKyInput || todayVn
  ]);

  return {
    ok: true,
    message: 'Đã cấp Số thẻ ' + soTheXe + ' (' + (VEHICLE_TYPE_LABELS[phanLoai] || phanLoai) + ') - Biển số ' + bienSo,
    vehicles: getVehiclesList_(ss)
  };
}

function cancelVehicle_(authUser, p) {
  const soTheXe = normalizeCardCode_(p.soTheXe);
  const bienSo = normalizePlate_(p.bienSoXe);
  const ngayHuy = safeDateStr_(p.ngayHuy) || Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy');
  const lyDo = safeStr_(p.lyDo);

  if (!soTheXe && !bienSo) throw new Error('Không xác định được Số thẻ xe cần hủy.');

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEETS.VEHICLES);
  const lastRow = sh.getLastRow();
  if (lastRow < 2) return { ok: false, message: 'DataXe đang trống.' };

  const vals = sh.getRange(2, 1, lastRow - 1, 17).getValues();
  for (let i = 0; i < vals.length; i++) {
    const st = safeStr_(vals[i][10]).toUpperCase();
    if (st === 'DA_HUY' || st === 'NGUNG_GUI') continue;
    const rowCard = normalizeCardCode_(vals[i][0]);
    const rowPlate = normalizePlate_(vals[i][5]);

    if ((soTheXe && rowCard === soTheXe) && (!bienSo || rowPlate === bienSo)) {
      const oldNote = safeStr_(vals[i][12]);
      const cancelNote = '[Hủy ngày ' + ngayHuy + (lyDo ? ': ' + lyDo : '') + ' - bởi ' + authUser.email + ']';
      const nextNote = oldNote ? (oldNote + ' | ' + cancelNote) : cancelNote;

      sh.getRange(i + 2, 11, 1, 3).setValues([['DA_HUY', ngayHuy, nextNote]]);
      return {
        ok: true,
        message: 'Đã hủy xe thẻ ' + rowCard + ' (' + safeStr_(vals[i][5]) + ') — Đã ghi nhận Ngày hủy: ' + ngayHuy,
        vehicles: getVehiclesList_(ss),
        dsXeCuPreview: getDsXeCuPreviewList_(ss)
      };
    }
  }
  return { ok: false, message: 'Không tìm thấy xe đang gửi khớp Số thẻ ' + soTheXe + '.' };
}

function restoreVehicle_(authUser, p) {
  const soTheXe = normalizeCardCode_(p.soTheXe);
  const bienSo = normalizePlate_(p.bienSoXe);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEETS.VEHICLES);
  const lastRow = sh.getLastRow();
  if (lastRow < 2) return { ok: false, message: 'DataXe đang trống.' };

  const vals = sh.getRange(2, 1, lastRow - 1, 17).getValues();
  // Kiểm tra số thẻ chưa bị cấp cho xe đang gửi khác
  for (let i = 0; i < vals.length; i++) {
    if (safeStr_(vals[i][10]).toUpperCase() !== 'DA_HUY' && normalizeCardCode_(vals[i][0]) === soTheXe) {
      throw new Error('Số thẻ ' + soTheXe + ' hiện đã cấp cho một xe đang gửi khác (' + safeStr_(vals[i][5]) + ').');
    }
  }

  for (let i = vals.length - 1; i >= 0; i--) {
    if (safeStr_(vals[i][10]).toUpperCase() !== 'DA_HUY') continue;
    const rowCard = normalizeCardCode_(vals[i][0]);
    const rowPlate = normalizePlate_(vals[i][5]);
    if (rowCard === soTheXe && (!bienSo || rowPlate === bienSo)) {
      sh.getRange(i + 2, 11, 1, 2).setValues([['DANG_GUI', '']]);
      return {
        ok: true,
        message: 'Đã khôi phục trạng thái Đang gửi cho xe thẻ ' + soTheXe,
        vehicles: getVehiclesList_(ss),
        dsXeCuPreview: getDsXeCuPreviewList_(ss)
      };
    }
  }
  return { ok: false, message: 'Không tìm thấy hồ sơ xe đã hủy để khôi phục.' };
}

function deleteVehicle_(authUser, p) {
  // Hỗ trợ xóa hẳn dòng đã hủy nếu Admin cần dọn sổ, mặc định thao tác trên giao diện là Lệnh Hủy Xe ghi Ngày hủy
  const soTheXe = normalizeCardCode_(p.soTheXe);
  const bienSo = normalizePlate_(p.bienSoXe);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEETS.VEHICLES);
  const lastRow = sh.getLastRow();
  if (lastRow < 2) return { ok: false, message: 'Không tìm thấy xe.' };
  const vals = sh.getRange(2, 1, lastRow - 1, 17).getValues();

  for (let i = vals.length - 1; i >= 0; i--) {
    if (normalizeCardCode_(vals[i][0]) === soTheXe && (!bienSo || normalizePlate_(vals[i][5]) === bienSo)) {
      sh.deleteRow(i + 2);
      return { ok: true, message: 'Đã xóa vĩnh viễn dòng thẻ ' + soTheXe, vehicles: getVehiclesList_(ss) };
    }
  }
  return { ok: false, message: 'Không tìm thấy Số thẻ xe.' };
}

/* ================= GỬI MAIL NHẮC PHÍ (TRA EMAIL TỪ DataSinhVien QUA MSSV) ================= */

function sendParkingReminders_(authUser, p) {
  const selectedCards = Array.isArray(p.vehicleIds) ? p.vehicleIds.map(c => normalizeCardCode_(c)) : [];
  if (selectedCards.length === 0) throw new Error('Vui lòng chọn ít nhất 1 xe quá hạn gửi xe hoặc quá hạn sạc điện.');

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settings = getSettingsMap_(ss);
  const shVeh = ss.getSheetByName(SHEETS.VEHICLES);
  const shLog = ss.getSheetByName(SHEETS.EMAIL_LOGS);
  const lastRow = shVeh.getLastRow();
  if (lastRow < 2) return { ok: false, message: 'DataXe đang trống.' };

  // Bản đồ Email sinh viên từ DataSinhVien (vì DataXe đã bỏ cột Email & SĐT)
  const svEmailMap = {};
  const shSv = getStudentSheet_(ss);
  if (shSv && shSv.getLastRow() >= 2) {
    const sVals = shSv.getRange(2, 1, shSv.getLastRow() - 1, 4).getValues();
    sVals.forEach(r => {
      const k = safeStr_(r[0]).toLowerCase();
      const em = safeStr_(r[3]).trim();
      if (k && em) svEmailMap[k] = em;
    });
  }

  // Fallback Email từ lịch sử GiaoDichDichVu nếu xe không có MSSV
  const cardEmailFallback = {};
  const txs = getTransactionsList_(ss);
  txs.forEach(t => {
    if (t.soTheXe && t.email && !cardEmailFallback[t.soTheXe]) {
      cardEmailFallback[t.soTheXe] = t.email;
    }
  });

  const vals = shVeh.getRange(2, 1, lastRow - 1, 17).getValues();
  const todayTs = getTodayStartTs_();

  const subjectTpl = settings.TIEU_DE_MAIL_XE || '[KTX HCMUE] Nhắc nhở gia hạn phí xe / sạc điện - Thẻ {{SO_THE_XE}} ({{BIEN_SO}})';
  const bodyTpl = settings.NOI_DUNG_MAIL_XE || 'Xin chào {{HO_TEN}}, xe thẻ {{SO_THE_XE}} - biển số {{BIEN_SO}} có hạn {{HANG_MUC_NHAC}} đến {{THU_DEN_NGAY}} đã quá hạn. Vui lòng đóng phí.';

  let quota = MailApp.getRemainingDailyQuota();
  let sentCount = 0;
  let skippedCount = 0;
  const nowStr = formatNow_();

  for (let i = 0; i < vals.length; i++) {
    const st = safeStr_(vals[i][10]).toUpperCase();
    if (st === 'DA_HUY' || st === 'NGUNG_GUI') continue;

    const soTheXe = normalizeCardCode_(vals[i][0]);
    if (selectedCards.indexOf(soTheXe) === -1) continue;

    const cat = normalizeVehicleCategory_(vals[i][1], soTheXe, vals[i][4]);
    const isFree = isFreeGuestType_(cat);

    const mssv = safeStr_(vals[i][2]);
    const email = (mssv && svEmailMap[mssv.toLowerCase()]) || cardEmailFallback[soTheXe] || '';

    const thuDenNgay = isFree ? 'KHONG_HET_HAN' : safeDateStr_(vals[i][8]);
    const endTs = isFree ? Number.MAX_SAFE_INTEGER : parseVnDateTs_(thuDenNgay);
    const conHanGui = isFree ? true : (endTs !== null && endTs >= todayTs);

    const laXeDien = safeStr_(vals[i][13]).toUpperCase() === 'CO';
    const sacDenNgay = safeDateStr_(vals[i][15]);
    const sacTs = parseVnDateTs_(sacDenNgay);
    const conHanSac = !laXeDien || (sacTs !== null && sacTs >= todayTs);

    if (!email || (conHanGui && conHanSac)) {
      skippedCount++;
      continue;
    }
    if (quota <= 0) {
      throw new Error('Đã hết hạn mức gửi Gmail trong ngày (Đã gửi ' + sentCount + ' email).');
    }

    const loaiLabel = VEHICLE_TYPE_LABELS[cat] || cat;
    const hoTen = safeStr_(vals[i][3]) || 'Sinh viên';
    const phong = safeStr_(vals[i][4]) || 'N/A';
    const bienSo = safeStr_(vals[i][5]);

    let hangMucNhac = 'gửi xe';
    let hanHienThi = thuDenNgay || 'Chưa đóng lần nào';
    let tongDonGia = Number(vals[i][7] || getDefaultVehicleFee_(settings, cat));

    if (!conHanGui && !conHanSac) {
      hangMucNhac = 'gửi xe & sạc điện tháng';
      hanHienThi = 'Gửi xe: ' + (thuDenNgay || 'Chưa đóng') + ' | Sạc điện: ' + (sacDenNgay || 'Chưa đóng');
      tongDonGia += Number(vals[i][14] || settings.GIA_SAC_DIEN || 100000);
    } else if (conHanGui && !conHanSac) {
      hangMucNhac = 'sạc xe điện theo tháng';
      hanHienThi = sacDenNgay || 'Chưa đóng lần nào';
      tongDonGia = Number(vals[i][14] || settings.GIA_SAC_DIEN || 100000);
    }

    const soTien = tongDonGia.toLocaleString('vi-VN');
    const replaceTokens = (str) => str
      .replace(/\{\{SO_THE_XE\}\}/g, soTheXe)
      .replace(/\{\{BIEN_SO\}\}/g, bienSo)
      .replace(/\{\{HO_TEN\}\}/g, hoTen)
      .replace(/\{\{MSSV\}\}/g, mssv || 'N/A')
      .replace(/\{\{PHONG\}\}/g, phong)
      .replace(/\{\{LOAI_XE\}\}/g, loaiLabel)
      .replace(/\{\{HANG_MUC_NHAC\}\}/g, hangMucNhac)
      .replace(/\{\{THU_DEN_NGAY\}\}/g, hanHienThi)
      .replace(/\{\{KY_THU\}\}/g, hanHienThi)
      .replace(/\{\{SO_TIEN\}\}/g, soTien);

    MailApp.sendEmail({
      to: email,
      subject: replaceTokens(subjectTpl),
      body: replaceTokens(bodyTpl)
    });

    shVeh.getRange(i + 2, 10).setValue(nowStr);
    shLog.appendRow([nowStr, authUser.email, email, hoTen, soTheXe, bienSo, hanHienThi, 'THANH_CONG']);
    sentCount++;
    quota--;
  }

  return {
    ok: true,
    message: 'Đã gửi ' + sentCount + ' email nhắc phí qua Email sinh viên' + (skippedCount ? ' (Bỏ qua ' + skippedCount + ' xe còn hạn/không có email trong DataSinhVien).' : '.'),
    vehicles: getVehiclesList_(ss),
    mailQuota: MailApp.getRemainingDailyQuota()
  };
}

/* ================= CẤU HÌNH HỆ THỐNG & PHÂN QUYỀN USER ================= */

const ALLOWED_SETTING_KEYS_ = [
  'GIA_HS_MOI', 'GIA_MAY_GIAT', 'GIA_TU_LANH', 'GIA_XE_NOI_TRU', 'GIA_SAC_DIEN',
  'GIA_XE_LUOT', 'GIA_XE_NGOAI_1', 'GIA_XE_NGOAI_2', 'GIA_XE_NGOAI_3', 'GIA_XE_NGOAI_4', 'GIA_XE_NGOAI',
  'PHONG_MAC_DINH_THE',
  'THE_NAM_TIEN_TO', 'THE_NAM_TU', 'THE_NAM_DEN',
  'THE_NU_TIEN_TO', 'THE_NU_TU', 'THE_NU_DEN',
  'THE_NGOAI_TIEN_TO', 'THE_NGOAI_TU', 'THE_NGOAI_DEN',
  'THE_AV_TIEN_TO', 'THE_AV_TU', 'THE_AV_DEN',
  'THE_TA_TIEN_TO', 'THE_TA_TU', 'THE_TA_DEN',
  'HK1_TEN', 'HK1_TU_NGAY', 'HK1_DEN_NGAY', 'HK1_SO_THANG',
  'HK2_TEN', 'HK2_TU_NGAY', 'HK2_DEN_NGAY', 'HK2_SO_THANG',
  'HKHE_TEN', 'HKHE_TU_NGAY', 'HKHE_DEN_NGAY', 'HKHE_SO_THANG',
  'LINK_THANH_TOAN', 'TIEU_DE_MAIL_THANH_TOAN', 'NOI_DUNG_MAIL_THANH_TOAN',
  'QUYEN_BAM_THANH_TOAN', 'DS_USER_BAM_THANH_TOAN',
  'BANKOPENAPI_ENABLED', 'BANKOPENAPI_BASE_URL', 'BANKOPENAPI_BANK_ACCOUNT_ID',
  'NGAN_HANG_BIN', 'NGAN_HANG_TEN', 'NGAN_HANG_STK', 'NGAN_HANG_CHU_TK',
  'TIEU_DE_MAIL_XE', 'NOI_DUNG_MAIL_XE',
  'BAT_KHOA_CONG_GATEWAY', 'ALLOWED_ORIGINS'
];

function saveSettings_(authUser, p, ctx) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const props = PropertiesService.getScriptProperties();
  const ip = (ctx && ctx.clientIp) || '';

  if (p && Object.prototype.hasOwnProperty.call(p, 'BANKOPENAPI_API_KEY_INPUT')) {
    const newKey = safeStr_(p.BANKOPENAPI_API_KEY_INPUT);
    if (newKey === '__CLEAR__') props.deleteProperty('BANKOPENAPI_API_KEY');
    else if (newKey) props.setProperty('BANKOPENAPI_API_KEY', newKey);
    delete p.BANKOPENAPI_API_KEY_INPUT;
  }
  if (p && Object.prototype.hasOwnProperty.call(p, 'BANKOPENAPI_WEBHOOK_SECRET_INPUT')) {
    const newSec = safeStr_(p.BANKOPENAPI_WEBHOOK_SECRET_INPUT);
    if (newSec === '__CLEAR__') props.deleteProperty('BANKOPENAPI_WEBHOOK_SECRET');
    else if (newSec) props.setProperty('BANKOPENAPI_WEBHOOK_SECRET', newSec);
    delete p.BANKOPENAPI_WEBHOOK_SECRET_INPUT;
  }
  if (p && Object.prototype.hasOwnProperty.call(p, 'GATEWAY_SECRET_INPUT')) {
    const gwSec = safeStr_(p.GATEWAY_SECRET_INPUT);
    if (gwSec) {
      if (gwSec.length < 32) throw new Error('Khóa GATEWAY_SECRET phải dài tối thiểu 32 ký tự để đảm bảo an toàn.');
      props.setProperty('KTX_CLOUDFLARE_GATEWAY_SECRET', gwSec);
    }
    delete p.GATEWAY_SECRET_INPUT;
  }

  if (p && p.LINK_THANH_TOAN) {
    const lnk = safeStr_(p.LINK_THANH_TOAN);
    if (lnk && !/^https:\/\//i.test(lnk)) {
      throw new Error('Đường link thanh toán bắt buộc sử dụng giao thức bảo mật https://');
    }
  }

  Object.keys(p || {}).forEach(k => {
    if (ALLOWED_SETTING_KEYS_.indexOf(k) === -1) return;
    updateSingleSetting_(ss, k, safeSheetCell_(safeStr_(p[k])));
  });
  if (p && p.GIA_XE_NGOAI_1) {
    updateSingleSetting_(ss, 'GIA_XE_NGOAI', safeSheetCell_(safeStr_(p.GIA_XE_NGOAI_1)));
  }

  appendSecurityAuditLog_('SETTINGS_UPDATED', authUser.email, ip, 'Cập nhật cấu hình hệ thống / ngân hàng / bảo mật.');

  const updatedSettings = getSettingsMap_(ss);
  const boaMeta = getBankOpenApiConfigMeta_(updatedSettings);
  return {
    ok: true,
    message: 'Đã lưu toàn bộ cấu hình hệ thống & bảo mật Zero-Trust thành công.',
    settings: updatedSettings,
    webhookUrl: boaMeta.webhookUrl,
    bankOpenApiMeta: {
      hasApiKey: boaMeta.hasApiKey,
      maskedApiKey: boaMeta.maskedApiKey,
      isSandboxKey: boaMeta.isSandboxKey,
      hasWebhookSecret: boaMeta.hasWebhookSecret
    },
    securityMeta: getSecurityCenterMeta_(ss, updatedSettings),
    securityAuditLogs: getSecurityAuditLogsList_(ss, 30),
    canConfirmPayment: canUserConfirmPayment_(authUser, updatedSettings)
  };
}

function updateSingleSetting_(ss, key, value) {
  invalidateSettingsCache_();
  const sh = ss.getSheetByName(SHEETS.SETTINGS);
  const vals = sh.getDataRange().getValues();
  for (let i = 1; i < vals.length; i++) {
    if (safeStr_(vals[i][0]) === key) {
      sh.getRange(i + 1, 2).setValue(safeSheetCell_(String(value)));
      return;
    }
  }
  sh.appendRow([safeSheetCell_(key), safeSheetCell_(String(value))]);
}

function saveUser_(authUser, p, ctx) {
  const email = safeStr_(p.email).toLowerCase().slice(0, 120);
  const hoTen = safeSheetCell_(safeStr_(p.hoTen).slice(0, 120));
  const vaiTro = safeStr_(p.vaiTro);
  const matKhau = String((p && p.matKhau) || '').trim();
  const trangThai = safeStr_(p.trangThai) === 'KHOA' ? 'KHOA' : 'HOAT_DONG';
  const ip = (ctx && ctx.clientIp) || '';

  if (!email || email.indexOf('@') === -1 || !hoTen) throw new Error('Vui lòng nhập Email hợp lệ và Họ tên.');
  if (['admin', 'chuyen_vien', 'ke_toan', 'nguoi_thanh_toan', 'nhan_vien'].indexOf(vaiTro) === -1) {
    throw new Error('Vai trò không hợp lệ.');
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEETS.USERS);
  const vals = sh.getDataRange().getValues();

  for (let i = 1; i < vals.length; i++) {
    if (safeStr_(vals[i][0]).toLowerCase() === email) {
      let nextPassHash = safeStr_(vals[i][3]);
      if (matKhau) {
        validateStrongPasswordPolicy_(matKhau);
        nextPassHash = hashPasswordSecure_(matKhau);
      } else if (!isPasswordHashed_(nextPassHash)) {
        nextPassHash = hashPasswordSecure_(nextPassHash);
      }
      sh.getRange(i + 1, 2, 1, 4).setValues([[hoTen, vaiTro, nextPassHash, trangThai]]);
      invalidateUserCache_(email);
      appendSecurityAuditLog_('USER_UPDATED', authUser.email, ip, 'Cập nhật tài khoản ' + email + ' -> vaiTro=' + vaiTro + ', trangThai=' + trangThai);
      return { ok: true, message: 'Đã cập nhật quyền & mã hóa bảo mật cho ' + email, users: getInitialData_(authUser).users };
    }
  }

  if (!matKhau) {
    throw new Error('Khi tạo tài khoản mới, bắt buộc đặt mật khẩu mạnh (tối thiểu 8 ký tự gồm chữ & số).');
  }
  validateStrongPasswordPolicy_(matKhau);
  const hashedNew = hashPasswordSecure_(matKhau);
  sh.appendRow([safeSheetCell_(email), hoTen, vaiTro, hashedNew, trangThai, formatNow_()]);
  appendSecurityAuditLog_('USER_CREATED', authUser.email, ip, 'Tạo mới tài khoản ' + email + ' (' + vaiTro + ').');
  return { ok: true, message: 'Đã thêm tài khoản mã hóa bảo mật ' + email, users: getInitialData_(authUser).users };
}

function deleteUser_(authUser, p, ctx) {
  const email = safeStr_(p.email).toLowerCase();
  if (email === authUser.email) throw new Error('Không thể xóa tài khoản đang đăng nhập.');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEETS.USERS);
  const vals = sh.getDataRange().getValues();
  for (let i = 1; i < vals.length; i++) {
    if (safeStr_(vals[i][0]).toLowerCase() === email) {
      sh.deleteRow(i + 1);
      invalidateUserCache_(email);
      appendSecurityAuditLog_('USER_DELETED', authUser.email, (ctx && ctx.clientIp) || '', 'Đã xóa tài khoản ' + email);
      return { ok: true, message: 'Đã xóa tài khoản ' + email, users: getInitialData_(authUser).users };
    }
  }
  return { ok: false, message: 'Không tìm thấy tài khoản.' };
}

/* ================= HÀM XỬ LÝ CHUỖI, NGÀY THÁNG, THẺ XE & BIỂN SỐ ================= */

function formatNow_() {
  return Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm');
}

function safeStr_(val) {
  if (val === null || val === undefined) return '';
  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val)) {
    return Utilities.formatDate(val, 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy');
  }
  return String(val).trim();
}

function safeDateStr_(val) {
  if (!val) return '';
  if (Object.prototype.toString.call(val) === '[object Date]' && !isNaN(val)) {
    return Utilities.formatDate(val, 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy');
  }
  const s = String(val).trim();
  if (s.toUpperCase() === 'KHONG_HET_HAN') return 'KHONG_HET_HAN';
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) return iso[3] + '/' + iso[2] + '/' + iso[1];
  return s;
}

function parseVnDateTs_(ddmmyyyy) {
  if (!ddmmyyyy || String(ddmmyyyy).toUpperCase() === 'KHONG_HET_HAN') return null;
  const m = String(ddmmyyyy).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return null;
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), 0, 0, 0, 0);
  return isNaN(d.getTime()) ? null : d.getTime();
}

function getTodayStartTs_() {
  const todayStr = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy');
  return parseVnDateTs_(todayStr);
}

function normalizePlate_(plate) {
  return String(plate || '').toUpperCase().replace(/[^A-Z0-9Đ]/g, '');
}

function isPlaceholderPlate_(plate) {
  const raw = stripVnAccents_(safeStr_(plate)).replace(/[^a-z0-9]/g, '');
  if (!raw) return true;
  return [
    'khong', 'ko', 'chuaco', 'khongco', 'khongbienso',
    'xedap', 'xedapdien', 'xedien', 'none', 'na', 'null'
  ].indexOf(raw) !== -1;
}

function uniquePlateKey_(plate) {
  if (isPlaceholderPlate_(plate)) return '';
  return normalizePlate_(plate);
}

function parseMonthQty_(val, fallback) {
  const fb = fallback !== undefined ? fallback : 1;
  if (val === null || val === undefined || val === '') return fb;
  const n = Number(String(val).trim().replace(',', '.'));
  if (isNaN(n) || n <= 0) return fb;
  return Math.max(0.5, Math.round(n * 100) / 100);
}

function formatMonthsVn_(num) {
  const n = Math.round((Number(num) || 0) * 100) / 100;
  return String(n).replace('.', ',');
}

function addCalendarMonthsVn_(vnDate, months) {
  const m = String(vnDate || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) return '';
  const day = Number(m[1]);
  const mon = Number(m[2]);
  const yr = Number(m[3]);
  const qty = Number(String(months || '0').replace(',', '.')) || 0;
  if (qty <= 0) return String(vnDate).trim();

  const wholeMonths = Math.floor(qty);
  const hasHalf = (qty - wholeMonths) >= 0.49;
  const lastDayOrig = new Date(yr, mon, 0).getDate();
  const isEndOfMonth = (day === lastDayOrig);

  const targetMonthIdx = (mon - 1) + wholeMonths;
  const lastDayTarget = new Date(yr, targetMonthIdx + 1, 0);
  let resDate;
  if (isEndOfMonth) {
    resDate = lastDayTarget;
  } else {
    const clampedDay = Math.min(day, lastDayTarget.getDate());
    resDate = new Date(yr, targetMonthIdx, clampedDay);
  }
  if (hasHalf) {
    resDate = new Date(resDate.getFullYear(), resDate.getMonth(), resDate.getDate() + 15);
  }
  const dd = String(resDate.getDate()).padStart(2, '0');
  const mm = String(resDate.getMonth() + 1).padStart(2, '0');
  const yyyy = resDate.getFullYear();
  return dd + '/' + mm + '/' + yyyy;
}

function normalizeCardCode_(code) {
  const raw = String(code || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!raw) return '';
  const m = raw.match(/^([A-Z]+)(\d{1,3})$/);
  if (m) {
    return m[1] + String(parseInt(m[2], 10)).padStart(3, '0');
  }
  return raw;
}
