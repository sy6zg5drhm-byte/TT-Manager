// V9.4 · Phân quyền chi tiết, nhật ký thao tác, khung mở rộng cho menu Quản lý.
// Quyền được kiểm tra ở giao diện; riêng mật khẩu thiết bị và nhật ký còn được máy chủ chặn bằng RLS (upgrade-v94.sql).

const PERM94 = {
  intake: 'Tiếp nhận máy sửa chữa',
  edit_repair: 'Sửa thông tin phiếu nhận máy',
  secret_write: 'Ghi mật khẩu thiết bị khi nhận máy',
  secret_view: 'XEM mật khẩu thiết bị',
  stock_adjust: 'Điều chỉnh tồn kho (kiểm kho, hàng hư, điều chỉnh linh kiện)',
  print: 'In biên nhận',
  print_label: 'In tem sản phẩm',
  label_cost: 'In giá nhập lên tem'
};
// Mặc định giữ nguyên hành vi cũ của nhân viên; chỉ các quyền nhạy cảm mới mặc định tắt.
const PERM_DEF94 = { intake: 1, edit_repair: 1, secret_write: 1, secret_view: 0, stock_adjust: 1, print: 1, print_label: 1, label_cost: 0 };

const isOwner94 = () => !S.sb || S.sb.role === 'owner';   // chưa đăng nhập đồng bộ = máy đơn của chủ
function can(p) {
  if (isOwner94()) return true;
  const x = S.sb.perms || {};
  return p in x ? !!x[p] : !!PERM_DEF94[p];
}

let permAt94 = 0;
async function loadPerms94() {
  if (!S.sb || S.sb.role === 'owner' || Date.now() - permAt94 < 300000) return;
  permAt94 = Date.now();
  try {
    const m = await (await sbFetch('/rest/v1/members?select=perms&limit=1')).json();
    S.sb.perms = (m[0] && m[0].perms) || {};
    await saveS();
  } catch (e) { /* chưa chạy upgrade-v94.sql hoặc đang offline: dùng quyền đã lưu / mặc định */ }
}

// ---------- Nhật ký thao tác (chỉ ghi thêm, không ghi dữ liệu nhạy cảm) ----------
async function audit94(action, ref, detail) {
  try {
    await DB.put('audit', { id: uid('AUD'), ts: Date.now(), by: ME(), role: S.sb ? S.sb.role : 'local', device: (S.profile && S.profile.device) || '', action, ref: ref || '', detail: detail || '' });
  } catch (e) { console.warn('audit', e); }
}

// ---------- Chặn thao tác khi thiếu quyền (pha capture, chạy trước mọi bộ xử lý khác) ----------
const GUARD94 = {
  hrnew: 'intake', rnew: 'intake', rsave: 'intake',
  v6edit: 'edit_repair', v6editsave: 'edit_repair',
  excount: 'stock_adjust', excountsave: 'stock_adjust', expart: 'stock_adjust', expartsave: 'stock_adjust',
  v6def: 'stock_adjust', x91count: 'stock_adjust', x91countsave: 'stock_adjust',
  rcpt94: 'print', rcptone94: 'print', tem94go: 'print_label', tem94one: 'print_label'
};
document.addEventListener('click', e => {
  const a = e.target.closest('[data-a]')?.dataset.a, need = GUARD94[a];
  if (need && !can(need)) {
    e.preventDefault(); e.stopImmediatePropagation();
    toast('Bạn không có quyền thực hiện thao tác này');
    audit94('Bị từ chối quyền', a, need);
  }
}, true);

// ---------- Khung mở rộng menu Quản lý: SUB94 = màn hình con, CARD94 = thẻ cuối trang ----------
const SUB94 = {}, CARD94 = [];
const BACK94 = '<button class="sec sm" data-a="navback" style="margin-bottom:10px">‹ Quay lại</button>';
const vQl94base = vQl;
vQl = async function () {
  if (st.sub && SUB94[st.sub]) return BACK94 + await SUB94[st.sub]();
  const h = await vQl94base();
  if (st.sub) return h;
  const cards = [];
  for (const f of CARD94) { try { const c = await f(); if (c) cards.push(c); } catch (e) { console.warn(e); } }
  return h + cards.join('');
};

