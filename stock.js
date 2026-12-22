// V9.4 · Cảnh báo hàng sắp hết / hết hàng.
// Tính trực tiếp từ tồn kho hiện có mỗi lần vẽ giao diện, nên cập nhật ngay khi bán, nhập, kiểm kho hoặc giữ linh kiện.
const stockAlerts94 = () => {
  const out = [], low = [];
  for (const p of P) {
    if (!p.active || pd(p) === 'may') continue;       // máy điện thoại là hàng 1 chiếc, không cảnh báo tồn tối thiểu
    const a = avail(p), min = Number(p.low) || 0;
    if (a <= 0) out.push(p); else if (a <= min) low.push(p);
  }
  return { out, low };
};
const dName94 = d => d === 'ban' ? 'Phụ kiện bán' : 'Linh kiện sửa';

// ---------- Banner trên màn hình chính ----------
const vHome94base = vHome;
vHome = async function () {
  const h = await vHome94base(), { out, low } = stockAlerts94();
  if (!out.length && !low.length) return h;
  const top = [...out, ...low].slice(0, 3).map(p => `${esc(p.name)} (còn ${avail(p)}/${Number(p.low) || 0})`).join(' · ');
  return `<button class="alert94 ${out.length ? 'out' : 'low'}" data-a="sub" data-k="stock94"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2 21h20L12 3z"/><path d="M12 10v5M12 18h.01"/></svg><span><b>${out.length ? out.length + ' mặt hàng hết · ' : ''}${low.length} sắp hết</b><small>${top}${out.length + low.length > 3 ? '…' : ''}</small></span><span class="go">Xem ›</span></button>` + h;
};
v6Low = () => stockScreen94Sync();      // tile "Sắp hết" cũ dẫn tới màn hình mới

