// V9.4 · Quản lý phiếu nhận máy: tách "Máy chưa giao" / "Máy đã giao", lọc theo trạng thái, đổi trạng thái nhanh.
const CLOSED_ST94 = ['Đã giao máy', 'Đã hủy'];
const GROUPS94 = [
  ['all', 'Tất cả', null, ''],
  ['new', 'Mới tiếp nhận', ['Đã tiếp nhận'], 's-new'],
  ['check', 'Đang kiểm tra', ['Đang kiểm tra', 'Đang kiểm tra sau sửa'], 's-check'],
  ['quote', 'Chờ khách xác nhận', ['Chờ khách duyệt báo giá'], 's-quote'],
  ['repair', 'Đang sửa', ['Đang sửa chữa'], 's-repair'],
  ['parts', 'Chờ linh kiện', ['Chờ linh kiện'], 's-parts'],
  ['done', 'Sửa xong, chưa giao', ['Đã sửa xong', 'Chờ khách nhận máy'], 's-done'],
  ['refused', 'Trả máy chưa sửa', ['Khách từ chối sửa', 'Không sửa được'], 's-refused']
];
const grpOf94 = r => (GROUPS94.find(g => g[2] && g[2].includes(r.status)) || [])[3] || 's-new';
const repDoneTs94 = r => { const h = (r.history || []).filter(x => x.s === 'Đã sửa xong'); return h.length ? h[h.length - 1].ts : 0; };
const stTag94 = r => `<span class="tag94 ${grpOf94(r)}">${esc(r.status)}</span>`;
const SORTS94 = { new: 'Mới nhận trước', old: 'Nhận lâu nhất trước', name: 'Tên khách A–Z', st: 'Theo trạng thái', money: 'Chi phí cao trước' };

v6RepairNav = function () {
  const m = st.rmode === 'received' || st.rmode === 'delivered' ? st.rmode : 'active';
  return `<div class="seg">${[['active', 'Máy chưa giao'], ['delivered', 'Máy đã giao'], ['received', 'Lịch sử theo ngày']].map(([k, l]) => `<button class="${m === k ? 'on' : ''}" data-a="v6rep" data-k="${k}">${l}</button>`).join('')}</div>`;
};

