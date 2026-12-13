window.KTX_CONFIG = window.KTX_CONFIG || {
      GAS_API_URL: '',
      REQUEST_TIMEOUT_MS: 45000
    };
    const TOKEN_KEY = 'KTX_HCMUE_FEE_TOKEN_V4';
    const GAS_URL_STORAGE_KEY = 'KTX_HCMUE_FEE_GAS_API_URL_V5';
    const ROLE_NAMES = { admin: 'Admin', nguoi_thanh_toan: 'Người bấm thanh toán', ke_toan: 'Kế toán', chuyen_vien: 'Chuyên viên', nhan_vien: 'Nhân viên' };

    const SERVICE_NAMES = {
      XE_NOI_TRU_T: 'Xe nội trú - Thẻ chữ T',
      XE_NOI_TRU_S: 'Xe nội trú - Thẻ chữ S',
      XE_NOI_TRU_NAM: 'Xe nội trú - Thẻ chữ T',
      XE_NOI_TRU_NU: 'Xe nội trú - Thẻ chữ S',
      XE_NOI_TRU: 'Xe nội trú',
      SAC_DIEN: '⚡ Sạc xe điện (Tháng)',
      XE_NGOAI_1: 'Xe ngoài - Loại 1',
      XE_NGOAI_2: 'Xe ngoài - Loại 2',
      XE_NGOAI_3: 'Xe ngoài - Loại 3',
      XE_NGOAI_4: 'Xe ngoài - Loại 4 (Sacombank)',
      XE_NGOAI: 'Xe ngoài (Loại 1)',
      XE_KHACH_AV: 'Xe khách Tiếng Anh (AV)',
      XE_KHACH_TA: 'Xe khách Tiếng Anh (TA)',
      TU_LANH: 'Tiền tủ lạnh',
      HS_MOI: 'Hồ sơ SV mới',
      MAY_GIAT: 'Tiền máy giặt',
      XE_LUOT: 'Tiền xe lượt'
    };

    const VEHICLE_TYPE_NAMES = {
      XE_NOI_TRU_T: 'Thẻ chữ T - Bãi trước (T001–T399)',
      XE_NOI_TRU_S: 'Thẻ chữ S - Bãi sau (S001–S999)',
      XE_NOI_TRU_NAM: 'Thẻ chữ T - Bãi trước (T001–T399)',
      XE_NOI_TRU_NU: 'Thẻ chữ S - Bãi sau (S001–S999)',
      XE_NGOAI_1: 'Xe ngoài - Loại 1 (T401–T599)',
      XE_NGOAI_2: 'Xe ngoài - Loại 2 (T401–T599)',
      XE_NGOAI_3: 'Xe ngoài - Loại 3 (T401–T599)',
      XE_NGOAI_4: 'Xe ngoài - Loại 4 - Sacombank (T401–T599)',
      XE_KHACH_AV: 'Xe khách Tiếng Anh - AV (Miễn phí)',
      XE_KHACH_TA: 'Xe khách Tiếng Anh - TA (Miễn phí)'
    };

    const MODE_SHORT = {
      MOT_THANG: '1 tháng', NHIEU_THANG: 'Nhiều tháng', HOC_KY: 'Học kỳ', LE: 'Theo lượt/HS'
    };

    const SETTING_KEYS = [
      'GIA_XE_NOI_TRU', 'GIA_SAC_DIEN', 'GIA_XE_NGOAI_1', 'GIA_XE_NGOAI_2', 'GIA_XE_NGOAI_3', 'GIA_XE_NGOAI_4',
      'GIA_XE_LUOT', 'GIA_TU_LANH', 'GIA_HS_MOI', 'GIA_MAY_GIAT',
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
      'TIEU_DE_MAIL_XE', 'NOI_DUNG_MAIL_XE'
    ];

    function safeStorageGet(k) {
      try { return localStorage.getItem(k) || ''; } catch (e) { return ''; }
    }
    function safeStorageSet(k, v) {
      try { localStorage.setItem(k, v); } catch (e) {}
    }
    function safeStorageRemove(k) {
      try { localStorage.removeItem(k); } catch (e) {}
    }

    let STATE = {
      token: safeStorageGet(TOKEN_KEY),
      todayStr: '',
      user: null,
      settings: {},
      rooms: [],
      students: [],
      vehicles: [],
      transactions: [],
      paymentHistory: [],
      webAppUrl: '',
      webhookUrl: '',
      bankOpenApiMeta: {},
      users: [],
      mailQuota: 0,
      syncReport: null,
      oldVehSyncReport: null,
      dataSvPreview: [],
      dsXeCuPreview: [],
      billingMode: 'MOT_THANG'
    };

    let _confirmResolver = null;
    function openConfirmModal(msg) {
      document.getElementById('confirmModalMsg').textContent = msg;
      document.getElementById('confirmModal').classList.add('show');
      return new Promise(resolve => { _confirmResolver = resolve; });
    }
    function resolveConfirmModal(ok) {
      document.getElementById('confirmModal').classList.remove('show');
      if (_confirmResolver) {
        const fn = _confirmResolver;
        _confirmResolver = null;
        fn(ok);
      }
    }
    function closeModal(id) {
      document.getElementById(id).classList.remove('show');
    }

    function isGasEnv() {
      return typeof google !== 'undefined' && google && google.script && google.script.run;
    }

    function isValidGasExecUrl(rawUrl) {
      const u = String(rawUrl || '').trim();
      if (!u) return false;
      if (/THAY_URL|PASTE_YOUR|YOUR_DEPLOYMENT_ID|AKfycbx_KTX_HCMUE_V5/i.test(u)) return false;
      return /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{15,}\/(exec|dev)(\?.*)?$/i.test(u);
    }

    function hasConfigJsGasUrl() {
      return !!(window.KTX_CONFIG && isValidGasExecUrl(window.KTX_CONFIG.GAS_API_URL));
    }

    function getGasApiUrl() {
      try {
        const sp = new URLSearchParams(window.location.search || '');
        const fromQuery = (sp.get('api') || '').trim();
        if (isValidGasExecUrl(fromQuery)) {
          safeStorageSet(GAS_URL_STORAGE_KEY, fromQuery.split('?')[0]);
          return fromQuery.split('?')[0];
        }
      } catch (e) {}
      const stored = (safeStorageGet(GAS_URL_STORAGE_KEY) || '').trim();
      if (stored === '__FORCE_DEMO__') return '';
      if (isValidGasExecUrl(stored)) return stored.split('?')[0];
      if (window.KTX_CONFIG && isValidGasExecUrl(window.KTX_CONFIG.GAS_API_URL)) {
        return String(window.KTX_CONFIG.GAS_API_URL).trim().split('?')[0];
      }
      return '';
    }

    function isLiveBackendActive() {
      return !!(isGasEnv() || getGasApiUrl());
    }

    function syncApiConnectionBadgeUi() {
      const badge = document.getElementById('uiApiConnBadge');
      const demoBox = document.getElementById('previewDemoBox');
      const chips = document.getElementById('pubDemoQuickChips');
      const btnLoginApi = document.getElementById('btnOpenApiModalLogin');

      if (isGasEnv()) {
        if (badge) {
          badge.textContent = '🟢 Trực tuyến (Google Apps Script)';
          badge.style.background = '#dcfce7';
          badge.style.color = '#166534';
          badge.style.borderColor = '#86efac';
        }
        if (btnLoginApi) btnLoginApi.classList.add('hidden');
        if (demoBox) demoBox.classList.add('hidden');
        if (chips) chips.classList.add('hidden');
      } else if (getGasApiUrl()) {
        if (badge) {
          badge.textContent = '🟢 Đã kết nối Google Sheets API';
          badge.style.background = '#dcfce7';
          badge.style.color = '#166534';
          badge.style.borderColor = '#86efac';
        }
        // Nếu đã khóa cứng URL trong config.js trên GitHub thì ẩn nút cài API khỏi giao diện công khai của SV cho gọn
        if (btnLoginApi) {
          if (hasConfigJsGasUrl() && !safeStorageGet(GAS_URL_STORAGE_KEY)) btnLoginApi.classList.add('hidden');
          else btnLoginApi.classList.remove('hidden');
        }
        if (demoBox) demoBox.classList.add('hidden');
        if (chips) chips.classList.add('hidden');
      } else {
        if (badge) {
          badge.textContent = '🟠 Chế độ Dữ liệu mẫu (Chưa gắn URL Code.gs)';
          badge.style.background = '#fef3c7';
          badge.style.color = '#92400e';
          badge.style.borderColor = '#fde68a';
        }
        if (btnLoginApi) btnLoginApi.classList.remove('hidden');
        if (demoBox) demoBox.classList.remove('hidden');
        if (chips) chips.classList.remove('hidden');
      }
    }

    function openApiConfigModal() {
      const cur = getGasApiUrl() || ((window.KTX_CONFIG && window.KTX_CONFIG.GAS_API_URL) || '');
      const inp = document.getElementById('inputGasApiUrl');
      if (inp) inp.value = isValidGasExecUrl(cur) ? cur : '';
      const msg = document.getElementById('apiConfigStatusMsg');
      if (msg) {
        msg.style.color = 'var(--muted)';
        msg.textContent = getGasApiUrl()
          ? ('Đang kết nối tới: ' + getGasApiUrl())
          : 'Hiện đang chạy dữ liệu mẫu cục bộ. Dán URL /exec của Code.gs để kết nối dữ liệu thật.';
      }
      document.getElementById('apiConfigModal').classList.add('show');
    }

    async function saveAndTestGasApiUrl() {
      const inp = document.getElementById('inputGasApiUrl');
      const msg = document.getElementById('apiConfigStatusMsg');
      const btn = document.getElementById('btnSaveAndTestGasUrl');
      const raw = (inp ? inp.value : '').trim();

      if (!isValidGasExecUrl(raw)) {
        if (msg) {
          msg.style.color = 'var(--danger)';
          msg.textContent = 'URL không hợp lệ. URL phải có dạng https://script.google.com/macros/s/.../exec';
        }
        return;
      }

      const cleanUrl = raw.split('?')[0];
      if (btn) btn.disabled = true;
      if (msg) {
        msg.style.color = 'var(--primary)';
        msg.textContent = 'Đang kiểm tra kết nối tới Google Apps Script...';
      }

      try {
        const resp = await fetch(cleanUrl, {
          method: 'POST',
          mode: 'cors',
          redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'ping', payload: {} })
        });
        const txt = await resp.text();
        let data = null;
        try { data = JSON.parse(txt); } catch (e) {}
        if (!data || !data.ok) {
          throw new Error((data && data.message) || 'Apps Script không trả về JSON hợp lệ. Hãy chắc chắn mục "Ai có quyền truy cập" đã chọn "Bất kỳ ai (Anyone)".');
        }
        safeStorageSet(GAS_URL_STORAGE_KEY, cleanUrl);
        syncApiConnectionBadgeUi();
        if (msg) {
          msg.style.color = 'var(--success)';
          msg.textContent = '✅ Kết nối thành công (' + (data.version || 'Code.gs') + ' • ' + (data.serverTime || 'OK') + ')!';
        }
        showToast('Đã kết nối thành công tới Google Apps Script Backend!');
        setTimeout(() => {
          closeModal('apiConfigModal');
          if (STATE.token) refreshAllData(true);
        }, 700);
      } catch (err) {
        if (msg) {
          msg.style.color = 'var(--danger)';
          msg.textContent = '❌ Không kết nối được: ' + (err.message || err);
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    function resetGasApiToDemoMode() {
      safeStorageSet(GAS_URL_STORAGE_KEY, '__FORCE_DEMO__');
      syncApiConnectionBadgeUi();
      const msg = document.getElementById('apiConfigStatusMsg');
      if (msg) {
        msg.style.color = 'var(--warning)';
        msg.textContent = 'Đã chuyển về chế độ Dữ liệu mẫu.';
      }
      showToast('Đã chuyển sang chế độ Dữ liệu mẫu.');
      closeModal('apiConfigModal');
    }

    function copyConfigJsSnippet() {
      const inp = document.getElementById('inputGasApiUrl');
      const u = (inp && isValidGasExecUrl(inp.value)) ? inp.value.trim().split('?')[0] : (getGasApiUrl() || 'https://script.google.com/macros/s/THAY_URL_EXEC_CUA_BAN_VAO_DAY/exec');
      const snippet = `window.KTX_CONFIG = {\n  GAS_API_URL: '${u}',\n  REQUEST_TIMEOUT_MS: 45000\n};\n`;
      copyTextValue(snippet, 'config.js');
    }

    window.addEventListener('DOMContentLoaded', () => {
      syncApiConnectionBadgeUi();
      if (!isLiveBackendActive()) {
        document.getElementById('loginPass').value = '123456';
      } else {
        document.getElementById('loginPass').value = '';
      }
      // Tự động mở cổng Tra cứu hóa đơn & QR nếu sinh viên bấm từ đường link Email (?pay=PT...&mssv=...)
      const bootParams = getInitialUrlQueryParams();
      if (bootParams.pay || bootParams.mssv) {
        switchLoginPortalView('STUDENT');
        const qVal = bootParams.pay || bootParams.mssv;
        document.getElementById('pubInvoiceQuery').value = qVal;
        runPublicInvoiceLookup(bootParams.pay || '');
        return;
      }
      if (STATE.token) refreshAllData(true);
    });

    function showToast(msg) {
      const el = document.getElementById('toast');
      el.textContent = msg;
      el.style.display = 'block';
      clearTimeout(window._t);
      window._t = setTimeout(() => { el.style.display = 'none'; }, 3800);
    }

    /* ================= MÔI TRƯỜNG DEMO KHI XEM TRƯỚC NGOÀI GOOGLE APPS SCRIPT ================= */
    const DEMO_DB = {
      settings: {
        GIA_XE_NOI_TRU: '90000',
        GIA_SAC_DIEN: '100000',
        GIA_XE_NGOAI_1: '150000',
        GIA_XE_NGOAI_2: '200000',
        GIA_XE_NGOAI_3: '250000',
        GIA_XE_NGOAI_4: '200000',
        GIA_XE_LUOT: '5000',
        GIA_TU_LANH: '120000',
        GIA_HS_MOI: '100000',
        GIA_MAY_GIAT: '15000',
        PHONG_MAC_DINH_THE: 'T',
        THE_NAM_TIEN_TO: 'T', THE_NAM_TU: '1', THE_NAM_DEN: '399',
        THE_NU_TIEN_TO: 'S', THE_NU_TU: '1', THE_NU_DEN: '999',
        THE_NGOAI_TIEN_TO: 'T', THE_NGOAI_TU: '401', THE_NGOAI_DEN: '599',
        THE_AV_TIEN_TO: 'AV', THE_AV_TU: '1', THE_AV_DEN: '999',
        THE_TA_TIEN_TO: 'TA', THE_TA_TU: '1', THE_TA_DEN: '999',
        HK1_TEN: 'Học kỳ 1 (2026-2027)', HK1_TU_NGAY: '01/09/2026', HK1_DEN_NGAY: '31/01/2027', HK1_SO_THANG: '5',
        HK2_TEN: 'Học kỳ 2 (2026-2027)', HK2_TU_NGAY: '01/02/2027', HK2_DEN_NGAY: '30/06/2027', HK2_SO_THANG: '5',
        HKHE_TEN: 'Học kỳ Hè (2027)', HKHE_TU_NGAY: '01/07/2027', HKHE_DEN_NGAY: '31/08/2027', HKHE_SO_THANG: '2',
        LINK_THANH_TOAN: 'https://dichvu.ktxhcmue.com',
        TIEU_DE_MAIL_THANH_TOAN: '[KTX HCMUE] Đề nghị thanh toán phí dịch vụ - Phiếu {{MA_PHIEU}} ({{DICH_VU}})',
        NOI_DUNG_MAIL_THANH_TOAN: 'Xin chào {{HO_TEN}} (MSSV: {{MSSV}} - Phòng {{PHONG}}),\nĐề nghị thanh toán phiếu {{MA_PHIEU}} ({{DICH_VU}} - {{SO_THE_XE}}) số tiền {{SO_TIEN}} VNĐ.\nBấm vào link để lấy mã VietQR thanh toán: {{LINK_THANH_TOAN}}',
        QUYEN_BAM_THANH_TOAN: 'admin,ke_toan,nguoi_thanh_toan',
        DS_USER_BAM_THANH_TOAN: 'thungan@ktxhcmue.com',
        BANKOPENAPI_ENABLED: 'CO',
        BANKOPENAPI_BASE_URL: 'https://app.bankopenapi.com/api/v1',
        BANKOPENAPI_BANK_ACCOUNT_ID: 'ba_demo_sacombank_ktx',
        NGAN_HANG_BIN: '970403',
        NGAN_HANG_TEN: 'Sacombank',
        NGAN_HANG_STK: '060123456789',
        NGAN_HANG_CHU_TK: 'KY TUC XA DH SU PHAM TPHCM',
        TIEU_DE_MAIL_XE: '[KTX HCMUE] Nhắc nhở gia hạn phí xe / sạc điện - Thẻ {{SO_THE_XE}} ({{BIEN_SO}})',
        NOI_DUNG_MAIL_XE: 'Xin chào {{HO_TEN}},\nPhương tiện Số thẻ {{SO_THE_XE}} - Biển số {{BIEN_SO}} ({{LOAI_XE}}) có hạn đóng phí {{HANG_MUC_NHAC}} đến {{THU_DEN_NGAY}} đã quá hạn.\nĐơn giá: {{SO_TIEN}} VNĐ/tháng.'
      },
      boaMeta: {
        hasApiKey: true,
        maskedApiKey: 'boa_test_••••••••9K2Q',
        isSandboxKey: true,
        hasWebhookSecret: true,
        webhookUrl: 'https://script.google.com/macros/s/AKfycbx_KTX_HCMUE_V5/exec?source=bankopenapi&webhook_token=ktxhcmue2026boa'
      },
      users: [
        { email: 'admin@ktxhcmue.com', hoTen: 'Admin Hệ Thống', vaiTro: 'admin', matKhau: '123456', trangThai: 'HOAT_DONG', ngayTao: '01/09/2026 08:00' },
        { email: 'thungan@ktxhcmue.com', hoTen: 'Nguyễn Thu Ngân (Người bấm TT)', vaiTro: 'nguoi_thanh_toan', matKhau: '123456', trangThai: 'HOAT_DONG', ngayTao: '05/09/2026 08:30' },
        { email: 'ketoan@ktxhcmue.com', hoTen: 'Kế Toán KTX', vaiTro: 'ke_toan', matKhau: '123456', trangThai: 'HOAT_DONG', ngayTao: '01/09/2026 08:00' }
      ],
      paymentHistory: [
        { maLichSu: 'LSTT261102101801', thoiGianThanhToan: '02/11/2026 10:18', maGD: 'PT261102101500', loaiDichVu: 'SAC_DIEN', soTheXe: 'S001', bienSoXe: '59-MĐ1 888.68', mssv: '49.01.601.025', hoTen: 'Lê Hoàng Ngọc Trâm', phong: 'A002', soTien: 100000, hanCu: '(Chưa có hạn cũ)', hanMoi: '30/11/2026', kenhGachNo: 'BANKOPENAPI_WEBHOOK', emailNguoiBam: 'webhook@bankopenapi.com', tenNguoiBamThanhToan: 'BankOpenAPI (Gạch nợ tự động)', maThamChieuNH: 'BankOpenAPI TT8M4P2K' },
        { maLichSu: 'LSTT261101083501', thoiGianThanhToan: '01/11/2026 08:35', maGD: 'PT261101083011', loaiDichVu: 'XE_NOI_TRU_T', soTheXe: 'T001', bienSoXe: '59-X3 123.45', mssv: '49.01.104.001', hoTen: 'Nguyễn Văn Minh', phong: 'A302', soTien: 90000, hanCu: '31/10/2026', hanMoi: '30/11/2026', kenhGachNo: 'THU_CONG', emailNguoiBam: 'thungan@ktxhcmue.com', tenNguoiBamThanhToan: 'Nguyễn Thu Ngân (thungan@ktxhcmue.com)', maThamChieuNH: 'Xác nhận tại quầy' },
        { maLichSu: 'LSTT260905092001', thoiGianThanhToan: '05/09/2026 09:20', maGD: 'PT260905091522', loaiDichVu: 'XE_NOI_TRU_S', soTheXe: 'S001', bienSoXe: '59-MĐ1 888.68', mssv: '49.01.601.025', hoTen: 'Lê Hoàng Ngọc Trâm', phong: 'A002', soTien: 450000, hanCu: '(Xe mới)', hanMoi: '31/01/2027', kenhGachNo: 'THU_CONG', emailNguoiBam: 'ketoan@ktxhcmue.com', tenNguoiBamThanhToan: 'Kế Toán KTX (ketoan@ktxhcmue.com)', maThamChieuNH: 'Thu trọn gói HK1' }
      ],
      rooms: [
        { phong: 'A002', kyHieuThe: 'S', ghiChu: 'Tầng trệt khu A - Cài chữ S', capNhatCuoi: '13/12/2026 14:00' },
        { phong: 'A202', kyHieuThe: 'T', ghiChu: 'Tầng 2 khu A - Cài chữ T', capNhatCuoi: '13/12/2026 14:00' },
        { phong: 'A302', kyHieuThe: 'T', ghiChu: 'Tầng 3 khu A - Cài chữ T', capNhatCuoi: '13/12/2026 14:00' },
        { phong: 'A410', kyHieuThe: 'T', ghiChu: 'Tầng 4 khu A - Cài chữ T', capNhatCuoi: '13/12/2026 14:00' },
        { phong: 'B205', kyHieuThe: 'S', ghiChu: 'Tầng 2 khu B - Cài chữ S', capNhatCuoi: '13/12/2026 14:00' },
        { phong: 'B310', kyHieuThe: 'S', ghiChu: 'Tầng 3 khu B - Cài chữ S', capNhatCuoi: '13/12/2026 14:00' }
      ],
      dataSV: [
        { mssv: '49.01.104.001', hoTen: 'Nguyễn Văn Minh', gioiTinh: 'NAM', phong: 'A302', khoa: 'CNTT', email: '4901104001@student.hcmue.edu.vn', soDienThoai: '0901234567', ghiChu: '' },
        { mssv: '49.01.601.025', hoTen: 'Lê Hoàng Ngọc Trâm', gioiTinh: 'NU', phong: 'A002', khoa: 'Ngữ Văn', email: '4901601025@student.hcmue.edu.vn', soDienThoai: '0908889999', ghiChu: 'Phòng A002 cài chữ S' },
        { mssv: '49.01.104.099', hoTen: 'Trần Quốc Tuấn', gioiTinh: 'NAM', phong: 'A202', khoa: 'CNTT', email: '4901104099@student.hcmue.edu.vn', soDienThoai: '0905556677', ghiChu: 'Phòng A202 cài chữ T' },
        { mssv: '50.01.101.088', hoTen: 'Phạm Quốc Bảo', gioiTinh: 'NAM', phong: 'A410', khoa: 'Toán - Tin', email: '5001101088@student.hcmue.edu.vn', soDienThoai: '0933445566', ghiChu: '' },
        { mssv: '50.01.753.012', hoTen: 'Trần Ngọc Bảo Châu', gioiTinh: 'NU', phong: 'B310', khoa: 'Giáo dục Tiểu học', email: '5001753012@student.hcmue.edu.vn', soDienThoai: '0911223344', ghiChu: '' }
      ],
      knownSyncedMssv: {
        '49.01.104.001': 'DA_DONG_BO',
        '49.01.601.025': 'DA_DONG_BO',
        '49.01.104.099': 'DA_DONG_BO',
        '50.01.101.088': 'DA_DONG_BO',
        '50.01.753.012': 'DA_DONG_BO'
      },
      students: [
        { mssv: '49.01.104.001', hoTen: 'Nguyễn Văn Minh', gioiTinh: 'NAM', phong: 'A302', khoa: 'CNTT', email: '4901104001@student.hcmue.edu.vn', soDienThoai: '0901234567', hanTuLanh: '30/11/2026', trangThaiO: 'DANG_O', ghiChu: '' },
        { mssv: '49.01.601.025', hoTen: 'Lê Hoàng Ngọc Trâm', gioiTinh: 'NU', phong: 'A002', khoa: 'Ngữ Văn', email: '4901601025@student.hcmue.edu.vn', soDienThoai: '0908889999', hanTuLanh: '31/01/2027', trangThaiO: 'DANG_O', ghiChu: 'Phòng A002 -> Thẻ S' },
        { mssv: '49.01.104.099', hoTen: 'Trần Quốc Tuấn', gioiTinh: 'NAM', phong: 'A202', khoa: 'CNTT', email: '4901104099@student.hcmue.edu.vn', soDienThoai: '0905556677', hanTuLanh: '', trangThaiO: 'DANG_O', ghiChu: 'Phòng A202 -> Thẻ T' },
        { mssv: '50.01.101.088', hoTen: 'Phạm Quốc Bảo', gioiTinh: 'NAM', phong: 'A410', khoa: 'Toán - Tin', email: '5001101088@student.hcmue.edu.vn', soDienThoai: '0933445566', hanTuLanh: '', trangThaiO: 'DANG_O', ghiChu: '' },
        { mssv: '50.01.753.012', hoTen: 'Trần Ngọc Bảo Châu', gioiTinh: 'NU', phong: 'B310', khoa: 'Giáo dục Tiểu học', email: '5001753012@student.hcmue.edu.vn', soDienThoai: '0911223344', hanTuLanh: '', trangThaiO: 'DANG_O', ghiChu: '' }
      ],
      dsXeCu: [
        { phong: 'A302', hoTen: 'Nguyễn Văn Minh', mssv: '49.01.104.001', soTheXe: 'T001', bienSoXe: '59-X3 123.45', tenXe: 'Honda Vision Trắng', ngayDangKy: '01/09/2026' },
        { phong: '', hoTen: 'Lê Anh Khoa', mssv: '', soTheXe: 'AV002', bienSoXe: '59-K2 909.19', tenXe: 'Honda Vario Xanh', ngayDangKy: '12/11/2026' }
      ],
      vehicles: [
        { soTheXe: 'T001', phanLoaiXe: 'XE_NOI_TRU_T', mssv: '49.01.104.001', hoTen: 'Nguyễn Văn Minh', phong: 'A302', bienSoXe: '59-X3 123.45', tenXe: 'Honda Vision Trắng', mucPhiThang: 90000, thuDenNgay: '30/11/2026', lanNhacCuoi: '', trangThaiXe: 'DANG_GUI', ngayHuy: '', ghiChu: '', laXeDien: false, mucPhiSacThang: 0, sacDenNgay: '', ngayDangKy: '01/09/2026' },
        { soTheXe: 'S001', phanLoaiXe: 'XE_NOI_TRU_S', mssv: '49.01.601.025', hoTen: 'Lê Hoàng Ngọc Trâm', phong: 'A002', bienSoXe: '59-MĐ1 888.68', tenXe: 'VinFast Feliz S Xanh', mucPhiThang: 90000, thuDenNgay: '31/01/2027', lanNhacCuoi: '', trangThaiXe: 'DANG_GUI', ngayHuy: '', ghiChu: '', laXeDien: true, mucPhiSacThang: 100000, sacDenNgay: '30/11/2026', ngayDangKy: '05/09/2026' },
        { soTheXe: 'T401', phanLoaiXe: 'XE_NGOAI_1', mssv: '', hoTen: 'Trần Thị Thu Hà', phong: '', bienSoXe: '59-G2 678.90', tenXe: 'Yamaha Sirius Đỏ', mucPhiThang: 150000, thuDenNgay: '30/11/2026', lanNhacCuoi: '', trangThaiXe: 'DANG_GUI', ngayHuy: '', ghiChu: '', laXeDien: false, mucPhiSacThang: 0, sacDenNgay: '', ngayDangKy: '10/09/2026' },
        { soTheXe: 'T402', phanLoaiXe: 'XE_NGOAI_2', mssv: '', hoTen: 'Đặng Hoàng Nam', phong: '', bienSoXe: '59-C1 456.78', tenXe: 'Honda SH Mode Xám', mucPhiThang: 200000, thuDenNgay: '31/12/2026', lanNhacCuoi: '', trangThaiXe: 'DANG_GUI', ngayHuy: '', ghiChu: '', laXeDien: false, mucPhiSacThang: 0, sacDenNgay: '', ngayDangKy: '15/09/2026' },
        { soTheXe: 'T403', phanLoaiXe: 'XE_NGOAI_4', mssv: '', hoTen: 'Nguyễn Hoàng Hải (Sacombank)', phong: 'Sacombank', bienSoXe: '59-S2 889.90', tenXe: 'Honda AirBlade Đen', mucPhiThang: 200000, thuDenNgay: '30/11/2026', lanNhacCuoi: '', trangThaiXe: 'DANG_GUI', ngayHuy: '', ghiChu: 'Ngân hàng Sacombank thanh toán chung', laXeDien: false, mucPhiSacThang: 0, sacDenNgay: '', ngayDangKy: '01/10/2026' },
        { soTheXe: 'AV001', phanLoaiXe: 'XE_KHACH_AV', mssv: '', hoTen: 'Nguyễn Quốc Huy', phong: '', bienSoXe: '59-P1 334.45', tenXe: 'Honda AirBlade Đen', mucPhiThang: 0, thuDenNgay: '', lanNhacCuoi: '', trangThaiXe: 'DANG_GUI', ngayHuy: '', ghiChu: '', laXeDien: false, mucPhiSacThang: 0, sacDenNgay: '', ngayDangKy: '15/10/2026' },
        { soTheXe: 'TA001', phanLoaiXe: 'XE_KHACH_TA', mssv: '', hoTen: 'Phạm Minh Thư', phong: '', bienSoXe: '59-F1 778.89', tenXe: 'Yamaha Grande Trắng', mucPhiThang: 0, thuDenNgay: '', lanNhacCuoi: '', trangThaiXe: 'DANG_GUI', ngayHuy: '', ghiChu: '', laXeDien: false, mucPhiSacThang: 0, sacDenNgay: '', ngayDangKy: '20/10/2026' },
        { soTheXe: 'T002', phanLoaiXe: 'XE_NOI_TRU_T', mssv: '49.01.104.099', hoTen: 'Trần Quốc Tuấn', phong: 'A202', bienSoXe: '59-AA 668.89', tenXe: 'Honda Wave Alpha', mucPhiThang: 90000, thuDenNgay: '', lanNhacCuoi: '', trangThaiXe: 'DANG_GUI', ngayHuy: '', ghiChu: '', laXeDien: false, mucPhiSacThang: 0, sacDenNgay: '', ngayDangKy: '10/09/2026' },
        { soTheXe: 'S002', phanLoaiXe: 'XE_NOI_TRU_S', mssv: '50.01.753.012', hoTen: 'Trần Ngọc Bảo Châu', phong: 'B310', bienSoXe: '59-MĐ2 234.56', tenXe: 'Yadea Odora Trắng', mucPhiThang: 90000, thuDenNgay: '', lanNhacCuoi: '', trangThaiXe: 'DANG_GUI', ngayHuy: '', ghiChu: '', laXeDien: true, mucPhiSacThang: 100000, sacDenNgay: '', ngayDangKy: '15/09/2026' },
        { soTheXe: 'T003', phanLoaiXe: 'XE_NOI_TRU_T', mssv: '50.01.101.088', hoTen: 'Phạm Quốc Bảo', phong: 'A410', bienSoXe: 'KHÔNG', tenXe: 'Xe đạp thể thao', mucPhiThang: 90000, thuDenNgay: '', lanNhacCuoi: '', trangThaiXe: 'DANG_GUI', ngayHuy: '', ghiChu: '', laXeDien: false, mucPhiSacThang: 0, sacDenNgay: '', ngayDangKy: '17/09/2026' }
      ],
      transactions: [
        { maGD: 'PT261213153099', ngayThu: '13/12/2026 15:30', loaiDichVu: 'XE_NGOAI_2', cheDoThu: 'MOT_THANG', kyMoTa: 'Thu 1 tháng (Đến 31/01/2027)', tuNgay: '01/01/2027', denNgay: '31/01/2027', mssv: '', hoTen: 'Đặng Hoàng Nam', phong: '', email: '', soTheXe: 'T402', bienSoXe: '59-C1 456.78', soLuong: 1, donGia: 200000, thanhTien: 200000, phuongThuc: 'CHUYEN_KHOAN', trangThai: 'CHO_THANH_TOAN', ghiChu: 'Phiếu mẫu chờ khách thanh toán (Bấm Thanh toán để nâng hạn T402 từ 31/12/2026 -> 31/01/2027)', nguoiThu: 'ketoan@ktxhcmue.com' },
        { maGD: 'PT261102101500', ngayThu: '02/11/2026 10:15', loaiDichVu: 'SAC_DIEN', cheDoThu: 'MOT_THANG', kyMoTa: '1 tháng (01/11/2026 - 30/11/2026)', tuNgay: '01/11/2026', denNgay: '30/11/2026', mssv: '49.01.601.025', hoTen: 'Lê Hoàng Ngọc Trâm', phong: 'B205', email: '4901601025@student.hcmue.edu.vn', soTheXe: 'S001', bienSoXe: '59-MĐ1 888.68', soLuong: 1, donGia: 100000, thanhTien: 100000, phuongThuc: 'CHUYEN_KHOAN', trangThai: 'DA_THU', ghiChu: 'Thu tiền sạc xe điện tháng 11', nguoiThu: 'ketoan@ktxhcmue.com' },
        { maGD: 'PT261101083011', ngayThu: '01/11/2026 08:30', loaiDichVu: 'XE_NOI_TRU_T', cheDoThu: 'MOT_THANG', kyMoTa: '1 tháng (01/11/2026 - 30/11/2026)', tuNgay: '01/11/2026', denNgay: '30/11/2026', mssv: '49.01.104.001', hoTen: 'Nguyễn Văn Minh', phong: 'A302', email: '4901104001@student.hcmue.edu.vn', soTheXe: 'T001', bienSoXe: '59-X3 123.45', soLuong: 1, donGia: 90000, thanhTien: 90000, phuongThuc: 'CHUYEN_KHOAN', trangThai: 'DA_THU', ghiChu: 'Thu tiền xe bãi trước Nam T11', nguoiThu: 'ketoan@ktxhcmue.com' },
        { maGD: 'PT260905091522', ngayThu: '05/09/2026 09:15', loaiDichVu: 'XE_NOI_TRU_S', cheDoThu: 'HOC_KY', kyMoTa: 'Học kỳ 1 (01/09/2026 - 31/01/2027)', tuNgay: '01/09/2026', denNgay: '31/01/2027', mssv: '49.01.601.025', hoTen: 'Lê Hoàng Ngọc Trâm', phong: 'B205', email: '4901601025@student.hcmue.edu.vn', soTheXe: 'S001', bienSoXe: '59-MĐ1 888.68', soLuong: 5, donGia: 90000, thanhTien: 450000, phuongThuc: 'CHUYEN_KHOAN', trangThai: 'DA_THU', ghiChu: 'Thu tiền xe bãi sau Nữ HK1', nguoiThu: 'ketoan@ktxhcmue.com' }
      ],
      mailQuota: 98
    };

    function isFreeGuestType(code) {
      return code === 'XE_KHACH_AV' || code === 'XE_KHACH_TA';
    }

    function recomputeDemoVehicles() {
      const todayTs = vnDateToTs(isoToVn(todayIso()));
      DEMO_DB.vehicles.forEach(v => {
        const isFree = isFreeGuestType(v.phanLoaiXe);
        const isCancelled = v.trangThaiXe === 'DA_HUY';
        v.isFreeGuest = isFree;
        if (isFree) {
          v.mucPhiThang = 0;
          if (v.thuDenNgay === 'KHONG_HET_HAN') v.thuDenNgay = '';
        }
        const pTs = isFree ? Number.MAX_SAFE_INTEGER : vnDateToTs(v.thuDenNgay);
        v.conHan = isCancelled ? false : (isFree ? true : (pTs !== null && pTs >= todayTs));
        v.trangThaiDong = isCancelled ? 'DA_HUY' : (v.conHan ? 'CON_HAN' : 'QUA_HAN');
        const sTs = vnDateToTs(v.sacDenNgay);
        v.conHanSac = isCancelled ? true : (v.laXeDien ? (sTs !== null && sTs >= todayTs) : true);
        v.trangThaiSac = !v.laXeDien ? 'KHONG_SAC' : (v.conHanSac ? 'CON_HAN_SAC' : 'QUA_HAN_SAC');
      });
    }

    function mockApiCall(action, p) {
      recomputeDemoVehicles();
      if (action === 'loginPassword') {
        const u = DEMO_DB.users.find(x => x.email === String(p.email || '').toLowerCase() && x.matKhau === p.password);
        if (!u) return { ok: false, message: 'Email hoặc mật khẩu không đúng (Thử: admin@ktxhcmue.com / 123456).' };
        DEMO_DB._activeUser = { email: u.email, hoTen: u.hoTen, vaiTro: u.vaiTro };
        return { ok: true, token: 'DEMO_TOKEN', user: { email: u.email, hoTen: u.hoTen, vaiTro: u.vaiTro } };
      }
      if (action === 'requestOtp') return { ok: true, message: 'Bản xem trước: Nhập mã OTP mẫu 123456.' };
      if (action === 'verifyOtp') {
        if (p.otp !== '123456') return { ok: false, message: 'Mã OTP xem trước là 123456.' };
        return { ok: true, token: 'DEMO_TOKEN', user: { email: 'admin@ktxhcmue.com', hoTen: 'Admin Hệ Thống', vaiTro: 'admin' } };
      }
      if (action === 'getInitialData') {
        const rep = runDemoSyncDataSV(false);
        const repXe = runDemoSyncDsXeCu();
        recomputeDemoVehicles();
        const curDemoUser = DEMO_DB._activeUser || { email: 'admin@ktxhcmue.com', hoTen: 'Admin Hệ Thống', vaiTro: 'admin' };
        return {
          ok: true,
          todayStr: isoToVn(todayIso()),
          webAppUrl: 'https://script.google.com/macros/s/AKfycbx_KTX_HCMUE_V5/exec',
          webhookUrl: DEMO_DB.boaMeta.webhookUrl,
          bankOpenApiMeta: { ...DEMO_DB.boaMeta },
          user: { ...curDemoUser, canConfirmPayment: true },
          settings: { ...DEMO_DB.settings },
          rooms: [...DEMO_DB.rooms],
          students: [...DEMO_DB.students],
          vehicles: [...DEMO_DB.vehicles],
          transactions: [...DEMO_DB.transactions],
          paymentHistory: [...DEMO_DB.paymentHistory],
          users: [...DEMO_DB.users],
          mailQuota: DEMO_DB.mailQuota,
          syncReport: rep,
          oldVehSyncReport: repXe,
          dataSvPreview: buildDemoDataSvPreview(),
          dsXeCuPreview: buildDemoDsXeCuPreview()
        };
      }
      if (action === 'syncFromDsXeCu') {
        const repXe = runDemoSyncDsXeCu(Boolean(p && p.forceRealign));
        recomputeDemoVehicles();
        return {
          ok: true,
          message: repXe.summaryText,
          oldVehSyncReport: repXe,
          vehicles: [...DEMO_DB.vehicles],
          dsXeCuPreview: buildDemoDsXeCuPreview()
        };
      }
      if (action === 'syncFromDataSV') {
        const rep = runDemoSyncDataSV(Boolean(p && p.restoreDeleted), Boolean(p && p.repairColumns));
        return {
          ok: true,
          message: rep.summaryText,
          syncReport: rep,
          students: [...DEMO_DB.students],
          vehicles: [...DEMO_DB.vehicles],
          dataSvPreview: buildDemoDataSvPreview()
        };
      }
      if (action === 'installAutoSyncTrigger') {
        return { ok: true, message: 'Đã bật Trigger tự động đồng bộ ngầm DataSV -> DataSinhVien mỗi 10 phút.' };
      }
      if (action === 'saveSettings') {
        if (p.BANKOPENAPI_API_KEY_INPUT) {
          DEMO_DB.boaMeta.hasApiKey = true;
          DEMO_DB.boaMeta.isSandboxKey = String(p.BANKOPENAPI_API_KEY_INPUT).startsWith('boa_test_');
          DEMO_DB.boaMeta.maskedApiKey = String(p.BANKOPENAPI_API_KEY_INPUT).slice(0, 9) + '••••••••';
          delete p.BANKOPENAPI_API_KEY_INPUT;
        }
        delete p.BANKOPENAPI_WEBHOOK_SECRET_INPUT;
        Object.assign(DEMO_DB.settings, p);
        return {
          ok: true,
          message: 'Đã lưu toàn bộ cấu hình (Link thanh toán, Quyền bấm thanh toán & BankOpenAPI.com).',
          settings: { ...DEMO_DB.settings },
          webhookUrl: DEMO_DB.boaMeta.webhookUrl,
          bankOpenApiMeta: { ...DEMO_DB.boaMeta },
          canConfirmPayment: true
        };
      }
      if (action === 'saveStudent') {
        const k = String(p.mssv).toLowerCase();
        const idx = DEMO_DB.students.findIndex(s => s.mssv.toLowerCase() === k);
        const rec = { ...p, gioiTinh: p.gioiTinh === 'NU' ? 'NU' : 'NAM' };
        if (idx >= 0) DEMO_DB.students[idx] = rec; else DEMO_DB.students.push(rec);
        DEMO_DB.knownSyncedMssv[k] = 'DA_DONG_BO';
        return { ok: true, message: 'Đã lưu sinh viên ' + p.hoTen, students: [...DEMO_DB.students], dataSvPreview: buildDemoDataSvPreview() };
      }
      if (action === 'deleteStudent') {
        const k = String(p.mssv).toLowerCase();
        // Chỉ xóa trong DataSinhVien, KHÔNG xóa trong DEMO_DB.dataSV, đánh dấu đã xóa để không tự thêm lại
        DEMO_DB.students = DEMO_DB.students.filter(s => s.mssv.toLowerCase() !== k);
        DEMO_DB.knownSyncedMssv[k] = 'DA_XOA_KHOI_DATASINHVIEN';
        return {
          ok: true,
          message: 'Đã xóa sinh viên ' + p.mssv + ' khỏi DataSinhVien (Giữ nguyên trong DataSV và không tự thêm lại).',
          students: [...DEMO_DB.students],
          dataSvPreview: buildDemoDataSvPreview()
        };
      }
      if (action === 'saveRoomConfig') {
        const ph = normRoom(p.phong);
        if (!ph) return { ok: false, message: 'Vui lòng nhập Mã phòng.' };
        const kh = String(p.kyHieuThe || 'T').toUpperCase() === 'S' ? 'S' : 'T';
        const nowStr = isoToVn(todayIso()) + ' 14:10';
        const idx = DEMO_DB.rooms.findIndex(r => normRoom(r.phong) === ph);
        const rec = { phong: ph, kyHieuThe: kh, ghiChu: p.ghiChu || '', capNhatCuoi: nowStr };
        if (idx >= 0) DEMO_DB.rooms[idx] = rec; else DEMO_DB.rooms.push(rec);
        DEMO_DB.rooms.sort((a, b) => a.phong.localeCompare(b.phong, 'vi'));
        return { ok: true, message: `Đã lưu Phòng ${ph} -> Chữ bắt đầu thẻ xe: ${kh}`, rooms: [...DEMO_DB.rooms] };
      }
      if (action === 'saveBatchRoomConfigs') {
        const nowStr = isoToVn(todayIso()) + ' 14:10';
        if (p.defaultPrefix) DEMO_DB.settings.PHONG_MAC_DINH_THE = p.defaultPrefix;
        let added = 0, updated = 0;
        (p.items || []).forEach(it => {
          const ph = normRoom(it.phong);
          if (!ph) return;
          const kh = String(it.kyHieuThe || 'T').toUpperCase() === 'S' ? 'S' : 'T';
          const idx = DEMO_DB.rooms.findIndex(r => normRoom(r.phong) === ph);
          if (idx >= 0) {
            DEMO_DB.rooms[idx].kyHieuThe = kh;
            if (it.ghiChu) DEMO_DB.rooms[idx].ghiChu = it.ghiChu;
            DEMO_DB.rooms[idx].capNhatCuoi = nowStr;
            updated++;
          } else {
            DEMO_DB.rooms.push({ phong: ph, kyHieuThe: kh, ghiChu: it.ghiChu || '', capNhatCuoi: nowStr });
            added++;
          }
        });
        if (p.syncFromStudents) {
          const defP = DEMO_DB.settings.PHONG_MAC_DINH_THE || 'T';
          DEMO_DB.students.forEach(s => {
            const ph = normRoom(s.phong);
            if (ph && !DEMO_DB.rooms.some(r => normRoom(r.phong) === ph)) {
              DEMO_DB.rooms.push({ phong: ph, kyHieuThe: defP, ghiChu: 'Trích xuất từ DataSinhVien', capNhatCuoi: nowStr });
              added++;
            }
          });
        }
        DEMO_DB.rooms.sort((a, b) => a.phong.localeCompare(b.phong, 'vi'));
        return { ok: true, message: `Đã lưu cấu hình phòng (Thêm mới ${added}, cập nhật ${updated}).`, rooms: [...DEMO_DB.rooms], settings: { ...DEMO_DB.settings } };
      }
      if (action === 'deleteRoomConfig') {
        const ph = normRoom(p.phong);
        DEMO_DB.rooms = DEMO_DB.rooms.filter(r => normRoom(r.phong) !== ph);
        return { ok: true, message: 'Đã xóa cấu hình phòng ' + ph, rooms: [...DEMO_DB.rooms] };
      }
      if (action === 'saveVehicle') {
        const cat = p.phanLoaiXe;
        const isFree = isFreeGuestType(cat);
        const origCard = normCard(p.origSoTheXe);
        let card = normCard(p.soTheXe) || computeNextCardCodeClient(cat, DEMO_DB.vehicles, DEMO_DB.settings);
        const errMsg = validateCardClient(cat, card, DEMO_DB.settings);
        if (errMsg) return { ok: false, message: errMsg };

        const editIdx = origCard ? DEMO_DB.vehicles.findIndex(v => v.trangThaiXe !== 'DA_HUY' && normCard(v.soTheXe) === origCard) : -1;
        const uPlateInput = uniquePlateClient(p.bienSoXe);
        const dup = DEMO_DB.vehicles.find((v, idx) => idx !== editIdx && v.trangThaiXe !== 'DA_HUY' && (normCard(v.soTheXe) === card || (uPlateInput && uniquePlateClient(v.bienSoXe) === uPlateInput)));
        if (dup) return { ok: false, message: 'Trùng Số thẻ xe hoặc Biển số với xe đang gửi (' + dup.soTheXe + ' - ' + dup.bienSoXe + ').' };

        const rec = {
          soTheXe: card,
          phanLoaiXe: cat,
          mssv: p.mssv || '',
          hoTen: p.hoTen || '',
          phong: p.phong || '',
          bienSoXe: (p.bienSoXe || ((isFree ? 'KHACH-' : 'XE-DIEN-') + card)).toUpperCase(),
          tenXe: p.tenXe || '',
          mucPhiThang: isFree ? 0 : (Number(p.mucPhiThang) || getDefaultPriceForType(cat)),
          thuDenNgay: p.thuDenNgay || '',
          lanNhacCuoi: editIdx >= 0 ? DEMO_DB.vehicles[editIdx].lanNhacCuoi : '',
          trangThaiXe: 'DANG_GUI',
          ngayHuy: '',
          ghiChu: p.ghiChu || '',
          laXeDien: Boolean(p.laXeDien === true || p.laXeDien === 'CO'),
          mucPhiSacThang: Number(p.mucPhiSacThang) || 100000,
          sacDenNgay: p.sacDenNgay || '',
          ngayDangKy: p.ngayDangKy || (editIdx >= 0 ? DEMO_DB.vehicles[editIdx].ngayDangKy : isoToVn(todayIso()))
        };
        if (editIdx >= 0) DEMO_DB.vehicles[editIdx] = rec; else DEMO_DB.vehicles.push(rec);
        recomputeDemoVehicles();
        return { ok: true, message: 'Đã lưu Số thẻ ' + card + ' - Biển số ' + rec.bienSoXe, vehicles: [...DEMO_DB.vehicles] };
      }
      if (action === 'cancelVehicle') {
        const card = normCard(p.soTheXe);
        const veh = DEMO_DB.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && normCard(v.soTheXe) === card);
        if (!veh) return { ok: false, message: 'Không tìm thấy xe đang gửi có thẻ ' + card };
        veh.trangThaiXe = 'DA_HUY';
        veh.ngayHuy = p.ngayHuy || isoToVn(todayIso());
        const note = `[Hủy ngày ${veh.ngayHuy}${p.lyDo ? ': ' + p.lyDo : ''}]`;
        veh.ghiChu = veh.ghiChu ? (veh.ghiChu + ' | ' + note) : note;
        recomputeDemoVehicles();
        return { ok: true, message: `Đã hủy xe thẻ ${card} — Ghi nhận Ngày hủy: ${veh.ngayHuy}`, vehicles: [...DEMO_DB.vehicles], dsXeCuPreview: buildDemoDsXeCuPreview() };
      }
      if (action === 'restoreVehicle') {
        const card = normCard(p.soTheXe);
        const dup = DEMO_DB.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && normCard(v.soTheXe) === card);
        if (dup) return { ok: false, message: 'Số thẻ ' + card + ' hiện đã cấp cho xe đang gửi khác.' };
        const veh = DEMO_DB.vehicles.find(v => v.trangThaiXe === 'DA_HUY' && normCard(v.soTheXe) === card);
        if (!veh) return { ok: false, message: 'Không tìm thấy xe đã hủy.' };
        veh.trangThaiXe = 'DANG_GUI';
        veh.ngayHuy = '';
        recomputeDemoVehicles();
        return { ok: true, message: 'Đã khôi phục xe thẻ ' + card, vehicles: [...DEMO_DB.vehicles], dsXeCuPreview: buildDemoDsXeCuPreview() };
      }
      if (action === 'deleteVehicle') {
        DEMO_DB.vehicles = DEMO_DB.vehicles.filter(v => normCard(v.soTheXe) !== normCard(p.soTheXe));
        return { ok: true, message: 'Đã xóa dòng xe.', vehicles: [...DEMO_DB.vehicles] };
      }
      if (action === 'createTransaction') {
        let loai = p.loaiDichVu === 'XE_NOI_TRU' ? (p.phanLoaiXe || 'XE_NOI_TRU_T') : p.loaiDichVu;
        let card = normCard(p.soTheXe);
        const uPlate = uniquePlateClient(p.bienSoXe);
        const isParking = ['XE_NOI_TRU_T', 'XE_NOI_TRU_S', 'XE_NOI_TRU_NAM', 'XE_NOI_TRU_NU', 'XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(loai);
        let veh = DEMO_DB.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && ((card && normCard(v.soTheXe) === card) || (uPlate && uniquePlateClient(v.bienSoXe) === uPlate) || (p.mssv && v.mssv && v.mssv.toLowerCase() === String(p.mssv).toLowerCase())));
        if (isParking) {
          if (!card) card = (veh && veh.soTheXe) ? normCard(veh.soTheXe) : computeNextCardCodeClient(loai, DEMO_DB.vehicles, DEMO_DB.settings);
          const err = validateCardClient(loai, card, DEMO_DB.settings);
          if (err) return { ok: false, message: err };
        } else if (loai === 'SAC_DIEN' && veh && !card) {
          card = normCard(veh.soTheXe);
        }

        const sl = parseMonthQtyClient(p.soLuong, 1);
        const dg = Math.max(0, Number(p.donGia) || 0);
        const tt = Math.round(sl * dg);
        let resolvedDen = p.denNgay || '';

        if (isParking || loai === 'SAC_DIEN' || loai === 'TU_LANH') {
          const maxErr = checkMaxExpiryErrorClient(loai, card, p.bienSoXe, p.mssv, resolvedDen, DEMO_DB.vehicles, DEMO_DB.students, DEMO_DB.transactions);
          if (maxErr) return { ok: false, message: maxErr };
        }
        if (p.thuKemSacDien && isParking) {
          const sacErr = checkMaxExpiryErrorClient('SAC_DIEN', card, p.bienSoXe, p.mssv, p.sacDenNgay || resolvedDen, DEMO_DB.vehicles, DEMO_DB.students, DEMO_DB.transactions);
          if (sacErr) return { ok: false, message: sacErr };
        }

        const maGD = 'PT' + Date.now().toString().slice(-8);
        const nowStr = isoToVn(todayIso()) + ' 09:00';
        DEMO_DB.transactions.unshift({
          maGD, ngayThu: nowStr, loaiDichVu: loai, cheDoThu: p.cheDoThu, kyMoTa: p.kyMoTa,
          tuNgay: p.tuNgay || '', denNgay: resolvedDen, mssv: p.mssv, hoTen: p.hoTen, phong: p.phong,
          email: p.email, soTheXe: card, bienSoXe: p.bienSoXe || (veh ? veh.bienSoXe : 'KHÔNG'), soLuong: sl, donGia: dg, thanhTien: tt,
          phuongThuc: p.phuongThuc, trangThai: 'CHO_THANH_TOAN', ghiChu: p.ghiChu, nguoiThu: 'admin@ktxhcmue.com'
        });
        // Chỉ tạo giữ chỗ số thẻ xe nếu xe hoàn toàn mới, để trống thuDenNgay / sacDenNgay cho tới khi bấm Thanh toán!
        if ((isParking || loai === 'SAC_DIEN') && !veh) {
          veh = {
            soTheXe: card, phanLoaiXe: isParking ? loai : (p.phanLoaiXe || 'XE_NOI_TRU_T'),
            mssv: p.mssv, hoTen: p.hoTen, phong: p.phong, bienSoXe: p.bienSoXe || 'KHÔNG',
            tenXe: '', mucPhiThang: isParking ? dg : getDefaultPriceForType('XE_NOI_TRU_T'),
            thuDenNgay: '', lanNhacCuoi: '', trangThaiXe: 'DANG_GUI', ngayHuy: '', ghiChu: '',
            laXeDien: Boolean(p.thuKemSacDien || loai === 'SAC_DIEN'),
            mucPhiSacThang: Number(p.donGiaSac) || 100000, sacDenNgay: '', ngayDangKy: isoToVn(todayIso())
          };
          DEMO_DB.vehicles.push(veh);
        }
        if (p.thuKemSacDien && isParking) {
          const slSac = parseMonthQtyClient(p.soThangSac, sl);
          const dgSac = Math.max(0, Number(p.donGiaSac) || 100000);
          const ttSac = Math.round(slSac * dgSac);
          DEMO_DB.transactions.unshift({
            maGD: maGD + 'E', ngayThu: nowStr, loaiDichVu: 'SAC_DIEN', cheDoThu: slSac > 1 ? 'NHIEU_THANG' : 'MOT_THANG',
            kyMoTa: formatMonthsVnClient(slSac) + ' tháng sạc điện' + (p.sacTuNgay && p.sacDenNgay ? (' (' + p.sacTuNgay + ' - ' + p.sacDenNgay + ')') : ''),
            tuNgay: p.sacTuNgay || '', denNgay: p.sacDenNgay || resolvedDen, mssv: p.mssv, hoTen: p.hoTen, phong: p.phong,
            email: p.email, soTheXe: card, bienSoXe: p.bienSoXe || 'KHÔNG', soLuong: slSac, donGia: dgSac, thanhTien: ttSac,
            phuongThuc: p.phuongThuc, trangThai: 'CHO_THANH_TOAN', ghiChu: 'Thu kèm phí sạc xe điện tháng', nguoiThu: 'admin@ktxhcmue.com'
          });
        }
        recomputeDemoVehicles();
        return {
          ok: true,
          message: 'Đã tạo phiếu thu ' + maGD + (card ? ' [Thẻ ' + card + ']' : '') + ' (Chờ thanh toán — Bấm "Thanh toán" tại mục Phiếu thu để cập nhật ngày mới).',
          transactions: [...DEMO_DB.transactions], vehicles: [...DEMO_DB.vehicles], students: [...DEMO_DB.students]
        };
      }
      if (action === 'createBatchTransactions') {
        const items = Array.isArray(p.items) ? p.items : [];
        if (!items.length) return { ok: false, message: 'Danh sách trống.' };
        const advanceExistingExpiry = p.advanceExistingExpiry !== false;
        let createdTx = 0;
        let createdVeh = 0;
        let totalMoney = 0;
        const nowStr = isoToVn(todayIso()) + ' 10:00';
        const todayVn = isoToVn(todayIso());

        // Kiểm tra trước toàn bộ lô xem có xe nào Hạn mới <= Hạn cũ (đã đạt hạn tối đa học kỳ) không
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          const loai = it.loaiDichVu;
          const isParking = ['XE_NOI_TRU_T', 'XE_NOI_TRU_S', 'XE_NOI_TRU_NAM', 'XE_NOI_TRU_NU', 'XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(loai);
          const card = normCard(it.soTheXe);
          const uPlate = uniquePlateClient(it.bienSoXe);
          const sl = parseMonthQtyClient(it.soLuong, 1);
          const veh = DEMO_DB.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && ((card && normCard(v.soTheXe) === card) || (uPlate && uniquePlateClient(v.bienSoXe) === uPlate)));
          const oldEnd = veh ? (loai === 'SAC_DIEN' ? veh.sacDenNgay : veh.thuDenNgay) : '';
          let targetDen = it.denNgay || '';
          if (!targetDen) {
            targetDen = oldEnd
              ? (advanceExistingExpiry ? addCalendarMonthsVnClient(oldEnd, sl) : oldEnd)
              : addCalendarMonthsVnClient(it.ngayDangKy || (veh ? veh.ngayDangKy : '') || todayVn, sl);
          }
          it._resolvedDenVn = targetDen;
          const maxErr = checkMaxExpiryErrorClient(loai, card || (veh ? veh.soTheXe : ''), it.bienSoXe, it.mssv, targetDen, DEMO_DB.vehicles, DEMO_DB.students, DEMO_DB.transactions);
          if (maxErr) return { ok: false, message: `Dòng #${i + 1} (${card || it.mssv || ''}): ${maxErr}` };
        }

        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          const loai = it.loaiDichVu;
          const isParking = ['XE_NOI_TRU_T', 'XE_NOI_TRU_S', 'XE_NOI_TRU_NAM', 'XE_NOI_TRU_NU', 'XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(loai);
          let card = normCard(it.soTheXe);
          const cat = isParking ? loai : (it.phanLoaiXe || 'XE_NOI_TRU_T');
          if (!card) card = computeNextCardCodeClient(cat, DEMO_DB.vehicles, DEMO_DB.settings);
          if (isParking) {
            const err = validateCardClient(cat, card, DEMO_DB.settings);
            if (err) return { ok: false, message: `Dòng #${i + 1}: ${err}` };
          }
          const bienSo = (it.bienSoXe || 'KHÔNG').toUpperCase();
          const uPlate = uniquePlateClient(bienSo);
          const sl = parseMonthQtyClient(it.soLuong, 1);
          const dg = Math.max(0, Number(it.donGia) || 0);
          const tt = Math.round(sl * dg);
          totalMoney += tt;
          const maGD = 'PTB' + Date.now().toString().slice(-6) + String(i + 1).padStart(2, '0');
          const tuVn = it.tuNgay || '';
          const denVn = it._resolvedDenVn || it.denNgay || '';
          const slTxt = formatMonthsVnClient(sl);
          const rangeSuffix = (tuVn && denVn) ? ` (${tuVn} - ${denVn})` : (denVn ? ` (Đến ${denVn})` : '');
          DEMO_DB.transactions.unshift({
            maGD, ngayThu: nowStr, loaiDichVu: loai, cheDoThu: it.cheDoThu || 'MOT_THANG',
            kyMoTa: it.kyMoTa || `${slTxt} tháng${rangeSuffix}`,
            tuNgay: tuVn, denNgay: denVn, mssv: it.mssv || '', hoTen: it.hoTen || '',
            phong: it.phong || '', email: it.email || '', soTheXe: card, bienSoXe: bienSo,
            soLuong: sl, donGia: dg, thanhTien: tt, phuongThuc: p.phuongThuc || 'CHUYEN_KHOAN',
            trangThai: 'CHO_THANH_TOAN', ghiChu: p.ghiChuChung || 'Lập phiếu hàng loạt', nguoiThu: 'admin@ktxhcmue.com'
          });
          createdTx++;
          let veh = DEMO_DB.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && ((card && normCard(v.soTheXe) === card) || (uPlate && uniquePlateClient(v.bienSoXe) === uPlate)));
          if (!veh) {
            veh = {
              soTheXe: card, phanLoaiXe: cat,
              mssv: it.mssv || '', hoTen: it.hoTen || '', phong: it.phong || '',
              bienSoXe: bienSo, ngayHuy: '', tenXe: it.tenXe || '', mucPhiThang: isParking ? dg : getDefaultPriceForType(cat),
              thuDenNgay: '', lanNhacCuoi: '', trangThaiXe: 'DANG_GUI',
              ghiChu: '', laXeDien: Boolean(it.laXeDien || it.thuKemSacDien || loai === 'SAC_DIEN'),
              mucPhiSacThang: Number(it.donGiaSac) || 100000, sacDenNgay: '',
              ngayDangKy: it.ngayDangKy || todayVn
            };
            DEMO_DB.vehicles.push(veh);
            createdVeh++;
          } else if (it.ngayDangKy && (!veh.ngayDangKy || it.updateNgayDangKy)) {
            veh.ngayDangKy = it.ngayDangKy;
          }
          if (isParking && it.thuKemSacDien) {
            const slSac = parseMonthQtyClient(it.soThangSac, sl);
            const dgSac = Math.max(0, Number(it.donGiaSac) || Number(DEMO_DB.settings.GIA_SAC_DIEN || 100000));
            const ttSac = Math.round(slSac * dgSac);
            totalMoney += ttSac;
            const sacDenVn = it.sacDenNgay || denVn;
            DEMO_DB.transactions.unshift({
              maGD: maGD + 'E', ngayThu: nowStr, loaiDichVu: 'SAC_DIEN', cheDoThu: slSac > 1 ? 'NHIEU_THANG' : 'MOT_THANG',
              kyMoTa: `${formatMonthsVnClient(slSac)} tháng sạc điện${sacDenVn ? ` (Đến ${sacDenVn})` : ''}`,
              tuNgay: it.sacTuNgay || tuVn, denNgay: sacDenVn, mssv: it.mssv || '', hoTen: it.hoTen || '',
              phong: it.phong || '', email: it.email || '', soTheXe: card, bienSoXe: bienSo,
              soLuong: slSac, donGia: dgSac, thanhTien: ttSac, phuongThuc: p.phuongThuc || 'CHUYEN_KHOAN',
              trangThai: 'CHO_THANH_TOAN', ghiChu: (p.ghiChuChung || 'Lập phiếu hàng loạt') + ' (Kèm sạc xe điện)', nguoiThu: 'admin@ktxhcmue.com'
            });
            createdTx++;
          }
        }
        recomputeDemoVehicles();
        return {
          ok: true,
          message: `Đã tạo ${createdTx} phiếu thu ở trạng thái Chờ thanh toán — Tổng tiền: ${totalMoney.toLocaleString('vi-VN')} VNĐ. Khi khách thanh toán xong, hãy tích chọn Thanh toán tại mục Phiếu thu để cập nhật hạn mới.`,
          transactions: [...DEMO_DB.transactions],
          vehicles: [...DEMO_DB.vehicles],
          students: [...DEMO_DB.students]
        };
      }
      if (action === 'confirmTransactionsPayment') {
        const ids = Array.isArray(p.maGDs) ? p.maGDs : (p.maGD ? [p.maGD] : []);
        const idSet = new Set(ids);
        let paidCount = 0;
        let totalPaid = 0;
        const nowStr = isoToVn(todayIso()) + ' 16:05';
        const todayVn = isoToVn(todayIso());

        // Duyệt từ cũ đến mới để nâng hạn tuần tự chính xác
        for (let i = DEMO_DB.transactions.length - 1; i >= 0; i--) {
          const t = DEMO_DB.transactions[i];
          if (!idSet.has(t.maGD) || t.trangThai !== 'CHO_THANH_TOAN') continue;
          const isParking = ['XE_NOI_TRU_T', 'XE_NOI_TRU_S', 'XE_NOI_TRU_NAM', 'XE_NOI_TRU_NU', 'XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(t.loaiDichVu);
          const card = normCard(t.soTheXe);
          const uPlate = uniquePlateClient(t.bienSoXe);
          const sl = parseMonthQtyClient(t.soLuong, 1);

          if (isParking || t.loaiDichVu === 'SAC_DIEN') {
            const veh = DEMO_DB.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && ((card && normCard(v.soTheXe) === card) || (uPlate && uniquePlateClient(v.bienSoXe) === uPlate)));
            if (veh) {
              if (isParking && !isFreeGuestType(veh.phanLoaiXe)) {
                if (!t.denNgay) t.denNgay = veh.thuDenNgay ? addCalendarMonthsVnClient(veh.thuDenNgay, sl) : addCalendarMonthsVnClient(veh.ngayDangKy || todayVn, sl);
                const curTs = vnDateToTs(veh.thuDenNgay);
                const newTs = vnDateToTs(t.denNgay);
                if (newTs !== null && (curTs === null || newTs > curTs)) veh.thuDenNgay = t.denNgay;
              } else if (t.loaiDichVu === 'SAC_DIEN') {
                veh.laXeDien = true;
                if (!t.denNgay) t.denNgay = veh.sacDenNgay ? addCalendarMonthsVnClient(veh.sacDenNgay, sl) : addCalendarMonthsVnClient(todayVn, sl);
                const curSacTs = vnDateToTs(veh.sacDenNgay);
                const newSacTs = vnDateToTs(t.denNgay);
                if (newSacTs !== null && (curSacTs === null || newSacTs > curSacTs)) veh.sacDenNgay = t.denNgay;
              }
            }
          } else if (t.loaiDichVu === 'TU_LANH') {
            const sv = DEMO_DB.students.find(s => t.mssv && s.mssv.toLowerCase() === t.mssv.toLowerCase());
            if (sv) {
              if (!t.denNgay) t.denNgay = sv.hanTuLanh ? addCalendarMonthsVnClient(sv.hanTuLanh, sl) : addCalendarMonthsVnClient(todayVn, sl);
              sv.hanTuLanh = t.denNgay;
            }
          }

          const actor = p._autoBoa
            ? { email: 'webhook@bankopenapi.com', display: 'BankOpenAPI (Gạch nợ tự động)', kenh: 'BANKOPENAPI_WEBHOOK', ref: 'BankOpenAPI ' + (t.boaCode || 'TT9K4W2P') }
            : {
                email: (DEMO_DB._activeUser && DEMO_DB._activeUser.email) || 'admin@ktxhcmue.com',
                display: ((DEMO_DB._activeUser && DEMO_DB._activeUser.hoTen) || 'Admin Hệ Thống') + ' (' + ((DEMO_DB._activeUser && DEMO_DB._activeUser.email) || 'admin@ktxhcmue.com') + ')',
                kenh: 'THU_CONG',
                ref: 'User bấm thanh toán'
              };

          t.trangThai = 'DA_THU';
          t.ngayThanhToan = nowStr;
          t.nguoiBamThanhToan = actor.display;
          t.ghiChu = (t.ghiChu ? t.ghiChu + ' ' : '') + `[Đã TT ${nowStr} bởi ${actor.display}]`;
          paidCount++;
          totalPaid += Number(t.thanhTien) || 0;

          DEMO_DB.paymentHistory.unshift({
            maLichSu: 'LSTT' + Date.now().toString().slice(-6) + paidCount,
            thoiGianThanhToan: nowStr,
            maGD: t.maGD,
            loaiDichVu: t.loaiDichVu,
            soTheXe: t.soTheXe || '',
            bienSoXe: t.bienSoXe || '',
            mssv: t.mssv || '',
            hoTen: t.hoTen || '',
            phong: t.phong || '',
            soTien: Number(t.thanhTien) || 0,
            hanCu: t.tuNgay || '(Hạn trước)',
            hanMoi: t.denNgay || '-',
            kenhGachNo: actor.kenh,
            emailNguoiBam: actor.email,
            tenNguoiBamThanhToan: actor.display,
            maThamChieuNH: actor.ref
          });
        }
        if (!paidCount) return { ok: false, message: 'Các phiếu đã chọn đều đã được thanh toán trước đó.' };
        recomputeDemoVehicles();
        return {
          ok: true,
          paidCount,
          message: `Đã xác nhận thanh toán ${paidCount} phiếu thu (${totalPaid.toLocaleString('vi-VN')} VNĐ) và cập nhật ngày hạn mới thành công!`,
          transactions: [...DEMO_DB.transactions],
          paymentHistory: [...DEMO_DB.paymentHistory],
          vehicles: [...DEMO_DB.vehicles],
          students: [...DEMO_DB.students]
        };
      }
      if (action === 'sendPaymentRequestEmails') {
        const ids = Array.isArray(p.maGDs) ? p.maGDs : [];
        const nowStr = isoToVn(todayIso()) + ' 16:35';
        let sent = 0;
        DEMO_DB.transactions.forEach(t => {
          if (ids.includes(t.maGD) && t.trangThai === 'CHO_THANH_TOAN') {
            t.lanGuiMailTT = nowStr;
            sent++;
          }
        });
        return {
          ok: true,
          sentCount: sent,
          message: `Đã gửi ${sent} email đề nghị thanh toán kèm đường link thanh toán (${DEMO_DB.settings.LINK_THANH_TOAN || 'Web App QR'}).`,
          transactions: [...DEMO_DB.transactions],
          mailQuota: Math.max(0, --DEMO_DB.mailQuota)
        };
      }
      if (action === 'publicLookupInvoices') {
        const qRaw = String((p && p.query) || '').trim();
        if (!qRaw) return { ok: false, message: 'Vui lòng nhập MSSV, Số thẻ xe hoặc Mã phiếu thu.' };
        const qLow = qRaw.toLowerCase();
        const qCard = normCard(qRaw);
        const qPlate = uniquePlateClient(qRaw);
        const unpaid = [];
        const paidRecent = [];
        DEMO_DB.transactions.forEach(t => {
          const hit = (t.maGD && t.maGD.toLowerCase() === qLow) ||
            (t.mssv && t.mssv.toLowerCase() === qLow) ||
            (qCard && normCard(t.soTheXe) === qCard) ||
            (qPlate && uniquePlateClient(t.bienSoXe) === qPlate);
          if (!hit) return;
          const item = {
            maGD: t.maGD, ngayLap: t.ngayThu, loaiDichVu: t.loaiDichVu,
            tenDichVu: SERVICE_NAMES[t.loaiDichVu] || t.loaiDichVu,
            kyMoTa: t.kyMoTa, hanMoi: t.denNgay || '-', mssv: t.mssv, hoTen: t.hoTen,
            phong: t.phong, soTheXe: t.soTheXe, bienSoXe: t.bienSoXe,
            soLuong: t.soLuong, thanhTien: t.thanhTien, trangThai: t.trangThai,
            ngayThanhToan: t.ngayThanhToan || ''
          };
          if (t.trangThai === 'CHO_THANH_TOAN') unpaid.push(item);
          else if (paidRecent.length < 5) paidRecent.push(item);
        });
        if (!unpaid.length && !paidRecent.length) {
          return { ok: false, message: `Không tìm thấy hóa đơn khớp với "${qRaw}".` };
        }
        return {
          ok: true,
          unpaidInvoices: unpaid,
          recentPaidInvoices: paidRecent,
          message: unpaid.length ? `Tìm thấy ${unpaid.length} hóa đơn chưa thanh toán.` : 'Tất cả hóa đơn của bạn đã được thanh toán!'
        };
      }
      if (action === 'publicGetInvoiceQr') {
        const maGD = String((p && p.maGD) || '').trim();
        const t = DEMO_DB.transactions.find(x => x.maGD.toUpperCase() === maGD.toUpperCase());
        if (!t) return { ok: false, message: 'Không tìm thấy hóa đơn ' + maGD };
        if (t.trangThai !== 'CHO_THANH_TOAN') {
          return { ok: true, alreadyPaid: true, maGD: t.maGD, hanMoi: t.denNgay, message: 'Hóa đơn đã được thanh toán!' };
        }
        const boaOn = DEMO_DB.settings.BANKOPENAPI_ENABLED === 'CO';
        if (!t.boaCode) t.boaCode = 'TT' + t.maGD.slice(-6).toUpperCase();
        if (!t.boaPrId) t.boaPrId = 'pr_demo_' + t.maGD;
        const content = boaOn ? t.boaCode : ('KTX ' + t.maGD).slice(0, 25);
        const bankBin = DEMO_DB.settings.NGAN_HANG_BIN || '970403';
        const bankAcc = DEMO_DB.settings.NGAN_HANG_STK || '060123456789';
        const qrPayload = buildEmvVietQrClient(bankBin, bankAcc, t.thanhTien, content);
        return {
          ok: true,
          alreadyPaid: false,
          provider: boaOn ? 'BANKOPENAPI' : 'VIETQR_DIRECT',
          isSandbox: true,
          boaPrId: t.boaPrId,
          maGD: t.maGD,
          hoTen: t.hoTen,
          mssv: t.mssv,
          phong: t.phong,
          soTheXe: t.soTheXe,
          bienSoXe: t.bienSoXe,
          tenDichVu: SERVICE_NAMES[t.loaiDichVu] || t.loaiDichVu,
          hanMoi: t.denNgay || '-',
          bankName: DEMO_DB.settings.NGAN_HANG_TEN || 'Sacombank',
          bankBin,
          accountNumber: bankAcc,
          accountName: DEMO_DB.settings.NGAN_HANG_CHU_TK || 'KY TUC XA DH SU PHAM TPHCM',
          amount: Number(t.thanhTien) || 0,
          transferContent: content,
          qrPayload,
          hostedUrl: ''
        };
      }
      if (action === 'publicCheckInvoicePaid') {
        const maGD = String((p && p.maGD) || '').trim();
        const t = DEMO_DB.transactions.find(x => x.maGD.toUpperCase() === maGD.toUpperCase());
        if (!t) return { ok: false, paid: false };
        const paid = t.trangThai !== 'CHO_THANH_TOAN';
        return {
          ok: true,
          paid,
          maGD: t.maGD,
          hanMoi: t.denNgay,
          message: paid ? `Đã thanh toán & gạch nợ thành công! Hạn mới: ${t.denNgay}` : 'Đang chờ nhận giao dịch chuyển khoản từ ngân hàng...'
        };
      }
      if (action === 'syncBankOpenApiPayments') {
        return {
          ok: true,
          paidCount: 0,
          message: 'Đã đối soát BankOpenAPI.com (Bản xem trước: Bấm nút "🧪 Giả lập khách chuyển khoản BankOpenAPI" ngay trên khung mã QR để test tự động gạch nợ!).',
          transactions: [...DEMO_DB.transactions],
          paymentHistory: [...DEMO_DB.paymentHistory],
          vehicles: [...DEMO_DB.vehicles],
          students: [...DEMO_DB.students]
        };
      }
      if (action === 'testBankOpenApiConnection') {
        return {
          ok: true,
          bankAccounts: [{ id: 'ba_demo_sacombank_ktx', label: 'Sacombank •••• 6789 (KTX HCMUE)', bank: { bin: '970403', name: 'Sacombank' }, accountNumber: '060123456789' }],
          message: 'Kết nối BankOpenAPI Sandbox mẫu thành công (1 tài khoản Sacombank liên kết).'
        };
      }
      if (action === 'simulateBankOpenApiSandboxPay') {
        return mockApiCall('confirmTransactionsPayment', { maGDs: [p.maGD], _autoBoa: true });
      }
      if (action === 'deleteTransaction') {
        const target = DEMO_DB.transactions.find(t => t.maGD === p.maGD);
        DEMO_DB.transactions = DEMO_DB.transactions.filter(t => t.maGD !== p.maGD);
        if (target && target.trangThai !== 'CHO_THANH_TOAN' && target.soTheXe) {
          const card = normCard(target.soTheXe);
          const veh = DEMO_DB.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && normCard(v.soTheXe) === card);
          if (veh) {
            const isParking = ['XE_NOI_TRU_T', 'XE_NOI_TRU_S', 'XE_NOI_TRU_NAM', 'XE_NOI_TRU_NU', 'XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(target.loaiDichVu);
            if (isParking) {
              let maxTs = null, maxStr = '';
              DEMO_DB.transactions.forEach(t => {
                if (t.trangThai !== 'CHO_THANH_TOAN' && normCard(t.soTheXe) === card && ['XE_NOI_TRU_T', 'XE_NOI_TRU_S', 'XE_NOI_TRU_NAM', 'XE_NOI_TRU_NU', 'XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(t.loaiDichVu)) {
                  const ts = vnDateToTs(t.denNgay);
                  if (ts !== null && (maxTs === null || ts > maxTs)) { maxTs = ts; maxStr = t.denNgay; }
                }
              });
              veh.thuDenNgay = maxStr;
            }
          }
        }
        recomputeDemoVehicles();
        return { ok: true, message: 'Đã xóa phiếu thu ' + p.maGD, transactions: [...DEMO_DB.transactions], vehicles: [...DEMO_DB.vehicles] };
      }
      if (action === 'sendParkingReminders') {
        const nowStr = isoToVn(todayIso()) + ' 09:30';
        DEMO_DB.vehicles.forEach(v => { if (v.trangThaiXe !== 'DA_HUY' && (p.vehicleIds || []).includes(v.soTheXe)) v.lanNhacCuoi = nowStr; });
        return { ok: true, message: 'Đã gửi ' + (p.vehicleIds || []).length + ' email nhắc phí.', vehicles: [...DEMO_DB.vehicles], mailQuota: --DEMO_DB.mailQuota };
      }
      if (action === 'saveUser') {
        const idx = DEMO_DB.users.findIndex(u => u.email === p.email.toLowerCase());
        const rec = { email: p.email.toLowerCase(), hoTen: p.hoTen, vaiTro: p.vaiTro, matKhau: p.matKhau || '123456', trangThai: p.trangThai, ngayTao: isoToVn(todayIso()) };
        if (idx >= 0) DEMO_DB.users[idx] = rec; else DEMO_DB.users.push(rec);
        return { ok: true, message: 'Đã lưu tài khoản ' + p.email, users: [...DEMO_DB.users] };
      }
      if (action === 'deleteUser') {
        DEMO_DB.users = DEMO_DB.users.filter(u => u.email !== p.email);
        return { ok: true, message: 'Đã xóa tài khoản ' + p.email, users: [...DEMO_DB.users] };
      }
      return { ok: false, message: 'Chưa hỗ trợ action: ' + action };
    }

    async function apiCall(action, payload = {}) {
      if (isGasEnv()) {
        return new Promise((resolve, reject) => {
          google.script.run
            .withSuccessHandler(res => resolve(res))
            .withFailureHandler(err => reject(err))
            .callApi({ action, payload, token: STATE.token });
        });
      }

      const remoteGasUrl = getGasApiUrl();
      if (remoteGasUrl) {
        const timeoutMs = (window.KTX_CONFIG && Number(window.KTX_CONFIG.REQUEST_TIMEOUT_MS)) || 45000;
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
        try {
          const resp = await fetch(remoteGasUrl, {
            method: 'POST',
            mode: 'cors',
            redirect: 'follow',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action, payload, token: STATE.token }),
            signal: controller ? controller.signal : undefined
          });
          if (timer) clearTimeout(timer);
          const rawText = await resp.text();
          let parsed;
          try {
            parsed = JSON.parse(rawText);
          } catch (parseErr) {
            throw new Error('Phản hồi từ Google Apps Script không phải JSON. Hãy kiểm tra bản triển khai Web App đã đặt "Ai có quyền truy cập: Bất kỳ ai (Anyone)" và dùng đúng link /exec.');
          }
          return parsed;
        } catch (err) {
          if (timer) clearTimeout(timer);
          if (err && err.name === 'AbortError') {
            throw new Error('Yêu cầu tới Google Apps Script quá thời gian chờ (45 giây). Vui lòng thử lại.');
          }
          throw err;
        }
      }

      return Promise.resolve(mockApiCall(action, payload));
    }

    function quickDemoLogin() {
      document.getElementById('loginEmail').value = 'admin@ktxhcmue.com';
      document.getElementById('loginPass').value = '123456';
      doLoginPassword();
    }

    /* ================= TIỆN ÍCH NGÀY THÁNG & CHUẨN HÓA DẢI THẺ T001-T399 / S001-S999 / T401-T599 ================= */
    function vnToIso(vn) {
      if (!vn) return '';
      const m = String(vn).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (!m) return '';
      return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
    }

    function isoToVn(iso) {
      if (!iso) return '';
      const m = String(iso).trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!m) return iso;
      return `${m[3]}/${m[2]}/${m[1]}`;
    }

    function vnDateToTs(vn) {
      const m = String(vn || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (!m) return null;
      return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), 0, 0, 0, 0).getTime();
    }

    function todayIso() {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    function nextDayAfterVn(vnDate) {
      const iso = vnToIso(vnDate);
      if (!iso) return todayIso();
      const [y, m, d] = iso.split('-').map(Number);
      const dt = new Date(y, m - 1, d + 1);
      return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    }

    function addMonthsInclusiveIso(startIso, monthsCount) {
      if (!startIso) return '';
      const [y, m, d] = startIso.split('-').map(Number);
      const mCount = Math.max(1, Number(monthsCount) || 1);
      if (d === 1) {
        const endDt = new Date(y, (m - 1) + mCount, 0);
        return `${endDt.getFullYear()}-${String(endDt.getMonth() + 1).padStart(2, '0')}-${String(endDt.getDate()).padStart(2, '0')}`;
      }
      const targetMonthIdx = (m - 1) + mCount;
      const maxDayInTarget = new Date(y, targetMonthIdx + 1, 0).getDate();
      const clampedDay = Math.min(d, maxDayInTarget);
      const endDt = new Date(y, targetMonthIdx, clampedDay - 1);
      return `${endDt.getFullYear()}-${String(endDt.getMonth() + 1).padStart(2, '0')}-${String(endDt.getDate()).padStart(2, '0')}`;
    }

    function normPlate(s) {
      return String(s || '').toUpperCase().replace(/[^A-Z0-9Đ]/g, '');
    }

    function stripAccentsClient(s) {
      return String(s || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase();
    }

    function isPlaceholderPlateClient(s) {
      const raw = stripAccentsClient(s).replace(/[^a-z0-9]/g, '');
      if (!raw) return true;
      return ['khong', 'ko', 'chuaco', 'khongco', 'khongbienso', 'xedap', 'xedapdien', 'xedien', 'none', 'na', 'null'].includes(raw);
    }

    function uniquePlateClient(s) {
      if (isPlaceholderPlateClient(s)) return '';
      return normPlate(s);
    }

    function parseMonthQtyClient(val, fallback = 1) {
      if (val === null || val === undefined || val === '') return fallback;
      const n = Number(String(val).trim().replace(',', '.'));
      if (isNaN(n) || n <= 0) return fallback;
      return Math.max(0.5, Math.round(n * 100) / 100);
    }

    function formatMonthsVnClient(num) {
      const n = Math.round((Number(num) || 0) * 100) / 100;
      return String(n).replace('.', ',');
    }

    function addCalendarMonthsVnClient(vnDate, months) {
      const m = String(vnDate || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (!m) return '';
      const day = Number(m[1]);
      const mon = Number(m[2]);
      const yr = Number(m[3]);
      const qty = parseMonthQtyClient(months, 0);
      if (qty <= 0) return String(vnDate).trim();
      const wholeMonths = Math.floor(qty);
      const hasHalf = (qty - wholeMonths) >= 0.49;
      const lastDayOrig = new Date(yr, mon, 0).getDate();
      const isEndOfMonth = (day === lastDayOrig);
      const targetMonthIdx = (mon - 1) + wholeMonths;
      const lastDayTarget = new Date(yr, targetMonthIdx + 1, 0);
      let resDate = isEndOfMonth
        ? lastDayTarget
        : new Date(yr, targetMonthIdx, Math.min(day, lastDayTarget.getDate()));
      if (hasHalf) {
        resDate = new Date(resDate.getFullYear(), resDate.getMonth(), resDate.getDate() + 15);
      }
      return `${String(resDate.getDate()).padStart(2, '0')}/${String(resDate.getMonth() + 1).padStart(2, '0')}/${resDate.getFullYear()}`;
    }

    /**
     * Tính số tháng thu cho Danh sách xe mới (chưa thu phí lần đầu):
     * - Tính theo tháng từ Ngày đăng ký xe (dd/MM/yyyy) đến Hạn cuối đợt thu (dd/MM/yyyy), không tính lẻ ngày.
     * - Số tháng tròn theo lịch: fullMonths = (endYear - regYear)*12 + (endMonth - regMonth) + 1
     * - Nếu đăng ký trước ngày 16 (regDay < 16, tức ngày 01..15): tính đủ tháng -> fullMonths
     *   (VD: 10/09/2026 -> 31/01/2027 = 5 tháng; 15/09/2026 -> 31/01/2027 = 5 tháng)
     * - Nếu đăng ký sau/từ ngày 16 (regDay >= 16, tức ngày 16..31): tháng đăng ký tính 0,5 tháng -> fullMonths - 0.5
     *   (VD: 17/09/2026 -> 31/01/2027 = 4,5 tháng)
     */
    function calcNewVehicleMonthsClient(regDateVn, endDateVn) {
      const mReg = String(regDateVn || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      const mEnd = String(endDateVn || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (!mReg || !mEnd) return { valid: false, months: 0, reason: 'Thiếu Ngày ĐK' };

      const regD = Number(mReg[1]);
      const regM = Number(mReg[2]);
      const regY = Number(mReg[3]);
      const endD = Number(mEnd[1]);
      const endM = Number(mEnd[2]);
      const endY = Number(mEnd[3]);

      const regTs = new Date(regY, regM - 1, regD, 0, 0, 0, 0).getTime();
      const endTs = new Date(endY, endM - 1, endD, 0, 0, 0, 0).getTime();
      if (isNaN(regTs) || isNaN(endTs)) return { valid: false, months: 0, reason: 'Sai ngày' };
      if (regTs > endTs) return { valid: false, months: 0, reason: 'Ngày ĐK > Hạn cuối' };

      const fullMonths = (endY - regY) * 12 + (endM - regM) + 1;
      const months = regD < 16 ? fullMonths : Math.max(0.5, fullMonths - 0.5);
      return {
        valid: true,
        months: Math.round(months * 100) / 100,
        regDay: regD,
        isHalfFirstMonth: regD >= 16
      };
    }

    function isParkingServiceClient(code) {
      return ['XE_NOI_TRU', 'XE_NOI_TRU_T', 'XE_NOI_TRU_S', 'XE_NOI_TRU_NAM', 'XE_NOI_TRU_NU', 'XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4', 'XE_NGOAI'].includes(String(code || ''));
    }

    function checkMaxExpiryErrorClient(loaiDichVu, soTheXe, bienSoXe, mssv, targetDenVn, customVehs, customStudents, customTxs) {
      const vehs = customVehs || STATE.vehicles || [];
      const students = customStudents || STATE.students || [];
      const txs = customTxs || STATE.transactions || [];
      const c = normCard(soTheXe);
      const uP = uniquePlateClient(bienSoXe);
      const mLow = String(mssv || '').trim().toLowerCase();
      const targetTs = vnDateToTs(targetDenVn);

      if (isParkingServiceClient(loaiDichVu)) {
        const veh = vehs.find(v => v.trangThaiXe !== 'DA_HUY' && ((c && normCard(v.soTheXe) === c) || (uP && uniquePlateClient(v.bienSoXe) === uP) || (!c && !uP && mLow && v.mssv && v.mssv.toLowerCase() === mLow)));
        const curPaidVn = veh ? (veh.thuDenNgay || '') : '';
        const curPaidTs = vnDateToTs(curPaidVn);
        if (curPaidTs !== null && (targetTs === null || targetTs <= curPaidTs)) {
          return `Bạn đã đạt hạn tối đa trong học kỳ nên không thể tạo phiếu thu mới (Hạn hiện tại: ${curPaidVn}).`;
        }
        const vCard = c || (veh ? normCard(veh.soTheXe) : '');
        const pend = txs.find(t =>
          t.trangThai === 'CHO_THANH_TOAN' &&
          isParkingServiceClient(t.loaiDichVu) &&
          ((vCard && normCard(t.soTheXe) === vCard) || (uP && uniquePlateClient(t.bienSoXe) === uP))
        );
        if (pend) {
          const pendTs = vnDateToTs(pend.denNgay);
          if (pendTs === null || targetTs === null || targetTs <= pendTs) {
            return `Bạn đã đạt hạn tối đa trong học kỳ nên không thể tạo phiếu thu mới (Đang có phiếu chờ thanh toán ${pend.maGD}${pend.denNgay ? ' đến hạn ' + pend.denNgay : ''}).`;
          }
        }
      } else if (loaiDichVu === 'SAC_DIEN') {
        const veh = vehs.find(v => v.trangThaiXe !== 'DA_HUY' && ((c && normCard(v.soTheXe) === c) || (uP && uniquePlateClient(v.bienSoXe) === uP) || (mLow && v.mssv && v.mssv.toLowerCase() === mLow)));
        const curSacVn = veh ? (veh.sacDenNgay || '') : '';
        const curSacTs = vnDateToTs(curSacVn);
        if (curSacTs !== null && (targetTs === null || targetTs <= curSacTs)) {
          return `Bạn đã đạt hạn tối đa trong học kỳ nên không thể tạo phiếu thu mới (Hạn sạc hiện tại: ${curSacVn}).`;
        }
        const vCard = c || (veh ? normCard(veh.soTheXe) : '');
        const pendSac = txs.find(t => t.trangThai === 'CHO_THANH_TOAN' && t.loaiDichVu === 'SAC_DIEN' && vCard && normCard(t.soTheXe) === vCard);
        if (pendSac) {
          const pendSacTs = vnDateToTs(pendSac.denNgay);
          if (pendSacTs === null || targetTs === null || targetTs <= pendSacTs) {
            return `Bạn đã đạt hạn tối đa trong học kỳ nên không thể tạo phiếu thu mới (Đang có phiếu sạc chờ thanh toán ${pendSac.maGD}).`;
          }
        }
      } else if (loaiDichVu === 'TU_LANH') {
        const sv = students.find(s => mLow && s.mssv && s.mssv.toLowerCase() === mLow);
        const curFridgeVn = sv ? (sv.hanTuLanh || '') : '';
        const curFridgeTs = vnDateToTs(curFridgeVn);
        if (curFridgeTs !== null && (targetTs === null || targetTs <= curFridgeTs)) {
          return `Bạn đã đạt hạn tối đa trong học kỳ nên không thể tạo phiếu thu mới (Hạn tủ lạnh hiện tại: ${curFridgeVn}).`;
        }
      }
      return '';
    }

    function normCard(s) {
      const raw = String(s || '').trim().toUpperCase().replace(/\s+/g, '');
      if (!raw) return '';
      const m = raw.match(/^([A-Z]+)(\d{1,3})$/);
      if (m) return m[1] + String(parseInt(m[2], 10)).padStart(3, '0');
      return raw;
    }

    function normRoom(s) {
      return String(s || '').trim().toUpperCase().replace(/\s+/g, '');
    }

    function canonVehCat(code) {
      if (code === 'XE_NOI_TRU_NAM') return 'XE_NOI_TRU_T';
      if (code === 'XE_NOI_TRU_NU') return 'XE_NOI_TRU_S';
      if (code === 'XE_NGOAI') return 'XE_NGOAI_1';
      return code;
    }

    function getRoomCardInfo(phong) {
      const ph = normRoom(phong);
      const defLetter = (STATE.settings && STATE.settings.PHONG_MAC_DINH_THE === 'S') ? 'S' : 'T';
      if (!ph) return { letter: defLetter, configured: false };
      const hit = (STATE.rooms || []).find(r => normRoom(r.phong) === ph);
      if (hit) return { letter: hit.kyHieuThe === 'S' ? 'S' : 'T', configured: true, ghiChu: hit.ghiChu };
      return { letter: defLetter, configured: false };
    }

    function getRoomCardCategory(phong) {
      const info = getRoomCardInfo(phong);
      return info.letter === 'S' ? 'XE_NOI_TRU_S' : 'XE_NOI_TRU_T';
    }

    function getCardRangeRuleClient(phanLoaiXe, customSettings) {
      const st = customSettings || STATE.settings || {};
      const cat = canonVehCat(phanLoaiXe);
      if (cat === 'XE_KHACH_AV') {
        return {
          prefix: (st.THE_AV_TIEN_TO || 'AV').toUpperCase(),
          min: Number(st.THE_AV_TU) || 1,
          max: Number(st.THE_AV_DEN) || 999,
          label: 'Xe khách học Tiếng Anh (AV)'
        };
      }
      if (cat === 'XE_KHACH_TA') {
        return {
          prefix: (st.THE_TA_TIEN_TO || 'TA').toUpperCase(),
          min: Number(st.THE_TA_TU) || 1,
          max: Number(st.THE_TA_DEN) || 999,
          label: 'Xe khách học Tiếng Anh (TA)'
        };
      }
      if (cat === 'XE_NOI_TRU_S') {
        return {
          prefix: (st.THE_NU_TIEN_TO || 'S').toUpperCase(),
          min: Number(st.THE_NU_TU) || 1,
          max: Number(st.THE_NU_DEN) || 999,
          label: 'Chữ S - Bãi sau'
        };
      }
      if (['XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4', 'XE_NGOAI'].includes(cat)) {
        return {
          prefix: (st.THE_NGOAI_TIEN_TO || 'T').toUpperCase(),
          min: Number(st.THE_NGOAI_TU) || 401,
          max: Number(st.THE_NGOAI_DEN) || 599,
          label: 'Xe ngoài (Loại 1, 2, 3, 4 - Sacombank)'
        };
      }
      return {
        prefix: (st.THE_NAM_TIEN_TO || 'T').toUpperCase(),
        min: Number(st.THE_NAM_TU) || 1,
        max: Number(st.THE_NAM_DEN) || 399,
        label: 'Chữ T - Bãi trước'
      };
    }

    function formatRangeText(phanLoaiXe) {
      const r = getCardRangeRuleClient(phanLoaiXe);
      return `${r.prefix}${String(r.min).padStart(3, '0')} – ${r.prefix}${String(r.max).padStart(3, '0')}`;
    }

    function validateCardClient(phanLoaiXe, soTheXe, customSettings) {
      const r = getCardRangeRuleClient(phanLoaiXe, customSettings);
      const code = normCard(soTheXe);
      const escP = r.prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const m = code.match(new RegExp('^' + escP + '(\\d+)$', 'i'));
      const rStr = `${r.prefix}${String(r.min).padStart(3, '0')} - ${r.prefix}${String(r.max).padStart(3, '0')}`;
      if (!m) return `Số thẻ "${code}" không đúng định dạng của ${r.label} (${rStr}).`;
      const n = parseInt(m[1], 10);
      if (n < r.min || n > r.max) return `Số thẻ "${code}" vượt ngoài dải ${rStr} của ${r.label}.`;
      return '';
    }

    function computeNextCardCodeClient(phanLoaiXe, customVehicles, customSettings) {
      const r = getCardRangeRuleClient(phanLoaiXe, customSettings);
      const vehs = customVehicles || STATE.vehicles || [];
      const escP = r.prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp('^' + escP + '(\\d+)$', 'i');
      const used = {};
      vehs.forEach(v => {
        if (v.trangThaiXe === 'DA_HUY' || v.trangThaiXe === 'NGUNG_GUI') return;
        const m = String(v.soTheXe || '').match(regex);
        if (m) {
          const n = parseInt(m[1], 10);
          if (n >= r.min && n <= r.max) used[n] = true;
        }
      });
      for (let num = r.min; num <= r.max; num++) {
        if (!used[num]) return r.prefix + String(num).padStart(3, '0');
      }
      return '';
    }

    function getDefaultPriceForType(code) {
      const st = STATE.settings || {};
      const c = canonVehCat(code);
      if (isFreeGuestType(c)) return 0;
      if (c === 'XE_NOI_TRU' || c === 'XE_NOI_TRU_T' || c === 'XE_NOI_TRU_S') return Number(st.GIA_XE_NOI_TRU || 90000);
      if (c === 'SAC_DIEN') return Number(st.GIA_SAC_DIEN || 100000);
      if (c === 'XE_NGOAI_1') return Number(st.GIA_XE_NGOAI_1 || st.GIA_XE_NGOAI || 150000);
      if (c === 'XE_NGOAI_2') return Number(st.GIA_XE_NGOAI_2 || 200000);
      if (c === 'XE_NGOAI_3') return Number(st.GIA_XE_NGOAI_3 || 250000);
      if (c === 'XE_NGOAI_4') return Number(st.GIA_XE_NGOAI_4 || 200000);
      return Number(st['GIA_' + c] || 0);
    }

    function cardTagHtml(code, isCancelled = false) {
      if (!code) return '-';
      const c = normCard(code);
      let cls = 'card-code-tag';
      if (isCancelled) cls += ' tag-cancelled';
      else if (/^(AV|TA)\d+$/i.test(c)) cls += ' tag-av';
      else if (/^S\d+$/i.test(c)) cls += ' tag-s';
      else {
        const m = c.match(/^T(\d+)$/i);
        if (m && parseInt(m[1], 10) >= 401) cls += ' tag-ext';
      }
      return `<span class="${cls}">${esc(c)}</span>`;
    }

    function vehicleZoneBadgeHtml(phanLoaiXe) {
      const c = canonVehCat(phanLoaiXe);
      if (c === 'XE_KHACH_AV') return '<span class="badge badge-av">Xe khách Tiếng Anh (AV)</span>';
      if (c === 'XE_KHACH_TA') return '<span class="badge badge-av">Xe khách Tiếng Anh (TA)</span>';
      if (c === 'XE_NOI_TRU_S') return '<span class="badge badge-nu">Nội trú - Thẻ S (Bãi sau)</span>';
      if (c === 'XE_NOI_TRU_T') return '<span class="badge badge-nam">Nội trú - Thẻ T (Bãi trước)</span>';
      if (c === 'XE_NGOAI_4') return '<span class="badge badge-ngoai" style="background:#e0f2fe;color:#0369a1;border:1px solid #7dd3fc;">🏦 Xe ngoài - Loại 4 (Sacombank)</span>';
      if (c === 'XE_NGOAI_2') return '<span class="badge badge-ngoai">Xe ngoài - Loại 2</span>';
      if (c === 'XE_NGOAI_3') return '<span class="badge badge-ngoai">Xe ngoài - Loại 3</span>';
      if (c === 'XE_NGOAI_1') return '<span class="badge badge-ngoai">Xe ngoài - Loại 1</span>';
      return `<span class="badge badge-service">${esc(phanLoaiXe)}</span>`;
    }

    function lookupStudentEmailByMssv(mssv) {
      if (!mssv) return '';
      const hit = (STATE.students || []).find(s => s.mssv.toLowerCase() === String(mssv).toLowerCase());
      return hit ? (hit.email || '') : '';
    }

    /* ================= ĐĂNG NHẬP ================= */
    function switchLoginMode(mode) {
      document.getElementById('tabModePass').classList.toggle('active', mode === 'pass');
      document.getElementById('tabModeOtp').classList.toggle('active', mode === 'otp');
      document.getElementById('passGroup').classList.toggle('hidden', mode !== 'pass');
      document.getElementById('otpGroup').classList.toggle('hidden', mode !== 'otp');
    }

    async function doLoginPassword() {
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPass').value.trim();
      if (!email || !password) return showToast('Vui lòng nhập Email và Mật khẩu.');
      const res = await apiCall('loginPassword', { email, password });
      if (!res.ok) return showToast(res.message);
      STATE.token = res.token;
      safeStorageSet(TOKEN_KEY, res.token);
      await refreshAllData();
    }

    async function doRequestOtp() {
      const email = document.getElementById('loginEmail').value.trim();
      if (!email) return showToast('Nhập Email để nhận mã OTP.');
      const res = await apiCall('requestOtp', { email });
      showToast(res.message);
    }

    async function doVerifyOtp() {
      const email = document.getElementById('loginEmail').value.trim();
      const otp = document.getElementById('loginOtp').value.trim();
      const res = await apiCall('verifyOtp', { email, otp });
      if (!res.ok) return showToast(res.message);
      STATE.token = res.token;
      safeStorageSet(TOKEN_KEY, res.token);
      await refreshAllData();
    }

    function logout() {
      STATE.token = '';
      safeStorageRemove(TOKEN_KEY);
      document.getElementById('mainApp').classList.add('hidden');
      document.getElementById('loginScreen').classList.remove('hidden');
    }

    async function refreshAllData(silent = false) {
      if (!silent) showToast('Đang đồng bộ DataSinhVien, DataXe (2 Bãi + Xe ngoài + Xe điện)...');
      try {
        const res = await apiCall('getInitialData');
        if (!res.ok) {
          logout();
          if (!silent) showToast(res.message);
          return;
        }
        STATE.todayStr = res.todayStr;
        STATE.user = res.user;
        STATE.settings = res.settings || {};
        STATE.rooms = res.rooms || [];
        STATE.students = res.students || [];
        STATE.vehicles = res.vehicles || [];
        STATE.transactions = res.transactions || [];
        STATE.paymentHistory = res.paymentHistory || [];
        STATE.webAppUrl = res.webAppUrl || '';
        STATE.webhookUrl = res.webhookUrl || '';
        STATE.bankOpenApiMeta = res.bankOpenApiMeta || {};
        STATE.users = res.users || [];
        STATE.mailQuota = res.mailQuota || 0;
        STATE.syncReport = res.syncReport || null;
        STATE.oldVehSyncReport = res.oldVehSyncReport || null;
        STATE.dataSvPreview = res.dataSvPreview || [];
        STATE.dsXeCuPreview = res.dsXeCuPreview || [];

        document.getElementById('loginScreen').classList.add('hidden');
        document.getElementById('mainApp').classList.remove('hidden');

        applyRoleUI();
        rebuildDatalists();
        populateSettingsForm();
        onServiceTypeChange();
        renderTransactions();
        renderPaymentHistory();
        renderZoneCapacityStats();
        renderVehicles();
        renderStudents();
        renderRoomsTab();
        renderDataSvSyncBanner();
        renderDsXeCuSyncBanner();
        renderReportStats();
        renderUsers();
        initBatchDefaultsIfEmpty();
        if (!silent) showToast('Đã đồng bộ dữ liệu hệ thống.');
      } catch (err) {
        showToast('Lỗi kết nối: ' + (err.message || err));
      }
    }

    function applyRoleUI() {
      const role = STATE.user.vaiTro;
      document.getElementById('uiUserName').textContent = STATE.user.hoTen;
      document.getElementById('uiUserEmail').textContent = STATE.user.email;
      document.getElementById('uiUserRole').textContent = ROLE_NAMES[role] || role;
      document.getElementById('uiMailQuota').textContent = STATE.mailQuota;
      document.getElementById('uiTodayStr').textContent = STATE.todayStr;

      const isLimitedStaff = role === 'nhan_vien' || role === 'nguoi_thanh_toan';
      const isAdmin = role === 'admin';
      const isKeToan = role === 'ke_toan';
      const canPay = canCurrentUserConfirmPayment();

      document.getElementById('navRooms').classList.toggle('hidden', isLimitedStaff);
      document.getElementById('navReport').classList.toggle('hidden', role === 'nhan_vien');
      document.getElementById('navSettings').classList.toggle('hidden', !(isAdmin || isKeToan));
      document.getElementById('navUsers').classList.toggle('hidden', !isAdmin);

      document.getElementById('btnAddVehicle').classList.toggle('hidden', isLimitedStaff);
      document.getElementById('btnSendReminders').classList.toggle('hidden', isLimitedStaff);
      document.getElementById('btnAddStudent').classList.toggle('hidden', isLimitedStaff);
      document.getElementById('btnInstallSyncTrigger').classList.toggle('hidden', isLimitedStaff);
      document.getElementById('btnRestoreDeletedSv').classList.toggle('hidden', !(isAdmin || isKeToan));
      document.getElementById('btnExportTx').classList.toggle('hidden', role === 'nhan_vien');

      const btnPayBatch = document.getElementById('btnBatchConfirmPay');
      if (btnPayBatch) btnPayBatch.classList.toggle('hidden', !canPay);
      const btnMailPayBatch = document.getElementById('btnBatchSendPayMail');
      if (btnMailPayBatch) btnMailPayBatch.classList.toggle('hidden', !isAdmin);
    }

    function rebuildDatalists() {
      document.getElementById('dlStudents').innerHTML = STATE.students.map(s => {
        const rInfo = getRoomCardInfo(s.phong);
        return `<option value="${esc(s.mssv)}">${esc(s.hoTen)} - Phòng ${esc(s.phong)} (Thẻ chữ ${rInfo.letter})</option>`;
      }).join('');
      const dlR = document.getElementById('dlRooms');
      if (dlR) {
        dlR.innerHTML = (STATE.rooms || []).map(r =>
          `<option value="${esc(r.phong)}">Chữ bắt đầu thẻ xe: ${esc(r.kyHieuThe)} ${r.ghiChu ? '• ' + esc(r.ghiChu) : ''}</option>`
        ).join('');
      }
      const activeVehList = (STATE.vehicles || []).filter(v => v.trangThaiXe !== 'DA_HUY');
      document.getElementById('dlVehiclesCard').innerHTML = activeVehList.map(v =>
        `<option value="${esc(v.soTheXe)}">${isFreeGuestType(v.phanLoaiXe) ? '[Miễn phí AV/TA] ' : (v.laXeDien ? '⚡ Xe điện • ' : '')}Biển số: ${esc(v.bienSoXe)} - ${esc(v.hoTen)} (${esc(v.phong)})</option>`
      ).join('');
      document.getElementById('dlVehiclesPlate').innerHTML = activeVehList.map(v =>
        `<option value="${esc(v.bienSoXe)}">Thẻ ${esc(v.soTheXe)} - ${esc(v.hoTen)} - ${v.thuDenNgay === 'KHONG_HET_HAN' ? 'Không hết hạn' : ('Hạn gửi: ' + esc(v.thuDenNgay || 'Chưa đóng'))}</option>`
      ).join('');
    }

    function switchTab(tabId) {
      document.querySelectorAll('.tab-pane').forEach(el => el.classList.add('hidden'));
      document.getElementById(tabId).classList.remove('hidden');
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabId));
    }

    /* ================= CHẾ ĐỘ THU: TỪNG THÁNG / NHIỀU THÁNG / HỌC KỲ / LƯỢT ================= */
    function getActiveParkingCategoryInTx() {
      const loai = document.getElementById('txLoai').value;
      if (loai === 'XE_NOI_TRU') return document.getElementById('txBaiNoiTru').value;
      if (['XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(loai)) return loai;
      return '';
    }

    function onServiceTypeChange() {
      const loai = document.getElementById('txLoai').value;
      const isNoiTru = loai === 'XE_NOI_TRU';
      const isNgoai = ['XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(loai);
      const isCharging = loai === 'SAC_DIEN';
      const isMonthlyVehicleOrEv = isNoiTru || isNgoai || isCharging;
      const isAnyVehicle = isMonthlyVehicleOrEv || loai === 'XE_LUOT';

      document.getElementById('grpBaiNoiTru').classList.toggle('hidden', !isNoiTru);
      document.getElementById('grpSoTheXe').classList.toggle('hidden', !isMonthlyVehicleOrEv);
      document.getElementById('grpBienSo').classList.toggle('hidden', !isAnyVehicle);
      document.getElementById('btnAutoCardTx').classList.toggle('hidden', isCharging);

      // Hộp thu kèm sạc xe điện chỉ hiện khi đang lập phiếu gửi xe nội trú
      document.getElementById('evAddonWrap').classList.toggle('hidden', !isNoiTru);
      if (!isNoiTru) {
        document.getElementById('chkThuKemSac').checked = false;
        document.getElementById('evAddonFields').classList.add('hidden');
      }

      const defaultPrice = getDefaultPriceForType(isNoiTru ? document.getElementById('txBaiNoiTru').value : loai);
      document.getElementById('txDonGia').value = defaultPrice;
      document.getElementById('txDonGiaSac').value = getDefaultPriceForType('SAC_DIEN');

      if (isNoiTru) {
        const zone = document.getElementById('txBaiNoiTru').value;
        document.getElementById('lblSoTheXe').textContent = `Số thẻ xe (${formatRangeText(zone)}) *`;
      } else if (isNgoai) {
        document.getElementById('lblSoTheXe').textContent = `Số thẻ xe ngoài (${formatRangeText(loai)}) *`;
      } else if (isCharging) {
        document.getElementById('lblSoTheXe').textContent = 'Số thẻ xe điện (T001–T399 / S001–S999) *';
      }
      document.getElementById('lblBienSo').textContent = isCharging ? 'Biển số / Mã xe điện' : 'Biển số xe *';

      document.getElementById('quickPriceHint').textContent =
        'Đơn giá chuẩn: ' + defaultPrice.toLocaleString('vi-VN') + ' VNĐ' +
        (isCharging ? '/tháng (Sạc xe điện)' : (isNoiTru || isNgoai || loai === 'TU_LANH' ? '/tháng' : ''));

      const isPeriod = isNoiTru || isNgoai || isCharging || loai === 'TU_LANH';
      document.querySelectorAll('.mode-pill').forEach(btn => {
        const m = btn.dataset.mode;
        btn.classList.toggle('hidden', isPeriod ? (m === 'LE') : (m !== 'LE'));
      });

      if (isCharging) {
        // Sạc điện mặc định thu theo tháng
        setBillingMode('MOT_THANG');
      } else if (isPeriod) {
        if (STATE.billingMode === 'LE') STATE.billingMode = 'MOT_THANG';
        setBillingMode(STATE.billingMode);
      } else {
        setBillingMode('LE');
      }

      // Tự động gợi ý mã thẻ nếu đang thêm mới xe ngoài mà ô số thẻ chưa thuộc dải T401-T599
      if (isNgoai) {
        const curCard = normCard(document.getElementById('txSoTheXe').value);
        const existingVeh = curCard ? STATE.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && normCard(v.soTheXe) === curCard) : null;
        if (!existingVeh && (!curCard || validateCardClient(loai, curCard))) {
          suggestNextCardInTx();
        }
      }

      refreshInlineEntityLookup();
    }

    function onNoiTruZoneChange() {
      const zone = document.getElementById('txBaiNoiTru').value;
      document.getElementById('lblSoTheXe').textContent = `Số thẻ xe (${formatRangeText(zone)}) *`;
      const curCard = normCard(document.getElementById('txSoTheXe').value);
      const existingVeh = curCard ? STATE.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && normCard(v.soTheXe) === curCard) : null;
      if (!existingVeh && (!curCard || validateCardClient(zone, curCard))) {
        suggestNextCardInTx();
      }
      refreshInlineEntityLookup();
    }

    function suggestNextCardInTx() {
      const cat = getActiveParkingCategoryInTx();
      if (!cat) return;
      const nextCode = computeNextCardCodeClient(cat);
      if (!nextCode) {
        showToast('Dải thẻ ' + formatRangeText(cat) + ' đã đầy!');
        return;
      }
      document.getElementById('txSoTheXe').value = nextCode;
      refreshInlineEntityLookup();
    }

    function setBillingMode(mode) {
      STATE.billingMode = mode;
      document.querySelectorAll('.mode-pill').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));

      const isPeriod = mode !== 'LE';
      document.getElementById('grpTuNgay').classList.toggle('hidden', !isPeriod);
      document.getElementById('grpDenNgay').classList.toggle('hidden', !isPeriod);
      document.getElementById('grpHocKy').classList.toggle('hidden', mode !== 'HOC_KY');

      const slInput = document.getElementById('txSoLuong');
      const lblSl = document.getElementById('lblSoLuong');

      if (mode === 'MOT_THANG') {
        lblSl.textContent = 'Số tháng (Cố định 1 tháng)';
        slInput.value = 1;
        slInput.readOnly = true;
        if (!document.getElementById('txTuNgay').value) document.getElementById('txTuNgay').value = todayIso();
        recalcEndDateFromMonths();
      } else if (mode === 'NHIEU_THANG') {
        lblSl.textContent = 'Số tháng muốn đóng gộp *';
        if (Number(slInput.value) < 2) slInput.value = 3;
        slInput.readOnly = false;
        if (!document.getElementById('txTuNgay').value) document.getElementById('txTuNgay').value = todayIso();
        recalcEndDateFromMonths();
      } else if (mode === 'HOC_KY') {
        lblSl.textContent = 'Số tháng quy đổi của Học kỳ';
        slInput.readOnly = false;
        applySemesterPreset();
      } else {
        lblSl.textContent = 'Số lượng (Hồ sơ / Lượt giặt / Lượt xe)';
        slInput.value = 1;
        slInput.readOnly = false;
        document.getElementById('txTuNgay').value = '';
        document.getElementById('txDenNgay').value = '';
        document.getElementById('txKyMoTa').value = 'Thu theo lượt / hồ sơ';
      }
      calcTxTotal();
    }

    function applySemesterPreset() {
      const hk = document.getElementById('txHocKySelect').value;
      if (hk === 'CUSTOM') {
        updateKyMoTaText();
        return;
      }
      const ten = STATE.settings[hk + '_TEN'] || hk;
      const tu = vnToIso(STATE.settings[hk + '_TU_NGAY']);
      const den = vnToIso(STATE.settings[hk + '_DEN_NGAY']);
      const thang = Number(STATE.settings[hk + '_SO_THANG'] || 5);

      if (tu) document.getElementById('txTuNgay').value = tu;
      if (den) document.getElementById('txDenNgay').value = den;
      document.getElementById('txSoLuong').value = thang;
      document.getElementById('txKyMoTa').value = `${ten} (${isoToVn(tu)} - ${isoToVn(den)})`;
      calcTxTotal();
    }

    function onStartDateChange() {
      if (STATE.billingMode === 'MOT_THANG' || STATE.billingMode === 'NHIEU_THANG') {
        recalcEndDateFromMonths();
      } else {
        updateKyMoTaText();
      }
    }

    function onMonthsOrQtyChange() {
      if (STATE.billingMode === 'MOT_THANG' || STATE.billingMode === 'NHIEU_THANG') {
        recalcEndDateFromMonths();
      } else if (STATE.billingMode === 'HOC_KY') {
        updateKyMoTaText();
      }
      calcTxTotal();
    }

    function recalcEndDateFromMonths() {
      const startIso = document.getElementById('txTuNgay').value || todayIso();
      document.getElementById('txTuNgay').value = startIso;
      const months = Math.max(1, Number(document.getElementById('txSoLuong').value) || 1);
      const endIso = addMonthsInclusiveIso(startIso, months);
      document.getElementById('txDenNgay').value = endIso;
      updateKyMoTaText();
      calcTxTotal();
    }

    function updateKyMoTaText() {
      const mode = STATE.billingMode;
      const loai = document.getElementById('txLoai').value;
      const prefix = loai === 'SAC_DIEN' ? 'Sạc điện ' : '';
      const tuVn = isoToVn(document.getElementById('txTuNgay').value);
      const denVn = isoToVn(document.getElementById('txDenNgay').value);
      const sl = document.getElementById('txSoLuong').value;

      if (mode === 'MOT_THANG') {
        document.getElementById('txKyMoTa').value = `${prefix}1 tháng (${tuVn} - ${denVn})`;
      } else if (mode === 'NHIEU_THANG') {
        document.getElementById('txKyMoTa').value = `${prefix}${sl} tháng (${tuVn} - ${denVn})`;
      } else if (mode === 'HOC_KY') {
        const hk = document.getElementById('txHocKySelect').value;
        const ten = hk === 'CUSTOM' ? 'Theo học kỳ' : (STATE.settings[hk + '_TEN'] || 'Học kỳ');
        document.getElementById('txKyMoTa').value = `${prefix}${ten} (${tuVn} - ${denVn})`;
      }
    }

    function onToggleBundledCharging() {
      const checked = document.getElementById('chkThuKemSac').checked;
      document.getElementById('evAddonFields').classList.toggle('hidden', !checked);
      if (checked) {
        if (!document.getElementById('txSacTuNgay').value) {
          document.getElementById('txSacTuNgay').value = todayIso();
        }
        if (!document.getElementById('txDonGiaSac').value || Number(document.getElementById('txDonGiaSac').value) <= 0) {
          document.getElementById('txDonGiaSac').value = getDefaultPriceForType('SAC_DIEN');
        }
        recalcBundledChargingDates();
      }
      calcTxTotal();
    }

    function recalcBundledChargingDates() {
      const startIso = document.getElementById('txSacTuNgay').value || todayIso();
      document.getElementById('txSacTuNgay').value = startIso;
      const months = Math.max(1, Number(document.getElementById('txSoThangSac').value) || 1);
      document.getElementById('txSacDenNgay').value = addMonthsInclusiveIso(startIso, months);
      calcTxTotal();
    }

    function calcTxTotal() {
      const sl = parseMonthQtyClient(document.getElementById('txSoLuong').value, 1);
      const dg = Math.max(0, Number(document.getElementById('txDonGia').value) || 0);
      let total = Math.round(sl * dg);

      const bundledSac = !document.getElementById('evAddonWrap').classList.contains('hidden') && document.getElementById('chkThuKemSac').checked;
      if (bundledSac) {
        const slSac = parseMonthQtyClient(document.getElementById('txSoThangSac').value, 1);
        const dgSac = Math.max(0, Number(document.getElementById('txDonGiaSac').value) || 0);
        total += Math.round(slSac * dgSac);
        document.getElementById('txThanhTien').value = `${total.toLocaleString('vi-VN')} đ (Xe + Sạc điện)`;
      } else {
        document.getElementById('txThanhTien').value = total.toLocaleString('vi-VN') + ' đ';
      }
    }

    /* ================= TRA CỨU ĐỒNG BỘ 2 CHIỀU & TỰ ĐỘNG PHÂN BÃI T/S ================= */
    function applyMatchedVehicleToForm(veh, sourceField) {
      if (!veh) return;
      const curLoai = document.getElementById('txLoai').value;

      if (curLoai === 'SAC_DIEN') {
        // Giữ nguyên dịch vụ Sạc xe điện, nạp thông tin xe và hạn sạc điện
        if (sourceField !== 'CARD') document.getElementById('txSoTheXe').value = veh.soTheXe;
        if (sourceField !== 'PLATE') document.getElementById('txBienSo').value = veh.bienSoXe;
        if (sourceField !== 'MSSV') document.getElementById('txMssv').value = veh.mssv;
        document.getElementById('txHoTen').value = veh.hoTen;
        document.getElementById('txPhong').value = veh.phong;
        document.getElementById('txEmail').value = lookupStudentEmailByMssv(veh.mssv);
        document.getElementById('txDonGia').value = veh.mucPhiSacThang || getDefaultPriceForType('SAC_DIEN');
        const nextSacIso = veh.sacDenNgay ? nextDayAfterVn(veh.sacDenNgay) : todayIso();
        if (STATE.billingMode === 'MOT_THANG' || STATE.billingMode === 'NHIEU_THANG') {
          document.getElementById('txTuNgay').value = nextSacIso;
          recalcEndDateFromMonths();
        }
      } else {
        const vCat = canonVehCat(veh.phanLoaiXe);
        if (vCat === 'XE_NOI_TRU_T' || vCat === 'XE_NOI_TRU_S') {
          document.getElementById('txLoai').value = 'XE_NOI_TRU';
          document.getElementById('grpBaiNoiTru').classList.remove('hidden');
          document.getElementById('evAddonWrap').classList.remove('hidden');
          document.getElementById('txBaiNoiTru').value = vCat;
          document.getElementById('lblSoTheXe').textContent = `Số thẻ xe (${formatRangeText(vCat)}) *`;
        } else if (['XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(canonVehCat(veh.phanLoaiXe))) {
          document.getElementById('txLoai').value = veh.phanLoaiXe;
          document.getElementById('grpBaiNoiTru').classList.add('hidden');
          document.getElementById('evAddonWrap').classList.add('hidden');
          document.getElementById('lblSoTheXe').textContent = `Số thẻ xe ngoài (${formatRangeText(veh.phanLoaiXe)}) *`;
        }

        if (sourceField !== 'CARD') document.getElementById('txSoTheXe').value = veh.soTheXe;
        if (sourceField !== 'PLATE') document.getElementById('txBienSo').value = veh.bienSoXe;
        if (sourceField !== 'MSSV') document.getElementById('txMssv').value = veh.mssv;
        document.getElementById('txHoTen').value = veh.hoTen;
        document.getElementById('txPhong').value = veh.phong;
        document.getElementById('txEmail').value = lookupStudentEmailByMssv(veh.mssv);
        document.getElementById('txDonGia').value = veh.mucPhiThang || getDefaultPriceForType(veh.phanLoaiXe);

        if (veh.thuDenNgay && (STATE.billingMode === 'MOT_THANG' || STATE.billingMode === 'NHIEU_THANG')) {
          document.getElementById('txTuNgay').value = nextDayAfterVn(veh.thuDenNgay);
          recalcEndDateFromMonths();
        }

        // Cập nhật thông tin ngày sạc tiếp theo nếu là xe điện
        if (veh.laXeDien) {
          document.getElementById('txDonGiaSac').value = veh.mucPhiSacThang || getDefaultPriceForType('SAC_DIEN');
          document.getElementById('txSacTuNgay').value = veh.sacDenNgay ? nextDayAfterVn(veh.sacDenNgay) : todayIso();
          recalcBundledChargingDates();
        }
      }
      calcTxTotal();
    }

    function onCardCodeInput() {
      const rawVal = document.getElementById('txSoTheXe').value;
      const cNorm = normCard(rawVal);
      if (cNorm) {
        const veh = STATE.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && normCard(v.soTheXe) === cNorm);
        if (veh) {
          applyMatchedVehicleToForm(veh, 'CARD');
        } else {
          // Nhận diện tự động bãi theo ký hiệu thẻ đang gõ (S -> Bãi sau Nữ, T001-T399 -> Bãi trước Nam, T401-T599 -> Xe ngoài)
          const loai = document.getElementById('txLoai').value;
          if (/^S\d+$/i.test(cNorm) && loai === 'XE_NOI_TRU') {
            document.getElementById('txBaiNoiTru').value = 'XE_NOI_TRU_S';
            document.getElementById('lblSoTheXe').textContent = `Số thẻ xe (${formatRangeText('XE_NOI_TRU_S')}) *`;
          } else {
            const mT = cNorm.match(/^T(\d+)$/i);
            if (mT) {
              const num = parseInt(mT[1], 10);
              if (num >= 1 && num <= 399 && loai === 'XE_NOI_TRU') {
                document.getElementById('txBaiNoiTru').value = 'XE_NOI_TRU_T';
                document.getElementById('lblSoTheXe').textContent = `Số thẻ xe (${formatRangeText('XE_NOI_TRU_T')}) *`;
              } else if (num >= 401 && num <= 599 && loai === 'XE_NOI_TRU') {
                document.getElementById('txLoai').value = 'XE_NGOAI_1';
                onServiceTypeChange();
                document.getElementById('txSoTheXe').value = rawVal;
              }
            }
          }
        }
      }
      refreshInlineEntityLookup();
    }

    function onPlateInput() {
      const pKey = uniquePlateClient(document.getElementById('txBienSo').value);
      if (pKey) {
        const veh = STATE.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && uniquePlateClient(v.bienSoXe) === pKey);
        if (veh) applyMatchedVehicleToForm(veh, 'PLATE');
      }
      refreshInlineEntityLookup();
    }

    function onMssvInput() {
      const mssv = document.getElementById('txMssv').value.trim().toLowerCase();
      if (!mssv) {
        refreshInlineEntityLookup();
        return;
      }
      const sv = STATE.students.find(s => s.mssv.toLowerCase() === mssv);
      const svVeh = STATE.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && v.mssv && v.mssv.toLowerCase() === mssv);

      if (sv || svVeh) {
        const loai = document.getElementById('txLoai').value;
        if (svVeh && (loai === 'XE_NOI_TRU' || loai === 'SAC_DIEN' || ['XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(loai))) {
          applyMatchedVehicleToForm(svVeh, 'MSSV');
          // Bổ sung chéo thông tin Phòng / Họ tên / Email từ DataSinhVien nếu DataXe còn thiếu
          if (sv) {
            if (sv.hoTen && !document.getElementById('txHoTen').value) document.getElementById('txHoTen').value = sv.hoTen;
            if (sv.phong) document.getElementById('txPhong').value = sv.phong;
            if (sv.email) document.getElementById('txEmail').value = sv.email;
          }
        } else if (sv) {
          document.getElementById('txHoTen').value = sv.hoTen;
          document.getElementById('txPhong').value = sv.phong;
          document.getElementById('txEmail').value = sv.email;

          if (loai === 'XE_NOI_TRU') {
            const autoZone = getRoomCardCategory(sv.phong);
            document.getElementById('txBaiNoiTru').value = autoZone;
            document.getElementById('lblSoTheXe').textContent = `Số thẻ xe (${formatRangeText(autoZone)}) *`;
            document.getElementById('txBienSo').value = '';
            suggestNextCardInTx();
          } else if (loai === 'TU_LANH' && sv.hanTuLanh && (STATE.billingMode === 'MOT_THANG' || STATE.billingMode === 'NHIEU_THANG')) {
            document.getElementById('txTuNgay').value = nextDayAfterVn(sv.hanTuLanh);
            recalcEndDateFromMonths();
          }
        }
        calcTxTotal();
      }
      refreshInlineEntityLookup();
    }

    function onTxPhongInput() {
      const loai = document.getElementById('txLoai').value;
      if (loai !== 'XE_NOI_TRU') return;
      const phong = document.getElementById('txPhong').value;
      const curCard = normCard(document.getElementById('txSoTheXe').value);
      const existingVeh = curCard ? STATE.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && normCard(v.soTheXe) === curCard) : null;
      if (!existingVeh && normRoom(phong)) {
        const autoZone = getRoomCardCategory(phong);
        document.getElementById('txBaiNoiTru').value = autoZone;
        document.getElementById('lblSoTheXe').textContent = `Số thẻ xe (${formatRangeText(autoZone)}) *`;
        suggestNextCardInTx();
      }
      refreshInlineEntityLookup();
    }

    function refreshInlineEntityLookup() {
      const loai = document.getElementById('txLoai').value;
      const cardNorm = normCard(document.getElementById('txSoTheXe').value);
      const plateNorm = normPlate(document.getElementById('txBienSo').value);
      const mssv = document.getElementById('txMssv').value.trim().toLowerCase();

      const banner = document.getElementById('entityPaidBanner');
      const histBox = document.getElementById('inlineHistoryBox');
      banner.classList.add('hidden');
      histBox.classList.add('hidden');

      let matchedTxs = [];
      const isVehOrSac = ['XE_NOI_TRU', 'SAC_DIEN', 'XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(loai);

      if (isVehOrSac && (plateNorm || cardNorm)) {
        const veh = STATE.vehicles.find(v =>
          v.trangThaiXe !== 'DA_HUY' && (
            (cardNorm && normCard(v.soTheXe) === cardNorm) ||
            (plateNorm && normPlate(v.bienSoXe) === plateNorm)
          )
        );
        if (veh) {
          banner.classList.remove('hidden');
          const isFree = isFreeGuestType(veh.phanLoaiXe);
          const hanText = isFree ? 'Không hết hạn (Miễn phí 0đ)' : (veh.thuDenNgay || 'Chưa đóng');
          const evPart = veh.laXeDien
            ? ` • <span class="badge badge-ev">⚡ Xe điện</span> Sạc đến: <strong style="color:${veh.conHanSac ? 'var(--success)' : 'var(--danger)'}">${esc(veh.sacDenNgay || 'Chưa đóng sạc')}</strong>`
            : '';
          banner.innerHTML = `
            <div>
              Số thẻ: ${cardTagHtml(veh.soTheXe)} ${vehicleZoneBadgeHtml(veh.phanLoaiXe)} •
              Biển số: <strong>${esc(veh.bienSoXe)}</strong> (${esc(veh.hoTen)} - ${esc(veh.phong)}) •
              Hạn gửi xe: <strong style="color:${veh.conHan ? 'var(--success)' : 'var(--danger)'}">${esc(hanText)}</strong>
              ${evPart}
            </div>
            <span class="badge ${(isFree || (loai === 'SAC_DIEN' ? veh.conHanSac : veh.conHan)) ? 'badge-paid' : 'badge-unpaid'}">
              ${isFree ? 'Xe khách Tiếng Anh • Miễn phí' : (loai === 'SAC_DIEN'
                ? (veh.laXeDien && veh.conHanSac ? 'Còn hạn sạc điện' : 'Cần đóng phí sạc tháng')
                : (veh.conHan ? 'Còn hạn gửi xe' : 'Quá hạn / Cần thu tiếp'))}
            </span>
          `;
        }
        matchedTxs = STATE.transactions.filter(t =>
          (cardNorm && normCard(t.soTheXe) === cardNorm) ||
          (plateNorm && normPlate(t.bienSoXe) === plateNorm)
        );
      } else if (mssv) {
        const sv = STATE.students.find(s => s.mssv.toLowerCase() === mssv);
        if (sv) {
          banner.classList.remove('hidden');
          const rInfo = getRoomCardInfo(sv.phong);
          banner.innerHTML = `
            <div>
              Sinh viên: <strong>${esc(sv.hoTen)}</strong> •
              Phòng: <strong>${esc(sv.phong)}</strong> &rarr; Cấu hình thẻ xe: <span class="badge ${rInfo.letter === 'S' ? 'badge-nu' : 'badge-nam'}">Chữ ${rInfo.letter} (${rInfo.letter === 'S' ? 'S001–S999' : 'T001–T399'})</span>
              ${loai === 'TU_LANH' ? ` • Hạn tủ lạnh: <strong>${esc(sv.hanTuLanh || 'Chưa đóng')}</strong>` : ''}
            </div>
          `;
        }
        matchedTxs = STATE.transactions.filter(t => t.mssv.toLowerCase() === mssv);
      }

      if (matchedTxs.length > 0) {
        histBox.classList.remove('hidden');
        document.getElementById('inlineHistoryTitle').textContent = `Lịch sử phiếu thu gần đây (${matchedTxs.length} phiếu)`;
        document.getElementById('inlineHistoryBody').innerHTML = matchedTxs.slice(0, 8).map(t => {
          const isPending = t.trangThai === 'CHO_THANH_TOAN';
          return `
          <tr>
            <td><strong>${esc(t.maGD)}</strong></td>
            <td>${esc(t.ngayThu)}</td>
            <td><span class="badge ${t.loaiDichVu === 'SAC_DIEN' ? 'badge-ev' : 'badge-service'}">${esc(SERVICE_NAMES[t.loaiDichVu] || t.loaiDichVu)}</span></td>
            <td>${t.soTheXe ? cardTagHtml(t.soTheXe) + ' ' : ''}${esc(t.bienSoXe || '')}</td>
            <td><span class="badge badge-mode">${esc(MODE_SHORT[t.cheDoThu] || t.cheDoThu)}</span> ${esc(t.kyMoTa)}</td>
            <td>${esc(t.tuNgay || '-')}</td>
            <td><strong style="color:${isPending ? '#b45309' : 'var(--primary)'};">${esc(t.denNgay || '-')}</strong></td>
            <td>${isPending ? '<span class="badge badge-unpaid">⏳ Chờ TT</span>' : '<span class="badge badge-paid">✅ Đã TT</span>'}</td>
            <td style="font-weight:700;">${Number(t.thanhTien).toLocaleString('vi-VN')} đ</td>
          </tr>
        `;
        }).join('');
      }
    }

    function resetTxForm() {
      ['txSoTheXe', 'txBienSo', 'txMssv', 'txHoTen', 'txPhong', 'txEmail', 'txGhiChu'].forEach(id => {
        document.getElementById(id).value = '';
      });
      document.getElementById('chkThuKemSac').checked = false;
      document.getElementById('evAddonFields').classList.add('hidden');
      document.getElementById('txTuNgay').value = todayIso();
      onServiceTypeChange();
    }

    async function submitTransaction() {
      const rawLoai = document.getElementById('txLoai').value;
      const phanLoaiXe = rawLoai === 'XE_NOI_TRU' ? document.getElementById('txBaiNoiTru').value : rawLoai;
      const effectiveLoai = rawLoai === 'XE_NOI_TRU' ? phanLoaiXe : rawLoai;
      const hoTen = document.getElementById('txHoTen').value.trim();
      const mssv = document.getElementById('txMssv').value.trim();
      const soTheXe = normCard(document.getElementById('txSoTheXe').value);
      const bienSoXe = document.getElementById('txBienSo').value.trim();
      const denNgayVn = isoToVn(document.getElementById('txDenNgay').value);
      const isParking = ['XE_NOI_TRU', 'XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(rawLoai);

      if (rawLoai !== 'XE_LUOT' && !hoTen) return showToast('Vui lòng nhập Họ và tên người nộp.');
      if (isParking && !bienSoXe && !soTheXe && !mssv) return showToast('Vui lòng nhập Biển số xe (hoặc ghi KHÔNG).');
      if (rawLoai === 'SAC_DIEN' && !soTheXe && !bienSoXe && !mssv) {
        return showToast('Vui lòng nhập Số thẻ xe (VD: T001, S001), Biển số xe hoặc MSSV để thu tiền sạc điện.');
      }
      if (isParking && soTheXe) {
        const rangeErr = validateCardClient(phanLoaiXe, soTheXe);
        if (rangeErr) return showToast(rangeErr);
      }

      // Chặn lập phiếu khi Hạn mới <= Hạn cũ (không thể tăng hạn trong học kỳ)
      if (isParking || rawLoai === 'SAC_DIEN' || rawLoai === 'TU_LANH') {
        const maxErr = checkMaxExpiryErrorClient(effectiveLoai, soTheXe, bienSoXe, mssv, denNgayVn);
        if (maxErr) return showToast(maxErr);
      }

      const thuKemSacDien = rawLoai === 'XE_NOI_TRU' && document.getElementById('chkThuKemSac').checked;
      const sacDenVn = isoToVn(document.getElementById('txSacDenNgay').value);
      if (thuKemSacDien) {
        const sacErr = checkMaxExpiryErrorClient('SAC_DIEN', soTheXe, bienSoXe, mssv, sacDenVn || denNgayVn);
        if (sacErr) return showToast(sacErr);
      }

      const btn = document.getElementById('btnSubmitTx');
      btn.disabled = true;
      try {
        const res = await apiCall('createTransaction', {
          loaiDichVu: effectiveLoai,
          phanLoaiXe,
          cheDoThu: STATE.billingMode,
          kyMoTa: document.getElementById('txKyMoTa').value.trim(),
          tuNgay: isoToVn(document.getElementById('txTuNgay').value),
          denNgay: denNgayVn,
          mssv,
          hoTen,
          phong: document.getElementById('txPhong').value.trim(),
          email: document.getElementById('txEmail').value.trim(),
          soTheXe,
          bienSoXe: bienSoXe || 'KHÔNG',
          soLuong: document.getElementById('txSoLuong').value,
          donGia: document.getElementById('txDonGia').value,
          phuongThuc: document.getElementById('txPhuongThuc').value,
          ghiChu: document.getElementById('txGhiChu').value.trim(),
          thuKemSacDien,
          soThangSac: document.getElementById('txSoThangSac').value,
          donGiaSac: document.getElementById('txDonGiaSac').value,
          sacTuNgay: isoToVn(document.getElementById('txSacTuNgay').value),
          sacDenNgay: sacDenVn
        });
        showToast(res.message);
        if (res.ok) {
          STATE.transactions = res.transactions;
          STATE.vehicles = res.vehicles;
          STATE.students = res.students;
          rebuildDatalists();
          refreshInlineEntityLookup();
          renderTransactions();
          renderZoneCapacityStats();
          renderVehicles();
          renderStudents();
          renderReportStats();
        }
      } catch (err) {
        showToast('Lỗi lập phiếu: ' + (err.message || err));
      } finally {
        btn.disabled = false;
      }
    }

    let SELECTED_PENDING_TX_IDS = new Set();

    function updatePendingPaymentBarStats() {
      const allPending = (STATE.transactions || []).filter(t => t.trangThai === 'CHO_THANH_TOAN');
      const validPendingMap = {};
      let pendingSum = 0;
      allPending.forEach(t => {
        validPendingMap[t.maGD] = Number(t.thanhTien) || 0;
        pendingSum += Number(t.thanhTien) || 0;
      });

      // Dọn các mã không còn ở trạng thái CHO_THANH_TOAN
      Array.from(SELECTED_PENDING_TX_IDS).forEach(id => {
        if (validPendingMap[id] === undefined) SELECTED_PENDING_TX_IDS.delete(id);
      });

      let selCount = 0;
      let selMoney = 0;
      SELECTED_PENDING_TX_IDS.forEach(id => {
        selCount++;
        selMoney += validPendingMap[id] || 0;
      });

      const elPCount = document.getElementById('txStatPendingCount');
      const elPMoney = document.getElementById('txStatPendingMoney');
      const elSCount = document.getElementById('txStatSelectedCount');
      const elSMoney = document.getElementById('txStatSelectedMoney');
      if (elPCount) elPCount.textContent = allPending.length;
      if (elPMoney) elPMoney.textContent = pendingSum.toLocaleString('vi-VN') + ' đ';
      if (elSCount) elSCount.textContent = selCount;
      if (elSMoney) elSMoney.textContent = selMoney.toLocaleString('vi-VN') + ' đ';
    }

    function onToggleSinglePendingTx(maGD, checked) {
      if (checked) SELECTED_PENDING_TX_IDS.add(maGD);
      else SELECTED_PENDING_TX_IDS.delete(maGD);
      updatePendingPaymentBarStats();
    }

    function toggleAllPendingTxCheckboxes(checked) {
      document.querySelectorAll('.tx-pay-chk:not(:disabled)').forEach(cb => {
        cb.checked = Boolean(checked);
        if (checked) SELECTED_PENDING_TX_IDS.add(cb.value);
        else SELECTED_PENDING_TX_IDS.delete(cb.value);
      });
      updatePendingPaymentBarStats();
    }

    function selectAllPendingTransactions() {
      const statusEl = document.getElementById('filterTxStatus');
      if (statusEl && statusEl.value === 'DA_THU') statusEl.value = 'CHO_THANH_TOAN';
      (STATE.transactions || []).forEach(t => {
        if (t.trangThai === 'CHO_THANH_TOAN') SELECTED_PENDING_TX_IDS.add(t.maGD);
      });
      renderTransactions();
      const chkAll = document.getElementById('chkAllPendingTx');
      if (chkAll) chkAll.checked = SELECTED_PENDING_TX_IDS.size > 0;
      if (!SELECTED_PENDING_TX_IDS.size) {
        showToast('Hiện không có phiếu thu nào đang chờ thanh toán.');
      } else {
        showToast(`Đã tích chọn ${SELECTED_PENDING_TX_IDS.size} phiếu chờ thanh toán.`);
      }
    }

    async function confirmSingleTransactionPayment(maGD) {
      const tx = (STATE.transactions || []).find(t => t.maGD === maGD);
      if (!tx) return;
      const ok = await openConfirmModal(
        `Xác nhận khách đã thanh toán phiếu ${tx.maGD} (${tx.soTheXe ? 'Thẻ ' + tx.soTheXe + ' - ' : ''}${tx.hoTen || ''} — ${Number(tx.thanhTien).toLocaleString('vi-VN')} VNĐ)${tx.denNgay ? ' và cập nhật hạn mới đến ' + tx.denNgay : ''}?`
      );
      if (!ok) return;
      await executeConfirmTransactionsPayment([maGD]);
    }

    async function confirmSelectedTransactionsPayment() {
      const ids = Array.from(SELECTED_PENDING_TX_IDS);
      if (!ids.length) {
        return showToast('Vui lòng tích chọn ít nhất 1 phiếu đang ở trạng thái "Chờ thanh toán" trong bảng bên dưới.');
      }
      let sum = 0;
      (STATE.transactions || []).forEach(t => {
        if (SELECTED_PENDING_TX_IDS.has(t.maGD) && t.trangThai === 'CHO_THANH_TOAN') {
          sum += Number(t.thanhTien) || 0;
        }
      });
      const ok = await openConfirmModal(
        `Xác nhận thanh toán hàng loạt cho ${ids.length} phiếu thu đã chọn (Tổng tiền: ${sum.toLocaleString('vi-VN')} VNĐ) và cập nhật ngày hạn mới vào DataXe / DataSinhVien?`
      );
      if (!ok) return;
      await executeConfirmTransactionsPayment(ids);
    }

    async function executeConfirmTransactionsPayment(maGDs) {
      const btn = document.getElementById('btnBatchConfirmPay');
      if (btn) btn.disabled = true;
      try {
        const res = await apiCall('confirmTransactionsPayment', { maGDs });
        showToast(res.message);
        if (res.ok) {
          maGDs.forEach(id => SELECTED_PENDING_TX_IDS.delete(id));
          STATE.transactions = res.transactions;
          if (res.paymentHistory) STATE.paymentHistory = res.paymentHistory;
          STATE.vehicles = res.vehicles;
          STATE.students = res.students;
          const chkAll = document.getElementById('chkAllPendingTx');
          if (chkAll) chkAll.checked = false;
          refreshInlineEntityLookup();
          renderTransactions();
          renderPaymentHistory();
          renderZoneCapacityStats();
          renderVehicles();
          renderStudents();
          renderReportStats();
        }
      } catch (err) {
        showToast('Lỗi xác nhận thanh toán: ' + (err.message || err));
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    function jumpToPendingPaymentsLedger() {
      switchTab('tabCollect');
      const statusEl = document.getElementById('filterTxStatus');
      if (statusEl) statusEl.value = 'CHO_THANH_TOAN';
      renderTransactions();
      const ledgerEl = document.getElementById('ledgerCardSection');
      if (ledgerEl) ledgerEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function renderTransactions() {
      const q = document.getElementById('filterTxSearch').value.trim().toLowerCase();
      const statusFilterEl = document.getElementById('filterTxStatus');
      const statusFilter = statusFilterEl ? statusFilterEl.value : 'ALL';
      const type = document.getElementById('filterTxType').value;
      const mode = document.getElementById('filterTxMode').value;
      const canDelete = ['admin', 'ke_toan'].includes(STATE.user.vaiTro);

      updatePendingPaymentBarStats();

      const filtered = STATE.transactions.filter(t => {
        const tStatus = t.trangThai === 'CHO_THANH_TOAN' ? 'CHO_THANH_TOAN' : 'DA_THU';
        if (statusFilter !== 'ALL' && tStatus !== statusFilter) return false;
        if (type !== 'ALL') {
          if (canonVehCat(t.loaiDichVu) !== canonVehCat(type)) {
            return false;
          }
        }
        if (mode !== 'ALL' && t.cheDoThu !== mode) return false;
        if (q) {
          const hay = [t.maGD, t.soTheXe, t.bienSoXe, t.mssv, t.hoTen, t.phong, t.kyMoTa, t.ghiChu].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const tbody = document.getElementById('txTableBody');
      if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="13" style="text-align:center;color:var(--muted);padding:18px;">Chưa có phiếu thu nào khớp bộ lọc.</td></tr>';
        return;
      }

      tbody.innerHTML = filtered.slice(0, 250).map(t => {
        const isPending = t.trangThai === 'CHO_THANH_TOAN';
        const isChecked = isPending && SELECTED_PENDING_TX_IDS.has(t.maGD);

        const dateColHtml = t.denNgay
          ? (isPending
              ? `<div style="font-size:11.5px;color:#b45309;">Khi TT lên hạn:</div><strong style="color:#b45309;">${esc(t.denNgay)}</strong>`
              : `<span style="font-size:12px;">${t.tuNgay ? esc(t.tuNgay) + ' &rarr; ' : 'Đến '}<strong style="color:var(--primary);">${esc(t.denNgay)}</strong></span>`)
          : '<span style="color:var(--muted);font-size:12px;">-</span>';

        const isAdminRole = STATE.user && STATE.user.vaiTro === 'admin';
        const canConfirmPay = canCurrentUserConfirmPayment();
        const statusBadgeHtml = isPending
          ? `<span class="badge badge-unpaid">⏳ Chờ thanh toán</span>
             <div style="font-size:11px;color:#b45309;margin-top:2px;">${t.lanGuiMailTT ? ('Đã gửi mail: ' + esc(t.lanGuiMailTT)) : 'Chưa cấp hạn mới'}</div>`
          : `<span class="badge badge-paid">✅ Đã thanh toán</span>
             <div style="font-size:11px;color:var(--success);margin-top:2px;" title="${esc(t.nguoiBamThanhToan || '')}">${esc(t.nguoiBamThanhToan ? ('Bởi: ' + t.nguoiBamThanhToan) : 'Đã cập nhật hạn')}</div>`;

        return `
        <tr style="${isPending ? 'background:#fffbeb;' : ''}">
          <td>
            <input type="checkbox" class="tx-pay-chk" value="${esc(t.maGD)}"
              ${isChecked ? 'checked' : ''}
              ${!isPending ? 'disabled' : ''}
              onchange="onToggleSinglePendingTx('${esc(t.maGD)}', this.checked)">
          </td>
          <td><strong>${esc(t.maGD)}</strong></td>
          <td style="font-size:12px;">${esc(t.ngayThu)}</td>
          <td><span class="badge ${t.loaiDichVu === 'SAC_DIEN' ? 'badge-ev' : 'badge-service'}">${esc(SERVICE_NAMES[t.loaiDichVu] || t.loaiDichVu)}</span></td>
          <td>
            <span class="badge badge-mode">${esc(MODE_SHORT[t.cheDoThu] || t.cheDoThu)}</span>
            <div style="font-size:11.5px;color:var(--muted);margin-top:2px;">${esc(t.kyMoTa)}</div>
          </td>
          <td>${dateColHtml}</td>
          <td>
            <div style="font-weight:600;">${esc(t.hoTen)}</div>
            <div style="font-size:11px;color:var(--muted);">${esc(t.mssv)}</div>
          </td>
          <td>${esc(t.phong || '-')}</td>
          <td>
            ${t.soTheXe ? cardTagHtml(t.soTheXe) + ' ' : ''}
            ${t.bienSoXe ? `<strong>${esc(t.bienSoXe)}</strong>` : '-'}
          </td>
          <td>${formatMonthsVnClient(t.soLuong)}</td>
          <td style="font-weight:700;color:var(--primary);white-space:nowrap;">${Number(t.thanhTien).toLocaleString('vi-VN')} đ</td>
          <td>${statusBadgeHtml}</td>
          <td style="white-space:nowrap;">
            ${isPending ? `<button type="button" class="btn btn-outline btn-sm" onclick="openAdminInvoiceQrModal('${esc(t.maGD)}')" title="Xem mã VietQR của phiếu này">📱 QR</button> ` : ''}
            ${(isPending && isAdminRole) ? `<button type="button" class="btn btn-warning btn-sm" onclick="sendSinglePaymentEmail('${esc(t.maGD)}')" title="Admin gửi email đề nghị thanh toán kèm link QR">📧 Mail TT</button> ` : ''}
            ${(isPending && canConfirmPay) ? `<button type="button" class="btn btn-success btn-sm" onclick="confirmSingleTransactionPayment('${esc(t.maGD)}')">💳 Thanh toán</button> ` : ''}
            ${canDelete ? `<button type="button" class="btn btn-danger btn-sm" onclick="removeTx('${esc(t.maGD)}')">Xóa</button>` : ''}
          </td>
        </tr>
      `;
      }).join('');
    }

    async function removeTx(maGD) {
      const ok = await openConfirmModal('Xóa phiếu thu ' + maGD + '? Hệ thống sẽ tự tính lại hạn gửi xe / hạn sạc điện gần nhất.');
      if (!ok) return;
      const res = await apiCall('deleteTransaction', { maGD });
      showToast(res.message);
      if (res.ok) {
        STATE.transactions = res.transactions;
        STATE.vehicles = res.vehicles;
        renderTransactions();
        renderZoneCapacityStats();
        renderVehicles();
        renderReportStats();
        refreshInlineEntityLookup();
      }
    }

    /* ================= TAB 2: DATA XE (2 BÃI TỰ ĐỘNG + 4 LOẠI XE NGOÀI (GỒM LOẠI 4 SACOMBANK) + XE ĐIỆN) ================= */
    function renderZoneCapacityStats() {
      const rNam = getCardRangeRuleClient('XE_NOI_TRU_T');
      const rNu = getCardRangeRuleClient('XE_NOI_TRU_S');
      const rExt = getCardRangeRuleClient('XE_NGOAI_1');

      const capNam = rNam.max - rNam.min + 1;
      const capNu = rNu.max - rNu.min + 1;
      const capExt = rExt.max - rExt.min + 1;

      const activeVehs = STATE.vehicles.filter(v => v.trangThaiXe !== 'DA_HUY');
      const cancelledCount = STATE.vehicles.filter(v => v.trangThaiXe === 'DA_HUY').length;
      const countNam = activeVehs.filter(v => canonVehCat(v.phanLoaiXe) === 'XE_NOI_TRU_T').length;
      const countNu = activeVehs.filter(v => canonVehCat(v.phanLoaiXe) === 'XE_NOI_TRU_S').length;
      const countExt = activeVehs.filter(v => ['XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4', 'XE_NGOAI'].includes(v.phanLoaiXe)).length;
      const countAvTa = activeVehs.filter(v => isFreeGuestType(v.phanLoaiXe)).length;

      const evVehs = activeVehs.filter(v => v.laXeDien);
      const evOverdue = evVehs.filter(v => !v.conHanSac).length;

      const nextNam = computeNextCardCodeClient('XE_NOI_TRU_T') || 'Đầy';
      const nextNu = computeNextCardCodeClient('XE_NOI_TRU_S') || 'Đầy';
      const nextExt = computeNextCardCodeClient('XE_NGOAI_1') || 'Đầy';
      const nextAv = computeNextCardCodeClient('XE_KHACH_AV') || 'Đầy';
      const nextTa = computeNextCardCodeClient('XE_KHACH_TA') || 'Đầy';

      document.getElementById('zoneCapacityGrid').innerHTML = `
        <div class="zone-card" style="border-left:4px solid #1d4ed8;">
          <div class="zone-card-title">
            <span>THẺ CHỮ T (${formatRangeText('XE_NOI_TRU_T')})</span>
            <span class="badge badge-nam">Kế: ${esc(nextNam)}</span>
          </div>
          <div class="zone-card-num">${countNam} / ${capNam} xe</div>
          <div class="zone-card-sub">Theo phòng cài chữ T (Trống ${Math.max(0, capNam - countNam)})</div>
        </div>
        <div class="zone-card" style="border-left:4px solid #be185d;">
          <div class="zone-card-title">
            <span>THẺ CHỮ S (${formatRangeText('XE_NOI_TRU_S')})</span>
            <span class="badge badge-nu">Kế: ${esc(nextNu)}</span>
          </div>
          <div class="zone-card-num" style="color:#9d174d;">${countNu} / ${capNu} xe</div>
          <div class="zone-card-sub">Theo phòng cài chữ S (Trống ${Math.max(0, capNu - countNu)})</div>
        </div>
        <div class="zone-card" style="border-left:4px solid #c2410c;">
          <div class="zone-card-title">
            <span>XE NGOÀI L1–L4 (${formatRangeText('XE_NGOAI_1')})</span>
            <span class="badge badge-ngoai">Kế: ${esc(nextExt)}</span>
          </div>
          <div class="zone-card-num" style="color:#b45309;">${countExt} / ${capExt} xe</div>
          <div class="zone-card-sub">Còn trống ${Math.max(0, capExt - countExt)} thẻ xe ngoài</div>
        </div>
        <div class="zone-card" style="border-left:4px solid #6d28d9;">
          <div class="zone-card-title">
            <span>XE KHÁCH TIẾNG ANH (AV &amp; TA)</span>
            <span class="badge badge-av">${esc(nextAv)} • ${esc(nextTa)}</span>
          </div>
          <div class="zone-card-num" style="color:#5b21b6;">${countAvTa} xe</div>
          <div class="zone-card-sub">0 đ (Miễn phí) • Không hết hạn</div>
        </div>
        <div class="zone-card" style="border-left:4px solid #0d9488;">
          <div class="zone-card-title">
            <span>⚡ XE ĐIỆN &amp; LỊCH SỬ HỦY</span>
            <span class="badge badge-ev">Quá hạn sạc: ${evOverdue}</span>
          </div>
          <div class="zone-card-num" style="color:#0f766e;">${evVehs.length} xe điện</div>
          <div class="zone-card-sub">Xe đã hủy (có lưu ngày): <strong>${cancelledCount}</strong></div>
        </div>
      `;
    }

    function renderVehicles() {
      const q = document.getElementById('filterVehSearch').value.trim().toLowerCase();
      const type = document.getElementById('filterVehType').value;
      const paid = document.getElementById('filterVehPaid').value;
      const role = STATE.user.vaiTro;
      const isAdmin = role === 'admin';
      const canEdit = ['admin', 'ke_toan', 'chuyen_vien'].includes(role);

      const filtered = STATE.vehicles.filter(v => {
        const isCancelled = v.trangThaiXe === 'DA_HUY';
        const isFree = isFreeGuestType(v.phanLoaiXe);

        // Lọc theo trạng thái Đang gửi / Đã hủy
        if (paid === 'DA_HUY') {
          if (!isCancelled) return false;
        } else if (paid !== 'ALL_WITH_CANCELLED') {
          if (isCancelled) return false;
        }

        if (type === 'ONLY_EV') {
          if (!v.laXeDien) return false;
        } else if (type !== 'ALL' && canonVehCat(v.phanLoaiXe) !== canonVehCat(type)) {
          return false;
        }

        if (paid === 'XE_MOI_CHUA_THU' && (isFree || Boolean(v.thuDenNgay))) return false;
        if (paid === 'HET_HAN_DA_THU' && (isFree || !v.thuDenNgay || v.conHan)) return false;
        if (paid === 'QUA_HAN_GUI' && (isFree || v.conHan)) return false;
        if (paid === 'CON_HAN_GUI' && !v.conHan) return false;
        if (paid === 'QUA_HAN_SAC' && (!v.laXeDien || v.conHanSac)) return false;
        if (paid === 'CON_HAN_SAC' && (!v.laXeDien || !v.conHanSac)) return false;

        if (q) {
          const hay = [v.soTheXe, v.bienSoXe, v.hoTen, v.mssv, v.phong, v.tenXe, v.ngayHuy, v.ghiChu].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const tbody = document.getElementById('vehTableBody');
      if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="12" style="text-align:center;color:var(--muted);padding:18px;">Không có phương tiện nào khớp bộ lọc.</td></tr>';
        return;
      }

      tbody.innerHTML = filtered.map(v => {
        const isCancelled = v.trangThaiXe === 'DA_HUY';
        const isFree = isFreeGuestType(v.phanLoaiXe);
        const anyOverdue = !isCancelled && ((!isFree && !v.conHan) || (v.laXeDien && !v.conHanSac));
        const hasEmailInSv = Boolean(lookupStudentEmailByMssv(v.mssv));

        const priceHtml = isFree
          ? '<span class="badge badge-av">0 đ (Miễn phí)</span>'
          : `<span style="font-weight:600;">${Number(v.mucPhiThang).toLocaleString('vi-VN')} đ</span>`;

        const expiryHtml = isFree
          ? `<div>${v.thuDenNgay ? `<strong>${esc(v.thuDenNgay)}</strong>` : '<span style="color:var(--muted);font-size:12px;">(Trống)</span>'}</div>
             <span class="badge badge-paid">Không hết hạn</span>`
          : (!v.thuDenNgay
              ? `<div><span style="color:var(--muted);font-size:12px;">(Chưa thu lần đầu)</span></div>
                 <span class="badge badge-mode">Xe mới • ĐK: ${esc(v.ngayDangKy || 'Chưa rõ')}</span>`
              : `<div><strong>${esc(v.thuDenNgay)}</strong></div>
                 <span class="badge ${v.conHan ? 'badge-paid' : 'badge-unpaid'}">${v.conHan ? 'Còn hạn' : 'Đã hết hạn'}</span>`);

        const evColHtml = v.laXeDien
          ? `<div><span class="badge badge-ev">⚡ ${Number(v.mucPhiSacThang || getDefaultPriceForType('SAC_DIEN')).toLocaleString('vi-VN')} đ/th</span></div>
             <div style="font-size:11.5px;margin-top:3px;">Đến: <strong>${esc(v.sacDenNgay || 'Chưa đóng')}</strong>
             <span class="badge ${v.conHanSac ? 'badge-paid' : 'badge-unpaid'}" style="margin-left:3px;">${v.conHanSac ? 'Còn hạn' : 'Quá hạn'}</span></div>`
          : '<span style="color:var(--muted);font-size:12px;">Không sạc</span>';

        const statusColHtml = isCancelled
          ? `<div><span class="badge badge-unpaid">Đã hủy xe</span></div>
             <div style="font-size:11.5px;font-weight:700;color:var(--danger);margin-top:3px;">Ngày hủy: ${esc(v.ngayHuy || '-')}</div>`
          : `<div><span class="badge badge-paid">Đang gửi</span></div>
             ${v.lanNhacCuoi ? `<div style="font-size:11px;color:var(--muted);margin-top:2px;">Nhắc: ${esc(v.lanNhacCuoi)}</div>` : ''}`;

        return `
        <tr style="${isCancelled ? 'opacity:0.74;background:#f8fafc;' : ''}">
          <td><input type="checkbox" class="veh-chk" value="${esc(v.soTheXe)}" ${!anyOverdue ? 'disabled' : ''}></td>
          <td>${cardTagHtml(v.soTheXe, isCancelled)}</td>
          <td>
            <div style="font-weight:700;color:var(--primary);">${esc(v.bienSoXe)}</div>
            <div style="font-size:11px;color:var(--muted);">${esc(v.tenXe || v.ghiChu)}</div>
          </td>
          <td>${vehicleZoneBadgeHtml(v.phanLoaiXe)}</td>
          <td>
            <div style="font-weight:600;">${esc(v.hoTen)}</div>
            <div style="font-size:11px;color:var(--muted);">${esc(v.mssv || '-')}</div>
          </td>
          <td><strong>${esc(v.phong || '')}</strong></td>
          <td style="font-size:12px;">${esc(v.ngayDangKy || '-')}</td>
          <td>${priceHtml}</td>
          <td>${expiryHtml}</td>
          <td>${evColHtml}</td>
          <td>${statusColHtml}</td>
          <td style="white-space:nowrap;">
            ${(!isCancelled && !isFree) ? `<button type="button" class="btn btn-success btn-sm" onclick="jumpToCollectVehicle('${esc(v.soTheXe)}', 'PARKING')">Thu xe</button>` : ''}
            ${(!isCancelled && (!isFree || v.laXeDien)) ? `<button type="button" class="btn btn-ev btn-sm" onclick="jumpToCollectVehicle('${esc(v.soTheXe)}', 'CHARGING')" title="Thu tiền sạc xe điện theo tháng">⚡ Thu sạc</button>` : ''}
            <button type="button" class="btn btn-outline btn-sm" onclick="openEntityHistoryModal('XE', '${esc(v.bienSoXe)}', '${esc(v.soTheXe)}')">Lịch sử</button>
            ${(anyOverdue && canEdit && hasEmailInSv) ? `<button type="button" class="btn btn-warning btn-sm" onclick="remindSingleVehicle('${esc(v.soTheXe)}')">Nhắc mail</button>` : ''}
            ${(!isCancelled && canEdit) ? `<button type="button" class="btn btn-outline btn-sm" onclick="editVehicle('${esc(v.soTheXe)}')">Sửa</button>` : ''}
            ${(!isCancelled && isAdmin) ? `<button type="button" class="btn btn-danger btn-sm" onclick="openCancelVehicleModal('${esc(v.soTheXe)}', '${esc(v.bienSoXe)}', '${esc(v.hoTen)}')">Hủy xe</button>` : ''}
            ${(isCancelled && isAdmin) ? `<button type="button" class="btn btn-outline btn-sm" onclick="restoreCancelledVehicle('${esc(v.soTheXe)}', '${esc(v.bienSoXe)}')">Khôi phục</button>` : ''}
          </td>
        </tr>
      `}).join('');
    }

    function jumpToCollectVehicle(soTheXe, collectKind) {
      const v = STATE.vehicles.find(x => x.trangThaiXe !== 'DA_HUY' && normCard(x.soTheXe) === normCard(soTheXe));
      if (!v) return;
      if (collectKind === 'PARKING' && isFreeGuestType(v.phanLoaiXe)) {
        return showToast('Xe khách học Tiếng Anh (AV / TA) miễn phí và không hết hạn.');
      }
      switchTab('tabCollect');

      if (collectKind === 'CHARGING') {
        document.getElementById('txLoai').value = 'SAC_DIEN';
        onServiceTypeChange();
        document.getElementById('txSoTheXe').value = v.soTheXe;
        document.getElementById('txBienSo').value = v.bienSoXe;
        applyMatchedVehicleToForm(v, 'CARD');
        refreshInlineEntityLookup();
      } else {
        const vCat = canonVehCat(v.phanLoaiXe);
        if (vCat === 'XE_NOI_TRU_T' || vCat === 'XE_NOI_TRU_S') {
          document.getElementById('txLoai').value = 'XE_NOI_TRU';
          onServiceTypeChange();
          document.getElementById('txBaiNoiTru').value = vCat;
        } else {
          document.getElementById('txLoai').value = vCat;
          onServiceTypeChange();
        }
        document.getElementById('txSoTheXe').value = v.soTheXe;
        document.getElementById('txBienSo').value = v.bienSoXe;
        applyMatchedVehicleToForm(v, 'CARD');
        refreshInlineEntityLookup();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function openEntityHistoryModal(kind, key, cardCode = '') {
      let list = [];
      if (kind === 'XE') {
        const p = normPlate(key);
        const c = normCard(cardCode);
        list = STATE.transactions.filter(t =>
          (p && normPlate(t.bienSoXe) === p) ||
          (c && normCard(t.soTheXe) === c)
        );
        document.getElementById('histModalTitle').textContent = `Lịch sử đóng tiền gửi xe & sạc điện — Số thẻ: ${cardCode || 'N/A'} • Biển số: ${key}`;
      } else {
        const m = key.toLowerCase();
        list = STATE.transactions.filter(t => t.mssv.toLowerCase() === m);
        document.getElementById('histModalTitle').textContent = 'Lịch sử đóng phí dịch vụ của MSSV: ' + key;
      }

      const tbody = document.getElementById('histModalBody');
      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:18px;color:var(--muted);">Chưa có lịch sử thu trước đó.</td></tr>';
      } else {
        tbody.innerHTML = list.map(t => `
          <tr>
            <td><strong>${esc(t.maGD)}</strong></td>
            <td>${esc(t.ngayThu)}</td>
            <td><span class="badge ${t.loaiDichVu === 'SAC_DIEN' ? 'badge-ev' : 'badge-service'}">${esc(SERVICE_NAMES[t.loaiDichVu] || t.loaiDichVu)}</span></td>
            <td>${t.soTheXe ? cardTagHtml(t.soTheXe) + ' ' : ''}${esc(t.bienSoXe || '-')}</td>
            <td>${esc(t.kyMoTa)}</td>
            <td>${esc(t.tuNgay || '-')}</td>
            <td><strong style="color:var(--primary);">${esc(t.denNgay || '-')}</strong></td>
            <td style="font-weight:700;">${Number(t.thanhTien).toLocaleString('vi-VN')} đ</td>
            <td style="font-size:11.5px;">${esc(t.nguoiThu)}</td>
          </tr>
        `).join('');
      }
      document.getElementById('historyModal').classList.add('show');
    }

    function toggleAllVehCheckboxes(checked) {
      document.querySelectorAll('.veh-chk:not(:disabled)').forEach(cb => { cb.checked = checked; });
    }

    function selectAllOverdueVehicles() {
      document.getElementById('filterVehPaid').value = 'ALL';
      renderVehicles();
      toggleAllVehCheckboxes(true);
    }

    async function remindSingleVehicle(soTheXe) {
      const res = await apiCall('sendParkingReminders', { vehicleIds: [soTheXe] });
      showToast(res.message);
      if (res.ok) {
        STATE.vehicles = res.vehicles;
        STATE.mailQuota = res.mailQuota;
        document.getElementById('uiMailQuota').textContent = STATE.mailQuota;
        renderVehicles();
      }
    }

    async function sendSelectedReminders() {
      const ids = Array.from(document.querySelectorAll('.veh-chk:checked')).map(cb => cb.value);
      if (!ids.length) return showToast('Vui lòng tích chọn các xe đã quá hạn gửi xe hoặc quá hạn sạc điện.');
      const ok = await openConfirmModal('Gửi email nhắc gia hạn phí (tra cứu qua Email sinh viên trong DataSinhVien) cho ' + ids.length + ' phương tiện đã chọn?');
      if (!ok) return;

      const btn = document.getElementById('btnSendReminders');
      btn.disabled = true;
      try {
        const res = await apiCall('sendParkingReminders', { vehicleIds: ids });
        showToast(res.message);
        if (res.ok) {
          STATE.vehicles = res.vehicles;
          STATE.mailQuota = res.mailQuota;
          document.getElementById('uiMailQuota').textContent = STATE.mailQuota;
          renderVehicles();
        }
      } finally {
        btn.disabled = false;
      }
    }

    function toggleVehModalEvFields() {
      const isEv = document.getElementById('vehLaXeDien').checked;
      document.getElementById('vehEvFieldsWrap').classList.toggle('hidden', !isEv);
      if (isEv && (!document.getElementById('vehMucPhiSac').value || Number(document.getElementById('vehMucPhiSac').value) <= 0)) {
        document.getElementById('vehMucPhiSac').value = getDefaultPriceForType('SAC_DIEN');
      }
    }

    function openVehicleModal() {
      document.getElementById('vehModalTitle').textContent = 'Cấp Số Thẻ Xe & Thêm Vào DataXe';
      document.getElementById('vehOrigSoTheXe').value = '';
      document.getElementById('vehPhanLoai').value = getRoomCardCategory('');
      ['vehBienSo', 'vehTenXe', 'vehMssv', 'vehHoTen', 'vehPhong', 'vehThuDenNgay', 'vehGhiChu', 'vehSacDenNgay'].forEach(id => {
        document.getElementById(id).value = '';
      });
      document.getElementById('vehNgayDangKy').value = todayIso();
      document.getElementById('vehLaXeDien').checked = false;
      document.getElementById('vehMucPhiSac').value = getDefaultPriceForType('SAC_DIEN');
      toggleVehModalEvFields();
      onVehTypeModalChange();
      suggestNextCardInModal();
      document.getElementById('vehicleModal').classList.add('show');
    }

    function suggestNextCardInModal() {
      const loai = document.getElementById('vehPhanLoai').value;
      const nextCode = computeNextCardCodeClient(loai);
      if (!nextCode) {
        showToast('Dải thẻ ' + formatRangeText(loai) + ' đã hết chỗ trống!');
        return;
      }
      document.getElementById('vehSoTheXe').value = nextCode;
    }

    function onVehTypeModalChange() {
      const loai = document.getElementById('vehPhanLoai').value;
      const isFree = isFreeGuestType(loai);
      const mucPhiEl = document.getElementById('vehMucPhi');
      const thuDenEl = document.getElementById('vehThuDenNgay');

      mucPhiEl.value = getDefaultPriceForType(loai);
      mucPhiEl.readOnly = isFree;
      thuDenEl.disabled = false;

      document.getElementById('lblVehMucPhi').textContent = isFree
        ? 'Đơn giá (Xe khách AV/TA: Miễn phí 0đ)'
        : 'Đơn giá gửi xe / tháng (Cột H - VNĐ)';
      document.getElementById('lblVehThuDen').textContent = isFree
        ? 'Thu đến ngày (Cột I - AV/TA không hết hạn, Admin điền tay nếu cần)'
        : 'Thu đến ngày (Cột I - Admin điền tay / tự cập nhật khi thu)';
      document.getElementById('lblVehModalCard').textContent = `Số thẻ xe (${formatRangeText(loai)}) *`;

      if (!document.getElementById('vehOrigSoTheXe').value) {
        suggestNextCardInModal();
      }
    }

    function fillVehicleModalFromStudent() {
      const m = document.getElementById('vehMssv').value.trim().toLowerCase();
      const sv = STATE.students.find(s => s.mssv.toLowerCase() === m);
      if (sv) {
        document.getElementById('vehHoTen').value = sv.hoTen;
        document.getElementById('vehPhong').value = sv.phong;

        if (!document.getElementById('vehOrigSoTheXe').value) {
          const curType = document.getElementById('vehPhanLoai').value;
          if (!isFreeGuestType(curType) && !['XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(curType)) {
            document.getElementById('vehPhanLoai').value = getRoomCardCategory(sv.phong);
            onVehTypeModalChange();
          }
        }
      }
    }

    function onVehModalPhongInput() {
      if (document.getElementById('vehOrigSoTheXe').value) return;
      const curType = document.getElementById('vehPhanLoai').value;
      if (isFreeGuestType(curType) || ['XE_NGOAI_1', 'XE_NGOAI_2', 'XE_NGOAI_3', 'XE_NGOAI_4'].includes(curType)) return;
      const ph = document.getElementById('vehPhong').value;
      if (normRoom(ph)) {
        document.getElementById('vehPhanLoai').value = getRoomCardCategory(ph);
        onVehTypeModalChange();
      }
    }

    function editVehicle(soTheXe) {
      const v = STATE.vehicles.find(x => x.trangThaiXe !== 'DA_HUY' && normCard(x.soTheXe) === normCard(soTheXe));
      if (!v) return;
      const vCat = canonVehCat(v.phanLoaiXe);
      const isFree = isFreeGuestType(vCat);

      document.getElementById('vehModalTitle').textContent = `Sửa hồ sơ xe — Số thẻ ${v.soTheXe} (${v.bienSoXe})`;
      document.getElementById('vehOrigSoTheXe').value = v.soTheXe;
      document.getElementById('vehPhanLoai').value = vCat;
      onVehTypeModalChange();
      document.getElementById('vehSoTheXe').value = v.soTheXe;
      document.getElementById('vehBienSo').value = v.bienSoXe;
      document.getElementById('vehTenXe').value = v.tenXe;
      document.getElementById('vehMssv').value = v.mssv;
      document.getElementById('vehHoTen').value = v.hoTen;
      document.getElementById('vehPhong').value = v.phong;
      document.getElementById('vehMucPhi').value = isFree ? 0 : v.mucPhiThang;
      document.getElementById('vehThuDenNgay').value = vnToIso(v.thuDenNgay);
      document.getElementById('vehNgayDangKy').value = vnToIso(v.ngayDangKy);
      document.getElementById('vehGhiChu').value = v.ghiChu || '';
      document.getElementById('vehLaXeDien').checked = Boolean(v.laXeDien);
      document.getElementById('vehMucPhiSac').value = v.mucPhiSacThang || getDefaultPriceForType('SAC_DIEN');
      document.getElementById('vehSacDenNgay').value = vnToIso(v.sacDenNgay);
      toggleVehModalEvFields();
      document.getElementById('vehicleModal').classList.add('show');
    }

    async function submitVehicleModal() {
      const phanLoaiXe = document.getElementById('vehPhanLoai').value;
      const isFree = isFreeGuestType(phanLoaiXe);
      const soTheXe = normCard(document.getElementById('vehSoTheXe').value);
      if (soTheXe) {
        const rangeErr = validateCardClient(phanLoaiXe, soTheXe);
        if (rangeErr) return showToast(rangeErr);
      }

      const laXeDien = document.getElementById('vehLaXeDien').checked;
      const res = await apiCall('saveVehicle', {
        origSoTheXe: document.getElementById('vehOrigSoTheXe').value,
        soTheXe,
        phanLoaiXe,
        bienSoXe: document.getElementById('vehBienSo').value.trim(),
        tenXe: document.getElementById('vehTenXe').value.trim(),
        mssv: document.getElementById('vehMssv').value.trim(),
        hoTen: document.getElementById('vehHoTen').value.trim(),
        phong: document.getElementById('vehPhong').value.trim(),
        mucPhiThang: isFree ? 0 : document.getElementById('vehMucPhi').value,
        thuDenNgay: isoToVn(document.getElementById('vehThuDenNgay').value),
        ngayDangKy: isoToVn(document.getElementById('vehNgayDangKy').value),
        ghiChu: document.getElementById('vehGhiChu').value.trim(),
        laXeDien: laXeDien ? 'CO' : 'KHONG',
        mucPhiSacThang: laXeDien ? document.getElementById('vehMucPhiSac').value : 0,
        sacDenNgay: laXeDien ? isoToVn(document.getElementById('vehSacDenNgay').value) : ''
      });
      showToast(res.message);
      if (res.ok) {
        STATE.vehicles = res.vehicles;
        rebuildDatalists();
        closeModal('vehicleModal');
        renderZoneCapacityStats();
        renderVehicles();
        renderRoomsTab();
      }
    }

    /* ----- LỆNH HỦY XE CỦA ADMIN (GHI NHẬN NGÀY HỦY) & ĐỒNG BỘ DS XE CŨ ----- */
    function openCancelVehicleModal(soTheXe, bienSoXe, hoTen) {
      document.getElementById('cancelSoTheXe').value = soTheXe;
      document.getElementById('cancelBienSoXe').value = bienSoXe;
      document.getElementById('cancelNgayHuy').value = todayIso();
      document.getElementById('cancelLyDo').value = '';
      document.getElementById('cancelVehInfoText').textContent =
        `Xác nhận hủy xe Số thẻ ${soTheXe} — Biển số ${bienSoXe} (${hoTen || 'Chủ xe'}). Xe sẽ chuyển sang trạng thái Đã hủy, lưu lại Ngày hủy và không bị tự động thêm lại từ DS Xe Cũ.`;
      document.getElementById('cancelVehicleModal').classList.add('show');
    }

    async function submitCancelVehicle() {
      const soTheXe = document.getElementById('cancelSoTheXe').value;
      const bienSoXe = document.getElementById('cancelBienSoXe').value;
      const ngayHuyIso = document.getElementById('cancelNgayHuy').value;
      const lyDo = document.getElementById('cancelLyDo').value.trim();

      if (!ngayHuyIso) return showToast('Vui lòng chọn Ngày hủy xe.');
      const res = await apiCall('cancelVehicle', {
        soTheXe,
        bienSoXe,
        ngayHuy: isoToVn(ngayHuyIso),
        lyDo
      });
      showToast(res.message);
      if (res.ok) {
        STATE.vehicles = res.vehicles;
        if (res.dsXeCuPreview) STATE.dsXeCuPreview = res.dsXeCuPreview;
        closeModal('cancelVehicleModal');
        rebuildDatalists();
        renderZoneCapacityStats();
        renderVehicles();
        renderRoomsTab();
      }
    }

    async function restoreCancelledVehicle(soTheXe, bienSoXe) {
      const ok = await openConfirmModal(`Khôi phục trạng thái Đang gửi cho xe thẻ ${soTheXe} (${bienSoXe})?`);
      if (!ok) return;
      const res = await apiCall('restoreVehicle', { soTheXe, bienSoXe });
      showToast(res.message);
      if (res.ok) {
        STATE.vehicles = res.vehicles;
        if (res.dsXeCuPreview) STATE.dsXeCuPreview = res.dsXeCuPreview;
        rebuildDatalists();
        renderZoneCapacityStats();
        renderVehicles();
        renderRoomsTab();
      }
    }

    function inferCatFromCardAndRoomClient(card, phong) {
      const c = normCard(card);
      if (/^AV\d+$/i.test(c)) return 'XE_KHACH_AV';
      if (/^TA\d+$/i.test(c)) return 'XE_KHACH_TA';
      if (/^S\d+$/i.test(c)) return 'XE_NOI_TRU_S';
      const mT = c.match(/^T(\d+)$/i);
      if (mT) {
        const n = parseInt(mT[1], 10);
        if (n >= 401 && n <= 599) return 'XE_NGOAI_1';
        return 'XE_NOI_TRU_T';
      }
      return getRoomCardCategory(phong);
    }

    function runDemoSyncDsXeCu(forceRealign = false) {
      let addedCount = 0;
      let updatedCount = 0;
      let skippedCancelledCount = 0;
      (DEMO_DB.dsXeCu || []).forEach(src => {
        const c = normCard(src.soTheXe);
        const p = uniquePlateClient(src.bienSoXe);
        const cat = inferCatFromCardAndRoomClient(c, src.phong);
        const unitFee = getDefaultPriceForType(cat);

        const activeHit = DEMO_DB.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && ((c && normCard(v.soTheXe) === c) || (p && uniquePlateClient(v.bienSoXe) === p)));
        if (activeHit) {
          if (forceRealign) {
            if (c) activeHit.soTheXe = c;
            activeHit.phanLoaiXe = cat;
            activeHit.mssv = src.mssv || '';
            activeHit.hoTen = src.hoTen || activeHit.hoTen;
            activeHit.phong = src.phong || ''; // Ai không có bỏ trống
            if (src.bienSoXe) activeHit.bienSoXe = src.bienSoXe;
            activeHit.tenXe = src.tenXe || '';
            activeHit.mucPhiThang = unitFee;
            activeHit.ngayDangKy = src.ngayDangKy || activeHit.ngayDangKy;
            updatedCount++;
          } else if (src.ngayDangKy && !activeHit.ngayDangKy) {
            activeHit.ngayDangKy = src.ngayDangKy;
            updatedCount++;
          }
          return;
        }

        const cancelledHit = DEMO_DB.vehicles.find(v => v.trangThaiXe === 'DA_HUY' && ((c && normCard(v.soTheXe) === c) || (p && normPlate(v.bienSoXe) === p)));
        if (cancelledHit) {
          skippedCancelledCount++;
          return;
        }

        const card = c || computeNextCardCodeClient(cat, DEMO_DB.vehicles, DEMO_DB.settings);
        DEMO_DB.vehicles.push({
          soTheXe: card,
          phanLoaiXe: cat,
          mssv: src.mssv || '',
          hoTen: src.hoTen || '',
          phong: src.phong || '', // Cột A DS Xe Cũ -> Cột E DataXe (ai không có bỏ trống)
          bienSoXe: (src.bienSoXe || '').toUpperCase(),
          tenXe: src.tenXe || '',
          mucPhiThang: unitFee,   // Mức phí lấy theo đơn giá
          thuDenNgay: '',         // Cột I để Admin điền tay
          lanNhacCuoi: '',
          trangThaiXe: 'DANG_GUI',
          ngayHuy: '',
          ghiChu: '',             // Cột M để Admin điền tay
          laXeDien: false,
          mucPhiSacThang: 0,
          sacDenNgay: '',
          ngayDangKy: src.ngayDangKy || '' // Cột M DS Xe Cũ -> Cột Q DataXe
        });
        addedCount++;
      });

      const nowStr = isoToVn(todayIso()) + ' 14:58';
      return {
        hasDsXeCu: true,
        oldTotal: (DEMO_DB.dsXeCu || []).length,
        addedCount,
        updatedCount,
        skippedCancelledCount,
        lastSyncAt: nowStr,
        summaryText: `Đồng bộ DS Xe Cũ -> DataXe: Bổ sung mới ${addedCount} xe` +
          (updatedCount ? `, chuẩn hóa cột ${updatedCount} xe` : '') +
          (skippedCancelledCount ? ` (Bỏ qua ${skippedCancelledCount} xe Admin đã hủy)` : '') + '.'
      };
    }

    function buildDemoDsXeCuPreview() {
      return (DEMO_DB.dsXeCu || []).map((r, idx) => {
        const c = normCard(r.soTheXe);
        const p = normPlate(r.bienSoXe);
        const cat = inferCatFromCardAndRoomClient(c, r.phong);
        const activeHit = DEMO_DB.vehicles.find(v => v.trangThaiXe !== 'DA_HUY' && ((c && normCard(v.soTheXe) === c) || (p && normPlate(v.bienSoXe) === p)));
        const cancelledHit = !activeHit ? DEMO_DB.vehicles.find(v => v.trangThaiXe === 'DA_HUY' && ((c && normCard(v.soTheXe) === c) || (p && normPlate(v.bienSoXe) === p))) : null;
        return {
          rowNum: idx + 2,
          phong: r.phong || '',
          hoTen: r.hoTen || '',
          mssv: r.mssv || '',
          soTheXe: c,
          bienSoXe: r.bienSoXe || '',
          tenXe: r.tenXe || '',
          mucPhiThang: getDefaultPriceForType(cat),
          ngayDangKy: r.ngayDangKy || '',
          phanLoaiXe: cat,
          syncState: activeHit ? 'ACTIVE_IN_DATAXE' : (cancelledHit ? 'CANCELLED_BY_ADMIN' : 'NEW_TO_SYNC'),
          ngayHuy: cancelledHit ? cancelledHit.ngayHuy : ''
        };
      });
    }

    function renderDsXeCuSyncBanner() {
      const rep = STATE.oldVehSyncReport;
      if (!rep) return;
      const el = document.getElementById('uiOldVehSyncText');
      const b = document.getElementById('uiOldVehSyncBadge');
      if (el) {
        el.textContent = `Nguồn DS Xe Cũ có ${rep.oldTotal} dòng • Mới bổ sung: +${rep.addedCount} xe • Chuẩn hóa cột: ${rep.updatedCount || 0} xe • Đã hủy bởi Admin (bỏ qua): ${rep.skippedCancelledCount} xe.`;
      }
      if (b) b.textContent = 'Đồng bộ lúc ' + (rep.lastSyncAt || 'vừa xong');
    }

    async function runSyncDsXeCuNow(forceRealign = false) {
      const res = await apiCall('syncFromDsXeCu', { forceRealign });
      showToast(res.message);
      if (res.ok) {
        STATE.oldVehSyncReport = res.oldVehSyncReport;
        STATE.vehicles = res.vehicles || STATE.vehicles;
        STATE.dsXeCuPreview = res.dsXeCuPreview || [];
        rebuildDatalists();
        renderZoneCapacityStats();
        renderVehicles();
        renderDsXeCuSyncBanner();
        renderDsXeCuModalTable();
      }
    }

    function openDsXeCuModal() {
      document.getElementById('demoDsXeCuSimBox').classList.toggle('hidden', isGasEnv());
      renderDsXeCuModalTable();
      document.getElementById('dsXeCuModal').classList.add('show');
    }

    function renderDsXeCuModalTable() {
      const list = STATE.dsXeCuPreview || [];
      const lbl = document.getElementById('dsXeCuCountLabel');
      if (lbl) lbl.textContent = `Số dòng hiện có trên sheet "DS Xe Cũ": ${list.length} xe`;
      const tbody = document.getElementById('dsXeCuModalBody');
      if (!tbody) return;
      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:18px;color:var(--muted);">Sheet "DS Xe Cũ" hiện đang trống — Toàn bộ xe đã đồng bộ trước đó VẪN ĐƯỢC GIỮ NGUYÊN bên DataXe!</td></tr>';
        return;
      }
      tbody.innerHTML = list.map(r => {
        let stHtml = '<span class="badge badge-paid">Đang giữ tại DataXe</span>';
        if (r.syncState === 'CANCELLED_BY_ADMIN') {
          stHtml = `<span class="badge badge-unpaid">Admin đã hủy (${esc(r.ngayHuy)})</span>`;
        } else if (r.syncState === 'NEW_TO_SYNC') {
          stHtml = '<span class="badge badge-service">Xe mới &rarr; Sẽ bổ sung</span>';
        }
        return `
          <tr>
            <td>${cardTagHtml(r.soTheXe)}</td>
            <td><strong>${esc(r.bienSoXe)}</strong></td>
            <td>${esc(r.tenXe || '-')}</td>
            <td style="font-weight:600;">${esc(r.hoTen)}</td>
            <td>${esc(r.mssv || '')}</td>
            <td><strong>${esc(r.phong || '')}</strong></td>
            <td>${esc(r.ngayDangKy || '-')}</td>
            <td>${Number(r.mucPhiThang || 0).toLocaleString('vi-VN')} đ</td>
            <td>${stHtml}</td>
          </tr>
        `;
      }).join('');
    }

    async function demoAddDsXeCuRow() {
      if (isGasEnv()) return;
      const card = normCard(document.getElementById('simOldCard').value);
      const plate = document.getElementById('simOldPlate').value.trim().toUpperCase();
      const name = document.getElementById('simOldName').value.trim() || 'Học viên Tiếng Anh';
      const room = document.getElementById('simOldRoom').value.trim(); // Không tự điền nếu bỏ trống!
      if (!card && !plate) return showToast('Nhập Số thẻ (VD: AV003, TA002) hoặc Biển số xe.');
      DEMO_DB.dsXeCu.push({
        phong: room,
        hoTen: name,
        mssv: '',
        soTheXe: card,
        bienSoXe: plate,
        tenXe: 'Honda Vision',
        ngayDangKy: isoToVn(todayIso())
      });
      ['simOldCard', 'simOldPlate', 'simOldName', 'simOldRoom'].forEach(id => { document.getElementById(id).value = ''; });
      await runSyncDsXeCuNow(false);
    }

    async function demoClearDsXeCu() {
      if (isGasEnv()) return;
      DEMO_DB.dsXeCu = [];
      await runSyncDsXeCuNow();
      showToast('Đã xóa sạch DS Xe Cũ — Kiểm tra tab DataXe: toàn bộ xe vẫn được giữ nguyên 100%!');
    }

    /* ================= TAB 3: DATA SINH VIÊN ================= */
    function renderStudents() {
      const q = document.getElementById('filterSvSearch').value.trim().toLowerCase();
      const gtFilter = document.getElementById('filterSvGender').value;
      const role = STATE.user.vaiTro;
      const canEdit = ['admin', 'ke_toan', 'chuyen_vien'].includes(role);
      const canDelete = ['admin', 'ke_toan'].includes(role);

      const filtered = STATE.students.filter(s => {
        const rInfo = getRoomCardInfo(s.phong);
        if (gtFilter !== 'ALL' && rInfo.letter !== gtFilter) return false;
        if (!q) return true;
        return [s.mssv, s.hoTen, s.phong, s.khoa, s.email, s.soDienThoai].join(' ').toLowerCase().includes(q);
      });

      const tbody = document.getElementById('svTableBody');
      if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:18px;color:var(--muted);">Chưa có sinh viên khớp tìm kiếm.</td></tr>';
        return;
      }

      tbody.innerHTML = filtered.map(s => {
        const rInfo = getRoomCardInfo(s.phong);
        return `
        <tr>
          <td><strong>${esc(s.mssv)}</strong></td>
          <td style="font-weight:600;">${esc(s.hoTen)}</td>
          <td><strong>${esc(s.phong || '-')}</strong></td>
          <td>
            <span class="badge ${rInfo.letter === 'S' ? 'badge-nu' : 'badge-nam'}" style="cursor:pointer;" onclick="jumpToConfigRoom('${esc(s.phong)}')" title="Bấm để cài đặt chữ thẻ cho phòng này">
              Chữ ${rInfo.letter} (${rInfo.letter === 'S' ? 'S001–S999' : 'T001–T399'})${rInfo.configured ? '' : ' *'}
            </span>
          </td>
          <td>${esc(s.khoa)}</td>
          <td style="font-size:12px;">${esc(s.email)}</td>
          <td>${esc(s.soDienThoai)}</td>
          <td><strong>${esc(s.hanTuLanh || '-')}</strong></td>
          <td><span class="badge ${s.trangThaiO === 'DANG_O' ? 'badge-paid' : 'badge-unpaid'}">${s.trangThaiO === 'DANG_O' ? 'Đang ở' : 'Đã rút'}</span></td>
          <td style="white-space:nowrap;">
            <button type="button" class="btn btn-success btn-sm" onclick="jumpToCollectStudent('${esc(s.mssv)}')">Thu phí</button>
            <button type="button" class="btn btn-outline btn-sm" onclick="openEntityHistoryModal('SV', '${esc(s.mssv)}')">Lịch sử</button>
            ${canEdit ? `<button type="button" class="btn btn-outline btn-sm" onclick="editStudent('${esc(s.mssv)}')">Sửa</button>` : ''}
            ${canDelete ? `<button type="button" class="btn btn-danger btn-sm" onclick="removeStudent('${esc(s.mssv)}')">Xóa</button>` : ''}
          </td>
        </tr>
      `}).join('');
    }

    function jumpToCollectStudent(mssv) {
      switchTab('tabCollect');
      document.getElementById('txMssv').value = mssv;
      onMssvInput();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function openStudentModal() {
      ['svMssv', 'svHoTen', 'svPhong', 'svKhoa', 'svEmail', 'svSdt', 'svHanTuLanh', 'svGhiChu'].forEach(id => {
        document.getElementById(id).value = '';
      });
      document.getElementById('svGioiTinh').value = 'NAM';
      document.getElementById('svTrangThaiO').value = 'DANG_O';
      document.getElementById('studentModal').classList.add('show');
    }

    function editStudent(mssv) {
      const s = STATE.students.find(x => x.mssv === mssv);
      if (!s) return;
      document.getElementById('svMssv').value = s.mssv;
      document.getElementById('svHoTen').value = s.hoTen;
      document.getElementById('svGioiTinh').value = s.gioiTinh === 'NU' ? 'NU' : 'NAM';
      document.getElementById('svPhong').value = s.phong;
      document.getElementById('svKhoa').value = s.khoa;
      document.getElementById('svEmail').value = s.email;
      document.getElementById('svSdt').value = s.soDienThoai;
      document.getElementById('svHanTuLanh').value = vnToIso(s.hanTuLanh);
      document.getElementById('svTrangThaiO').value = s.trangThaiO;
      document.getElementById('svGhiChu').value = s.ghiChu || '';
      document.getElementById('studentModal').classList.add('show');
    }

    async function submitStudentModal() {
      const res = await apiCall('saveStudent', {
        mssv: document.getElementById('svMssv').value.trim(),
        hoTen: document.getElementById('svHoTen').value.trim(),
        gioiTinh: document.getElementById('svGioiTinh').value,
        phong: document.getElementById('svPhong').value.trim(),
        khoa: document.getElementById('svKhoa').value.trim(),
        email: document.getElementById('svEmail').value.trim(),
        soDienThoai: document.getElementById('svSdt').value.trim(),
        hanTuLanh: isoToVn(document.getElementById('svHanTuLanh').value),
        trangThaiO: document.getElementById('svTrangThaiO').value,
        ghiChu: document.getElementById('svGhiChu').value.trim()
      });
      showToast(res.message);
      if (res.ok) {
        STATE.students = res.students;
        if (res.dataSvPreview) STATE.dataSvPreview = res.dataSvPreview;
        rebuildDatalists();
        closeModal('studentModal');
        renderStudents();
      }
    }

    async function removeStudent(mssv) {
      const ok = await openConfirmModal('Xóa sinh viên ' + mssv + ' khỏi DataSinhVien?');
      if (!ok) return;
      const res = await apiCall('deleteStudent', { mssv });
      showToast(res.message);
      if (res.ok) {
        STATE.students = res.students;
        if (res.dataSvPreview) STATE.dataSvPreview = res.dataSvPreview;
        rebuildDatalists();
        renderStudents();
        renderDataSvSyncBanner();
      }
    }

    /* ================= BÁO CÁO, CẤU HÌNH & PHÂN QUYỀN ================= */
    function renderReportStats() {
      const reportBuckets = [
        { key: 'XE_NOI_TRU_T', label: 'XE NỘI TRÚ - THẺ CHỮ T (T001–T399)', color: '#1d4ed8' },
        { key: 'XE_NOI_TRU_S', label: 'XE NỘI TRÚ - THẺ CHỮ S (S001–S999)', color: '#be185d' },
        { key: 'SAC_DIEN', label: '⚡ TIỀN SẠC XE ĐIỆN (THÁNG)', color: '#0d9488' },
        { key: 'XE_NGOAI_1', label: 'XE NGOÀI - LOẠI 1 (T401–T599)', color: '#c2410c' },
        { key: 'XE_NGOAI_2', label: 'XE NGOÀI - LOẠI 2 (T401–T599)', color: '#ea580c' },
        { key: 'XE_NGOAI_3', label: 'XE NGOÀI - LOẠI 3 (T401–T599)', color: '#9a3412' },
        { key: 'XE_NGOAI_4', label: '🏦 XE NGOÀI - LOẠI 4 - SACOMBANK (T401–T599)', color: '#0369a1' },
        { key: 'TU_LANH', label: 'TIỀN TỦ LẠNH', color: '#0f4c81' },
        { key: 'HS_MOI', label: 'HỒ SƠ SINH VIÊN MỚI', color: '#0f4c81' },
        { key: 'MAY_GIAT', label: 'TIỀN MÁY GIẶT', color: '#0f4c81' },
        { key: 'XE_LUOT', label: 'TIỀN XE LƯỢT', color: '#0f4c81' }
      ];

      const sums = {};
      const counts = {};
      reportBuckets.forEach(b => { sums[b.key] = 0; counts[b.key] = 0; });
      let total = 0;
      let pendingTotal = 0;
      let pendingCount = 0;

      STATE.transactions.forEach(t => {
        const val = Number(t.thanhTien) || 0;
        if (t.trangThai === 'CHO_THANH_TOAN') {
          pendingTotal += val;
          pendingCount += 1;
          return;
        }
        let k = canonVehCat(t.loaiDichVu);
        if (k === 'XE_NOI_TRU') k = /^S\d+$/i.test(t.soTheXe) ? 'XE_NOI_TRU_S' : 'XE_NOI_TRU_T';
        total += val;
        if (sums[k] !== undefined) {
          sums[k] += val;
          counts[k] += 1;
        }
      });

      const overdueParking = STATE.vehicles.filter(v => v.trangThaiXe !== 'DA_HUY' && !isFreeGuestType(v.phanLoaiXe) && !v.conHan).length;
      const overdueCharging = STATE.vehicles.filter(v => v.trangThaiXe !== 'DA_HUY' && v.laXeDien && !v.conHanSac).length;

      let html = `
        <div class="stat-box" style="border-left-color:var(--success);">
          <div class="label">TỔNG THỰC THU (ĐÃ THANH TOÁN)</div>
          <div class="val" style="color:var(--success);">${total.toLocaleString('vi-VN')} đ</div>
          <div class="sub">Quá hạn xe: ${overdueParking} • Quá hạn sạc: ${overdueCharging}</div>
        </div>
        <div class="stat-box" style="border-left-color:#d97706;">
          <div class="label">⏳ PHIẾU CHỜ THANH TOÁN (CHƯA LÊN HẠN)</div>
          <div class="val" style="color:#b45309;">${pendingTotal.toLocaleString('vi-VN')} đ</div>
          <div class="sub">${pendingCount} phiếu đang chờ khách nộp tiền</div>
        </div>
      `;
      reportBuckets.forEach(b => {
        html += `
          <div class="stat-box" style="border-left-color:${b.color};">
            <div class="label">${b.label}</div>
            <div class="val">${sums[b.key].toLocaleString('vi-VN')} đ</div>
            <div class="sub">${counts[b.key]} phiếu thu</div>
          </div>
        `;
      });
      document.getElementById('reportCards').innerHTML = html;
    }

    function exportTransactionsCsv() {
      const headers = ['Mã PT', 'Ngày lập', 'Trạng thái TT', 'Dịch vụ', 'Chế độ thu', 'Kỳ mô tả', 'Từ ngày', 'Hạn dự kiến / Hạn mới', 'MSSV', 'Họ tên', 'Phòng', 'Email', 'Số thẻ xe', 'Biển số xe', 'Số lượng/Tháng', 'Đơn giá', 'Thành tiền', 'HTTT', 'Ghi chú', 'Người thu'];
      const rows = STATE.transactions.map(t => [
        t.maGD, t.ngayThu, t.trangThai === 'CHO_THANH_TOAN' ? 'Chờ thanh toán' : 'Đã thanh toán',
        SERVICE_NAMES[t.loaiDichVu] || t.loaiDichVu, MODE_SHORT[t.cheDoThu] || t.cheDoThu,
        t.kyMoTa, t.tuNgay, t.denNgay, t.mssv, t.hoTen, t.phong, t.email, t.soTheXe, t.bienSoXe,
        t.soLuong, t.donGia, t.thanhTien, t.phuongThuc, t.ghiChu, t.nguoiThu
      ]);
      const csv = '\uFEFF' + [headers, ...rows].map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'So_Cai_Dich_Vu_Va_Sac_Xe_Dien_KTX_HCMUE.csv';
      a.click();
    }

    function populateSettingsForm() {
      SETTING_KEYS.forEach(k => {
        const el = document.getElementById('set_' + k);
        if (el) {
          let val = STATE.settings[k];
          if ((val === undefined || val === '') && k === 'GIA_XE_NGOAI_1') val = STATE.settings.GIA_XE_NGOAI || '150000';
          if ((val === undefined || val === '') && k === 'QUYEN_BAM_THANH_TOAN') val = 'admin,ke_toan,nguoi_thanh_toan';
          if ((val === undefined || val === '') && k === 'BANKOPENAPI_BASE_URL') val = 'https://app.bankopenapi.com/api/v1';
          if ((val === undefined || val === '') && k === 'NGAN_HANG_BIN') val = '970403';
          el.value = val ?? '';
        }
      });
      const whEl = document.getElementById('uiBoaWebhookUrl');
      if (whEl) {
        const gasExecBase = getGasApiUrl() || STATE.webAppUrl || '';
        if (STATE.webhookUrl && STATE.webhookUrl.indexOf('http') === 0) {
          whEl.value = STATE.webhookUrl;
        } else if (gasExecBase) {
          const tokMatch = (STATE.webhookUrl || '').match(/webhook_token=([^&]+)/);
          whEl.value = gasExecBase + '?source=bankopenapi' + (tokMatch ? ('&webhook_token=' + tokMatch[1]) : '');
        } else {
          whEl.value = '';
        }
      }
      const badgeEl = document.getElementById('boaKeyStatusBadge');
      if (badgeEl) {
        if (STATE.bankOpenApiMeta && STATE.bankOpenApiMeta.hasApiKey) {
          badgeEl.textContent = `Đã lưu khóa: ${STATE.bankOpenApiMeta.maskedApiKey} (${STATE.bankOpenApiMeta.isSandboxKey ? 'Sandbox' : 'Live'})`;
          badgeEl.style.color = 'var(--success)';
        } else {
          badgeEl.textContent = 'Chưa lưu API Key';
          badgeEl.style.color = '#b45309';
        }
      }
      const keyIn = document.getElementById('boaApiKeyInput');
      const secIn = document.getElementById('boaWebhookSecretInput');
      if (keyIn) keyIn.value = '';
      if (secIn) secIn.value = '';
    }

    function fillCurrentWebAppPaymentLink() {
      // Khi chạy trên GitHub Pages / tên miền riêng (*.github.io / *.ktxhcmue.com), ưu tiên lấy link trang giao diện hiện tại để sinh viên mở thẳng ra cổng QR
      const curPage = (window.location && /^https?:/i.test(window.location.protocol || ''))
        ? (window.location.origin + window.location.pathname)
        : '';
      const link = (!isGasEnv() && curPage) ? curPage : (STATE.webAppUrl || curPage);
      document.getElementById('set_LINK_THANH_TOAN').value = link;
      showToast('Đã điền đường link trang thanh toán hiện tại: ' + link);
    }

    function onSelectBankBinChange() {
      const sel = document.getElementById('set_NGAN_HANG_BIN');
      const opt = sel.options[sel.selectedIndex];
      if (opt && opt.dataset.name) {
        document.getElementById('set_NGAN_HANG_TEN').value = opt.dataset.name;
      }
    }

    async function testBankOpenApiConnectionUi() {
      const apiKey = document.getElementById('boaApiKeyInput').value.trim();
      const baseUrl = document.getElementById('set_BANKOPENAPI_BASE_URL').value.trim();
      try {
        const res = await apiCall('testBankOpenApiConnection', { apiKey, baseUrl });
        showToast(res.message);
        if (res.ok && Array.isArray(res.bankAccounts)) {
          const dl = document.getElementById('dlBoaBankAccounts');
          if (dl) {
            dl.innerHTML = res.bankAccounts.map(b => `<option value="${esc(b.id)}">${esc(b.label || ((b.bank && b.bank.name) + ' ' + b.accountNumber))}</option>`).join('');
          }
          if (res.bankAccounts.length > 0 && !document.getElementById('set_BANKOPENAPI_BANK_ACCOUNT_ID').value) {
            document.getElementById('set_BANKOPENAPI_BANK_ACCOUNT_ID').value = res.bankAccounts[0].id;
          }
        }
      } catch (err) {
        showToast('Lỗi kiểm tra BankOpenAPI: ' + (err.message || err));
      }
    }

    async function saveAppSettings() {
      const payload = {};
      SETTING_KEYS.forEach(k => {
        const el = document.getElementById('set_' + k);
        if (el) payload[k] = el.value;
      });
      const apiKeyIn = document.getElementById('boaApiKeyInput').value.trim();
      const whSecIn = document.getElementById('boaWebhookSecretInput').value.trim();
      if (apiKeyIn) payload.BANKOPENAPI_API_KEY_INPUT = apiKeyIn;
      if (whSecIn) payload.BANKOPENAPI_WEBHOOK_SECRET_INPUT = whSecIn;

      const res = await apiCall('saveSettings', payload);
      showToast(res.message);
      if (res.ok) {
        STATE.settings = res.settings;
        if (res.webhookUrl) STATE.webhookUrl = res.webhookUrl;
        if (res.bankOpenApiMeta) STATE.bankOpenApiMeta = res.bankOpenApiMeta;
        if (res.canConfirmPayment !== undefined && STATE.user) STATE.user.canConfirmPayment = res.canConfirmPayment;
        populateSettingsForm();
        applyRoleUI();
        onServiceTypeChange();
        renderTransactions();
        renderZoneCapacityStats();
        renderVehicles();
      }
    }

    /* ================= PHÂN QUYỀN BẤM THANH TOÁN, GỬI MAIL ĐỀ NGHỊ TT, LỊCH SỬ TT & TRA CỨU QR BANKOPENAPI ================= */
    function canCurrentUserConfirmPayment() {
      if (!STATE.user) return false;
      const role = String(STATE.user.vaiTro || '').toLowerCase();
      if (role === 'admin') return true;
      if (STATE.user.canConfirmPayment === true) return true;
      const rolesRaw = String((STATE.settings && STATE.settings.QUYEN_BAM_THANH_TOAN) || 'admin,ke_toan,nguoi_thanh_toan').toLowerCase();
      if (rolesRaw.split(/[,;\s]+/).includes(role)) return true;
      const emailsRaw = String((STATE.settings && STATE.settings.DS_USER_BAM_THANH_TOAN) || '').toLowerCase();
      if (emailsRaw && emailsRaw.split(/[,;\s\n]+/).map(s => s.trim()).includes(String(STATE.user.email || '').toLowerCase())) return true;
      return false;
    }

    async function sendSinglePaymentEmail(maGD) {
      const tx = (STATE.transactions || []).find(t => t.maGD === maGD);
      if (!tx) return;
      const ok = await openConfirmModal(
        `Gửi email đề nghị thanh toán (kèm nút bấm mở link mã VietQR) cho phiếu ${tx.maGD} — ${tx.hoTen || tx.mssv} (${Number(tx.thanhTien).toLocaleString('vi-VN')} VNĐ)?`
      );
      if (!ok) return;
      const res = await apiCall('sendPaymentRequestEmails', { maGDs: [maGD] });
      showToast(res.message);
      if (res.ok) {
        STATE.transactions = res.transactions;
        if (res.mailQuota !== undefined) {
          STATE.mailQuota = res.mailQuota;
          document.getElementById('uiMailQuota').textContent = STATE.mailQuota;
        }
        renderTransactions();
      }
    }

    async function sendSelectedPaymentEmails() {
      const ids = Array.from(SELECTED_PENDING_TX_IDS);
      if (!ids.length) return showToast('Vui lòng tích chọn ít nhất 1 phiếu chờ thanh toán để gửi email đề nghị thanh toán.');
      const ok = await openConfirmModal(
        `Admin xác nhận gửi email đề nghị thanh toán (kèm đường link thanh toán VietQR đã cài đặt) cho ${ids.length} phiếu đang chọn?`
      );
      if (!ok) return;
      const btn = document.getElementById('btnBatchSendPayMail');
      if (btn) btn.disabled = true;
      try {
        const res = await apiCall('sendPaymentRequestEmails', { maGDs: ids });
        showToast(res.message);
        if (res.ok) {
          STATE.transactions = res.transactions;
          if (res.mailQuota !== undefined) {
            STATE.mailQuota = res.mailQuota;
            document.getElementById('uiMailQuota').textContent = STATE.mailQuota;
          }
          renderTransactions();
        }
      } catch (err) {
        showToast('Lỗi gửi mail đề nghị thanh toán: ' + (err.message || err));
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    async function runManualBankOpenApiSync() {
      try {
        const res = await apiCall('syncBankOpenApiPayments', {});
        showToast(res.message);
        if (res.ok) {
          if (res.transactions) STATE.transactions = res.transactions;
          if (res.paymentHistory) STATE.paymentHistory = res.paymentHistory;
          if (res.vehicles) STATE.vehicles = res.vehicles;
          if (res.students) STATE.students = res.students;
          renderTransactions();
          renderPaymentHistory();
          renderZoneCapacityStats();
          renderVehicles();
          renderStudents();
          renderReportStats();
        }
      } catch (err) {
        showToast('Lỗi đối soát BankOpenAPI: ' + (err.message || err));
      }
    }

    /* ----- TAB 1C: LỊCH SỬ THANH TOÁN & THỐNG KÊ THEO USER NGƯỜI BẤM THANH TOÁN ----- */
    function renderPaymentHistory() {
      const list = STATE.paymentHistory || [];
      const actorSel = document.getElementById('filterPayHistActor');
      if (actorSel) {
        const curVal = actorSel.value || 'ALL';
        const actors = Array.from(new Set(list.map(x => x.tenNguoiBamThanhToan).filter(Boolean)));
        actorSel.innerHTML = '<option value="ALL">-- Tất cả User bấm thanh toán &amp; Tự động --</option>' +
          actors.map(a => `<option value="${esc(a)}" ${a === curVal ? 'selected' : ''}>${esc(a)}</option>`).join('');
      }

      const q = (document.getElementById('filterPayHistSearch')?.value || '').trim().toLowerCase();
      const actorFilter = actorSel ? actorSel.value : 'ALL';
      const channelFilter = document.getElementById('filterPayHistChannel')?.value || 'ALL';

      let sumAll = 0, countAuto = 0, sumAuto = 0, countManual = 0, sumManual = 0;
      list.forEach(item => {
        const amt = Number(item.soTien) || 0;
        sumAll += amt;
        if (String(item.kenhGachNo || '').startsWith('BANKOPENAPI')) {
          countAuto++;
          sumAuto += amt;
        } else {
          countManual++;
          sumManual += amt;
        }
      });

      const statsGrid = document.getElementById('payHistStatsGrid');
      if (statsGrid) {
        statsGrid.innerHTML = `
          <div class="zone-card" style="border-left:4px solid var(--success);">
            <div class="zone-card-title"><span>TỔNG ĐÃ THANH TOÁN</span><span class="badge badge-paid">${list.length} lượt</span></div>
            <div class="zone-card-num" style="color:var(--success);">${sumAll.toLocaleString('vi-VN')} đ</div>
            <div class="zone-card-sub">Toàn bộ hóa đơn đã gạch nợ &amp; nâng hạn</div>
          </div>
          <div class="zone-card" style="border-left:4px solid #1d4ed8;">
            <div class="zone-card-title"><span>👤 USER BẤM THANH TOÁN</span><span class="badge badge-nam">${countManual} lượt</span></div>
            <div class="zone-card-num">${sumManual.toLocaleString('vi-VN')} đ</div>
            <div class="zone-card-sub">Thu ngân / Kế toán / Admin xác nhận</div>
          </div>
          <div class="zone-card" style="border-left:4px solid #0d9488;">
            <div class="zone-card-title"><span>⚡ GẠCH NỢ TỰ ĐỘNG BANKOPENAPI</span><span class="badge badge-ev">${countAuto} lượt</span></div>
            <div class="zone-card-num" style="color:#0f766e;">${sumAuto.toLocaleString('vi-VN')} đ</div>
            <div class="zone-card-sub">Khớp mã VietQR tự động 24/7</div>
          </div>
        `;
      }

      const filtered = list.filter(x => {
        if (actorFilter !== 'ALL' && x.tenNguoiBamThanhToan !== actorFilter) return false;
        const isBoa = String(x.kenhGachNo || '').startsWith('BANKOPENAPI');
        if (channelFilter === 'BANKOPENAPI' && !isBoa) return false;
        if (channelFilter === 'THU_CONG' && isBoa) return false;
        if (q) {
          const hay = [x.maLichSu, x.maGD, x.soTheXe, x.bienSoXe, x.mssv, x.hoTen, x.phong, x.tenNguoiBamThanhToan, x.maThamChieuNH].join(' ').toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      const tbody = document.getElementById('payHistTableBody');
      if (!tbody) return;
      if (!filtered.length) {
        tbody.innerHTML = '<tr><td colspan="11" style="text-align:center;padding:20px;color:var(--muted);">Chưa có lịch sử thanh toán khớp bộ lọc.</td></tr>';
        return;
      }

      tbody.innerHTML = filtered.slice(0, 300).map(x => {
        const isBoa = String(x.kenhGachNo || '').startsWith('BANKOPENAPI');
        const channelBadge = isBoa
          ? '<span class="badge badge-ev">⚡ BankOpenAPI Auto</span>'
          : '<span class="badge badge-nam">👤 User bấm TT</span>';

        return `
          <tr>
            <td><strong>${esc(x.maLichSu)}</strong></td>
            <td style="font-size:12px;">${esc(x.thoiGianThanhToan)}</td>
            <td><strong style="color:var(--primary);">${esc(x.maGD)}</strong></td>
            <td>
              <div style="font-weight:600;">${esc(x.hoTen)}</div>
              <div style="font-size:11px;color:var(--muted);">${esc(x.mssv || '-')}</div>
            </td>
            <td>${esc(x.phong || '-')}</td>
            <td>
              <div><span class="badge badge-service">${esc(SERVICE_NAMES[x.loaiDichVu] || x.loaiDichVu)}</span></div>
              <div style="margin-top:3px;">${x.soTheXe ? cardTagHtml(x.soTheXe) + ' ' : ''}${esc(x.bienSoXe || '')}</div>
            </td>
            <td style="font-size:12px;">
              <span style="color:var(--muted);">${esc(x.hanCu || '-')}</span> &rarr;
              <strong style="color:var(--success);">${esc(x.hanMoi || '-')}</strong>
            </td>
            <td style="font-weight:700;color:var(--success);white-space:nowrap;">${Number(x.soTien || 0).toLocaleString('vi-VN')} đ</td>
            <td>${channelBadge}</td>
            <td style="font-weight:600;font-size:12px;">${esc(x.tenNguoiBamThanhToan || '-')}</td>
            <td style="font-size:12px;color:var(--muted);">${esc(x.maThamChieuNH || '-')}</td>
          </tr>
        `;
      }).join('');
    }

    function exportPaymentHistoryExcel() {
      const list = STATE.paymentHistory || [];
      if (!list.length) return showToast('Chưa có lịch sử thanh toán để xuất Excel.');
      let total = 0;
      const rowsHtml = list.map((x, idx) => {
        const amt = Number(x.soTien) || 0;
        total += amt;
        return `<tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td style="mso-number-format:'\\@';">${esc(x.maLichSu)}</td>
          <td style="mso-number-format:'\\@';">${esc(x.thoiGianThanhToan)}</td>
          <td style="mso-number-format:'\\@';font-weight:bold;">${esc(x.maGD)}</td>
          <td>${esc(x.hoTen)}</td>
          <td style="mso-number-format:'\\@';">${esc(x.mssv)}</td>
          <td style="mso-number-format:'\\@';">${esc(x.phong)}</td>
          <td>${esc(SERVICE_NAMES[x.loaiDichVu] || x.loaiDichVu)}</td>
          <td style="mso-number-format:'\\@';">${esc(x.soTheXe)}</td>
          <td style="mso-number-format:'\\@';">${esc(x.hanCu)} -> ${esc(x.hanMoi)}</td>
          <td style="text-align:right;font-weight:bold;mso-number-format:'#,##0';">${amt}</td>
          <td>${String(x.kenhGachNo).startsWith('BANKOPENAPI') ? 'BankOpenAPI Tự động' : 'User bấm thủ công'}</td>
          <td>${esc(x.tenNguoiBamThanhToan)}</td>
          <td style="mso-number-format:'\\@';">${esc(x.maThamChieuNH)}</td>
        </tr>`;
      }).join('');

      const doc = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
        <head><meta charset="UTF-8"><style>table{border-collapse:collapse;}th,td{border:1px solid #334155;padding:5px 8px;font-family:Arial;font-size:10.5pt;}th{background:#dcfce7;font-weight:bold;}</style></head>
        <body><table>
          <tr><td colspan="14" style="font-size:13pt;font-weight:bold;text-align:center;border:none;padding:8px;">LỊCH SỬ THANH TOÁN &amp; GẠCH NỢ HÓA ĐƠN — KTX ĐHSP TP.HCM</td></tr>
          <thead><tr><th>STT</th><th>Mã LS</th><th>Thời gian TT</th><th>Mã phiếu thu</th><th>Họ và tên</th><th>MSSV</th><th>Phòng</th><th>Dịch vụ</th><th>Số thẻ</th><th>Hạn cũ -> Hạn mới</th><th>Số tiền (VNĐ)</th><th>Kênh gạch nợ</th><th>User người bấm TT</th><th>Mã tham chiếu NH</th></tr></thead>
          <tbody>${rowsHtml}<tr style="font-weight:bold;background:#f1f5f9;"><td colspan="10" style="text-align:right;">TỔNG CỘNG:</td><td style="text-align:right;mso-number-format:'#,##0';">${total}</td><td colspan="3"></td></tr></tbody>
        </table></body></html>`;

      const blob = new Blob(['\uFEFF' + doc], { type: 'application/vnd.ms-excel;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `Lich_Su_Thanh_Toan_KTX_${todayIso()}.xls`;
      a.click();
    }

    /* ----- CHUẨN VIETQR EMVCo NAPAS + VẼ MÃ QR VECTOR SVG & CỔNG TRA CỨU SINH VIÊN ----- */
    function getInitialUrlQueryParams() {
      if (window.__GAS_BOOT_PARAMS__ && (window.__GAS_BOOT_PARAMS__.pay || window.__GAS_BOOT_PARAMS__.mssv)) {
        return window.__GAS_BOOT_PARAMS__;
      }
      try {
        const sp = new URLSearchParams(window.location.search || '');
        return { pay: sp.get('pay') || sp.get('maGD') || '', mssv: sp.get('mssv') || sp.get('q') || '' };
      } catch (e) {
        return { pay: '', mssv: '' };
      }
    }

    function tlvClient(id, val) {
      const s = String(val || '');
      return id + String(s.length).padStart(2, '0') + s;
    }

    function crc16Client(str) {
      let crc = 0xffff;
      for (let i = 0; i < str.length; i++) {
        crc ^= str.charCodeAt(i) << 8;
        for (let j = 0; j < 8; j++) {
          crc = (crc & 0x8000) ? (((crc << 1) ^ 0x1021) & 0xffff) : ((crc << 1) & 0xffff);
        }
      }
      return crc.toString(16).toUpperCase().padStart(4, '0');
    }

    function buildEmvVietQrClient(bankBin, accountNumber, amount, content) {
      const bin = String(bankBin || '970403').trim();
      const acc = String(accountNumber || '').replace(/\s+/g, '');
      const amt = Math.max(0, Math.round(Number(amount) || 0));
      const cleanContent = stripAccentsClient(content || '').toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 25);
      const merchant = tlvClient('00', 'A000000727') + tlvClient('01', tlvClient('00', bin) + tlvClient('01', acc)) + tlvClient('02', 'QRIBFTTA');
      const payload =
        tlvClient('00', '01') +
        tlvClient('01', amt > 0 ? '12' : '11') +
        tlvClient('38', merchant) +
        tlvClient('53', '704') +
        (amt > 0 ? tlvClient('54', String(amt)) : '') +
        tlvClient('58', 'VN') +
        (cleanContent ? tlvClient('62', tlvClient('08', cleanContent)) : '') +
        '6304';
      return payload + crc16Client(payload);
    }

    function renderQrSvgFromPayload(payloadStr) {
      if (!payloadStr) return '<div style="padding:20px;color:var(--danger);">Thiếu dữ liệu VietQR</div>';
      if (typeof qrcode === 'function') {
        const qr = qrcode(0, 'M');
        qr.addData(payloadStr);
        qr.make();
        return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
      }
      return `<div style="padding:18px;font-size:12px;color:var(--primary);max-width:210px;word-break:break-all;">Mã EMVCo VietQR:<br><code>${esc(payloadStr)}</code></div>`;
    }

    function copyTextValue(val, label) {
      const text = String(val || '').trim();
      if (!text) return;
      const done = () => showToast(`Đã sao chép ${label}: ${text}`);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopyExec(text, done));
      } else {
        fallbackCopyExec(text, done);
      }
    }

    function fallbackCopyExec(text, cb) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); if (cb) cb(); } catch (e) {}
      document.body.removeChild(ta);
    }

    let _qrPollTimer = null;
    function stopQrPolling() {
      if (_qrPollTimer) {
        clearInterval(_qrPollTimer);
        _qrPollTimer = null;
      }
    }

    function switchLoginPortalView(viewMode) {
      stopQrPolling();
      const isStudent = viewMode === 'STUDENT';
      document.getElementById('btnPortalStaff').classList.toggle('active', !isStudent);
      document.getElementById('btnPortalStudent').classList.toggle('active', isStudent);
      document.getElementById('staffLoginPanel').classList.toggle('hidden', isStudent);
      document.getElementById('studentLookupPanel').classList.toggle('hidden', !isStudent);
    }

    function quickFillStudentLookup(val) {
      document.getElementById('pubInvoiceQuery').value = val;
      runPublicInvoiceLookup();
    }

    async function runPublicInvoiceLookup(autoOpenMaGD = '') {
      stopQrPolling();
      const q = document.getElementById('pubInvoiceQuery').value.trim();
      const resBox = document.getElementById('pubLookupResultArea');
      const qrBox = document.getElementById('pubQrPaymentBox');
      qrBox.classList.add('hidden');
      qrBox.innerHTML = '';

      if (!q) return showToast('Vui lòng nhập MSSV, Số thẻ xe, Biển số hoặc Mã phiếu thu.');
      resBox.innerHTML = '<div style="padding:12px;text-align:center;color:var(--muted);font-size:13px;">Đang tra cứu hóa đơn...</div>';

      try {
        const res = await apiCall('publicLookupInvoices', { query: q });
        if (!res.ok) {
          resBox.innerHTML = `<div style="padding:12px;background:#fef2f2;border:1px solid #fecaca;border-radius:8px;color:#b91c1c;font-size:12.5px;">${esc(res.message)}</div>`;
          return;
        }

        const unpaid = res.unpaidInvoices || [];
        const paid = res.recentPaidInvoices || [];
        let htmlOut = '';

        if (unpaid.length > 0) {
          htmlOut += `<div style="font-size:12.5px;font-weight:700;color:#b45309;margin:8px 0 6px;">⏳ Có ${unpaid.length} hóa đơn chưa thanh toán:</div>`;
          htmlOut += unpaid.map(inv => `
            <div style="border:1.5px solid #fde68a;background:#fffbeb;border-radius:10px;padding:10px 12px;margin-bottom:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <div>
                  <strong style="color:var(--primary);font-size:13.5px;">${esc(inv.maGD)}</strong> •
                  <span class="badge badge-service">${esc(inv.tenDichVu)}</span>
                </div>
                <strong style="color:#b91c1c;font-size:14.5px;">${Number(inv.thanhTien).toLocaleString('vi-VN')} đ</strong>
              </div>
              <div style="font-size:12px;color:#334155;margin-top:4px;">
                Họ tên: <strong>${esc(inv.hoTen || '-')}</strong> ${inv.phong ? ('(Phòng ' + esc(inv.phong) + ')') : ''}
                ${inv.soTheXe ? ('• Thẻ: <strong>' + esc(inv.soTheXe) + '</strong>') : ''}
              </div>
              <div style="font-size:12px;color:var(--muted);margin-top:2px;">
                Kỳ: ${esc(inv.kyMoTa)} • Hạn mới sau thanh toán: <strong style="color:var(--success);">${esc(inv.hanMoi)}</strong>
              </div>
              <div style="margin-top:8px;text-align:right;">
                <button type="button" class="btn btn-primary btn-sm" onclick="loadStudentInvoiceQr('${esc(inv.maGD)}', 'pubQrPaymentBox')">📱 Bấm lấy mã QR thanh toán</button>
              </div>
            </div>
          `).join('');
        } else {
          htmlOut += `<div style="padding:12px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;color:#166534;font-size:13px;font-weight:600;margin-bottom:8px;">✅ Bạn không còn hóa đơn nợ nào chưa thanh toán!</div>`;
        }

        if (paid.length > 0) {
          htmlOut += `<div style="font-size:11.5px;color:var(--muted);margin-top:6px;">Hóa đơn đã thanh toán gần đây: ` +
            paid.map(p => `${esc(p.maGD)} (${Number(p.thanhTien).toLocaleString('vi-VN')}đ — Hạn: ${esc(p.hanMoi)})`).join(' • ') +
            `</div>`;
        }

        resBox.innerHTML = htmlOut;

        if (autoOpenMaGD && unpaid.some(x => x.maGD.toUpperCase() === autoOpenMaGD.toUpperCase())) {
          loadStudentInvoiceQr(autoOpenMaGD, 'pubQrPaymentBox');
        } else if (unpaid.length === 1) {
          loadStudentInvoiceQr(unpaid[0].maGD, 'pubQrPaymentBox');
        }
      } catch (err) {
        resBox.innerHTML = `<div style="padding:10px;color:var(--danger);font-size:12.5px;">Lỗi tra cứu: ${esc(err.message || err)}</div>`;
      }
    }

    function buildQrPaymentCardHtml(qrData, containerId) {
      const svgHtml = renderQrSvgFromPayload(qrData.qrPayload);
      const isBoa = qrData.provider === 'BANKOPENAPI';
      return `
        <div style="text-align:center;">
          <div style="font-size:13px;font-weight:700;color:var(--primary);margin-bottom:4px;">
            QUÉT MÃ VIETQR THANH TOÁN HÓA ĐƠN ${esc(qrData.maGD)}
          </div>
          <div style="font-size:11.5px;color:var(--muted);margin-bottom:8px;">
            ${isBoa ? '<span class="badge badge-ev">⚡ Tự động gạch nợ qua BankOpenAPI.com</span>' : '<span class="badge badge-mode">Mã chuẩn NAPAS VietQR 24/7</span>'}
          </div>
          <div class="qr-svg-wrap">${svgHtml}</div>
        </div>
        <div style="margin-top:12px;background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:8px 12px;">
          <div class="copy-row">
            <span>Ngân hàng: <strong>${esc(qrData.bankName)}</strong></span>
          </div>
          <div class="copy-row">
            <span>Số tài khoản: <strong style="color:var(--primary);">${esc(qrData.accountNumber)}</strong></span>
            <button type="button" class="btn btn-outline btn-sm" style="padding:2px 8px;font-size:11px;" onclick="copyTextValue('${esc(qrData.accountNumber)}', 'Số tài khoản')">Chép</button>
          </div>
          <div class="copy-row">
            <span>Chủ TK: <strong>${esc(qrData.accountName)}</strong></span>
          </div>
          <div class="copy-row">
            <span>Số tiền: <strong style="color:#b91c1c;font-size:14px;">${Number(qrData.amount).toLocaleString('vi-VN')} VNĐ</strong></span>
            <button type="button" class="btn btn-outline btn-sm" style="padding:2px 8px;font-size:11px;" onclick="copyTextValue('${qrData.amount}', 'Số tiền')">Chép</button>
          </div>
          <div class="copy-row">
            <span>Nội dung CK: <strong style="color:#0f766e;background:#ccfbf1;padding:2px 6px;border-radius:4px;">${esc(qrData.transferContent)}</strong></span>
            <button type="button" class="btn btn-outline btn-sm" style="padding:2px 8px;font-size:11px;" onclick="copyTextValue('${esc(qrData.transferContent)}', 'Nội dung chuyển khoản')">Chép</button>
          </div>
        </div>
        <div style="font-size:11.5px;color:#b45309;margin-top:8px;text-align:center;font-weight:600;">
          ⚠️ Giữ nguyên nội dung chuyển khoản <code>${esc(qrData.transferContent)}</code> và đúng số tiền để hệ thống tự động gạch nợ &amp; nâng hạn đến <strong>${esc(qrData.hanMoi)}</strong>.
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:10px;">
          ${qrData.hostedUrl ? `<a href="${esc(qrData.hostedUrl)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm" style="justify-content:center;text-decoration:none;">🔗 Mở trang thanh toán BankOpenAPI (Mở App Ngân hàng)</a>` : ''}
          <button type="button" class="btn btn-success btn-sm" style="justify-content:center;" onclick="checkInvoiceAutoPaidNow('${esc(qrData.maGD)}', '${containerId}')">
            🔄 Tôi đã chuyển khoản — Kiểm tra gạch nợ ngay
          </button>
          ${(!isGasEnv() || (qrData.isSandbox && STATE.token)) ? `
            <button type="button" class="btn btn-ev btn-sm" style="justify-content:center;" onclick="simulateSandboxAutoPayUi('${esc(qrData.maGD)}', '${containerId}')">
              🧪 Giả lập khách vừa chuyển khoản qua BankOpenAPI (Test gạch nợ tự động)
            </button>` : ''}
        </div>
      `;
    }

    async function loadStudentInvoiceQr(maGD, containerId) {
      stopQrPolling();
      const box = document.getElementById(containerId);
      if (!box) return;
      box.classList.remove('hidden');
      box.innerHTML = '<div style="padding:16px;text-align:center;font-size:13px;color:var(--muted);">Đang khởi tạo mã VietQR thanh toán...</div>';

      try {
        const res = await apiCall('publicGetInvoiceQr', { maGD });
        if (!res.ok) {
          box.innerHTML = `<div style="padding:12px;color:var(--danger);">${esc(res.message)}</div>`;
          return;
        }
        if (res.alreadyPaid) {
          box.innerHTML = `<div style="padding:14px;background:#f0fdf4;border:1px solid #86efac;border-radius:8px;color:#166534;font-weight:700;text-align:center;">✅ ${esc(res.message)} (Hạn mới: ${esc(res.hanMoi || '-')})</div>`;
          return;
        }
        box.innerHTML = buildQrPaymentCardHtml(res, containerId);

        // Tự động kiểm tra trạng thái gạch nợ mỗi 10 giây khi đang mở mã QR
        _qrPollTimer = setInterval(() => {
          checkInvoiceAutoPaidNow(maGD, containerId, true);
        }, 10000);
      } catch (err) {
        box.innerHTML = `<div style="padding:12px;color:var(--danger);">Lỗi tạo QR: ${esc(err.message || err)}</div>`;
      }
    }

    async function checkInvoiceAutoPaidNow(maGD, containerId, silent = false) {
      try {
        const res = await apiCall('publicCheckInvoicePaid', { maGD });
        if (res.ok && res.paid) {
          stopQrPolling();
          const box = document.getElementById(containerId);
          if (box) {
            box.innerHTML = `
              <div style="padding:16px;background:#ecfdf5;border:2px solid #10b981;border-radius:10px;text-align:center;">
                <div style="font-size:16px;font-weight:800;color:#047857;margin-bottom:6px;">✅ ĐÃ GẠCH NỢ TỰ ĐỘNG THÀNH CÔNG!</div>
                <div style="font-size:13px;color:#065f46;">Mã hóa đơn <strong>${esc(res.maGD)}</strong> đã chuyển sang trạng thái <strong>Đã thanh toán</strong>.</div>
                <div style="font-size:13.5px;color:#047857;margin-top:4px;">Hạn mới đã cập nhật: <strong>${esc(res.hanMoi || 'Thành công')}</strong></div>
              </div>`;
          }
          if (!document.getElementById('loginScreen').classList.contains('hidden')) {
            const qVal = document.getElementById('pubInvoiceQuery').value.trim();
            if (qVal) {
              const listRes = await apiCall('publicLookupInvoices', { query: qVal });
              if (listRes.ok && (listRes.unpaidInvoices || []).length === 0) {
                document.getElementById('pubLookupResultArea').innerHTML =
                  '<div style="padding:12px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;color:#166534;font-size:13px;font-weight:700;">✅ Tất cả hóa đơn của bạn đã được thanh toán &amp; cập nhật hạn mới!</div>';
              }
            }
          } else if (STATE.token) {
            await refreshAllData(true);
          }
          showToast(res.message);
        } else if (!silent) {
          showToast(res.message || 'Chưa ghi nhận giao dịch mới, vui lòng chờ vài giây sau khi chuyển khoản.');
        }
      } catch (e) {}
    }

    async function simulateSandboxAutoPayUi(maGD, containerId) {
      try {
        const res = await apiCall('simulateBankOpenApiSandboxPay', { maGD });
        if (res.ok) {
          if (res.transactions) STATE.transactions = res.transactions;
          if (res.paymentHistory) STATE.paymentHistory = res.paymentHistory;
          if (res.vehicles) STATE.vehicles = res.vehicles;
          if (res.students) STATE.students = res.students;
          await checkInvoiceAutoPaidNow(maGD, containerId, false);
        } else {
          showToast(res.message || 'Không giả lập được giao dịch.');
        }
      } catch (err) {
        showToast('Lỗi giả lập Sandbox: ' + (err.message || err));
      }
    }

    function openAdminInvoiceQrModal(maGD) {
      document.getElementById('qrModalTitle').textContent = 'Mã VietQR Hóa Đơn ' + maGD;
      document.getElementById('invoiceQrModal').classList.add('show');
      loadStudentInvoiceQr(maGD, 'qrModalBody');
    }

    function closeInvoiceQrModal() {
      stopQrPolling();
      closeModal('invoiceQrModal');
    }

    function renderUsers() {
      if (STATE.user.vaiTro !== 'admin') return;
      document.getElementById('usersTableBody').innerHTML = STATE.users.map(u => `
        <tr>
          <td><strong>${esc(u.email)}</strong></td>
          <td>${esc(u.hoTen)}</td>
          <td><span class="badge badge-service">${esc(ROLE_NAMES[u.vaiTro] || u.vaiTro)}</span></td>
          <td><span class="badge ${u.trangThai === 'HOAT_DONG' ? 'badge-paid' : 'badge-unpaid'}">${u.trangThai === 'HOAT_DONG' ? 'Hoạt động' : 'Khóa'}</span></td>
          <td>${esc(u.ngayTao)}</td>
          <td>
            <button type="button" class="btn btn-outline btn-sm" onclick="fillUserForm('${esc(u.email)}')">Sửa</button>
            <button type="button" class="btn btn-danger btn-sm" onclick="removeUser('${esc(u.email)}')">Xóa</button>
          </td>
        </tr>
      `).join('');
    }

    function fillUserForm(email) {
      const u = STATE.users.find(x => x.email === email);
      if (!u) return;
      document.getElementById('usrEmail').value = u.email;
      document.getElementById('usrHoTen').value = u.hoTen;
      document.getElementById('usrVaiTro').value = u.vaiTro;
      document.getElementById('usrTrangThai').value = u.trangThai;
      document.getElementById('usrMatKhau').value = '';
    }

    function clearUserForm() {
      ['usrEmail', 'usrHoTen', 'usrMatKhau'].forEach(id => { document.getElementById(id).value = ''; });
    }

    async function saveUserAccount() {
      const res = await apiCall('saveUser', {
        email: document.getElementById('usrEmail').value.trim(),
        hoTen: document.getElementById('usrHoTen').value.trim(),
        vaiTro: document.getElementById('usrVaiTro').value,
        matKhau: document.getElementById('usrMatKhau').value.trim(),
        trangThai: document.getElementById('usrTrangThai').value
      });
      showToast(res.message);
      if (res.ok) {
        STATE.users = res.users;
        clearUserForm();
        renderUsers();
      }
    }

    async function removeUser(email) {
      const ok = await openConfirmModal('Xóa quyền truy cập của ' + email + '?');
      if (!ok) return;
      const res = await apiCall('deleteUser', { email });
      showToast(res.message);
      if (res.ok) {
        STATE.users = res.users;
        renderUsers();
      }
    }

    /* ================= NGHIỆP VỤ LẬP PHIẾU THU TIỀN XE HÀNG LOẠT (3 CHẾ ĐỘ V4.7) ================= */
    let BATCH_ROWS = [];
    let BATCH_ROW_SEQ = 1;
    let BATCH_ACTIVE_SOURCE = 'EXCEL'; // 'EXCEL' | 'OVERDUE' | 'NEW'

    function getDefaultNewVehicleEndDateIso() {
      const hk1Den = vnToIso((STATE.settings && STATE.settings.HK1_DEN_NGAY) || '');
      const hk2Den = vnToIso((STATE.settings && STATE.settings.HK2_DEN_NGAY) || '');
      const tIso = todayIso();
      if (hk1Den && hk1Den >= tIso) return hk1Den;
      if (hk2Den && hk2Den >= tIso) return hk2Den;
      return hk1Den || '2027-01-31';
    }

    function initBatchDefaultsIfEmpty() {
      const defTu = document.getElementById('batchDefaultTuNgay');
      if (defTu && !defTu.value) defTu.value = todayIso();
      const asOf = document.getElementById('batchOverdueAsOf');
      if (asOf && !asOf.value) asOf.value = todayIso();
      const newEnd = document.getElementById('batchNewEndDate');
      if (newEnd && !newEnd.value) newEnd.value = getDefaultNewVehicleEndDateIso();
    }

    function openBatchFromVehiclesTab() {
      switchTab('tabBatchCollect');
      const unpaidNewCount = (STATE.vehicles || []).filter(v => v.trangThaiXe !== 'DA_HUY' && !isFreeGuestType(v.phanLoaiXe) && !v.thuDenNgay).length;
      if (unpaidNewCount > 0) {
        switchBatchSource('NEW');
      } else {
        switchBatchSource('OVERDUE');
        loadOverdueToBatchStaging();
      }
    }

    function switchBatchSource(src) {
      BATCH_ACTIVE_SOURCE = src;
      document.getElementById('btnSrcExcel').classList.toggle('active', src === 'EXCEL');
      document.getElementById('btnSrcOverdue').classList.toggle('active', src === 'OVERDUE');
      document.getElementById('btnSrcNew').classList.toggle('active', src === 'NEW');

      document.getElementById('panelBatchExcel').classList.toggle('hidden', src !== 'EXCEL');
      document.getElementById('panelBatchOverdue').classList.toggle('hidden', src !== 'OVERDUE');
      document.getElementById('panelBatchNew').classList.toggle('hidden', src !== 'NEW');

      // Cập nhật gợi ý Bước 1 tùy theo chế độ
      const hintEl = document.getElementById('batchStep1ModeHint');
      const cheDoWrap = document.getElementById('grpBatchCheDoWrap');
      const soThangWrap = document.getElementById('grpBatchSoThangWrap');
      const btnApply = document.getElementById('btnApplyBatchPeriod');
      const advWrap = document.getElementById('lblBatchAdvanceExpiry');

      if (src === 'NEW') {
        if (hintEl) {
          hintEl.textContent = 'Đang thu Danh sách xe mới: Số tháng tính từ Ngày ĐK đến Hạn cuối (<16: đủ tháng, ≥16: 0,5 tháng)';
          hintEl.className = 'badge badge-paid';
        }
        if (cheDoWrap) cheDoWrap.style.opacity = '0.5';
        if (soThangWrap) soThangWrap.style.opacity = '0.5';
        if (btnApply) btnApply.classList.add('hidden');
        if (advWrap) advWrap.classList.add('hidden');

        initBatchDefaultsIfEmpty();
        // Nếu bảng đang trống hoặc đang chứa dữ liệu của nguồn khác thì tự nạp danh sách xe mới chưa thu lần đầu
        if (!BATCH_ROWS.length || BATCH_ROWS.some(r => r.rowMode !== 'NEW')) {
          loadUnpaidNewVehiclesFromDataXe(true);
          return;
        }
      } else {
        if (hintEl) {
          hintEl.textContent = src === 'OVERDUE'
            ? 'Chế độ Xe hết hạn: Thành tiền = Đơn giá × Số tháng mặc định (Không tính lẻ từ ngày–đến ngày)'
            : 'Chế độ Dán Excel: Dán MSSV tự tra cứu SV & Xe, Thành tiền = Đơn giá × Số tháng mặc định';
          hintEl.className = 'badge badge-mode';
        }
        if (cheDoWrap) cheDoWrap.style.opacity = '1';
        if (soThangWrap) soThangWrap.style.opacity = '1';
        if (btnApply) btnApply.classList.remove('hidden');
        if (advWrap) advWrap.classList.remove('hidden');
      }

      renderBatchStagingTable();
    }

    function getBatchPeriodConfig() {
      const cheDo = document.getElementById('batchCheDo').value;
      let soThang = parseMonthQtyClient(document.getElementById('batchSoThang').value, 1);
      let hkDenVn = '';
      let hkTen = '';

      if (cheDo === 'MOT_THANG') {
        soThang = 1;
      } else if (cheDo === 'HOC_KY') {
        const hk = document.getElementById('batchHocKy').value;
        hkTen = STATE.settings[hk + '_TEN'] || hk;
        hkDenVn = STATE.settings[hk + '_DEN_NGAY'] || '';
        soThang = parseMonthQtyClient(STATE.settings[hk + '_SO_THANG'], 5);
      }
      return { cheDo, soThang, hkDenVn, hkTen };
    }

    function onBatchPeriodConfigChange() {
      const cheDo = document.getElementById('batchCheDo').value;
      document.getElementById('grpBatchHocKy').classList.toggle('hidden', cheDo !== 'HOC_KY');
      const slEl = document.getElementById('batchSoThang');

      if (cheDo === 'MOT_THANG') {
        slEl.value = 1;
        slEl.readOnly = true;
      } else if (cheDo === 'NHIEU_THANG') {
        if (Number(slEl.value) <= 1) slEl.value = 3;
        slEl.readOnly = false;
      } else if (cheDo === 'HOC_KY') {
        const hk = document.getElementById('batchHocKy').value;
        slEl.value = parseMonthQtyClient(STATE.settings[hk + '_SO_THANG'], 5);
        slEl.readOnly = false;
      }

      // Nếu đang ở chế độ Dán Excel hoặc Xe hết hạn và có dữ liệu trên bảng thì tự động cập nhật Số tháng luôn
      if (BATCH_ACTIVE_SOURCE !== 'NEW' && BATCH_ROWS.length > 0) {
        const cfg = getBatchPeriodConfig();
        BATCH_ROWS.forEach(r => {
          if (r.selected && r.rowMode !== 'NEW') {
            r.soLuong = cfg.soThang;
          }
        });
        renderBatchStagingTable();
      }
    }

    function applyBatchPeriodToStaging() {
      if (!BATCH_ROWS.length) return showToast('Bảng xem trước đang trống.');
      if (BATCH_ACTIVE_SOURCE === 'NEW') {
        onNewBatchEndDateChange();
        return;
      }
      const cfg = getBatchPeriodConfig();
      BATCH_ROWS.forEach(r => {
        if (!r.selected) return;
        r.soLuong = cfg.soThang;
        r.tuNgayIso = '';
        r.denNgayIso = cfg.cheDo === 'HOC_KY' && cfg.hkDenVn ? vnToIso(cfg.hkDenVn) : '';
      });
      renderBatchStagingTable();
      showToast(`Đã áp dụng ${formatMonthsVnClient(cfg.soThang)} tháng (Đơn giá × Số tháng) cho các dòng được chọn.`);
    }

    /* ----- TRA CỨU CHÉO MSSV TỪ DataSinhVien & DataXe ----- */
    function lookupEntitiesByMssvOrToken(rawToken) {
      const token = String(rawToken || '').trim();
      if (!token) return { sv: null, vehicles: [] };
      const low = token.toLowerCase();
      const cNorm = normCard(token);
      const uPlate = uniquePlateClient(token);

      const sv = (STATE.students || []).find(s => s.mssv && s.mssv.toLowerCase() === low) || null;
      let vehicles = (STATE.vehicles || []).filter(v =>
        v.trangThaiXe !== 'DA_HUY' &&
        v.trangThaiXe !== 'NGUNG_GUI' &&
        !isFreeGuestType(v.phanLoaiXe) &&
        v.mssv &&
        v.mssv.toLowerCase() === low
      );

      // Nếu người dùng dán Mã thẻ xe (VD: T464 cho xe ngoài hoặc T032) hoặc Biển số thật
      if (!vehicles.length && cNorm) {
        const byCard = (STATE.vehicles || []).filter(v =>
          v.trangThaiXe !== 'DA_HUY' && v.trangThaiXe !== 'NGUNG_GUI' && !isFreeGuestType(v.phanLoaiXe) && normCard(v.soTheXe) === cNorm
        );
        if (byCard.length) vehicles = byCard;
      }
      if (!vehicles.length && !sv && uPlate) {
        const byPlate = (STATE.vehicles || []).filter(v =>
          v.trangThaiXe !== 'DA_HUY' && v.trangThaiXe !== 'NGUNG_GUI' && !isFreeGuestType(v.phanLoaiXe) && uniquePlateClient(v.bienSoXe) === uPlate
        );
        if (byPlate.length) vehicles = byPlate;
      }

      return { sv, vehicles };
    }

    /* ----- NGUỒN 1: PHÂN TÍCH DANH SÁCH DÁN TỪ EXCEL (CHỈ CẦN NHẬP MSSV TỰ TRA DataSinhVien & DataXe) ----- */
    function parseCategoryAliasFromExcel(rawStr, cardCode, phong) {
      const s = String(rawStr || '').trim().toUpperCase();
      if (s === 'SAC' || s === 'SAC_DIEN' || s.includes('SẠC')) return 'SAC_DIEN';
      if (s === 'NGOAI4' || s === 'XE_NGOAI_4' || s === 'L4' || s.includes('LOẠI 4') || s.includes('LOAI 4') || s.includes('SACOMBANK')) return 'XE_NGOAI_4';
      if (s === 'NGOAI3' || s === 'XE_NGOAI_3' || s === 'L3' || s.includes('LOẠI 3') || s.includes('LOAI 3')) return 'XE_NGOAI_3';
      if (s === 'NGOAI2' || s === 'XE_NGOAI_2' || s === 'L2' || s.includes('LOẠI 2') || s.includes('LOAI 2')) return 'XE_NGOAI_2';
      if (s === 'NGOAI1' || s === 'XE_NGOAI_1' || s === 'L1' || s.includes('NGOÀI') || s.includes('NGOAI')) return 'XE_NGOAI_1';
      if (s === 'S' || s === 'XE_NOI_TRU_S' || s === 'NU' || s === 'NỮ' || s === 'XE_NOI_TRU_NU' || s.includes('BÃI SAU')) return 'XE_NOI_TRU_S';
      if (s === 'T' || s === 'XE_NOI_TRU_T' || s === 'NAM' || s === 'XE_NOI_TRU_NAM' || s.includes('BÃI TRƯỚC')) return 'XE_NOI_TRU_T';

      const c = normCard(cardCode);
      if (/^S\d+$/i.test(c)) return 'XE_NOI_TRU_S';
      const mT = c.match(/^T(\d+)$/i);
      if (mT) {
        const n = parseInt(mT[1], 10);
        if (n >= 401 && n <= 599) return 'XE_NGOAI_1';
        return 'XE_NOI_TRU_T';
      }
      return getRoomCardCategory(phong);
    }

    function fillSampleExcelPaste() {
      const sample = [
        '49.01.104.001',
        '49.01.601.025',
        '49.01.104.099',
        '50.01.101.088'
      ].join('\n');
      document.getElementById('batchExcelText').value = sample;
      showToast('Đã điền mẫu 4 MSSV — Bấm "Phân tích & Đưa vào bảng xem trước" để hệ thống tự tra DataSinhVien & DataXe.');
    }

    function downloadBatchExcelTemplate() {
      const headers = ['MSSV', 'SoThang_DeTrongLayMacDinh', 'GhiChu'];
      const sampleRows = [
        ['49.01.104.001', '', 'Tự tra Họ tên, Phòng, Số thẻ, Biển số từ DataSinhVien & DataXe'],
        ['49.01.601.025', '', ''],
        ['49.01.104.099', '3', 'Có thể ghi riêng số tháng nếu khác mặc định']
      ];
      const csv = '\uFEFF' + [headers, ...sampleRows].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'Mau_Dan_MSSV_Thu_Tien_Xe_KTX.csv';
      a.click();
    }

    function isLikelyMonthNumberToken(str) {
      const s = String(str || '').trim().replace(',', '.');
      if (!s) return false;
      if (!/^\d{1,2}(\.5)?$/.test(s)) return false;
      const n = Number(s);
      return n >= 0.5 && n <= 24;
    }

    function parseExcelToBatchStaging(appendMode) {
      const raw = document.getElementById('batchExcelText').value.trim();
      if (!raw) return showToast('Vui lòng dán danh sách MSSV từ Excel vào ô nhập liệu.');

      const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const parsedRows = [];
      const cfg = getBatchPeriodConfig();
      const autoBundleEv = document.getElementById('batchAutoBundleEv').checked;

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        let cols = line.includes('\t')
          ? line.split('\t')
          : (line.includes(';') ? line.split(';') : (line.includes('|') ? line.split('|') : line.split(',')));
        cols = cols.map(c => c.trim().replace(/^"|"$/g, ''));

        // Bỏ qua dòng tiêu đề Excel
        const firstLow = stripAccentsClient(cols[0] || '');
        const secondLow = stripAccentsClient(cols[1] || '');
        if (i === 0 && (
          firstLow === 'mssv' || firstLow.includes('ma sv') || firstLow.includes('ma nv') || firstLow.includes('ma sinh vien') ||
          firstLow.includes('so the') || firstLow.includes('sothexe') || firstLow === 'stt' ||
          firstLow.includes('bien so') || secondLow === 'mssv' || secondLow.includes('bien so') || secondLow.includes('biensoxe')
        )) {
          continue;
        }

        // Nếu cột đầu là cột STT (1, 2, 3...) từ bảng Excel và cột kế tiếp là MSSV / Mã thẻ
        if (
          cols.length >= 2 &&
          /^\d{1,4}$/.test(cols[0]) &&
          !isLikelyMonthNumberToken(cols[1]) &&
          !(STATE.students || []).some(s => s.mssv === cols[0])
        ) {
          cols = cols.slice(1);
        }

        const firstToken = cols[0] || '';
        if (!firstToken) continue;

        // Trường hợp phổ biến nhất: Dán 1 cột MSSV, hoặc 2 cột [MSSV | Số tháng], hoặc bảng có cột đầu là MSSV
        const lookupFirst = lookupEntitiesByMssvOrToken(firstToken);
        const isFirstColMssvOrQuickLookup =
          cols.length <= 2 ||
          Boolean(lookupFirst.sv) ||
          (lookupFirst.vehicles.length > 0 && lookupFirst.vehicles.some(v => v.mssv && v.mssv.toLowerCase() === firstToken.toLowerCase())) ||
          /^\d{2}\.\d{2}\./.test(firstToken) ||
          /^QPAN/i.test(firstToken);

        if (isFirstColMssvOrQuickLookup) {
          let customMonths = cfg.soThang;
          if (cols.length >= 2 && isLikelyMonthNumberToken(cols[1])) {
            customMonths = parseMonthQtyClient(cols[1], cfg.soThang);
          }

          const { sv, vehicles } = lookupFirst;
          if (vehicles.length > 0) {
            // Đã tìm thấy xe trong DataXe (bổ sung chéo Phòng/Email/Họ tên từ DataSinhVien)
            vehicles.forEach(v => {
              const cat = canonVehCat(v.phanLoaiXe);
              const svMatch = sv || (v.mssv ? (STATE.students || []).find(s => s.mssv.toLowerCase() === v.mssv.toLowerCase()) : null);
              const isEv = Boolean(v.laXeDien);
              parsedRows.push({
                id: BATCH_ROW_SEQ++,
                rowMode: 'EXCEL',
                selected: true,
                isExistingVeh: true,
                lookupFailed: false,
                baseOldUntilVn: v.thuDenNgay || '',
                ngayDangKyVn: v.ngayDangKy || '',
                loaiDichVu: cat,
                phanLoaiXe: cat,
                soTheXe: v.soTheXe,
                bienSoXe: v.bienSoXe || 'KHÔNG',
                mssv: v.mssv || (svMatch ? svMatch.mssv : ''),
                hoTen: v.hoTen || (svMatch ? svMatch.hoTen : ''),
                phong: (svMatch && svMatch.phong ? svMatch.phong : '') || v.phong || '',
                email: (svMatch ? svMatch.email : '') || lookupStudentEmailByMssv(v.mssv),
                soLuong: customMonths,
                donGia: v.mucPhiThang || getDefaultPriceForType(cat),
                tuNgayIso: '',
                denNgayIso: cfg.cheDo === 'HOC_KY' && cfg.hkDenVn ? vnToIso(cfg.hkDenVn) : '',
                laXeDien: isEv,
                thuKemSacDien: Boolean(autoBundleEv && isEv)
              });
            });
          } else if (sv) {
            // Sinh viên có trong DataSinhVien nhưng chưa có xe trong DataXe -> tự lấy Phòng, Họ tên, chữ thẻ T/S và cấp mã thẻ mới
            const targetCat = getRoomCardCategory(sv.phong);
            parsedRows.push({
              id: BATCH_ROW_SEQ++,
              rowMode: 'EXCEL',
              selected: true,
              isExistingVeh: false,
              lookupFailed: false,
              baseOldUntilVn: '',
              ngayDangKyVn: isoToVn(todayIso()),
              loaiDichVu: targetCat,
              phanLoaiXe: targetCat,
              soTheXe: '',
              bienSoXe: cols.length >= 3 && !isLikelyMonthNumberToken(cols[2]) ? cols[2].toUpperCase() : 'KHÔNG',
              mssv: sv.mssv,
              hoTen: sv.hoTen,
              phong: sv.phong || '',
              email: sv.email || '',
              soLuong: customMonths,
              donGia: getDefaultPriceForType(targetCat),
              tuNgayIso: '',
              denNgayIso: cfg.cheDo === 'HOC_KY' && cfg.hkDenVn ? vnToIso(cfg.hkDenVn) : '',
              laXeDien: false,
              thuKemSacDien: false
            });
          } else {
            // Không khớp MSSV nào trong DataSinhVien & DataXe -> đưa lên bảng và báo cảnh báo để Admin kiểm tra lại mã vừa dán
            parsedRows.push({
              id: BATCH_ROW_SEQ++,
              rowMode: 'EXCEL',
              selected: true,
              isExistingVeh: false,
              lookupFailed: true,
              baseOldUntilVn: '',
              ngayDangKyVn: '',
              loaiDichVu: 'XE_NOI_TRU_T',
              phanLoaiXe: 'XE_NOI_TRU_T',
              soTheXe: /^[TS]\d{1,3}$/i.test(firstToken) ? normCard(firstToken) : '',
              bienSoXe: '',
              mssv: /^[TS]\d{1,3}$/i.test(firstToken) ? '' : firstToken,
              hoTen: cols[1] && !isLikelyMonthNumberToken(cols[1]) ? cols[1] : '',
              phong: cols[2] || '',
              email: '',
              soLuong: customMonths,
              donGia: getDefaultPriceForType('XE_NOI_TRU_T'),
              tuNgayIso: '',
              denNgayIso: cfg.cheDo === 'HOC_KY' && cfg.hkDenVn ? vnToIso(cfg.hkDenVn) : '',
              laXeDien: false,
              thuKemSacDien: false
            });
          }
          continue;
        }

        // Hỗ trợ tương thích ngược nếu dán bảng đầy đủ 6-8 cột: SoTheXe | BienSo | MSSV | HoTen | Phong | PhanLoai | SoThang | KemSacDien
        const [cCard, cPlate, cMssv, cName, cPhong, cTypeRaw, cMonths, cEvRaw] = cols;
        const normC = normCard(cCard);
        const uPlate = uniquePlateClient(cPlate);
        const matchedVeh = (STATE.vehicles || []).find(v =>
          v.trangThaiXe !== 'DA_HUY' && (
            (normC && normCard(v.soTheXe) === normC) ||
            (uPlate && uniquePlateClient(v.bienSoXe) === uPlate) ||
            (cMssv && v.mssv && v.mssv.toLowerCase() === cMssv.toLowerCase())
          )
        );
        const matchedSv = cMssv
          ? (STATE.students || []).find(s => s.mssv.toLowerCase() === cMssv.toLowerCase())
          : (matchedVeh && matchedVeh.mssv ? (STATE.students || []).find(s => s.mssv.toLowerCase() === matchedVeh.mssv.toLowerCase()) : null);

        const resolvedPhong = cPhong || (matchedSv ? matchedSv.phong : '') || (matchedVeh ? matchedVeh.phong : '');
        const loaiDichVu = cTypeRaw
          ? parseCategoryAliasFromExcel(cTypeRaw, normC || (matchedVeh ? matchedVeh.soTheXe : ''), resolvedPhong)
          : (matchedVeh ? canonVehCat(matchedVeh.phanLoaiXe) : parseCategoryAliasFromExcel('', normC, resolvedPhong));

        const oldUntilVn = loaiDichVu === 'SAC_DIEN'
          ? (matchedVeh ? matchedVeh.sacDenNgay : '')
          : (matchedVeh ? matchedVeh.thuDenNgay : '');

        const finalMonths = isLikelyMonthNumberToken(cMonths) ? parseMonthQtyClient(cMonths, cfg.soThang) : cfg.soThang;
        const evExplicit = ['CO', 'CÓ', '1', 'TRUE', 'YES', 'EV', 'X'].includes(String(cEvRaw || '').trim().toUpperCase());
        const isVehEv = Boolean(evExplicit || (matchedVeh && matchedVeh.laXeDien));
        const thuKemSac = loaiDichVu !== 'SAC_DIEN' && (evExplicit || (autoBundleEv && isVehEv));

        const donGia = loaiDichVu === 'SAC_DIEN'
          ? (matchedVeh && matchedVeh.mucPhiSacThang ? matchedVeh.mucPhiSacThang : getDefaultPriceForType('SAC_DIEN'))
          : (matchedVeh && canonVehCat(matchedVeh.phanLoaiXe) === loaiDichVu && matchedVeh.mucPhiThang
              ? matchedVeh.mucPhiThang
              : getDefaultPriceForType(loaiDichVu));

        parsedRows.push({
          id: BATCH_ROW_SEQ++,
          rowMode: 'EXCEL',
          selected: true,
          isExistingVeh: Boolean(matchedVeh),
          lookupFailed: false,
          baseOldUntilVn: oldUntilVn,
          ngayDangKyVn: matchedVeh ? (matchedVeh.ngayDangKy || '') : isoToVn(todayIso()),
          loaiDichVu,
          phanLoaiXe: loaiDichVu === 'SAC_DIEN' ? (matchedVeh ? canonVehCat(matchedVeh.phanLoaiXe) : getRoomCardCategory(resolvedPhong)) : loaiDichVu,
          soTheXe: normC || (matchedVeh ? matchedVeh.soTheXe : ''),
          bienSoXe: (cPlate || (matchedVeh ? matchedVeh.bienSoXe : 'KHÔNG')).toUpperCase(),
          mssv: cMssv || (matchedVeh ? matchedVeh.mssv : '') || (matchedSv ? matchedSv.mssv : ''),
          hoTen: cName || (matchedVeh ? matchedVeh.hoTen : '') || (matchedSv ? matchedSv.hoTen : ''),
          phong: resolvedPhong,
          email: (matchedSv ? matchedSv.email : '') || (matchedVeh ? lookupStudentEmailByMssv(matchedVeh.mssv) : ''),
          soLuong: finalMonths,
          donGia,
          tuNgayIso: '',
          denNgayIso: cfg.cheDo === 'HOC_KY' && cfg.hkDenVn ? vnToIso(cfg.hkDenVn) : '',
          laXeDien: isVehEv,
          thuKemSacDien: thuKemSac
        });
      }

      if (!parsedRows.length) return showToast('Không đọc được dòng MSSV / dữ liệu hợp lệ nào.');
      BATCH_ACTIVE_SOURCE = 'EXCEL';
      BATCH_ROWS = appendMode ? BATCH_ROWS.concat(parsedRows) : parsedRows;
      autoAssignCardsInStaging(true);
      renderBatchStagingTable();
      showToast(`Đã tra cứu chéo DataSinhVien & DataXe cho ${parsedRows.length} dòng.`);
    }

    /* ----- NGUỒN 2: NẠP DANH SÁCH XE HẾT HẠN (THU THEO SỐ THÁNG MẶC ĐỊNH × ĐƠN GIÁ, KHÔNG TÍNH TỪ NGÀY ĐẾN NGÀY) ----- */
    function loadOverdueToBatchStaging() {
      const kind = document.getElementById('batchOverdueKind').value;
      const zone = document.getElementById('batchOverdueZone').value;
      const asOfIso = document.getElementById('batchOverdueAsOf').value || todayIso();
      const asOfTs = vnDateToTs(isoToVn(asOfIso));
      const autoBundleEv = document.getElementById('batchAutoBundleEv').checked;
      const cfg = getBatchPeriodConfig();

      const list = [];
      (STATE.vehicles || []).forEach(v => {
        if (v.trangThaiXe === 'DA_HUY' || v.trangThaiXe === 'NGUNG_GUI' || isFreeGuestType(v.phanLoaiXe)) return;
        if (zone !== 'ALL' && canonVehCat(v.phanLoaiXe) !== canonVehCat(zone)) return;

        // Xe hết hạn là xe ĐÃ CÓ thuDenNgay trước đó và nay đã quá hạn (< asOfTs).
        // Các xe chưa thu phí lần đầu (!v.thuDenNgay) thuộc Danh sách xe mới (Nguồn 3).
        const guiTs = vnDateToTs(v.thuDenNgay);
        const guiOverdue = Boolean(v.thuDenNgay) && guiTs !== null && asOfTs !== null && guiTs < asOfTs;

        const sacTs = vnDateToTs(v.sacDenNgay);
        const sacOverdue = v.laXeDien && Boolean(v.sacDenNgay) && sacTs !== null && asOfTs !== null && sacTs < asOfTs;

        if (kind === 'PARKING_OVERDUE' && !guiOverdue) return;
        if (kind === 'CHARGING_OVERDUE' && !sacOverdue) return;
        if (kind === 'BOTH_OVERDUE' && !guiOverdue && !sacOverdue) return;
        // Khi chọn ALL_ACTIVE_GROUP (VD: Thu gộp toàn bộ Xe ngoài Loại 4 - Sacombank thanh toán chung) -> lấy toàn bộ xe đang gửi thuộc nhóm lọc

        const collectOnlySac = (kind === 'CHARGING_OVERDUE') || (kind === 'BOTH_OVERDUE' && !guiOverdue && sacOverdue);
        const loaiDichVu = collectOnlySac ? 'SAC_DIEN' : canonVehCat(v.phanLoaiXe);
        const oldUntilVn = collectOnlySac ? v.sacDenNgay : v.thuDenNgay;
        const donGia = collectOnlySac
          ? (v.mucPhiSacThang || getDefaultPriceForType('SAC_DIEN'))
          : (v.mucPhiThang || getDefaultPriceForType(v.phanLoaiXe));

        const svMatch = v.mssv ? (STATE.students || []).find(s => s.mssv.toLowerCase() === v.mssv.toLowerCase()) : null;
        const bundleSac = !collectOnlySac && v.laXeDien && ((kind === 'BOTH_OVERDUE' && sacOverdue) || autoBundleEv);

        list.push({
          id: BATCH_ROW_SEQ++,
          rowMode: 'OVERDUE',
          selected: true,
          isExistingVeh: true,
          lookupFailed: false,
          baseOldUntilVn: oldUntilVn,
          ngayDangKyVn: v.ngayDangKy || '',
          loaiDichVu,
          phanLoaiXe: canonVehCat(v.phanLoaiXe),
          soTheXe: v.soTheXe,
          bienSoXe: v.bienSoXe || 'KHÔNG',
          mssv: v.mssv,
          hoTen: v.hoTen || (svMatch ? svMatch.hoTen : ''),
          phong: (svMatch && svMatch.phong ? svMatch.phong : '') || v.phong || '',
          email: (svMatch ? svMatch.email : '') || lookupStudentEmailByMssv(v.mssv),
          soLuong: cfg.soThang,
          donGia,
          tuNgayIso: '',
          denNgayIso: cfg.cheDo === 'HOC_KY' && cfg.hkDenVn ? vnToIso(cfg.hkDenVn) : '',
          laXeDien: Boolean(v.laXeDien),
          thuKemSacDien: bundleSac
        });
      });

      BATCH_ACTIVE_SOURCE = 'OVERDUE';
      BATCH_ROWS = list;
      renderBatchStagingTable();
      if (!list.length) {
        showToast(kind === 'ALL_ACTIVE_GROUP'
          ? 'Không có phương tiện đang gửi nào thuộc nhóm phân loại đã chọn.'
          : 'Không có xe nào đã hết hạn theo mốc ngày lọc (Các xe chưa thu phí lần đầu nằm ở mục "3. Theo danh sách xe mới").');
      } else {
        showToast(`Đã nạp ${list.length} xe — Thu theo cấu hình: ${formatMonthsVnClient(cfg.soThang)} tháng × Đơn giá.`);
      }
    }

    function quickLoadSacombankBatch() {
      document.getElementById('batchOverdueKind').value = 'ALL_ACTIVE_GROUP';
      document.getElementById('batchOverdueZone').value = 'XE_NGOAI_4';
      const noteEl = document.getElementById('batchGhiChuChung');
      if (noteEl && !noteEl.value.trim()) {
        noteEl.value = 'Sacombank thanh toán chung phí gửi xe (Loại 4)';
      }
      loadOverdueToBatchStaging();
    }

    /* ----- NGUỒN 3: DANH SÁCH XE MỚI (CHƯA THU LẦN ĐẦU -> TÍNH TỪ NGÀY ĐĂNG KÝ ĐẾN HẠN CUỐI ĐỢT THU) ----- */
    function setNewBatchEndDatePreset(isoVal) {
      const el = document.getElementById('batchNewEndDate');
      if (el) {
        el.value = isoVal;
        onNewBatchEndDateChange();
      }
    }

    function onNewBatchEndDateChange() {
      const endIso = document.getElementById('batchNewEndDate').value;
      const endVn = isoToVn(endIso);
      if (!endVn) return;

      BATCH_ROWS.forEach(r => {
        if (r.rowMode === 'NEW') {
          r.denNgayIso = endIso;
          const calc = calcNewVehicleMonthsClient(r.ngayDangKyVn, endVn);
          if (calc.valid) {
            r.soLuong = calc.months;
            r.monthCalcNote = calc.isHalfFirstMonth ? 'ĐK ≥16 (-0,5 th)' : 'ĐK <16 (đủ th)';
            r.monthCalcErr = '';
          } else {
            r.monthCalcErr = calc.reason || 'Kiểm tra Ngày ĐK';
          }
        }
      });
      renderBatchStagingTable();
    }

    function loadUnpaidNewVehiclesFromDataXe(silentIfEmpty = false) {
      initBatchDefaultsIfEmpty();
      const endIso = document.getElementById('batchNewEndDate').value || getDefaultNewVehicleEndDateIso();
      document.getElementById('batchNewEndDate').value = endIso;
      const endVn = isoToVn(endIso);
      const zoneEl = document.getElementById('batchNewZone');
      const zone = zoneEl ? zoneEl.value : 'ALL';
      const autoBundleEv = document.getElementById('batchAutoBundleEv').checked;

      const newVehs = (STATE.vehicles || []).filter(v => {
        if (v.trangThaiXe === 'DA_HUY' || v.trangThaiXe === 'NGUNG_GUI' || isFreeGuestType(v.phanLoaiXe)) return false;
        if (Boolean(v.thuDenNgay)) return false; // Chỉ lấy xe chưa thu phí lần đầu (Cột I trống)
        if (zone !== 'ALL' && canonVehCat(v.phanLoaiXe) !== canonVehCat(zone)) return false;
        return true;
      });

      if (!newVehs.length) {
        BATCH_ROWS = [];
        renderBatchStagingTable();
        if (!silentIfEmpty) {
          showToast('Hiện không có xe mới nào chưa thu phí lần đầu theo bộ lọc.');
        }
        return;
      }

      const added = newVehs.map(v => {
        const cat = canonVehCat(v.phanLoaiXe);
        const svMatch = v.mssv ? (STATE.students || []).find(s => s.mssv.toLowerCase() === v.mssv.toLowerCase()) : null;
        const regVn = v.ngayDangKy || '';
        const calc = calcNewVehicleMonthsClient(regVn, endVn);

        return {
          id: BATCH_ROW_SEQ++,
          rowMode: 'NEW',
          selected: true,
          isExistingVeh: true,
          lookupFailed: false,
          baseOldUntilVn: '',
          ngayDangKyVn: regVn,
          monthCalcNote: calc.valid ? (calc.isHalfFirstMonth ? 'ĐK ≥16 (-0,5 th)' : 'ĐK <16 (đủ th)') : '',
          monthCalcErr: calc.valid ? '' : (calc.reason || 'Thiếu Ngày ĐK'),
          loaiDichVu: cat,
          phanLoaiXe: cat,
          soTheXe: v.soTheXe,
          bienSoXe: v.bienSoXe || 'KHÔNG',
          mssv: v.mssv,
          hoTen: v.hoTen || (svMatch ? svMatch.hoTen : ''),
          phong: (svMatch && svMatch.phong ? svMatch.phong : '') || v.phong || '',
          email: (svMatch ? svMatch.email : '') || lookupStudentEmailByMssv(v.mssv),
          soLuong: calc.valid ? calc.months : 1,
          donGia: v.mucPhiThang || getDefaultPriceForType(cat),
          tuNgayIso: vnToIso(regVn),
          denNgayIso: endIso,
          laXeDien: Boolean(v.laXeDien),
          thuKemSacDien: Boolean(v.laXeDien && autoBundleEv)
        };
      });

      BATCH_ACTIVE_SOURCE = 'NEW';
      BATCH_ROWS = added;
      autoAssignCardsInStaging(true);
      renderBatchStagingTable();
      showToast(`Đã nạp ${added.length} xe mới chưa thu phí lần đầu (Tính từ Ngày đăng ký đến ${endVn}).`);
    }

    function addBlankNewVehiclesToStaging(count) {
      initBatchDefaultsIfEmpty();
      const endIso = document.getElementById('batchNewEndDate').value || getDefaultNewVehicleEndDateIso();
      const endVn = isoToVn(endIso);
      const regVn = isoToVn(todayIso());
      const calc = calcNewVehicleMonthsClient(regVn, endVn);

      if (BATCH_ROWS.some(r => r.rowMode !== 'NEW')) {
        BATCH_ROWS = [];
      }
      BATCH_ACTIVE_SOURCE = 'NEW';

      for (let i = 0; i < count; i++) {
        BATCH_ROWS.push({
          id: BATCH_ROW_SEQ++,
          rowMode: 'NEW',
          selected: true,
          isExistingVeh: false,
          lookupFailed: false,
          baseOldUntilVn: '',
          ngayDangKyVn: regVn,
          monthCalcNote: calc.valid ? (calc.isHalfFirstMonth ? 'ĐK ≥16 (-0,5 th)' : 'ĐK <16 (đủ th)') : '',
          monthCalcErr: calc.valid ? '' : (calc.reason || ''),
          loaiDichVu: 'XE_NOI_TRU_T',
          phanLoaiXe: 'XE_NOI_TRU_T',
          soTheXe: '',
          bienSoXe: '',
          mssv: '',
          hoTen: '',
          phong: '',
          email: '',
          soLuong: calc.valid ? calc.months : 1,
          donGia: getDefaultPriceForType('XE_NOI_TRU_T'),
          tuNgayIso: vnToIso(regVn),
          denNgayIso: endIso,
          laXeDien: false,
          thuKemSacDien: false
        });
      }
      autoAssignCardsInStaging(true);
      renderBatchStagingTable();
    }

    /* ----- XUẤT DANH SÁCH EXCEL THU TIỀN (.XLS CHUẨN FONT TIẾNG VIỆT & ĐỊNH DẠNG SỐ) ----- */
    function exportBatchCollectionExcel() {
      const selected = BATCH_ROWS.filter(r => r.selected);
      if (!selected.length) {
        return showToast('Bảng danh sách thu tiền đang trống hoặc chưa chọn dòng nào để xuất Excel.');
      }

      const isNewMode = BATCH_ACTIVE_SOURCE === 'NEW';
      const endVnNew = isoToVn(document.getElementById('batchNewEndDate').value || getDefaultNewVehicleEndDateIso());
      const donGiaSacDefault = getDefaultPriceForType('SAC_DIEN');
      const modeTitle = isNewMode
        ? `DANH SÁCH THU TIỀN XE MỚI ĐĂNG KÝ LẦN ĐẦU (TÍNH ĐẾN HẠN CUỐI ${endVnNew})`
        : (BATCH_ACTIVE_SOURCE === 'OVERDUE'
            ? 'DANH SÁCH THU TIỀN XE ĐÃ HẾT HẠN (ĐƠN GIÁ × SỐ THÁNG)'
            : 'DANH SÁCH THU TIỀN XE THEO LÔ TRA CỨU TỪ EXCEL');

      let grandTotal = 0;
      let totalMonthsSum = 0;

      const rowsHtml = selected.map((r, idx) => {
        const isCharging = r.loaiDichVu === 'SAC_DIEN';
        const sl = parseMonthQtyClient(r.soLuong, 1);
        const dg = Math.max(0, Number(r.donGia) || 0);
        const mainAmt = Math.round(sl * dg);
        const sacAmt = (!isCharging && r.thuKemSacDien) ? Math.round(sl * donGiaSacDefault) : 0;
        const sumAmt = mainAmt + sacAmt;
        grandTotal += sumAmt;
        totalMonthsSum += sl;

        const catLabel = SERVICE_NAMES[r.loaiDichVu] || r.loaiDichVu;
        const hanInfoCol1 = isNewMode ? (r.ngayDangKyVn || '') : (r.baseOldUntilVn || 'Chưa thu lần đầu');
        const hanInfoCol2 = isNewMode ? (isoToVn(r.denNgayIso) || endVnNew) : (r.denNgayIso ? isoToVn(r.denNgayIso) : 'Theo số tháng cấu hình');
        const noteRule = isNewMode
          ? (r.monthCalcNote || '') + (sacAmt > 0 ? ' + Kèm sạc điện' : '')
          : (sacAmt > 0 ? 'Thu kèm sạc xe điện' : '');

        return `
          <tr>
            <td style="text-align:center;">${idx + 1}</td>
            <td style="mso-number-format:'\\@';font-weight:bold;text-align:center;">${esc(r.soTheXe)}</td>
            <td style="mso-number-format:'\\@';">${esc(r.bienSoXe || 'KHÔNG')}</td>
            <td style="mso-number-format:'\\@';">${esc(r.mssv || '')}</td>
            <td>${esc(r.hoTen || '')}</td>
            <td style="mso-number-format:'\\@';text-align:center;">${esc(r.phong || '')}</td>
            <td>${esc(catLabel)}</td>
            <td style="mso-number-format:'\\@';text-align:center;">${esc(hanInfoCol1)}</td>
            <td style="mso-number-format:'\\@';text-align:center;">${esc(hanInfoCol2)}</td>
            <td style="text-align:center;mso-number-format:'0.#';">${sl}</td>
            <td style="text-align:right;mso-number-format:'#,##0';">${dg}</td>
            <td style="text-align:right;mso-number-format:'#,##0';">${sacAmt}</td>
            <td style="text-align:right;font-weight:bold;mso-number-format:'#,##0';">${sumAmt}</td>
            <td>${esc(noteRule)}</td>
          </tr>`;
      }).join('');

      const col8Header = isNewMode ? 'Ngày đăng ký (Cột Q)' : 'Hạn cũ (Cột I)';
      const col9Header = isNewMode ? 'Thu đến hạn cuối' : 'Kỳ áp dụng';

      const excelDoc = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
        <head>
          <meta charset="UTF-8">
          <style>
            body, table, td, th { font-family: 'Times New Roman', Arial, sans-serif; font-size: 11pt; }
            table { border-collapse: collapse; width: 100%; }
            th, td { border: 1px solid #334155; padding: 5px 8px; }
            th { background-color: #dbeafe; color: #1e3a8a; font-weight: bold; text-align: center; }
          </style>
        </head>
        <body>
          <table>
            <tr>
              <td colspan="14" style="border:none;font-size:14pt;font-weight:bold;text-align:center;color:#1e3a8a;padding:8px;">
                KÝ TÚC XÁ TRƯỜNG ĐẠI HỌC SƯ PHẠM TP.HCM — ${esc(modeTitle)}
              </td>
            </tr>
            <tr>
              <td colspan="14" style="border:none;font-size:10.5pt;text-align:center;padding-bottom:10px;">
                Ngày xuất danh sách: ${esc(STATE.todayStr || isoToVn(todayIso()))} • Tổng số phương tiện: ${selected.length} xe • Tổng thành tiền: ${grandTotal.toLocaleString('vi-VN')} VNĐ
              </td>
            </tr>
            <thead>
              <tr>
                <th>STT</th>
                <th>Số thẻ xe</th>
                <th>Biển số xe</th>
                <th>MSSV</th>
                <th>Họ và tên</th>
                <th>Phòng</th>
                <th>Phân loại xe</th>
                <th>${col8Header}</th>
                <th>${col9Header}</th>
                <th>Số tháng</th>
                <th>Đơn giá (VNĐ)</th>
                <th>Tiền sạc điện</th>
                <th>Thành tiền (VNĐ)</th>
                <th>Ghi chú</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
              <tr style="background-color:#f1f5f9;font-weight:bold;">
                <td colspan="9" style="text-align:right;">TỔNG CỘNG (${selected.length} phương tiện):</td>
                <td style="text-align:center;mso-number-format:'0.#';">${Math.round(totalMonthsSum * 100) / 100}</td>
                <td></td>
                <td></td>
                <td style="text-align:right;color:#15803d;mso-number-format:'#,##0';">${grandTotal}</td>
                <td></td>
              </tr>
            </tbody>
          </table>
        </body>
        </html>`;

      const blob = new Blob(['\uFEFF' + excelDoc], { type: 'application/vnd.ms-excel;charset=utf-8;' });
      const a = document.createElement('a');
      const fileTag = isNewMode ? 'DS_Thu_Tien_Xe_Moi' : (BATCH_ACTIVE_SOURCE === 'OVERDUE' ? 'DS_Thu_Tien_Xe_Het_Han' : 'DS_Thu_Tien_Xe_Excel');
      a.href = URL.createObjectURL(blob);
      a.download = `${fileTag}_${todayIso()}.xls`;
      a.click();
      showToast(`Đã xuất file Excel (${selected.length} dòng — Tổng ${grandTotal.toLocaleString('vi-VN')} đ).`);
    }

    /* ----- CẤP MÃ THẺ TUẦN TỰ KHÔNG TRÙNG TRONG BẢNG TẠM ----- */
    function autoAssignCardsInStaging(silent = false) {
      const used = {};
      (STATE.vehicles || []).forEach(v => {
        if ((v.trangThaiXe !== 'DA_HUY' && v.trangThaiXe !== 'NGUNG_GUI') && v.soTheXe) used[normCard(v.soTheXe)] = v.bienSoXe;
      });
      BATCH_ROWS.forEach(r => {
        if (r.soTheXe) {
          const c = normCard(r.soTheXe);
          const cat = r.loaiDichVu === 'SAC_DIEN' ? r.phanLoaiXe : r.loaiDichVu;
          if (!validateCardClient(cat, c)) {
            used[c] = true;
          }
        }
      });

      const allocForCat = (cat) => {
        const rule = getCardRangeRuleClient(cat);
        for (let n = rule.min; n <= rule.max; n++) {
          const code = rule.prefix + String(n).padStart(3, '0');
          if (!used[code]) {
            used[code] = true;
            return code;
          }
        }
        return '';
      };

      BATCH_ROWS.forEach(r => {
        if (r.loaiDichVu === 'SAC_DIEN') return;
        const cur = normCard(r.soTheXe);
        if (!cur || (!r.isExistingVeh && validateCardClient(r.loaiDichVu, cur))) {
          r.soTheXe = allocForCat(r.loaiDichVu);
        }
      });

      renderBatchStagingTable();
      if (!silent) showToast('Đã tự động cấp số thẻ tuần tự đúng bãi (T001–T399 / S001–S999 / T401–T599).');
    }

    function validateBatchRow(r, cardCountsInBatch) {
      const isCharging = r.loaiDichVu === 'SAC_DIEN';
      const cat = isCharging ? (r.phanLoaiXe || 'XE_NOI_TRU_T') : r.loaiDichVu;
      const c = normCard(r.soTheXe);
      const rawPlate = String(r.bienSoXe || '').trim();
      const uPlate = uniquePlateClient(rawPlate);

      if (r.lookupFailed && (!r.hoTen || !r.hoTen.trim())) return 'Không tìm thấy MSSV';
      if (!r.hoTen || !r.hoTen.trim()) return 'Thiếu Họ tên';
      if (!isCharging && !rawPlate && !c && !r.laXeDien && !r.thuKemSacDien) return 'Thiếu Biển số';
      if (isCharging && !c && !rawPlate) return 'Thiếu Số thẻ/Biển số';

      if (!isCharging) {
        if (!c) return 'Chưa có Số thẻ';
        const rangeErr = validateCardClient(cat, c);
        if (rangeErr) return 'Sai dải thẻ (' + formatRangeText(cat) + ')';
        if ((cardCountsInBatch[c] || 0) > 1) return 'Trùng thẻ trong lô';

        const dbOwner = (STATE.vehicles || []).find(v => (v.trangThaiXe !== 'DA_HUY' && v.trangThaiXe !== 'NGUNG_GUI') && normCard(v.soTheXe) === c);
        if (dbOwner && uPlate && uniquePlateClient(dbOwner.bienSoXe) && uniquePlateClient(dbOwner.bienSoXe) !== uPlate) {
          return 'Thẻ đã cấp cho ' + dbOwner.bienSoXe;
        }
      }

      const sl = parseMonthQtyClient(r.soLuong, 0);
      if (sl < 0.5) return 'Số tháng < 0,5';

      if (r.rowMode === 'NEW') {
        if (!r.ngayDangKyVn) return 'Thiếu Ngày ĐK (Cột Q)';
        if (!r.denNgayIso) return 'Thiếu Hạn cuối';
        if (r.monthCalcErr) return r.monthCalcErr;
      }

      // Tính hạn dự kiến cấp mới sau thanh toán & Chặn tạo phiếu khi Hạn mới <= Hạn cũ (Đã đạt hạn tối đa trong học kỳ)
      const targetDenVn = resolveBatchRowTargetDenVn(r);
      const maxErr = checkMaxExpiryErrorClient(r.loaiDichVu, c, rawPlate, r.mssv, targetDenVn);
      if (maxErr) {
        return maxErr.includes('chờ thanh toán') ? 'Đang có phiếu chờ TT' : 'Đã đạt hạn tối đa trong HK';
      }
      if (!isCharging && r.thuKemSacDien) {
        const sacErr = checkMaxExpiryErrorClient('SAC_DIEN', c, rawPlate, r.mssv, targetDenVn);
        if (sacErr) return 'Đã đạt hạn sạc tối đa HK';
      }
      return '';
    }

    function resolveBatchRowTargetDenVn(r) {
      const sl = parseMonthQtyClient(r.soLuong, 1);
      if (r.rowMode === 'NEW') {
        const endVnNew = isoToVn(document.getElementById('batchNewEndDate').value || getDefaultNewVehicleEndDateIso());
        return isoToVn(r.denNgayIso) || endVnNew;
      }
      const cfg = getBatchPeriodConfig();
      if (cfg.cheDo === 'HOC_KY' && cfg.hkDenVn) {
        return cfg.hkDenVn;
      }
      const advEl = document.getElementById('batchAdvanceExistingExpiry');
      const advanceExisting = advEl ? advEl.checked : true;
      if (r.baseOldUntilVn) {
        return advanceExisting ? addCalendarMonthsVnClient(r.baseOldUntilVn, sl) : r.baseOldUntilVn;
      }
      const baseStart = r.ngayDangKyVn || isoToVn(todayIso());
      return addCalendarMonthsVnClient(baseStart, sl);
    }

    function unselectInvalidBatchRows() {
      if (!BATCH_ROWS.length) return showToast('Bảng xem trước đang trống.');
      const cardCounts = {};
      BATCH_ROWS.forEach(r => {
        if (!r.selected || r.loaiDichVu === 'SAC_DIEN') return;
        const c = normCard(r.soTheXe);
        if (c) cardCounts[c] = (cardCounts[c] || 0) + 1;
      });
      let skipped = 0;
      BATCH_ROWS.forEach(r => {
        if (!r.selected) return;
        const err = validateBatchRow(r, cardCounts);
        if (err) {
          r.selected = false;
          skipped++;
        }
      });
      renderBatchStagingTable();
      showToast(skipped ? `Đã bỏ tích ${skipped} dòng đã đạt hạn tối đa học kỳ / có lỗi.` : 'Tất cả các dòng đang chọn đều hợp lệ.');
    }

    function renderBatchStagingTable() {
      const thead = document.getElementById('batchStagingHead');
      const tbody = document.getElementById('batchStagingBody');
      const isNewMode = BATCH_ACTIVE_SOURCE === 'NEW';

      if (thead) {
        thead.innerHTML = isNewMode
          ? `<tr>
              <th style="width:32px;"><input type="checkbox" id="chkAllBatch" checked onchange="toggleAllBatchRows(this.checked)"></th>
              <th style="width:36px;">#</th>
              <th style="min-width:170px;">Dịch vụ / Bãi xe</th>
              <th style="min-width:90px;">Số thẻ xe</th>
              <th style="min-width:120px;">Biển số xe</th>
              <th style="min-width:125px;">MSSV (Tự tra SV &amp; Xe)</th>
              <th style="min-width:150px;">Họ và tên *</th>
              <th style="min-width:74px;">Phòng</th>
              <th style="min-width:132px;">Ngày đăng ký (Cột Q)</th>
              <th style="min-width:110px;">Hạn cuối đợt thu</th>
              <th style="width:88px;">Số tháng</th>
              <th style="min-width:100px;">Đơn giá</th>
              <th style="min-width:95px;">⚡ Kèm sạc</th>
              <th style="min-width:112px;">Thành tiền</th>
              <th style="min-width:130px;">Kiểm tra</th>
              <th style="width:40px;">Xóa</th>
            </tr>`
          : `<tr>
              <th style="width:32px;"><input type="checkbox" id="chkAllBatch" checked onchange="toggleAllBatchRows(this.checked)"></th>
              <th style="width:36px;">#</th>
              <th style="min-width:170px;">Dịch vụ / Bãi xe</th>
              <th style="min-width:90px;">Số thẻ xe</th>
              <th style="min-width:120px;">Biển số xe</th>
              <th style="min-width:125px;">MSSV (Tự tra SV &amp; Xe)</th>
              <th style="min-width:150px;">Họ và tên *</th>
              <th style="min-width:74px;">Phòng</th>
              <th style="min-width:118px;">Hạn cũ (Cột I)</th>
              <th style="width:88px;">Số tháng</th>
              <th style="min-width:102px;">Đơn giá</th>
              <th style="min-width:95px;">⚡ Kèm sạc</th>
              <th style="min-width:112px;">Thành tiền</th>
              <th style="min-width:130px;">Kiểm tra</th>
              <th style="width:40px;">Xóa</th>
            </tr>`;
      }

      const colSpanCount = isNewMode ? 16 : 15;
      if (!BATCH_ROWS.length) {
        tbody.innerHTML = `<tr><td colspan="${colSpanCount}" style="text-align:center;color:var(--muted);padding:22px;">Chọn 1 trong 3 nguồn phía trên (1. Dán MSSV từ Excel, 2. Danh sách xe hết hạn, hoặc 3. Danh sách xe mới) để nạp danh sách thu tiền.</td></tr>`;
        updateBatchSummaryCounters();
        return;
      }

      const cardCounts = {};
      BATCH_ROWS.forEach(r => {
        if (!r.selected || r.loaiDichVu === 'SAC_DIEN') return;
        const c = normCard(r.soTheXe);
        if (c) cardCounts[c] = (cardCounts[c] || 0) + 1;
      });

      const donGiaSacDefault = getDefaultPriceForType('SAC_DIEN');
      const endVnNew = isoToVn(document.getElementById('batchNewEndDate').value || getDefaultNewVehicleEndDateIso());

      tbody.innerHTML = BATCH_ROWS.map((r, idx) => {
        const err = r.selected ? validateBatchRow(r, cardCounts) : '';
        const isCharging = r.loaiDichVu === 'SAC_DIEN';
        const sl = parseMonthQtyClient(r.soLuong, 1);
        const dg = Math.max(0, Number(r.donGia) || 0);
        const rowMainTotal = Math.round(sl * dg);
        const rowSacTotal = (!isCharging && r.thuKemSacDien) ? Math.round(sl * donGiaSacDefault) : 0;
        const rowSum = rowMainTotal + rowSacTotal;

        const statusBadge = !r.selected
          ? '<span class="badge" style="background:#e2e8f0;color:#475569;">Bỏ qua</span>'
          : (err
              ? `<span class="badge badge-unpaid">${esc(err)}</span>`
              : (isNewMode
                  ? `<span class="badge badge-paid">Hợp lệ • ${esc(r.monthCalcNote || (formatMonthsVnClient(sl) + ' th'))}</span>`
                  : (r.isExistingVeh
                      ? `<span class="badge badge-paid">Hợp lệ • ${formatMonthsVnClient(sl)} tháng</span>`
                      : '<span class="badge badge-service">Hợp lệ • Cấp thẻ mới</span>')));

        const periodColsHtml = isNewMode
          ? `<td>
               <input type="date" class="cell-input" value="${esc(vnToIso(r.ngayDangKyVn))}" onchange="onBatchCellChange(${r.id}, 'ngayDangKyIso', this.value)">
             </td>
             <td style="font-size:12px;font-weight:700;color:var(--primary);white-space:nowrap;">
               ${esc(isoToVn(r.denNgayIso) || endVnNew)}
             </td>`
          : `<td style="font-size:12px;color:${r.baseOldUntilVn ? '#b91c1c' : 'var(--muted)'};font-weight:${r.baseOldUntilVn ? '700' : '400'};">
               ${esc(r.baseOldUntilVn || 'Chưa thu lần đầu')}
             </td>`;

        return `
          <tr class="${err ? 'row-invalid' : ''}">
            <td><input type="checkbox" ${r.selected ? 'checked' : ''} onchange="onBatchCellChange(${r.id}, 'selected', this.checked)"></td>
            <td style="font-weight:700;color:var(--muted);">${idx + 1}</td>
            <td>
              <select class="cell-input" onchange="onBatchCellChange(${r.id}, 'loaiDichVu', this.value)">
                <option value="XE_NOI_TRU_T" ${canonVehCat(r.loaiDichVu) === 'XE_NOI_TRU_T' ? 'selected' : ''}>Nội trú - Chữ T (T001–T399)</option>
                <option value="XE_NOI_TRU_S" ${canonVehCat(r.loaiDichVu) === 'XE_NOI_TRU_S' ? 'selected' : ''}>Nội trú - Chữ S (S001–S999)</option>
                <option value="XE_NGOAI_1" ${r.loaiDichVu === 'XE_NGOAI_1' ? 'selected' : ''}>Xe ngoài - Loại 1 (T401+)</option>
                <option value="XE_NGOAI_2" ${r.loaiDichVu === 'XE_NGOAI_2' ? 'selected' : ''}>Xe ngoài - Loại 2 (T401+)</option>
                <option value="XE_NGOAI_3" ${r.loaiDichVu === 'XE_NGOAI_3' ? 'selected' : ''}>Xe ngoài - Loại 3 (T401+)</option>
                <option value="XE_NGOAI_4" ${r.loaiDichVu === 'XE_NGOAI_4' ? 'selected' : ''}>Xe ngoài - Loại 4 - Sacombank (T401+)</option>
                <option value="SAC_DIEN" ${r.loaiDichVu === 'SAC_DIEN' ? 'selected' : ''}>⚡ Chỉ thu Sạc xe điện</option>
              </select>
            </td>
            <td>
              <input type="text" class="cell-input" style="font-weight:800;" value="${esc(r.soTheXe)}" placeholder="Tự cấp" onchange="onBatchCellChange(${r.id}, 'soTheXe', this.value)">
            </td>
            <td>
              <input type="text" class="cell-input" value="${esc(r.bienSoXe)}" placeholder="Biển số / KHÔNG" onchange="onBatchCellChange(${r.id}, 'bienSoXe', this.value)">
            </td>
            <td>
              <input type="text" class="cell-input" list="dlStudents" value="${esc(r.mssv)}" placeholder="Nhập MSSV..." onchange="onBatchCellChange(${r.id}, 'mssv', this.value)">
            </td>
            <td>
              <input type="text" class="cell-input" value="${esc(r.hoTen)}" placeholder="Họ tên *" onchange="onBatchCellChange(${r.id}, 'hoTen', this.value)">
            </td>
            <td>
              <input type="text" class="cell-input" value="${esc(r.phong)}" placeholder="Phòng" onchange="onBatchCellChange(${r.id}, 'phong', this.value)">
            </td>
            ${periodColsHtml}
            <td>
              <input type="number" class="cell-input" min="0.5" step="0.5" value="${sl}" onchange="onBatchCellChange(${r.id}, 'soLuong', this.value)">
            </td>
            <td>
              <input type="number" class="cell-input" min="0" value="${dg}" onchange="onBatchCellChange(${r.id}, 'donGia', this.value)">
            </td>
            <td style="text-align:center;">
              ${isCharging
                ? '<span class="badge badge-ev">Phiếu sạc</span>'
                : `<label style="font-size:11.5px;display:inline-flex;align-items:center;gap:4px;cursor:pointer;">
                     <input type="checkbox" ${r.thuKemSacDien ? 'checked' : ''} onchange="onBatchCellChange(${r.id}, 'thuKemSacDien', this.checked)">
                     <span>+${(donGiaSacDefault / 1000)}k/th</span>
                   </label>`}
            </td>
            <td style="font-weight:700;color:var(--primary);white-space:nowrap;">${rowSum.toLocaleString('vi-VN')} đ</td>
            <td>${statusBadge}</td>
            <td><button type="button" class="btn btn-danger btn-sm" onclick="removeBatchRow(${r.id})">&times;</button></td>
          </tr>
        `;
      }).join('');

      updateBatchSummaryCounters(cardCounts);
    }

    function updateBatchSummaryCounters(precomputedCardCounts) {
      const cardCounts = precomputedCardCounts || {};
      if (!precomputedCardCounts) {
        BATCH_ROWS.forEach(r => {
          if (!r.selected || r.loaiDichVu === 'SAC_DIEN') return;
          const c = normCard(r.soTheXe);
          if (c) cardCounts[c] = (cardCounts[c] || 0) + 1;
        });
      }

      let sel = 0, receipts = 0, newVeh = 0, errs = 0, money = 0;
      const donGiaSacDefault = getDefaultPriceForType('SAC_DIEN');

      BATCH_ROWS.forEach(r => {
        if (!r.selected) return;
        sel++;
        const isCharging = r.loaiDichVu === 'SAC_DIEN';
        receipts += 1 + (!isCharging && r.thuKemSacDien ? 1 : 0);
        if (!r.isExistingVeh) newVeh++;
        const err = validateBatchRow(r, cardCounts);
        if (err) errs++;
        const sl = parseMonthQtyClient(r.soLuong, 1);
        money += Math.round(sl * Math.max(0, Number(r.donGia) || 0));
        if (!isCharging && r.thuKemSacDien) money += Math.round(sl * donGiaSacDefault);
      });

      document.getElementById('batchStatSelected').textContent = sel;
      document.getElementById('batchStatReceipts').textContent = receipts;
      document.getElementById('batchStatNewVeh').textContent = newVeh;
      document.getElementById('batchStatErrors').textContent = errs;
      document.getElementById('batchStatTotalMoney').textContent = money.toLocaleString('vi-VN') + ' đ';
    }

    function recalcSingleNewRowMonths(r) {
      const endIso = document.getElementById('batchNewEndDate').value || getDefaultNewVehicleEndDateIso();
      r.denNgayIso = endIso;
      const calc = calcNewVehicleMonthsClient(r.ngayDangKyVn, isoToVn(endIso));
      if (calc.valid) {
        r.soLuong = calc.months;
        r.monthCalcNote = calc.isHalfFirstMonth ? 'ĐK ≥16 (-0,5 th)' : 'ĐK <16 (đủ th)';
        r.monthCalcErr = '';
      } else {
        r.monthCalcNote = '';
        r.monthCalcErr = calc.reason || 'Thiếu Ngày ĐK';
      }
    }

    function onBatchCellChange(rowId, field, val) {
      const r = BATCH_ROWS.find(x => x.id === rowId);
      if (!r) return;

      if (field === 'selected') {
        r.selected = Boolean(val);
      } else if (field === 'thuKemSacDien') {
        r.thuKemSacDien = Boolean(val);
        if (r.thuKemSacDien) r.laXeDien = true;
      } else if (field === 'loaiDichVu') {
        r.loaiDichVu = val;
        if (val !== 'SAC_DIEN') r.phanLoaiXe = val;
        r.donGia = getDefaultPriceForType(val);
        if (!r.isExistingVeh && val !== 'SAC_DIEN') {
          r.soTheXe = '';
          autoAssignCardsInStaging(true);
          return;
        }
      } else if (field === 'soTheXe') {
        r.soTheXe = normCard(val);
        const hit = r.soTheXe ? (STATE.vehicles || []).find(v => v.trangThaiXe !== 'DA_HUY' && normCard(v.soTheXe) === r.soTheXe) : null;
        if (hit) {
          const svMatch = hit.mssv ? (STATE.students || []).find(s => s.mssv.toLowerCase() === hit.mssv.toLowerCase()) : null;
          r.isExistingVeh = true;
          r.lookupFailed = false;
          r.bienSoXe = hit.bienSoXe || 'KHÔNG';
          r.mssv = hit.mssv;
          r.hoTen = hit.hoTen || (svMatch ? svMatch.hoTen : '');
          r.phong = (svMatch && svMatch.phong ? svMatch.phong : '') || hit.phong || '';
          r.email = (svMatch ? svMatch.email : '') || lookupStudentEmailByMssv(hit.mssv);
          r.ngayDangKyVn = hit.ngayDangKy || r.ngayDangKyVn;
          if (r.loaiDichVu !== 'SAC_DIEN') {
            const cat = canonVehCat(hit.phanLoaiXe);
            r.loaiDichVu = cat;
            r.phanLoaiXe = cat;
            r.donGia = hit.mucPhiThang || getDefaultPriceForType(cat);
          }
          r.baseOldUntilVn = r.loaiDichVu === 'SAC_DIEN' ? hit.sacDenNgay : hit.thuDenNgay;
          if (r.rowMode === 'NEW') recalcSingleNewRowMonths(r);
        }
      } else if (field === 'bienSoXe') {
        r.bienSoXe = String(val || '').trim().toUpperCase();
        const uPlate = uniquePlateClient(r.bienSoXe);
        const hit = uPlate ? (STATE.vehicles || []).find(v => v.trangThaiXe !== 'DA_HUY' && uniquePlateClient(v.bienSoXe) === uPlate) : null;
        if (hit) {
          const svMatch = hit.mssv ? (STATE.students || []).find(s => s.mssv.toLowerCase() === hit.mssv.toLowerCase()) : null;
          r.isExistingVeh = true;
          r.lookupFailed = false;
          r.soTheXe = hit.soTheXe;
          r.mssv = hit.mssv;
          r.hoTen = hit.hoTen || (svMatch ? svMatch.hoTen : '');
          r.phong = (svMatch && svMatch.phong ? svMatch.phong : '') || hit.phong || '';
          r.email = (svMatch ? svMatch.email : '') || lookupStudentEmailByMssv(hit.mssv);
          r.ngayDangKyVn = hit.ngayDangKy || r.ngayDangKyVn;
          if (r.loaiDichVu !== 'SAC_DIEN') {
            const cat = canonVehCat(hit.phanLoaiXe);
            r.loaiDichVu = cat;
            r.phanLoaiXe = cat;
            r.donGia = hit.mucPhiThang || getDefaultPriceForType(cat);
          }
          r.baseOldUntilVn = r.loaiDichVu === 'SAC_DIEN' ? hit.sacDenNgay : hit.thuDenNgay;
          if (r.rowMode === 'NEW') recalcSingleNewRowMonths(r);
        }
      } else if (field === 'mssv') {
        r.mssv = String(val || '').trim();
        const { sv, vehicles } = lookupEntitiesByMssvOrToken(r.mssv);
        const svVeh = vehicles[0] || null;
        if (svVeh) {
          r.isExistingVeh = true;
          r.lookupFailed = false;
          r.soTheXe = svVeh.soTheXe;
          r.bienSoXe = svVeh.bienSoXe || 'KHÔNG';
          r.hoTen = svVeh.hoTen || (sv ? sv.hoTen : '');
          r.phong = (sv && sv.phong ? sv.phong : '') || svVeh.phong || '';
          r.email = (sv ? sv.email : '') || lookupStudentEmailByMssv(svVeh.mssv);
          r.ngayDangKyVn = svVeh.ngayDangKy || r.ngayDangKyVn;
          r.baseOldUntilVn = svVeh.thuDenNgay || '';
          if (r.loaiDichVu !== 'SAC_DIEN') {
            const cat = canonVehCat(svVeh.phanLoaiXe);
            r.loaiDichVu = cat;
            r.phanLoaiXe = cat;
            r.donGia = svVeh.mucPhiThang || getDefaultPriceForType(cat);
          }
          if (r.rowMode === 'NEW') recalcSingleNewRowMonths(r);
        } else if (sv) {
          r.isExistingVeh = false;
          r.lookupFailed = false;
          r.hoTen = sv.hoTen;
          r.phong = sv.phong;
          r.email = sv.email;
          if (!r.bienSoXe) r.bienSoXe = 'KHÔNG';
          const targetZone = getRoomCardCategory(sv.phong);
          if (r.loaiDichVu !== 'SAC_DIEN') {
            r.loaiDichVu = targetZone;
            r.phanLoaiXe = targetZone;
            r.donGia = getDefaultPriceForType(targetZone);
            r.soTheXe = '';
            autoAssignCardsInStaging(true);
            return;
          }
        }
      } else if (field === 'phong') {
        r.phong = String(val || '').trim();
        if (!r.isExistingVeh && ['XE_NOI_TRU_T', 'XE_NOI_TRU_S', 'XE_NOI_TRU_NAM', 'XE_NOI_TRU_NU'].includes(r.loaiDichVu) && normRoom(r.phong)) {
          const targetZone = getRoomCardCategory(r.phong);
          r.loaiDichVu = targetZone;
          r.phanLoaiXe = targetZone;
          r.soTheXe = '';
          autoAssignCardsInStaging(true);
          return;
        }
      } else if (field === 'ngayDangKyIso') {
        r.ngayDangKyVn = isoToVn(val);
        r.tuNgayIso = val;
        r.updateNgayDangKy = true;
        if (r.rowMode === 'NEW') {
          recalcSingleNewRowMonths(r);
        }
      } else if (field === 'soLuong') {
        r.soLuong = parseMonthQtyClient(val, 0.5);
        if (r.rowMode === 'NEW') {
          r.monthCalcNote = `${formatMonthsVnClient(r.soLuong)} tháng (Sửa tay)`;
          r.monthCalcErr = '';
        }
      } else if (field === 'donGia') {
        r.donGia = Math.max(0, Number(val) || 0);
      } else {
        r[field] = val;
      }

      renderBatchStagingTable();
    }

    function toggleAllBatchRows(checked) {
      BATCH_ROWS.forEach(r => { r.selected = Boolean(checked); });
      renderBatchStagingTable();
    }

    function removeBatchRow(rowId) {
      BATCH_ROWS = BATCH_ROWS.filter(r => r.id !== rowId);
      renderBatchStagingTable();
    }

    function clearBatchStaging() {
      BATCH_ROWS = [];
      renderBatchStagingTable();
    }

    async function submitBatchTransactions() {
      const selected = BATCH_ROWS.filter(r => r.selected);
      if (!selected.length) return showToast('Vui lòng chọn ít nhất 1 dòng trong bảng để lập phiếu thu hàng loạt.');

      const cardCounts = {};
      selected.forEach(r => {
        if (r.loaiDichVu === 'SAC_DIEN') return;
        const c = normCard(r.soTheXe);
        if (c) cardCounts[c] = (cardCounts[c] || 0) + 1;
      });

      for (let i = 0; i < selected.length; i++) {
        const r = selected[i];
        const targetDenVn = resolveBatchRowTargetDenVn(r);
        const fullMaxErr = checkMaxExpiryErrorClient(r.loaiDichVu, normCard(r.soTheXe), r.bienSoXe, r.mssv, targetDenVn);
        if (fullMaxErr) {
          return showToast(`Dòng "${r.soTheXe || r.mssv || ('#' + (i + 1))}": ${fullMaxErr}`);
        }
        const err = validateBatchRow(r, cardCounts);
        if (err) {
          return showToast(`Vui lòng kiểm tra lại dòng "${r.soTheXe || r.mssv || ('#' + (i + 1))}": ${err}`);
        }
      }

      const cfg = getBatchPeriodConfig();
      const isNewMode = BATCH_ACTIVE_SOURCE === 'NEW';
      const endVnNew = isoToVn(document.getElementById('batchNewEndDate').value || getDefaultNewVehicleEndDateIso());
      const advanceExistingExpiry = document.getElementById('batchAdvanceExistingExpiry')
        ? document.getElementById('batchAdvanceExistingExpiry').checked
        : true;
      const donGiaSacDefault = getDefaultPriceForType('SAC_DIEN');

      let totalReceipts = 0;
      let totalMoney = 0;
      selected.forEach(r => {
        const sl = parseMonthQtyClient(r.soLuong, 1);
        totalReceipts += 1 + (r.loaiDichVu !== 'SAC_DIEN' && r.thuKemSacDien ? 1 : 0);
        totalMoney += Math.round(sl * Math.max(0, Number(r.donGia) || 0)) +
          (r.loaiDichVu !== 'SAC_DIEN' && r.thuKemSacDien ? Math.round(sl * donGiaSacDefault) : 0);
      });

      const confirmDesc = isNewMode
        ? `Tạo ${totalReceipts} phiếu thu (Trạng thái: Chờ thanh toán) cho ${selected.length} xe mới — Tổng cộng: ${totalMoney.toLocaleString('vi-VN')} VNĐ? (Chỉ khi xác nhận Thanh toán ở mục Phiếu thu mới cập nhật hạn ${endVnNew} vào DataXe)`
        : `Tạo hàng loạt ${totalReceipts} phiếu thu (Trạng thái: Chờ thanh toán) cho ${selected.length} phương tiện — Tổng cộng: ${totalMoney.toLocaleString('vi-VN')} VNĐ? (Chỉ khi xác nhận Thanh toán mới cập nhật ngày hạn mới)`;

      const ok = await openConfirmModal(confirmDesc);
      if (!ok) return;

      const itemsPayload = selected.map(r => {
        const sl = parseMonthQtyClient(r.soLuong, 1);
        const slTxt = formatMonthsVnClient(sl);
        let tuVn = '';
        let denVn = resolveBatchRowTargetDenVn(r);
        let cheDo = 'NHIEU_THANG';
        let kyMoTa = '';

        if (r.rowMode === 'NEW') {
          tuVn = r.ngayDangKyVn || '';
          cheDo = sl > 1 ? 'NHIEU_THANG' : 'MOT_THANG';
          kyMoTa = `${r.loaiDichVu === 'SAC_DIEN' ? 'Sạc điện ' : ''}Xe mới: ${slTxt} tháng (ĐK ${tuVn} - Đến ${denVn})`;
        } else {
          // Chế độ 1 (Dán MSSV Excel) & Chế độ 2 (Xe hết hạn): Thu theo Đơn giá × Số tháng, lưu hạn mới dự kiến khi thanh toán
          tuVn = '';
          cheDo = cfg.cheDo === 'HOC_KY' ? 'HOC_KY' : (sl > 1 ? 'NHIEU_THANG' : 'MOT_THANG');
          kyMoTa = cfg.cheDo === 'HOC_KY' && cfg.hkTen
            ? `${r.loaiDichVu === 'SAC_DIEN' ? 'Sạc điện ' : ''}${cfg.hkTen} (${slTxt} tháng)`
            : `${r.loaiDichVu === 'SAC_DIEN' ? 'Sạc điện ' : ''}Thu ${slTxt} tháng (Đơn giá × Số tháng)`;
        }

        return {
          batchSource: r.rowMode || BATCH_ACTIVE_SOURCE,
          loaiDichVu: r.loaiDichVu,
          phanLoaiXe: r.phanLoaiXe || r.loaiDichVu,
          cheDoThu: cheDo,
          kyMoTa,
          tuNgay: tuVn,
          denNgay: denVn,
          ngayDangKy: r.ngayDangKyVn || '',
          updateNgayDangKy: Boolean(r.updateNgayDangKy),
          mssv: r.mssv,
          hoTen: r.hoTen,
          phong: r.phong,
          email: r.email,
          soTheXe: normCard(r.soTheXe),
          bienSoXe: r.bienSoXe || 'KHÔNG',
          soLuong: sl,
          donGia: r.donGia,
          laXeDien: Boolean(r.laXeDien || r.thuKemSacDien || r.loaiDichVu === 'SAC_DIEN'),
          thuKemSacDien: Boolean(r.loaiDichVu !== 'SAC_DIEN' && r.thuKemSacDien),
          soThangSac: sl,
          donGiaSac: donGiaSacDefault,
          sacTuNgay: tuVn,
          sacDenNgay: denVn
        };
      });

      const btn = document.getElementById('btnSubmitBatch');
      btn.disabled = true;
      try {
        const res = await apiCall('createBatchTransactions', {
          phuongThuc: document.getElementById('batchPhuongThuc').value,
          ghiChuChung: document.getElementById('batchGhiChuChung').value.trim(),
          advanceExistingExpiry,
          items: itemsPayload
        });
        showToast(res.message);
        if (res.ok) {
          STATE.transactions = res.transactions;
          STATE.vehicles = res.vehicles;
          STATE.students = res.students;
          BATCH_ROWS = [];
          rebuildDatalists();
          renderBatchStagingTable();
          renderTransactions();
          renderZoneCapacityStats();
          renderVehicles();
          renderStudents();
          renderReportStats();
        }
      } catch (err) {
        showToast('Lỗi lập hàng loạt: ' + (err.message || err));
      } finally {
        btn.disabled = false;
      }
    }

    /* ================= ĐỒNG BỘ TỰ ĐỘNG 1 CHIỀU DataSV (CỘT A MÃ NV = MSSV) -> DataSinhVien ================= */
    function runDemoSyncDataSV(restoreDeleted, repairColumns) {
      let addedCount = 0;
      let updatedRoomCount = 0;
      let repairedCount = 0;
      let skippedRemovedCount = 0;

      DEMO_DB.students.forEach(s => {
        const k = s.mssv.toLowerCase();
        if (!DEMO_DB.knownSyncedMssv[k]) DEMO_DB.knownSyncedMssv[k] = 'DA_DONG_BO';
      });

      DEMO_DB.dataSV.forEach(src => {
        const k = src.mssv.toLowerCase();
        const existing = DEMO_DB.students.find(s => s.mssv.toLowerCase() === k);
        if (existing) {
          if (src.phong && src.phong !== existing.phong) {
            existing.phong = src.phong;
            updatedRoomCount++;
            DEMO_DB.vehicles.forEach(v => {
              if (v.mssv && v.mssv.toLowerCase() === k) v.phong = src.phong;
            });
          }
          if (repairColumns) {
            existing.hoTen = src.hoTen || existing.hoTen;
            existing.email = src.email || '';
            existing.soDienThoai = src.soDienThoai || '';
            existing.khoa = src.khoa || '';
            existing.ghiChu = src.ghiChu || '';
            repairedCount++;
          }
        } else {
          const known = DEMO_DB.knownSyncedMssv[k];
          if (known && !restoreDeleted) {
            skippedRemovedCount++;
          } else {
            DEMO_DB.students.push({
              mssv: src.mssv,
              hoTen: src.hoTen,
              gioiTinh: src.gioiTinh || 'NAM',
              phong: src.phong || '',
              email: src.email || '',
              soDienThoai: src.soDienThoai || '',
              khoa: src.khoa || '',
              hanTuLanh: '',
              trangThaiO: 'DANG_O',
              ghiChu: src.ghiChu || ''
            });
            DEMO_DB.knownSyncedMssv[k] = 'DA_DONG_BO';
            addedCount++;
          }
        }
      });

      const nowStr = isoToVn(todayIso()) + ' 13:35';
      return {
        hasDataSV: true,
        dataSvTotal: DEMO_DB.dataSV.length,
        addedCount,
        updatedRoomCount,
        repairedCount,
        skippedRemovedCount,
        lastSyncAt: nowStr,
        summaryText: `Đồng bộ từ hàng 4 DataSV -> DataSinhVien: Bổ sung mới ${addedCount} SV, cập nhật đổi phòng ${updatedRoomCount} SV` +
          (repairedCount ? `, chuẩn hóa cột ${repairedCount} SV` : '') +
          (skippedRemovedCount ? ` (Bỏ qua ${skippedRemovedCount} SV đã xóa khỏi DataSinhVien).` : '.')
      };
    }

    function buildDemoDataSvPreview() {
      return DEMO_DB.dataSV.map((src, idx) => {
        const k = src.mssv.toLowerCase();
        const target = DEMO_DB.students.find(s => s.mssv.toLowerCase() === k);
        let syncState = 'NEW';
        let targetPhong = '';
        if (target) {
          targetPhong = target.phong;
          syncState = (src.phong && src.phong !== target.phong) ? 'ROOM_DIFF' : 'SYNCED';
        } else if (DEMO_DB.knownSyncedMssv[k]) {
          syncState = 'REMOVED_IN_TARGET';
        }
        return {
          rowNum: idx + 4,
          mssv: src.mssv,
          hoTen: src.hoTen,
          gioiTinh: src.gioiTinh,
          phong: src.phong,
          email: src.email,
          soDienThoai: src.soDienThoai,
          khoa: src.khoa,
          ghiChu: src.ghiChu,
          targetPhong,
          syncState
        };
      });
    }

    function renderDataSvSyncBanner() {
      const rep = STATE.syncReport;
      if (!rep) return;
      const sumEl = document.getElementById('uiSyncSummaryText');
      const badgeEl = document.getElementById('uiSyncMetaBadge');
      if (sumEl) {
        sumEl.textContent =
          `Nguồn DataSV hiện có ${rep.dataSvTotal} mã NV • Mới bổ sung: +${rep.addedCount} SV • Cập nhật đổi phòng: ${rep.updatedRoomCount} SV • Đã xóa khỏi DataSinhVien (giữ ở DataSV, không thêm lại): ${rep.skippedRemovedCount} SV.`;
      }
      if (badgeEl) {
        badgeEl.textContent = 'Đồng bộ lúc ' + (rep.lastSyncAt || 'vừa xong');
      }
    }

    async function runSyncDataSvNow(restoreDeleted = false, repairColumns = false) {
      const res = await apiCall('syncFromDataSV', { restoreDeleted, repairColumns });
      showToast(res.message);
      if (res.ok) {
        STATE.syncReport = res.syncReport;
        STATE.students = res.students || STATE.students;
        STATE.vehicles = res.vehicles || STATE.vehicles;
        STATE.dataSvPreview = res.dataSvPreview || [];
        rebuildDatalists();
        renderStudents();
        renderVehicles();
        renderDataSvSyncBanner();
        renderDataSvModalTable();
      }
    }

    async function confirmRestoreDeletedFromDataSV() {
      const ok = await openConfirmModal('Khôi phục lại vào DataSinhVien các sinh viên từng bị xóa nhưng vẫn còn từ hàng 4 DataSV?');
      if (!ok) return;
      await runSyncDataSvNow(true, true);
    }

    async function enableAutoSyncTrigger() {
      const res = await apiCall('installAutoSyncTrigger');
      showToast(res.message);
    }

    function openDataSvModal() {
      document.getElementById('demoDataSvSimBox').classList.toggle('hidden', isGasEnv());
      renderDataSvModalTable();
      document.getElementById('dataSvModal').classList.add('show');
    }

    function renderDataSvModalTable() {
      const list = STATE.dataSvPreview || [];
      const lbl = document.getElementById('dataSvModalCountLabel');
      if (lbl) lbl.textContent = `Đọc từ hàng thứ 4 trở đi của sheet DataSV: ${list.length} sinh viên`;

      const tbody = document.getElementById('dataSvModalBody');
      if (!tbody) return;
      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:18px;color:var(--muted);">Chưa có dữ liệu từ hàng thứ 4 trên sheet DataSV.</td></tr>';
        return;
      }

      tbody.innerHTML = list.map(r => {
        let badgeHtml = `<span class="badge badge-paid">Khớp (Phòng ${esc(r.targetPhong || '-')})</span>`;
        if (r.syncState === 'ROOM_DIFF') {
          badgeHtml = `<span class="badge badge-mode">Đổi phòng (${esc(r.targetPhong)} &rarr; ${esc(r.phong)})</span>`;
        } else if (r.syncState === 'NEW') {
          badgeHtml = '<span class="badge badge-service">SV mới &rarr; Sẽ bổ sung</span>';
        } else if (r.syncState === 'REMOVED_IN_TARGET') {
          badgeHtml = '<span class="badge badge-unpaid">Đã xóa ở DataSinhVien (Không thêm lại)</span>';
        }
        return `
          <tr>
            <td style="color:var(--muted);font-weight:700;">Hàng ${r.rowNum || ''}</td>
            <td><strong>${esc(r.mssv)}</strong></td>
            <td style="font-weight:600;">${esc(r.hoTen)}</td>
            <td><strong style="color:var(--primary);">${esc(r.phong || '-')}</strong></td>
            <td style="font-size:12px;">${esc(r.email || '-')}</td>
            <td>${esc(r.soDienThoai || '-')}</td>
            <td>${esc(r.khoa || '-')}</td>
            <td style="font-size:12px;color:var(--muted);">${esc(r.ghiChu || '-')}</td>
            <td>${badgeHtml}</td>
          </tr>
        `;
      }).join('');
    }

    async function demoUpsertInDataSV() {
      if (isGasEnv()) return;
      const maNv = document.getElementById('simSvMaNv').value.trim();
      const hoTen = document.getElementById('simSvHoTen').value.trim();
      const phong = document.getElementById('simSvPhong').value.trim();
      const gt = document.getElementById('simSvGt').value;
      if (!maNv) return showToast('Vui lòng nhập Mã NV (= MSSV) để mô phỏng trên DataSV.');

      const existing = DEMO_DB.dataSV.find(x => x.mssv.toLowerCase() === maNv.toLowerCase());
      if (existing) {
        if (hoTen) existing.hoTen = hoTen;
        if (phong) existing.phong = phong;
        existing.gioiTinh = gt;
      } else {
        DEMO_DB.dataSV.push({
          mssv: maNv,
          hoTen: hoTen || ('Sinh viên ' + maNv),
          phong: phong || 'A101',
          gioiTinh: gt,
          khoa: 'Tự động từ DataSV',
          email: maNv.replace(/\./g, '') + '@student.hcmue.edu.vn',
          soDienThoai: '',
          ghiChu: ''
        });
      }
      document.getElementById('simSvMaNv').value = '';
      document.getElementById('simSvHoTen').value = '';
      document.getElementById('simSvPhong').value = '';
      await runSyncDataSvNow(false);
    }

    /* ================= TAB PHÒNG: CẤU HÌNH CHỮ BẮT ĐẦU THẺ XE (T / S) THEO PHÒNG Ở ================= */
    function jumpToConfigRoom(phong) {
      switchTab('tabRooms');
      if (phong) {
        const ph = normRoom(phong);
        const hit = (STATE.rooms || []).find(r => normRoom(r.phong) === ph);
        document.getElementById('rmPhongInput').value = ph;
        document.getElementById('rmKyHieuSelect').value = hit ? hit.kyHieuThe : getRoomCardInfo(ph).letter;
        document.getElementById('rmGhiChuInput').value = hit ? (hit.ghiChu || '') : '';
        document.getElementById('rmPhongInput').focus();
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function renderRoomsTab() {
      const defSelect = document.getElementById('rmDefaultPrefix');
      if (defSelect) {
        defSelect.value = (STATE.settings && STATE.settings.PHONG_MAC_DINH_THE === 'S') ? 'S' : 'T';
      }

      // Đếm số SV và số xe theo từng phòng
      const svCountByRoom = {};
      const allStudentRooms = {};
      (STATE.students || []).forEach(s => {
        const ph = normRoom(s.phong);
        if (ph) {
          svCountByRoom[ph] = (svCountByRoom[ph] || 0) + 1;
          allStudentRooms[ph] = true;
        }
      });

      const vehCountByRoom = {};
      (STATE.vehicles || []).forEach(v => {
        if (v.trangThaiXe === 'DA_HUY' || v.trangThaiXe === 'NGUNG_GUI') return;
        const ph = normRoom(v.phong);
        if (ph) vehCountByRoom[ph] = (vehCountByRoom[ph] || 0) + 1;
      });

      const cfgMap = {};
      (STATE.rooms || []).forEach(r => { cfgMap[normRoom(r.phong)] = r; });

      const unconfiguredRooms = Object.keys(allStudentRooms).filter(ph => !cfgMap[ph]).sort((a, b) => a.localeCompare(b, 'vi'));
      const countT = (STATE.rooms || []).filter(r => r.kyHieuThe === 'T').length;
      const countS = (STATE.rooms || []).filter(r => r.kyHieuThe === 'S').length;

      const statsEl = document.getElementById('roomStatsGrid');
      if (statsEl) {
        statsEl.innerHTML = `
          <div class="zone-card" style="border-left:4px solid var(--primary);">
            <div class="zone-card-title"><span>TỔNG PHÒNG ĐÃ CẤU HÌNH</span></div>
            <div class="zone-card-num">${(STATE.rooms || []).length} phòng</div>
            <div class="zone-card-sub">Tự động gán chữ thẻ xe theo phòng</div>
          </div>
          <div class="zone-card" style="border-left:4px solid #1d4ed8;">
            <div class="zone-card-title"><span>PHÒNG CÀI CHỮ T (BÃI TRƯỚC)</span><span class="badge badge-nam">T001–T399</span></div>
            <div class="zone-card-num">${countT} phòng</div>
            <div class="zone-card-sub">VD: A202 &rarr; Chữ T</div>
          </div>
          <div class="zone-card" style="border-left:4px solid #be185d;">
            <div class="zone-card-title"><span>PHÒNG CÀI CHỮ S (BÃI SAU)</span><span class="badge badge-nu">S001–S999</span></div>
            <div class="zone-card-num" style="color:#9d174d;">${countS} phòng</div>
            <div class="zone-card-sub">VD: A002 &rarr; Chữ S</div>
          </div>
          <div class="zone-card" style="border-left:4px solid ${unconfiguredRooms.length ? 'var(--warning)' : 'var(--success)'};">
            <div class="zone-card-title"><span>PHÒNG CÓ SV CHƯA CÀI ĐẶT</span></div>
            <div class="zone-card-num" style="color:${unconfiguredRooms.length ? 'var(--warning)' : 'var(--success)'};">${unconfiguredRooms.length} phòng</div>
            <div class="zone-card-sub">${unconfiguredRooms.length ? 'Bấm "Lấy danh sách phòng từ DataSinhVien" để nạp' : '100% phòng có SV đã được cài chữ thẻ'}</div>
          </div>
        `;
      }

      const q = (document.getElementById('filterRoomSearch') ? document.getElementById('filterRoomSearch').value : '').trim().toLowerCase();
      const letterFilter = document.getElementById('filterRoomLetter') ? document.getElementById('filterRoomLetter').value : 'ALL';

      let rowsToRender = [];
      if (letterFilter === 'UNCONFIGURED') {
        rowsToRender = unconfiguredRooms.map(ph => ({
          phong: ph,
          kyHieuThe: (STATE.settings && STATE.settings.PHONG_MAC_DINH_THE === 'S') ? 'S' : 'T',
          ghiChu: '(Chưa lưu cấu hình riêng)',
          capNhatCuoi: '-',
          isUnconfigured: true
        }));
      } else {
        rowsToRender = (STATE.rooms || []).slice();
        if (letterFilter === 'T' || letterFilter === 'S') {
          rowsToRender = rowsToRender.filter(r => r.kyHieuThe === letterFilter);
        }
      }

      if (q) {
        rowsToRender = rowsToRender.filter(r => [r.phong, r.kyHieuThe, r.ghiChu].join(' ').toLowerCase().includes(q));
      }

      const tbody = document.getElementById('roomsTableBody');
      if (!tbody) return;
      if (!rowsToRender.length) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:20px;color:var(--muted);">Không có phòng nào khớp bộ lọc.</td></tr>';
        return;
      }

      const canDelete = STATE.user && ['admin', 'ke_toan'].includes(STATE.user.vaiTro);

      tbody.innerHTML = rowsToRender.map(r => {
        const ph = normRoom(r.phong);
        const isS = r.kyHieuThe === 'S';
        const nextLetter = isS ? 'T' : 'S';
        return `
          <tr>
            <td><input type="checkbox" class="room-chk" value="${esc(ph)}"></td>
            <td><strong style="font-size:14px;color:var(--primary);">${esc(ph)}</strong></td>
            <td>
              <span class="badge ${isS ? 'badge-nu' : 'badge-nam'}" style="font-size:12px;">
                Chữ ${esc(r.kyHieuThe)} — ${isS ? 'Bãi sau (S001–S999)' : 'Bãi trước (T001–T399)'}
              </span>
              ${r.isUnconfigured ? '<span class="badge badge-mode" style="margin-left:4px;">Mặc định</span>' : ''}
            </td>
            <td>
              <button type="button" class="btn btn-outline btn-sm" onclick="quickFlipRoomPrefix('${esc(ph)}', '${nextLetter}', '${esc(r.isUnconfigured ? '' : (r.ghiChu || ''))}')">
                Đổi sang chữ <strong>${nextLetter}</strong>
              </button>
            </td>
            <td><strong>${svCountByRoom[ph] || 0}</strong> SV</td>
            <td><strong>${vehCountByRoom[ph] || 0}</strong> xe</td>
            <td style="font-size:12px;color:var(--muted);">${esc(r.ghiChu || '-')}</td>
            <td style="font-size:11.5px;color:var(--muted);">${esc(r.capNhatCuoi || '-')}</td>
            <td style="white-space:nowrap;">
              <button type="button" class="btn btn-outline btn-sm" onclick="fillRoomConfigForm('${esc(ph)}')">Sửa</button>
              ${(!r.isUnconfigured && canDelete) ? `<button type="button" class="btn btn-danger btn-sm" onclick="removeRoomConfig('${esc(ph)}')">Xóa</button>` : ''}
            </td>
          </tr>
        `;
      }).join('');
    }

    function fillRoomConfigForm(phong) {
      const ph = normRoom(phong);
      const hit = (STATE.rooms || []).find(r => normRoom(r.phong) === ph);
      document.getElementById('rmPhongInput').value = ph;
      document.getElementById('rmKyHieuSelect').value = hit ? hit.kyHieuThe : getRoomCardInfo(ph).letter;
      document.getElementById('rmGhiChuInput').value = hit ? (hit.ghiChu || '') : '';
      document.getElementById('rmPhongInput').focus();
    }

    function clearRoomConfigForm() {
      document.getElementById('rmPhongInput').value = '';
      document.getElementById('rmGhiChuInput').value = '';
    }

    async function saveSingleRoomConfig() {
      const phong = normRoom(document.getElementById('rmPhongInput').value);
      if (!phong) return showToast('Vui lòng nhập Mã phòng (VD: A002, A202).');
      const kyHieuThe = document.getElementById('rmKyHieuSelect').value;
      const ghiChu = document.getElementById('rmGhiChuInput').value.trim();

      const res = await apiCall('saveRoomConfig', { phong, kyHieuThe, ghiChu });
      showToast(res.message);
      if (res.ok) {
        STATE.rooms = res.rooms;
        clearRoomConfigForm();
        rebuildDatalists();
        renderRoomsTab();
        renderStudents();
      }
    }

    async function quickFlipRoomPrefix(phong, nextLetter, ghiChu) {
      const res = await apiCall('saveRoomConfig', { phong, kyHieuThe: nextLetter, ghiChu });
      showToast(res.message);
      if (res.ok) {
        STATE.rooms = res.rooms;
        rebuildDatalists();
        renderRoomsTab();
        renderStudents();
      }
    }

    async function removeRoomConfig(phong) {
      const ok = await openConfirmModal('Xóa cấu hình riêng của phòng ' + phong + '?');
      if (!ok) return;
      const res = await apiCall('deleteRoomConfig', { phong });
      showToast(res.message);
      if (res.ok) {
        STATE.rooms = res.rooms;
        rebuildDatalists();
        renderRoomsTab();
        renderStudents();
      }
    }

    function toggleAllRoomCheckboxes(checked) {
      document.querySelectorAll('.room-chk').forEach(cb => { cb.checked = Boolean(checked); });
    }

    async function bulkSetSelectedRoomsPrefix(letter) {
      const phongs = Array.from(document.querySelectorAll('.room-chk:checked')).map(cb => cb.value);
      if (!phongs.length) return showToast('Vui lòng tích chọn các phòng trong bảng trước khi gán chữ ' + letter + '.');
      const items = phongs.map(ph => ({ phong: ph, kyHieuThe: letter }));
      const res = await apiCall('saveBatchRoomConfigs', { items });
      showToast(res.message);
      if (res.ok) {
        STATE.rooms = res.rooms;
        rebuildDatalists();
        renderRoomsTab();
        renderStudents();
      }
    }

    async function syncRoomsFromStudents() {
      const defPrefix = document.getElementById('rmDefaultPrefix').value;
      const res = await apiCall('saveBatchRoomConfigs', { items: [], syncFromStudents: true, defaultPrefix: defPrefix });
      showToast(res.message);
      if (res.ok) {
        STATE.rooms = res.rooms;
        if (res.settings) STATE.settings = res.settings;
        rebuildDatalists();
        renderRoomsTab();
        renderStudents();
      }
    }

    async function saveDefaultRoomPrefix() {
      const defPrefix = document.getElementById('rmDefaultPrefix').value;
      const res = await apiCall('saveBatchRoomConfigs', { items: [], defaultPrefix: defPrefix });
      showToast('Đã lưu chữ mặc định "' + defPrefix + '" cho các phòng mới chưa cài đặt.');
      if (res.ok && res.settings) {
        STATE.settings = res.settings;
        renderRoomsTab();
        renderStudents();
      }
    }

    function toggleRoomExcelBox() {
      document.getElementById('roomExcelPasteBox').classList.toggle('hidden');
    }

    function fillSampleRoomExcel() {
      document.getElementById('roomExcelTextarea').value = [
        'A002\tS\tTầng trệt khu A - Bãi sau chữ S',
        'A003\tS\tTầng trệt khu A - Bãi sau chữ S',
        'A202\tT\tTầng 2 khu A - Bãi trước chữ T',
        'A203\tT\tTầng 2 khu A - Bãi trước chữ T'
      ].join('\n');
    }

    async function submitRoomExcelPaste() {
      const raw = document.getElementById('roomExcelTextarea').value.trim();
      if (!raw) return showToast('Vui lòng dán danh sách Phòng và Chữ thẻ (T hoặc S).');
      const lines = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
      const items = [];
      lines.forEach((line, idx) => {
        const cols = line.includes('\t') ? line.split('\t') : line.split(/[,;|]/);
        const ph = normRoom(cols[0]);
        const khRaw = String(cols[1] || '').trim().toUpperCase();
        if (idx === 0 && (ph === 'PHONG' || ph === 'PHÒNG' || ph === 'MAPHONG')) return;
        if (!ph) return;
        const kh = khRaw.startsWith('S') ? 'S' : 'T';
        items.push({ phong: ph, kyHieuThe: kh, ghiChu: String(cols[2] || '').trim() });
      });
      if (!items.length) return showToast('Không đọc được dòng cấu hình phòng hợp lệ nào.');
      const res = await apiCall('saveBatchRoomConfigs', { items });
      showToast(res.message);
      if (res.ok) {
        STATE.rooms = res.rooms;
        document.getElementById('roomExcelTextarea').value = '';
        document.getElementById('roomExcelPasteBox').classList.add('hidden');
        rebuildDatalists();
        renderRoomsTab();
        renderStudents();
      }
    }

    function esc(s) {
      return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }
