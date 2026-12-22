// V9.4 · Thông báo và cập nhật phiên bản mới (PWA). Quản lý phiên bản bằng file version.json trên máy chủ.
// Cập nhật = trình duyệt tải bản mới vào bộ nhớ đệm (Service Worker), rồi nạp lại ứng dụng. Dữ liệu IndexedDB,
// tài khoản, mã PIN và đăng nhập đồng bộ nằm ngoài bộ nhớ đệm nên KHÔNG bị ảnh hưởng, không cần xóa app.
const APP_VERSION = '9.4.1', APP_BUILD = 941;     // đổi bằng: node tools/release.js <phiên bản> ...
(() => {
  let info = null, busy = false, lastCheck = 0;
  const hasSW = 'serviceWorker' in navigator;
  const later = () => sessionStorage.getItem('tt_upd_later');
  const withTimeout = (p, ms, msg) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(msg)), ms))]);

  async function fetchInfo() {
    const r = await withTimeout(fetch('version.json?t=' + Date.now(), { cache: 'no-store' }), 15000, 'Không kết nối được máy chủ cập nhật');
    if (!r.ok) throw new Error('Máy chủ trả lỗi ' + r.status);
    return r.json();
  }
  const newer = i => i && Number(i.build) > APP_BUILD;
  const mandatory = i => i && newer(i) && (i.mandatory === true || Number(i.minBuild || 0) > APP_BUILD);

  function show(i, status) {
    document.getElementById('upd94')?.remove();
    const must = mandatory(i), d = document.createElement('div');
    d.id = 'upd94'; if (must) d.className = 'force';
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = `<div class="box"><h2>${must ? 'Cần cập nhật ứng dụng' : 'Có phiên bản mới'}</h2>
      <p><b>Phiên bản ${esc(i.version)}</b> (đang dùng ${APP_VERSION})${i.date ? ' · ' + esc(i.date) : ''}</p>
      ${i.notes && i.notes.length ? `<ul>${i.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
      <p class="note">Dữ liệu, tài khoản và đăng nhập được giữ nguyên. Không cần xóa ứng dụng.${must ? ' Bản này bắt buộc để tiếp tục sử dụng.' : ''}</p>
      <p id="upd94st" class="note ${status && status.bad ? 'bad' : ''}">${status ? esc(status.t) : ''}</p>
      <div class="row">${must ? '' : '<button class="sec" data-a="upd94later">Để sau</button>'}<button data-a="upd94now">${status && status.bad ? 'Thử lại' : 'Cập nhật ngay'}</button></div></div>`;
    document.body.appendChild(d);
  }
  const setStatus = (t, bad) => { const e = document.getElementById('upd94st'); if (e) { e.textContent = t; e.classList.toggle('bad', !!bad); } };

  async function apply() {
    if (busy) return; busy = true;
    const btn = document.querySelector('[data-a="upd94now"]'); if (btn) btn.disabled = true;
    try {
      if (dirty91) { if (!confirm('Có thông tin đang nhập chưa lưu. Cập nhật sẽ làm mất. Vẫn cập nhật?')) throw new Error('Đã hoãn: hãy lưu dữ liệu rồi cập nhật'); dirty91 = false; }
      setStatus('Đang gửi các thay đổi chưa đồng bộ…');
      if (S.sb) { try { await withTimeout(sbSync(), 12000, 'timeout'); } catch (e) {} }   // cố gắng đẩy giao dịch chờ; không bắt buộc (outbox vẫn còn sau khi cập nhật)
      setStatus('Đang tải bản mới…');
      if (!hasSW) { location.reload(); return; }
      const reg = await navigator.serviceWorker.getRegistration();
      if (!reg) { location.reload(); return; }
      await withTimeout(reg.update(), 30000, 'Tải bản mới quá lâu (mạng yếu?)');
      let w = reg.waiting;
      if (!w && reg.installing) {
        const ing = reg.installing;
        await withTimeout(new Promise((ok, no) => ing.addEventListener('statechange', () => { if (ing.state === 'installed') ok(); else if (ing.state === 'redundant') no(new Error('Cài bản mới thất bại')); })), 60000, 'Tải bản mới quá lâu');
        w = reg.waiting;
      }
      if (!w) { setStatus('Đang khởi động lại…'); location.reload(); return; }
      setStatus('Đang cài đặt…');
      const changed = new Promise(ok => navigator.serviceWorker.addEventListener('controllerchange', ok, { once: true }));
      w.postMessage({ type: 'SKIP_WAITING' });
      await withTimeout(changed, 15000, 'Cài đặt chưa hoàn tất');
      location.reload();
    } catch (e) {
      busy = false; show(info, { t: 'Cập nhật chưa hoàn tất: ' + e.message + '. Dữ liệu của bạn vẫn nguyên vẹn, có thể thử lại.', bad: true });
    }
  }

  async function check(manual) {
    if (!manual && (Date.now() - lastCheck < 600000 || !navigator.onLine)) return;
    lastCheck = Date.now(); localStorage.setItem('tt_upd_checked', String(lastCheck));
    try {
      info = await fetchInfo();
      if (!newer(info)) { if (manual) toast('Bạn đang dùng phiên bản mới nhất (' + APP_VERSION + ')'); return; }
      if (!manual && !mandatory(info) && later() === String(info.build)) return;
      if (!document.getElementById('upd94')) show(info);
    } catch (e) { if (manual) toast('Chưa kiểm tra được: ' + e.message); }
  }

  document.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'upd94later') { if (info) sessionStorage.setItem('tt_upd_later', String(info.build)); document.getElementById('upd94')?.remove(); }
    else if (a === 'upd94now') apply();
    else if (a === 'upd94check') check(true);
  });
  CARD94.push(async () => `<div class="card"><h3 style="margin-top:0">Phiên bản ứng dụng</h3><p>Đang dùng: <b>${APP_VERSION}</b> (build ${APP_BUILD})</p><p class="note">Kiểm tra gần nhất: ${Number(localStorage.getItem('tt_upd_checked')) ? dt(Number(localStorage.getItem('tt_upd_checked'))) : 'chưa'}</p><button class="sec" data-a="upd94check" style="width:100%">Kiểm tra cập nhật</button></div>`);

  // Kiểm tra khi mở app, mỗi 30 phút và khi quay lại app; nếu có bản đã tải sẵn (waiting) cũng báo.
  addEventListener('load', () => {
    setTimeout(async () => {
      await check(false);
      if (hasSW) { const reg = await navigator.serviceWorker.getRegistration(); if (reg && reg.waiting && !info) { info = { version: 'mới', build: APP_BUILD + 1, notes: [] }; show(info); } }
    }, 3000);
  });
  setInterval(() => check(false), 1800000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(false); });
})();
