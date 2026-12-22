// V9.4 · Nút Back của điện thoại, phím Esc, nút Back trình duyệt, thoát ứng dụng.
// Cơ chế: luôn giữ 1 mục "chốt" trong history. Back = popstate -> app tự quyết định đóng hộp thoại / lùi màn hình / thoát.
(() => {
  let ready = false, exitArmedAt = 0;
  const guard = () => { try { history.pushState({ tt: 1 }, ''); } catch (e) {} };
  const dirty = () => { try { return typeof dirty91 !== 'undefined' && dirty91; } catch (e) { return false; } };
  const cartDirty = () => !!(st.cart && st.cart.items && st.cart.items.length);

  // Trả về true nếu đồng ý bỏ dữ liệu chưa lưu (hoặc không có dữ liệu chưa lưu).
  function okToLeave() {
    if (!dirty()) return true;
    if (confirm('Thông tin chưa lưu sẽ bị mất. Bạn vẫn muốn thoát?')) { dirty91 = false; return true; }
    return false;
  }

  // Xử lý "quay lại" theo ngữ cảnh. Trả về true nếu app đã xử lý, false nếu đang ở màn hình gốc.
  async function goBack() {
    if (!$('#lock').hidden) return true;                       // màn hình khóa: không làm gì
    const upd = document.getElementById('upd94');
    if (upd) { if (!upd.classList.contains('force')) upd.querySelector('[data-a="upd94later"]')?.click(); return true; }
    const prn = document.getElementById('prn94');
    if (prn) { prn.querySelector('[data-a="prn94close"]')?.click(); return true; }
    if (!$('#sheet').hidden) { if (okToLeave()) sheet(); return true; }
    if (st.rid) { st.rid = null; await render(); return true; }
    if (navStack.length) { await navBack(); return true; }
    if (st.tab !== 'home') { await go('home', null, false); return true; }
    return false;
  }
  globalThis.goBack94 = goBack;

  function exitApp() {
    ready = false;
    try { window.close(); } catch (e) {}
    history.back();            // lùi qua mục gốc: PWA/trình duyệt sẽ đóng hoặc rời trang
  }

  addEventListener('popstate', async () => {
    if (!ready) return;
    let handled = false;
    try { handled = await goBack(); } catch (e) { console.warn(e); handled = true; }
    if (handled) { guard(); return; }
    // Đang ở màn hình chính: bấm Back 2 lần liên tiếp để thoát
    if (Date.now() - exitArmedAt < 2500) {
      if (cartDirty() && !confirm('Giỏ hàng chưa thanh toán sẽ mất. Vẫn thoát?')) { guard(); exitArmedAt = 0; return; }
      exitApp();
    } else {
      exitArmedAt = Date.now(); guard();
      toast('Nhấn Back thêm lần nữa để thoát ứng dụng');
    }
  });

  // Phím Esc trên máy tính: đóng hộp thoại / quay lại màn trước
  addEventListener('keydown', async e => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    if (!$('#lock').hidden) return;
    e.preventDefault();
    try { await goBack(); } catch (x) { console.warn(x); }
  });

  addEventListener('beforeunload', e => { if (ready && cartDirty()) { e.preventDefault(); e.returnValue = ''; } });

  function init() {
    try { history.replaceState({ tt: 0 }, ''); } catch (e) {}
    guard(); ready = true;
  }
  if (document.readyState === 'complete') init(); else addEventListener('load', init);
})();