const vSua94base = vSua;
vSua = async function () {
  if (st.rid || st.rmode === 'received' || st.rmode === 'deliver') return vSua94base();
  const mode = st.rmode === 'delivered' ? 'delivered' : 'active';
  const all = await DB.all('repairs');
  const per = st.rper || '30';
  let rows;
  if (mode === 'delivered') {
    const lim = per === 'all' ? 0 : Date.now() - Number(per) * 86400000;
    rows = all.filter(r => r.status === 'Đã giao máy' && (!lim || r.dts >= lim));
  } else rows = all.filter(r => !CLOSED_ST94.includes(r.status));
  const cnt = {}; rows.forEach(r => { const g = GROUPS94.find(x => x[2] && x[2].includes(r.status)); if (g) cnt[g[0]] = (cnt[g[0]] || 0) + 1; });
  const grp = mode === 'active' ? (st.rgrp || 'all') : 'all', G = GROUPS94.find(x => x[0] === grp);
  if (mode === 'active' && G && G[2]) rows = rows.filter(r => G[2].includes(r.status));
  const sort = st.rsort || (mode === 'delivered' ? 'new' : 'old');
  const rv = r => mode === 'delivered' ? (r.dts || 0) : (r.ts || 0);
  const cmp = { new: (a, b) => rv(b) - rv(a), old: (a, b) => rv(a) - rv(b), name: (a, b) => (a.customer || '').localeCompare(b.customer || '', 'vi'), st: (a, b) => RST.indexOf(a.status) - RST.indexOf(b.status), money: (a, b) => (b.rev || b.quote || 0) - (a.rev || a.quote || 0) }[sort];
  st.rs = rows.sort(cmp);
  const chips = mode === 'active' ? `<div class="chips94">${GROUPS94.map(([k, l, , c]) => `<button class="chip94 ${c} ${grp === k ? 'on' : ''}" data-a="q94grp" data-k="${k}">${l}${k === 'all' ? ` (${all.filter(r => !CLOSED_ST94.includes(r.status)).length})` : ` (${cnt[k] || 0})`}</button>`).join('')}</div>` : `<select id="q94per" data-nodirty="1"><option value="7" ${per === '7' ? 'selected' : ''}>7 ngày qua</option><option value="30" ${per === '30' ? 'selected' : ''}>30 ngày qua</option><option value="90" ${per === '90' ? 'selected' : ''}>90 ngày qua</option><option value="all" ${per === 'all' ? 'selected' : ''}>Tất cả</option></select>`;
  return v6RepairNav() + chips + `<div class="row"><input data-q="sua" placeholder="Tìm tên, SĐT, dòng máy, IMEI, mã phiếu…" value="${esc(st.q)}"><select id="q94sort" class="fit" data-nodirty="1" aria-label="Sắp xếp">${Object.entries(SORTS94).map(([k, l]) => `<option value="${k}" ${sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select><button class="fit" data-a="rnew">Tiếp nhận</button></div><div id="list">${listSua()}</div>`;
};

const vTitle94 = r => `<b>${esc(r.customer)}</b> <small>${esc(r.phone)}</small>`;
listSua = function () {
  const q = (st.q || '').toLowerCase();
  const rows = (st.rs || []).filter(r => !q || [r.id, r.customer, r.phone, r.model, r.issue, r.imei].join(' ').toLowerCase().includes(q));
  if (!rows.length) return '<div class="card">Không có phiếu phù hợp.</div>';
  const delivered = st.rmode === 'delivered';
  const head = `<div class="rhead94 ${delivered ? 'dl' : ''}"><span>Khách hàng</span><span>Thiết bị</span><span>${delivered ? 'Ngày nhận / xong / giao' : 'Ngày nhận · trạng thái'}</span><span>Chi phí</span><span>Nhân viên</span><span></span></div>`;
  return head + rows.map(r => {
    const money = delivered ? `<b>${fmt(r.rev)}</b><small>Đã thu ${fmt(r.paid)}${r.debt > 0 ? ` · <span class="bad">Nợ ${fmt(r.debt)}</span>` : ''}</small>` : `<b>${fmt(r.quote)}</b><small>${r.deposit > 0 ? 'Cọc ' + fmt(r.deposit) : 'Chưa cọc'}</small>`;
    const when = delivered ? `<small>Nhận ${dt(r.ts)}</small><small>Xong ${repDoneTs94(r) ? dt(repDoneTs94(r)) : '—'}</small><small>Giao ${dt(r.dts)}</small>` : `${stTag94(r)}<small>${dt(r.ts)}</small>`;
    const who = `<small>Nhận: ${esc(r.receiver || r.by || '—')}</small>${delivered ? `<small>Giao: ${esc(r.seller || '—')}</small>` : ''}`;
    const acts = delivered ? `<button class="sec sm" data-a="ropen" data-id="${esc(r.id)}">Xem</button>${can('print') ? `<button class="sec sm" data-a="rcptone94" data-id="${esc(r.id)}">In biên nhận</button>` : ''}`
      : `${r.status === 'Đã sửa xong' || r.status === 'Chờ khách nhận máy' ? `<button class="sm" data-a="v6deliver" data-id="${esc(r.id)}">Giao máy</button>` : ''}<select class="q94" data-a="q94sel" data-id="${esc(r.id)}" aria-label="Đổi trạng thái" data-nodirty="1">${RST.filter(s => s !== 'Đã giao máy').map(s => `<option ${s === r.status ? 'selected' : ''}>${s}</option>`).join('')}</select>${can('print') ? `<button class="sec sm" data-a="rcptone94" data-id="${esc(r.id)}">In</button>` : ''}`;
    return `<div class="rrow94 ${grpOf94(r)} ${delivered ? 'dl' : ''}" data-a="ropen" data-id="${esc(r.id)}"><div>${vTitle94(r)}<small>${esc(r.id)}</small></div><div>${esc(r.model)}<small>${esc(r.issue)}</small>${r.imei ? `<small>IMEI: ${esc(r.imei)}</small>` : ''}</div><div>${when}</div><div>${money}</div><div>${who}</div><div class="acts94">${acts}</div>${delivered ? `<details class="pay94" onclick="event.stopPropagation()"><summary>Lịch sử thanh toán</summary><div class="paylist" data-rid="${esc(r.id)}">Đang tải…</div></details>` : ''}</div>`;
  }).join('');
};

// Tải lịch sử thanh toán khi mở mục
document.addEventListener('toggle', async e => {
  const d = e.target; if (!d.classList || !d.classList.contains('pay94') || !d.open) return;
  const box = d.querySelector('.paylist'), id = box.dataset.rid;
  const js = (await DB.all('journal')).filter(j => j.ref === id).sort((a, b) => a.ts - b.ts);
  box.innerHTML = js.map(j => `<small>${dt(j.ts)} · ${esc(j.type)} · ${j.method === 'transfer' ? 'Chuyển khoản' : j.method === 'cash' ? 'Tiền mặt' : esc(j.method || '')} · <b>${fmt(j.amount)}</b></small>`).join('') || '<small>Chưa có ghi nhận thanh toán.</small>';
}, true);

// ---------- Bộ lọc, sắp xếp ----------
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a="q94grp"]'); if (!b) return;
  st.rgrp = b.dataset.k; render();
});
document.addEventListener('change', e => {
  if (e.target.id === 'q94sort') { st.rsort = e.target.value; render(); }
  else if (e.target.id === 'q94per') { st.rper = e.target.value; render(); }
  else if (e.target.classList && e.target.classList.contains('q94')) quickStatus94(e.target.dataset.id, e.target.value);
});

// Đổi trạng thái nhanh: dùng đúng quy tắc của màn chi tiết (từ chối/hủy yêu cầu xử lý cọc, trả linh kiện giữ chỗ)
async function quickStatus94(id, s) {
  if (!can('edit_repair')) { toast('Bạn không có quyền đổi trạng thái'); return render(); }
  await rtx(id, async (h, r) => {
    if (['Đã hủy', 'Khách từ chối sửa', 'Không sửa được'].includes(s)) {
      if (r.deposit > 0) throw new Error('Máy đã nhận cọc: cần hoàn cọc (chưa có trong bản này)');
      for (const pt of r.parts.filter(x => x.state == 'held')) { const p = await h.get('products', pt.pid); p.reserved -= pt.qty; h.put('products', p); }
      r.parts = r.parts.filter(x => x.state != 'held');
    }
    r.status = s; r.history.push({ ts: Date.now(), s });
  });
}
// Ghi nhật ký mọi lần đổi trạng thái (cả ở màn chi tiết lẫn đổi nhanh); lỗi ghi nhật ký không làm hỏng thao tác chính
const rtx94base = rtx;
rtx = async function (id, fn) {
  let old = null; try { old = (await DB.get('repairs', id)) || null; } catch (e) {}
  const r = await rtx94base(id, fn);
  try { const nw = await DB.get('repairs', id); if (old && nw && old.status !== nw.status) await audit94('Đổi trạng thái phiếu', id, old.status + ' → ' + nw.status); } catch (e) {}
  return r;
};
const rDeliver94base = rDeliver2;
rDeliver2 = async function () {
  const id = st.rid, r = await rDeliver94base();
  try { const nw = await DB.get('repairs', id); if (nw && nw.status === 'Đã giao máy') { await audit94('Giao máy', id, 'Thu ' + fmt(nw.paid) + (nw.debt > 0 ? ', nợ ' + fmt(nw.debt) : '')); sweepSecrets94 && (sweepAt94 = 0); } } catch (e) {}
  return r;
};

// ---------- Chi tiết phiếu: thông tin bổ sung + nút in ----------
const render94int = render;
render = async function (...a) {
  const out = await render94int(...a);
  try {
    if (st.tab === 'sua' && st.rid && !document.getElementById('int94')) {
      const r = await DB.get('repairs', st.rid), card = document.querySelector('#view .card');
      if (r && card) card.insertAdjacentHTML('beforeend', `<div id="int94" style="margin-top:8px">${r.deviceType ? `<p>Loại thiết bị: ${esc(r.deviceType)}</p>` : ''}${r.imei ? `<p>IMEI/Serial: ${esc(r.imei)}</p>` : ''}${r.condition ? `<p>Tình trạng khi nhận: ${esc(r.condition)}</p>` : ''}${r.accessories ? `<p>Phụ kiện đi kèm: ${esc(r.accessories)}</p>` : ''}<p>Tiếp nhận: ${esc(r.receiver || '')} · ${dt(r.ts)}${r.dts ? `<br>Giao: ${esc(r.seller || '')} · ${dt(r.dts)}` : ''}</p>${can('print') ? `<button class="sec sm" data-a="rcptone94" data-id="${esc(r.id)}" style="margin-top:6px">🖨 In biên nhận</button>` : ''}</div>`);
    }
  } catch (e) { console.warn(e); }
  return out;
};