// ---------- Màn hình danh sách ----------
let sk94 = { t: 'all', d: 'all', c: 'all', s: 'min' };
function stockScreen94Sync() {
  const { out, low } = stockAlerts94();
  let rows = [...out.map(p => [p, 'out']), ...low.map(p => [p, 'low'])];
  const cats = [...new Set(rows.map(([p]) => p.cat).filter(Boolean))];
  rows = rows.filter(([p, k]) => (sk94.t === 'all' || sk94.t === k) && (sk94.d === 'all' || pd(p) === sk94.d) && (sk94.c === 'all' || p.cat === sk94.c));
  rows.sort(({ 0: a }, { 0: b }) => sk94.s === 'name' ? a.name.localeCompare(b.name, 'vi') : sk94.s === 'qty' ? avail(a) - avail(b) : (avail(a) - (Number(a.low) || 0)) - (avail(b) - (Number(b.low) || 0)));
  const sel = (id, opts, v) => `<select id="${id}" data-nodirty="1">${opts.map(([k, l]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  return `<h2>Cảnh báo tồn kho</h2>
  <div class="seg">${[['all', `Tất cả (${out.length + low.length})`], ['low', `Sắp hết (${low.length})`], ['out', `Hết hàng (${out.length})`]].map(([k, l]) => `<button class="${sk94.t === k ? 'on' : ''}" data-a="sk94t" data-k="${k}">${l}</button>`).join('')}</div>
  <div class="row">${sel('sk_d', [['all', 'Mọi loại hàng'], ['ban', 'Phụ kiện bán'], ['sua', 'Linh kiện sửa']], sk94.d)}${sel('sk_c', [['all', 'Mọi nhóm'], ...cats.map(c => [c, c])], sk94.c)}${sel('sk_s', [['min', 'Thiếu nhiều nhất'], ['qty', 'Còn ít nhất'], ['name', 'Tên A–Z']], sk94.s)}</div>
  <div class="card">${rows.map(([p, k]) => `<div class="item st94 ${k}" data-a="sk94open" data-id="${esc(p.id)}"><div><b>${k === 'out' ? '⛔' : '⚠️'} ${esc(p.name)}</b><small>${esc(dName94(pd(p)))}${p.cat ? ' · ' + esc(p.cat) : ''}</small></div><div class="num"><b class="${k === 'out' ? 'bad' : 'warn'}">Còn ${avail(p)}</b><small>Tối thiểu ${Number(p.low) || 0}${p.reserved ? ' · đang giữ ' + p.reserved : ''}</small></div></div>`).join('') || 'Không có mặt hàng nào cần cảnh báo. 👍'}</div>
  <p class="note">Gợi ý nhập: cần bổ sung = tối thiểu − còn lại. Bấm vào mặt hàng để xem chi tiết, sửa ngưỡng, nhập kho hoặc in tem.</p>`;
}
SUB94.stock94 = async () => stockScreen94Sync();
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
  if (a === 'sk94t') { sk94.t = b.dataset.k; render(); }
  else if (a === 'sk94open') {
    const p = P.find(x => x.id === b.dataset.id); if (!p) return;
    sheet(`<h2>${esc(p.name)}</h2><div class="card"><p>Tồn kho: <b>${p.stock}</b> · Đang giữ: ${p.reserved || 0} · <b>Khả dụng: ${avail(p)}</b></p><p>Mức tồn tối thiểu: <b>${Number(p.low) || 0}</b></p><p>Mã: ${esc(p.code || p.id)} · ${esc(dName94(pd(p)))}${p.cat ? ' · ' + esc(p.cat) : ''}</p><p>Giá bán: ${fmt(p.retail)}${p.cost != null ? ' · Giá nhập: ' + fmt(p.cost) : ''}</p><p class="note">Cần bổ sung ít nhất ${Math.max(0, (Number(p.low) || 0) - avail(p) + 1)} để vượt ngưỡng cảnh báo.</p></div><div class="row" style="flex-wrap:wrap"><button class="sec" data-a="pform" data-id="${esc(p.id)}">Sửa sản phẩm</button>${can('print_label') ? `<button class="sec" data-a="tem94one" data-id="${esc(p.id)}">In tem</button>` : ''}<button data-a="close">Đóng</button></div>`);
  }
});
document.addEventListener('change', e => {
  if (e.target.id === 'sk_d') { sk94.d = e.target.value; render(); }
  else if (e.target.id === 'sk_c') { sk94.c = e.target.value; render(); }
  else if (e.target.id === 'sk_s') { sk94.s = e.target.value; render(); }
});

// ---------- Âm thanh + chống báo lặp ----------
// Chỉ báo khi một mặt hàng MỚI chuyển sang trạng thái xấu hơn (đủ -> sắp hết, sắp hết -> hết). Lưu theo máy.
function beep94() {
  try {
    const C = new (window.AudioContext || window.webkitAudioContext)(), o = C.createOscillator(), g = C.createGain();
    o.frequency.value = 880; g.gain.value = .15; o.connect(g); g.connect(C.destination); o.start();
    setTimeout(() => { o.frequency.value = 660; }, 180); setTimeout(() => { o.stop(); C.close(); }, 380);
  } catch (e) {}
}
function checkAlertChange94() {
  const { out, low } = stockAlerts94(), cur = {}; out.forEach(p => cur[p.id] = 2); low.forEach(p => cur[p.id] = 1);
  let prev = null; try { prev = JSON.parse(localStorage.getItem('tt_alert94') || 'null'); } catch (e) {}
  localStorage.setItem('tt_alert94', JSON.stringify(cur));
  if (!prev) return;                                      // lần đầu: ghi nhận, không báo
  const worse = Object.keys(cur).filter(id => (cur[id] || 0) > (prev[id] || 0));
  if (!worse.length) return;
  const names = worse.map(id => P.find(p => p.id === id)?.name).filter(Boolean).slice(0, 2).join(', ');
  toast('⚠ Hàng cần nhập: ' + names + (worse.length > 2 ? ` và ${worse.length - 2} mặt hàng khác` : ''));
  if (S.alertSound) beep94();
}
const render94stk = render;
render = async function (...a) {
  const r = await render94stk(...a);
  try {
    checkAlertChange94();
    const n = stockAlerts94(), kb = document.querySelector('#nav [data-k="kho"]');   // chấm đỏ trên nút Kho
    if (kb) { kb.querySelector('.dot94')?.remove(); if (n.out.length + n.low.length) kb.insertAdjacentHTML('beforeend', `<i class="dot94 ${n.out.length ? 'out' : ''}" aria-label="Có hàng sắp hết"></i>`); }
  } catch (e) { console.warn(e); }
  return r;
};
CARD94.push(async () => `<div class="card"><label style="display:flex;gap:10px;align-items:center;color:var(--tx);margin:0"><input type="checkbox" id="snd94" style="width:24px;min-height:24px;margin:0" ${S.alertSound ? 'checked' : ''} data-nodirty="1"> Phát âm thanh khi có hàng mới sắp hết / hết</label><small class="note">Chỉ kêu một lần cho mỗi mặt hàng khi vừa chạm ngưỡng, không kêu lặp lại.</small></div>`);
document.addEventListener('change', async e => { if (e.target.id === 'snd94') { S.alertSound = e.target.checked; await saveS(); if (S.alertSound) beep94(); } });
