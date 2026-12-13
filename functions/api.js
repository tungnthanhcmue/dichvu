/**
 * CLOUDFLARE PAGES FUNCTION — CỔNG BẢO MẬT ZERO-TRUST (/api) CHO DICHVU.KTXHCMUE.COM
 *
 * Nhiệm vụ:
 * 1. Ẩn 100% URL Google Apps Script (script.google.com/.../exec) trên máy chủ Cloudflare — trình duyệt F12 không bao giờ thấy!
 * 2. Chống CSRF & Cross-Origin: Bắt buộc khớp Origin tên miền cho phép + header X-Requested-With: KTX-HCMUE-Web.
 * 3. Chống DDoS / Brute-force tại Edge theo IP thực (CF-Connecting-IP) trước khi chạm tới Google Sheets.
 * 4. Chống Prototype Pollution (__proto__), giới hạn dung lượng request, kiểm soát Whitelist 32 action hợp lệ.
 * 5. Ký chữ ký số HMAC-SHA256 (timestamp + nonce + clientIp + origin + sha256(body)) bằng biến bí mật GATEWAY_SECRET
 *    để Code.gs xác thực và chặn 100% mọi truy cập gọi thẳng vào link /exec từ bên ngoài.
 *
 * Cấu hình trên Cloudflare Dashboard -> Workers & Pages -> dichvu -> Settings -> Variables and Secrets:
 *   - GAS_API_URL     : URL /exec của Code.gs (Chọn Encrypt)
 *   - GATEWAY_SECRET  : Chuỗi khóa 64 ký tự lấy từ menu "🏢 KTX HCMUE -> 🛡️ Lấy khóa bảo mật Cloudflare Gateway" trong Google Sheets (Chọn Encrypt)
 *   - ALLOWED_ORIGINS : https://dichvu.ktxhcmue.com
 */

const ALLOWED_ACTIONS = new Set([
  'loginPassword', 'requestOtp', 'verifyOtp', 'logoutSession', 'changeMyPassword',
  'publicLookupInvoices', 'publicGetInvoiceQr', 'publicCheckInvoicePaid',
  'getInitialData', 'createTransaction', 'createBatchTransactions', 'confirmTransactionsPayment',
  'sendPaymentRequestEmails', 'syncBankOpenApiPayments', 'testBankOpenApiConnection',
  'simulateBankOpenApiSandboxPay', 'deleteTransaction', 'syncFromDataSV', 'syncFromDsXeCu',
  'installAutoSyncTrigger', 'saveStudent', 'deleteStudent', 'saveRoomConfig',
  'saveBatchRoomConfigs', 'deleteRoomConfig', 'saveVehicle', 'cancelVehicle',
  'restoreVehicle', 'deleteVehicle', 'sendParkingReminders', 'saveSettings',
  'saveUser', 'deleteUser', 'rotateSessionSecret'
]);

const AUTH_SENSITIVE_ACTIONS = new Set(['loginPassword', 'requestOtp', 'verifyOtp']);
const ipBuckets = new Map();

function checkEdgeRateLimit(ip, bucketType, limit, windowMs) {
  const now = Date.now();
  if (ipBuckets.size > 5000) ipBuckets.clear();
  const key = `${bucketType}:${ip}`;
  let entry = ipBuckets.get(key);
  if (!entry || now > entry.resetAt) {
    entry = { count: 1, resetAt: now + windowMs };
    ipBuckets.set(key, entry);
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}

function hasDangerousKeys(obj, depth = 0) {
  if (!obj || typeof obj !== 'object') return false;
  if (depth > 12) return true;
  for (const k of Object.keys(obj)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype' || k === '_gateway') return true;
    if (obj[k] && typeof obj[k] === 'object' && hasDangerousKeys(obj[k], depth + 1)) return true;
  }
  return false;
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return toHex(digest);
}

async function hmacSha256Hex(message, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return toHex(sig);
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY'
    }
  });
}

