/* ==========================================================================
 * CLOUDFLARE WORKER STATIC ASSETS + CẤP PHÁT CẤU HÌNH API TOÀN HỆ THỐNG (V5.9)
 * Giúp lưu Link API (/exec) MỘT LẦN DUY NHẤT khi triển khai Web cho mọi trình duyệt:
 * - Cách A (Trên Cloudflare): Workers & Pages -> dichvu -> Settings -> Variables and Secrets -> Thêm biến GAS_API_URL
 * - Cách B (Trên GitHub): Dán link /exec vào tệp config.js (hoặc dòng 6 tệp app.js)
 * ========================================================================== */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const rawEnvUrl = String((env && (env.GAS_API_URL || env.API_URL || env.VITE_GAS_API_URL)) || '').trim();
    const cleanEnvUrl = (rawEnvUrl && !/DÁN_LINK|THAY_URL|PASTE_YOUR/i.test(rawEnvUrl))
      ? rawEnvUrl.split('?')[0]
      : '';

    if (url.pathname === '/api-config.json') {
      return new Response(JSON.stringify({
        ok: true,
        gasApiUrl: cleanEnvUrl,
        source: cleanEnvUrl ? 'CLOUDFLARE_ENV' : 'STATIC_FILES'
      }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store, max-age=0, must-revalidate'
        }
      });
    }

    if (url.pathname === '/config.js') {
      if (cleanEnvUrl) {
        const js =
          '/* Tự động cấp phát từ biến GAS_API_URL trên Cloudflare Workers cho mọi trình duyệt */\n' +
          'window.KTX_CONFIG = {\n' +
          '  GAS_API_URL: ' + JSON.stringify(cleanEnvUrl) + ',\n' +
          '  SOURCE: "CLOUDFLARE_ENV"\n' +
          '};\n';
        return new Response(js, {
          status: 200,
          headers: {
            'Content-Type': 'application/javascript; charset=utf-8',
            'Cache-Control': 'no-store, max-age=0, must-revalidate'
          }
        });
      }
      if (env && env.ASSETS) {
        const resp = await env.ASSETS.fetch(request);
        const headers = new Headers(resp.headers);
        headers.set('Cache-Control', 'no-store, max-age=0, must-revalidate');
        return new Response(resp.body, { status: resp.status, headers });
      }
    }

    if (env && env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response('Not Found', { status: 404 });
  }
};