// ---------- Màn hình: nhật ký thao tác (chủ cửa hàng) ----------
let auditQ94 = '';
SUB94.audit94 = async () => {
  if (!isOwner94()) return '<p class="card note">Chỉ chủ cửa hàng xem được nhật ký thao tác.</p>';
  const rows = (await DB.all('audit')).sort((a, b) => b.ts - a.ts);
  const q = auditQ94.toLowerCase();
  const list = rows.filter(x => !q || [x.by, x.action, x.ref, x.detail].join(' ').toLowerCase().includes(q)).slice(0, 300);
  return `<h2>Nhật ký thao tác</h2><input id="aq94" placeholder="Lọc theo người, thao tác, mã phiếu…" value="${esc(auditQ94)}" data-nodirty="1"><div class="card" id="alist94">${auditRows94(list)}</div><p class="note">Hiển thị tối đa 300 dòng gần nhất (tổng ${rows.length}). Nhật ký chỉ ghi thêm, không sửa hoặc xóa được.</p>`;
};
const auditRows94 = list => list.map(x => `<div class="item"><div><b>${esc(x.action)}</b><small>${esc(x.by || '—')} · ${dt(x.ts)}${x.device ? ' · ' + esc(x.device) : ''}</small>${x.ref ? `<small>${esc(x.ref)}${x.detail ? ' · ' + esc(x.detail) : ''}</small>` : ''}</div></div>`).join('') || 'Chưa có nhật ký.';
document.addEventListener('input', async e => {
  if (e.target.id !== 'aq94') return;
  auditQ94 = e.target.value;
  const q = auditQ94.toLowerCase();
  const rows = (await DB.all('audit')).sort((a, b) => b.ts - a.ts).filter(x => !q || [x.by, x.action, x.ref, x.detail].join(' ').toLowerCase().includes(q)).slice(0, 300);
  const el = $('#alist94'); if (el) el.innerHTML = auditRows94(rows);
});

// ---------- Màn hình: phân quyền nhân viên (chủ cửa hàng, cần đăng nhập đồng bộ) ----------
SUB94.perm94 = async () => {
  if (!isOwner94()) return '<p class="card note">Chỉ chủ cửa hàng được phân quyền.</p>';
  if (!S.sb) return '<h2>Phân quyền nhân viên</h2><p class="card note">Máy đang dùng riêng lẻ. Đăng nhập đồng bộ (Quản lý > Đồng bộ) để thêm nhân viên và phân quyền.</p>';
  let members = [], err = '';
  try { members = await (await sbFetch('/rest/v1/rpc/tt_members', { method: 'POST', body: '{}' })).json(); }
  catch (e) { err = 'Chưa đọc được danh sách nhân viên. Hãy chạy upgrade-v94.sql trên Supabase. (' + e.message + ')'; }
  const staff = (members || []).filter(m => m.role !== 'owner');
  return `<h2>Phân quyền nhân viên</h2>${err ? `<p class="card bad">${esc(err)}</p>` : ''}${staff.map(m => `<div class="card" data-uid="${esc(m.user_id)}"><h3 style="margin-top:0">${esc(m.name || m.user_id)}</h3>${Object.entries(PERM94).map(([k, l]) => `<label style="display:flex;gap:10px;align-items:center;color:var(--tx)"><input type="checkbox" style="width:24px;min-height:24px;margin:0" data-p="${k}" ${((m.perms || {})[k] ?? PERM_DEF94[k]) ? 'checked' : ''}> ${esc(l)}${k === 'secret_view' ? ' <b class="warn">(nhạy cảm)</b>' : ''}</label>`).join('')}<button data-a="permsave94" data-uid="${esc(m.user_id)}" style="margin-top:10px;width:100%">Lưu quyền</button></div>`).join('') || (err ? '' : '<p class="card note">Chưa có nhân viên nào trong cửa hàng.</p>')}<p class="note">Chủ cửa hàng luôn có toàn quyền. Quyền xem mật khẩu thiết bị và nhật ký được máy chủ kiểm tra; các quyền còn lại được kiểm tra trên ứng dụng.</p>`;
};
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-a="permsave94"]'); if (!b) return;
  try {
    const perms = {};
    b.closest('.card').querySelectorAll('[data-p]').forEach(i => perms[i.dataset.p] = i.checked);
    await sbFetch('/rest/v1/rpc/tt_set_perms', { method: 'POST', body: JSON.stringify({ p_user: b.dataset.uid, p_perms: perms }) });
    await audit94('Đổi phân quyền', b.dataset.uid, Object.entries(perms).filter(([, v]) => v).map(([k]) => k).join(','));
    toast('Đã lưu phân quyền');
  } catch (x) { toast(x.message); }
});

CARD94.push(async () => {
  const own = isOwner94();
  return `<div class="card"><h3 style="margin-top:0">Quản trị nâng cao</h3>
    ${own ? '<button class="sec v8menu" data-a="sub" data-k="perm94">Phân quyền nhân viên</button><button class="sec v8menu" data-a="sub" data-k="audit94">Nhật ký thao tác</button>' : ''}
    ${can('print') ? '<button class="sec v8menu" data-a="sub" data-k="rcpt94">In lại biên nhận sửa chữa</button>' : ''}
    ${can('print_label') ? '<button class="sec v8menu" data-a="sub" data-k="tem94">In tem sản phẩm</button>' : ''}
    <button class="sec v8menu" data-a="sub" data-k="stock94">Cảnh báo tồn kho</button></div>`;
});

// Nạp quyền sau mỗi lần vẽ giao diện (rẻ: tối đa 5 phút một lần) và tự dọn khi cần.
const render94perm = render;
render = async function (...a) { loadPerms94(); return render94perm(...a); };

// Ô nhập trong hộp thoại có data-nodirty không tính là "dữ liệu chưa lưu".
document.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.nodirty && typeof dirty91 !== 'undefined') dirty91 = false; });
document.addEventListener('change', e => { if (e.target.dataset && e.target.dataset.nodirty && typeof dirty91 !== 'undefined') dirty91 = false; });