export async function onRequest(context) {
  const { request, env } = context;

  // Chỉ cho phép duy nhất phương thức POST nội bộ
  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, code: 'METHOD_NOT_ALLOWED', message: 'Chỉ chấp nhận giao thức POST nội bộ.' }, 405);
  }

  // 1. Kiểm tra chống CSRF bằng custom header bắt buộc
  const xrw = request.headers.get('X-Requested-With') || '';
  if (xrw !== 'KTX-HCMUE-Web') {
    return jsonResponse({ ok: false, code: 'CSRF_BLOCKED', message: 'Yêu cầu thiếu xác thực nguồn gốc trình duyệt.' }, 403);
  }

  // 2. Kiểm tra chặt chẽ Origin cùng tên miền
  const reqUrl = new URL(request.url);
  const selfOrigin = reqUrl.origin.toLowerCase();
  const originHeader = (request.headers.get('Origin') || '').toLowerCase().replace(/\/+$/, '');
  const allowedEnv = (env.ALLOWED_ORIGINS || '')
    .split(/[,;\s]+/)
    .map(s => s.trim().toLowerCase().replace(/\/+$/, ''))
    .filter(Boolean);
  const allowedOrigins = new Set([selfOrigin, ...allowedEnv]);

  if (!originHeader || !allowedOrigins.has(originHeader)) {
    return jsonResponse({ ok: false, code: 'ORIGIN_FORBIDDEN', message: 'Tên miền gửi yêu cầu không được phép truy cập cổng bảo mật.' }, 403);
  }

  // 3. Kiểm tra biến môi trường bí mật trên Cloudflare
  const gasUrl = (env.GAS_API_URL || '').trim();
  const gatewaySecret = (env.GATEWAY_SECRET || '').trim();
  if (!gasUrl || !gatewaySecret || !gasUrl.startsWith('https://script.google.com/macros/s/')) {
    return jsonResponse({
      ok: false,
      code: 'GATEWAY_NOT_CONFIGURED',
      message: 'Máy chủ Cloudflare chưa cấu hình biến bí mật GAS_API_URL và GATEWAY_SECRET trong mục Settings -> Variables and Secrets.'
    }, 503);
  }

  // 4. Đọc & kiểm tra kích thước dữ liệu
  const rawText = await request.text();
  if (!rawText || rawText.length > 260000) {
    return jsonResponse({ ok: false, code: 'PAYLOAD_TOO_LARGE', message: 'Dữ liệu gửi lên không hợp lệ hoặc vượt quá 250KB.' }, 413);
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (e) {
    return jsonResponse({ ok: false, code: 'INVALID_JSON', message: 'Định dạng JSON không hợp lệ.' }, 400);
  }

  if (!parsed || typeof parsed !== 'object' || hasDangerousKeys(parsed)) {
    return jsonResponse({ ok: false, code: 'MALICIOUS_PAYLOAD', message: 'Phát hiện cấu trúc dữ liệu không an toàn.' }, 400);
  }

  const action = String(parsed.action || '').trim();
  if (!ALLOWED_ACTIONS.has(action)) {
    return jsonResponse({ ok: false, code: 'ACTION_FORBIDDEN', message: 'Thao tác không nằm trong danh sách cho phép.' }, 403);
  }

  // 5. Rate-limit theo IP thực của người dùng tại Cloudflare Edge
  const clientIp = request.headers.get('CF-Connecting-IP') || '0.0.0.0';
  if (AUTH_SENSITIVE_ACTIONS.has(action)) {
    if (!checkEdgeRateLimit(clientIp, 'auth', 10, 60000)) {
      return jsonResponse({ ok: false, code: 'EDGE_RATE_LIMIT', message: 'Quá nhiều lần đăng nhập từ địa chỉ mạng này. Vui lòng thử lại sau 1 phút.' }, 429);
    }
  } else {
    if (!checkEdgeRateLimit(clientIp, 'api', 90, 60000)) {
      return jsonResponse({ ok: false, code: 'EDGE_RATE_LIMIT', message: 'Tần suất truy cập vượt ngưỡng bảo vệ. Vui lòng đợi ít giây.' }, 429);
    }
  }

  // 6. Ký chữ ký số HMAC-SHA256 chống giả mạo & chống Replay Attack (hiệu lực 60 giây + Nonce duy nhất)
  const cleanPayload = (parsed.payload && typeof parsed.payload === 'object') ? parsed.payload : {};
  const token = typeof parsed.token === 'string' ? parsed.token.slice(0, 600) : '';
  const ts = Date.now();
  const nonce = crypto.randomUUID().replace(/-/g, '') + Date.now().toString(36);
  const payloadJson = JSON.stringify(cleanPayload);
  const bodyHash = await sha256Hex(`${action}|${token}|${payloadJson}`);
  const canonical = `${ts}.${nonce}.${clientIp}.${originHeader}.${bodyHash}`;
  const sig = await hmacSha256Hex(canonical, gatewaySecret);

  const signedEnvelope = {
    action,
    token,
    payload: cleanPayload,
    _gateway: {
      ts,
      nonce,
      clientIp,
      origin: originHeader,
      bodyHash,
      sig
    }
  };

  // 7. Chuyển tiếp ngầm Server-to-Server sang Google Apps Script (Trình duyệt hoàn toàn không nhìn thấy URL này)
  try {
    const upstreamResp = await fetch(gasUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(signedEnvelope)
    });
    const upstreamText = await upstreamResp.text();
    let upstreamJson;
    try {
      upstreamJson = JSON.parse(upstreamText);
    } catch (parseErr) {
      return jsonResponse({
        ok: false,
        code: 'UPSTREAM_ERROR',
        message: 'Không nhận được phản hồi hợp lệ từ máy chủ xử lý dữ liệu. Vui lòng kiểm tra quyền triển khai Web App.'
      }, 502);
    }

    // Xóa bỏ webAppUrl thô khỏi response trước khi trả về trình duyệt để ẩn kín 100% URL script.google.com!
    if (upstreamJson && typeof upstreamJson === 'object') {
      delete upstreamJson.webAppUrl;
    }

    return jsonResponse(upstreamJson, 200);
  } catch (err) {
    return jsonResponse({ ok: false, code: 'GATEWAY_TIMEOUT', message: 'Không thể kết nối tới máy chủ xử lý dữ liệu.' }, 502);
  }
}
