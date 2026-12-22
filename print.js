// V9.4 · In biên nhận sửa chữa và in tem sản phẩm.
// Chưa cố định máy in: mọi khổ giấy / kích thước tem / mẫu nội dung là CẤU HÌNH (lưu trong cài đặt).
// Hiện in qua hộp thoại in của hệ thống (máy in nào Android/Windows nhận được đều dùng được). Khi có thông số máy in
// chuyên dụng (ESC/POS, TSPL, Bluetooth…), chỉ cần thêm một "driver" vào PRINT_DRIVERS94 bên dưới mà không đổi mẫu in.

const PRINT_DRIVERS94 = {
  browser: { name: 'Hộp thoại in của hệ thống', print: frame => { frame.contentWindow.focus(); frame.contentWindow.print(); } }
  // Ví dụ sau này: escpos: { name: 'Máy in nhiệt Bluetooth', print: (frame, html) => {...} }
};
const PRDEF94 = {
  shop: '', addr: '', phone: '', logo: false, paper: '80', cw: 80, ch: 0, margin: 6, font: 12, copies: 1, sign: false, qr: false,
  terms: 'Quý khách vui lòng mang phiếu này khi nhận máy.\nCửa hàng không chịu trách nhiệm về dữ liệu trong máy, quý khách nên sao lưu trước khi sửa.\nMáy để quá 30 ngày kể từ khi báo sửa xong mà không đến nhận, cửa hàng không chịu trách nhiệm bảo quản.\nBảo hành chỉ áp dụng cho hạng mục đã sửa/thay thế, không bảo hành lỗi do rơi vỡ, vào nước sau sửa.',
  footer: 'Cảm ơn quý khách!', driver: 'browser'
};
const LBDEF94 = { size: 'custom', cw: 50, ch: 30, layout: 'roll', cols: 3, gap: 2, margin: 5, shop: true, name: true, code: true, price: true, cost: false, warranty: true, ctype: 'bar', align: 'center', font: 9, ox: 0, oy: 0 };
const prCfg = () => ({ ...PRDEF94, shop: S.name || '', ...(S.print94 || {}) });
const lbCfg = () => ({ ...LBDEF94, ...(S.label94 || {}) });
let saveTm94 = 0;
const persist94 = () => { clearTimeout(saveTm94); saveTm94 = setTimeout(() => saveS(), 400); };

const nl2br = s => esc(s).replace(/\n/g, '<br>');
const PAPER94 = { A4: ['A4', '210mm'], A5: ['A5', '148mm'], A6: ['A6', '105mm'], '80': ['80mm', '80mm'], '58': ['58mm', '58mm'] };
function pageCss94(c) {
  const p = PAPER94[c.paper];
  const size = p ? (/^A\d$/.test(c.paper) ? p[0] : `${p[0]} ${c.ch ? c.ch + 'mm' : 'auto'}`) : `${c.cw}mm ${c.ch ? c.ch + 'mm' : 'auto'}`;
  const w = p ? p[1] : c.cw + 'mm';
  return { size, w };
}
function qrSvg94(text, cell = 3) { try { const q = qrcode(0, 'M'); q.addData(String(text)); q.make(); return q.createSvgTag({ cellSize: cell, margin: 0, scalable: true }); } catch (e) { return ''; } }
function barSvg94(text, h = 40) {
  try {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    JsBarcode(svg, String(text), { format: 'CODE128', displayValue: false, margin: 0, height: h, width: 2 });
    svg.removeAttribute('width'); svg.removeAttribute('height'); svg.setAttribute('preserveAspectRatio', 'none');
    return svg.outerHTML;
  } catch (e) { return ''; }
}
const absLogo = () => new URL('logo.png', location.href).href;

// ---------- Biên nhận ----------
function receiptHTML94(r, c, secret) {
  const pg = pageCss94(c), narrow = pg.w === '58mm' || pg.w === '80mm';
  const total = r.rev != null ? r.rev : (r.quote || 0), rem = Math.max(0, total - (r.deposit || 0));
  const row = (k, v) => v !== undefined && v !== null && String(v).trim() !== '' ? `<tr><td class="k">${k}</td><td>${nl2br(v)}</td></tr>` : '';
  const checks = r.checks ? Object.entries(r.checks).filter(([,v])=>v && v!=='Chưa kiểm tra').map(([k,v])=>({screen:'Màn hình',touch:'Cảm ứng',camera:'Camera',speaker:'Loa',mic:'Micro',power:'Nút nguồn',volume:'Nút âm lượng',charge:'Sạc',battery:'Pin',wifi:'Wi-Fi / Bluetooth',network:'SIM / sóng',face:'Face ID / vân tay',other:'Chức năng khác'}[k]||k)+': '+v).join('; ') : '';
  const sec = secret ? `<div class="sec"><b>THÔNG TIN MẬT KHẨU THIẾT BỊ</b>${secret.pin ? `<div>Mật khẩu số: <b>${esc(secret.pin)}</b></div>` : ''}${secret.password ? `<div>Mật khẩu chữ và số: <b>${esc(secret.password)}</b></div>` : ''}${secret.pattern ? `<div class="pattern"><span>Mật khẩu hình vẽ (3×3):</span><svg viewBox="0 0 300 300" role="img">${padSvg94(secret.pattern.split('-').map(Number))}</svg><small>Thứ tự điểm: ${esc(secret.pattern.split('-').join(' → '))}</small></div>` : ''}</div>` : '';
  const body = `<div class="rc"><div class="hd"><div class="brand"><div class="brandtop">SỬA CHỮA ĐIỆN THOẠI</div><div class="shop">TRẦN THANH</div><div class="brandline">MUA BÁN - SỬA CHỮA - ÉP KÍNH</div>${c.addr ? `<div>${esc(c.addr)}</div>` : ''}${c.phone ? `<div>ĐT: ${esc(c.phone)}</div>` : ''}</div></div>
  <h1>BIÊN NHẬN SỬA CHỮA</h1><div class="received">Ngày giờ nhận: <b>${dt(r.ts)}</b></div>
  <table>${row('Khách hàng',r.customer)}${row('Số điện thoại',r.phone)}${row('Tên máy',r.model)}${row('Tình trạng máy',[r.condition,r.preDamage].filter(Boolean).join('; '))}${row('Lỗi khách báo',r.issue)}${row('Phụ kiện',r.accessories)}${row('Kiểm tra máy',checks)}${row('Ghi chú kiểm tra',r.checkNote)}${row('Ghi chú',r.note)}${row('Chi phí dự kiến',total ? fmt(total) : '')}${row('Đã đặt cọc',r.deposit ? fmt(r.deposit) : '')}${row('Còn lại dự kiến',r.deposit ? fmt(rem) : '')}</table>
  ${sec}<div class="terms"><b>LƯU Ý</b><ul><li>Quý khách vui lòng tự giữ SIM, thẻ nhớ, ốp lưng và các phụ kiện cá nhân.</li><li>Vui lòng mang theo biên nhận này khi đến nhận máy.</li></ul>${c.terms ? `<div class="extra">${nl2br(c.terms)}</div>` : ''}</div><div class="ft">${esc(c.footer || 'CẢM ƠN QUÝ KHÁCH!')}</div></div>`;
  const css = `@page{size:${pg.size};margin:${c.margin}mm}*{box-sizing:border-box}html,body{margin:0}body{font:${c.font}px/1.35 Arial,Helvetica,sans-serif;color:#000;width:${pg.w}}.rc{padding:0;page-break-after:always;max-width:100%}.rc:last-child{page-break-after:auto}.hd{text-align:center;border-bottom:1px solid #000;padding-bottom:5px}.brandtop{font-size:.9em;font-weight:700;letter-spacing:.04em}.shop{font-weight:800;font-size:1.45em;letter-spacing:.08em}.brandline{font-size:.92em;font-weight:700}.hd div{margin:1px 0}h1{text-align:center;font-size:1.2em;margin:8px 0 5px;padding:5px 0;border-bottom:1px dashed #000;border-top:1px dashed #000}.received{text-align:right;font-size:.9em;margin-bottom:5px}table{width:100%;border-collapse:collapse}td{padding:3px 2px;vertical-align:top;border-bottom:1px dotted #999}td.k{width:${narrow?'35%':'32%'};font-weight:700}.sec{margin-top:8px;border:1.5px solid #000;padding:6px;overflow-wrap:anywhere}.pattern{display:flex;flex-direction:column;align-items:center;margin-top:5px}.pattern svg{width:${narrow?'48mm':'55mm'};height:${narrow?'48mm':'55mm'};max-width:100%}.pattern small{font-size:.8em}.terms{margin-top:8px;font-size:.88em;border-top:1px solid #000;padding-top:5px}.terms ul{margin:3px 0;padding-left:17px}.extra{margin-top:5px}.ft{text-align:center;font-weight:700;margin-top:9px}`;
  const n = Math.max(1, Math.min(5, Number(c.copies) || 1));
  return `<!doctype html><html><head><meta charset="utf-8"><title>Biên nhận sửa chữa</title><style>${css}</style></head><body>${Array(n).fill(body).join('')}</body></html>`;
}

// ---------- Khung xem trước dùng chung ----------
function showPreview94(title, controlsHtml, build, onControl, ctx = {}) {
  document.getElementById('prn94')?.remove();
  const d = document.createElement('div'); d.id = 'prn94';
  d.innerHTML = `<div class="bar"><b>${esc(title)}</b><span class="sp"></span><button class="sec sm" data-a="prn94close">Đóng</button><button class="sm" data-a="prn94print">🖨 In</button></div>
  <details class="opts" open><summary>Tùy chỉnh mẫu in</summary><div class="optbody">${controlsHtml}</div></details><div class="frame"><iframe id="prn94f" title="Xem trước bản in"></iframe></div>`;
  document.body.appendChild(d);
  const f = d.querySelector('#prn94f');
  const refresh = () => {
    const html = build(); f.srcdoc = html;
    const m = html.match(/body\{[^}]*width:([0-9.]+)(mm|px)/), pm = html.match(/@page\{size:([^;]+);/);
    f.style.width = (m && m[2] === 'mm' ? m[1] + 'mm' : '100%');
    f.onload = () => { try { f.style.height = Math.max(300, f.contentDocument.documentElement.scrollHeight + 20) + 'px'; } catch (e) {} };
  };
  d.addEventListener('input', e => { if (e.target.dataset.pf) { onControl(e.target); refresh(); } });
  d.addEventListener('change', async e => { if (e.target.dataset.pf) { await onControl(e.target); refresh(); } });
  d.addEventListener('click', async e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'prn94close') d.remove();
    else if (a === 'prn94print') {
      refresh(); await new Promise(r => setTimeout(r, 350));
      const drv = PRINT_DRIVERS94[(prCfg().driver)] || PRINT_DRIVERS94.browser;
      try { drv.print(f, f.srcdoc); ctx.onPrint && ctx.onPrint(); } catch (x) { toast('Không in được: ' + x.message); }
    }
  });
  refresh(); return { refresh, el: d };
}
const opt94 = (arr, v) => arr.map(([k, l]) => `<option value="${k}" ${String(v) === String(k) ? 'selected' : ''}>${l}</option>`).join('');
const ck94 = (k, l, v, extra = '') => `<label class="ckl"><input type="checkbox" data-pf="${k}" ${v ? 'checked' : ''} ${extra}> ${l}</label>`;
const num94 = (k, l, v, min = 0) => `<label>${l}<input type="number" data-pf="${k}" min="${min}" value="${v}"></label>`;

async function openReceipt94(id, secretOverride = undefined) {
  if (!can('print')) return toast('Bạn không có quyền in biên nhận');
  const r = await DB.get('repairs', id); if (!r) return toast('Không tìm thấy phiếu');
  let c = prCfg(), secret = secretOverride || null;
  const rec = await DB.get('secrets', id), canSec = can('secret_view') && rec && rec.enc;
  const ctl = () => `<div class="og">
   <label>Khổ giấy<select data-pf="paper">${opt94([['A4', 'A4'], ['A5', 'A5'], ['A6', 'A6'], ['80', 'Cuộn 80mm'], ['58', 'Cuộn 58mm'], ['custom', 'Tùy chọn (mm)']], c.paper)}</select></label>
   ${c.paper === 'custom' ? num94('cw', 'Rộng (mm)', c.cw, 30) : ''}${['custom', '80', '58'].includes(c.paper) ? num94('ch', 'Cao (mm, 0 = tự động)', c.ch) : ''}
   ${num94('margin', 'Lề (mm)', c.margin)}${num94('font', 'Cỡ chữ (px)', c.font, 8)}${num94('copies', 'Số bản in', c.copies, 1)}</div>
   <div class="og">${canSec && !secret ? ck94('secret', 'In kèm mật khẩu máy (nhạy cảm)', false) : ''}</div>
   <details><summary>Sửa nội dung mẫu</summary><label>Tên cửa hàng<input data-pf="shop" value="${esc(c.shop)}"></label><label>Địa chỉ<input data-pf="addr" value="${esc(c.addr)}"></label><label>Điện thoại<input data-pf="phone" value="${esc(c.phone)}"></label><label>Điều khoản<textarea data-pf="terms" rows="5">${esc(c.terms)}</textarea></label><label>Lời cảm ơn<input data-pf="footer" value="${esc(c.footer)}"></label></details>
   <small class="note">RP80: giấy 80 mm, tốc độ danh định 250 mm/giây. Chọn driver RP80 trong Windows khi in. Bản in không làm thay đổi dữ liệu phiếu.</small>`;
  const pv = showPreview94('Biên nhận ' + id, ctl(), () => receiptHTML94(r, c, secret), async el => {
    const k = el.dataset.pf;
    if (k === 'secret') {
      if (!el.checked) { secret = null; return; }
      if (!(await askUnlock94())) { el.checked = false; return; }
      try { secret = await decSecret94(rec); await audit94('Chọn in kèm mật khẩu thiết bị', id); } catch (x) { toast(x.message); el.checked = false; }
      return;
    }
    c[k] = el.type === 'checkbox' ? el.checked : (['cw', 'ch', 'margin', 'font', 'copies'].includes(k) ? Number(el.value) : el.value);
    const { secret: _s, ...keep } = c; S.print94 = keep; persist94();
    if (k === 'paper') pv.el.querySelector('.optbody').innerHTML = ctl();
  }, { onPrint: () => audit94('In biên nhận', id, secret ? 'kèm mật khẩu' : '') });
}

// ---------- Màn hình tìm phiếu để in lại ----------
let rq94 = '';
const rcptRows94 = async () => {
  const q = rq94.toLowerCase();
  const rows = (await DB.all('repairs')).filter(r => !q || [r.id, r.customer, r.phone, r.model, r.imei].join(' ').toLowerCase().includes(q)).sort((a, b) => b.ts - a.ts).slice(0, 60);
  return rows.map(r => `<div class="item"><div><b>${esc(r.customer)}</b> <small>${esc(r.phone)}</small><small>${esc(r.model)} · ${esc(r.id)} · ${dt(r.ts)}</small></div><div class="num"><span class="tag94 ${grpOf94(r)}">${esc(r.status)}</span><button class="sm" data-a="rcptone94" data-id="${esc(r.id)}">In</button></div></div>`).join('') || 'Không tìm thấy phiếu.';
};
SUB94.rcpt94 = async () => `<h2>In lại biên nhận</h2><input id="rq94" placeholder="Tìm tên, SĐT, dòng máy, IMEI, mã phiếu…" value="${esc(rq94)}" data-nodirty="1"><div class="card" id="rlist94">${await rcptRows94()}</div>`;
document.addEventListener('input', async e => { if (e.target.id === 'rq94') { rq94 = e.target.value; const el = $('#rlist94'); if (el) el.innerHTML = await rcptRows94(); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-a="rcptone94"]'); if (b) openReceipt94(b.dataset.id); });

// ---------- Tem sản phẩm ----------
function labelHTML94(items, c) {
  const costOk = c.cost && can('label_cost');
  const one = p => {
    const code = String(p.code || p.id), parts = [];
    if (c.shop) parts.push(`<div class="ls">${esc(S.name || '')}</div>`);
    if (c.name) parts.push(`<div class="ln">${esc(p.name)}</div>`);
    const code2 = c.ctype === 'qr' ? `<div class="lq">${qrSvg94(code, 2)}</div>` : c.ctype === 'bar' ? `<div class="lb2">${barSvg94(code) || ''}</div>` : '';
    if (c.ctype === 'qr') parts.push(`<div class="lrow">${code2}<div class="lt">${c.code ? `<div class="lc">${esc(code)}</div>` : ''}${c.price ? `<div class="lp">${fmt(p.retail)}</div>` : ''}</div></div>`);
    else { parts.push(code2); if (c.code) parts.push(`<div class="lc">${esc(code)}</div>`); if (c.price) parts.push(`<div class="lp">${fmt(p.retail)}</div>`); }
    if (costOk) parts.push(`<div class="ls">Vốn: ${fmt(p.cost)}</div>`);
    if (c.warranty && Number(p.warranty) > 0) parts.push(`<div class="ls">BH: ${esc(p.warranty)} ngày</div>`);
    return `<div class="lb"><div class="in">${parts.join('')}</div></div>`;
  };
  const list = []; items.forEach(({ p, qty }) => { for (let i = 0; i < qty; i++) list.push(one(p)); });
  const roll = c.layout === 'roll';
  const css = `@page{size:${roll ? `${c.cw}mm ${c.ch}mm` : 'A4'};margin:${roll ? 0 : c.margin + 'mm'}}*{box-sizing:border-box}html,body{margin:0}body{font:${c.font}px/1.15 Arial,sans-serif;color:#000}
  ${roll ? '' : `.sheet{display:grid;grid-template-columns:repeat(${c.cols},${c.cw}mm);gap:${c.gap}mm}`}
  .lb{width:${c.cw}mm;height:${c.ch}mm;overflow:hidden;${roll ? 'page-break-after:always;' : 'break-inside:avoid;border:0.1mm dotted #ccc;'}display:flex}.lb:last-child{page-break-after:auto}
  .in{width:100%;padding:1.2mm;display:flex;flex-direction:column;justify-content:center;text-align:${c.align};transform:translate(${c.ox}mm,${c.oy}mm);gap:.4mm}
  .ln{font-weight:700;font-size:1.1em;max-height:2.4em;overflow:hidden}.ls{font-size:.85em}.lc{font-size:.85em;letter-spacing:.04em}.lp{font-weight:800;font-size:1.35em}
  .lb2{height:${Math.max(6, c.ch * 0.28)}mm}.lb2 svg{width:100%;height:100%;display:block}.lrow{display:flex;gap:1.5mm;align-items:center}.lq svg{width:${Math.min(c.ch * 0.5, c.cw * 0.45)}mm;height:${Math.min(c.ch * 0.5, c.cw * 0.45)}mm}.lt{text-align:left}`;
  return `<!doctype html><html><head><meta charset="utf-8"><title>Tem</title><style>${css}</style></head><body>${roll ? list.join('') : `<div class="sheet">${list.join('')}</div>`}</body></html>`;
}
const SIZES94 = { '30x20': [30, 20], '40x30': [40, 30], '50x30': [50, 30], '60x40': [60, 40], '70x40': [70, 40] };
let tm94 = { q: '', cat: 'all', qty: {} };
async function openLabels94(items) {
  if (!can('print_label')) return toast('Bạn không có quyền in tem');
  items = items.filter(x => x.qty > 0); if (!items.length) return toast('Chưa chọn số lượng tem');
  let c = lbCfg(); c.cw = Math.max(20, Math.min(82, Number(c.cw) || 50));
  const ctl = () => `<div class="og"><label>Kích thước tem<select data-pf="size">${opt94([...Object.keys(SIZES94).map(k => [k, k.replace('x', ' × ') + ' mm']), ['custom', 'Tùy chọn']], c.size)}</select></label>${c.size === 'custom' ? `<label>Rộng tem (mm)<input type="number" data-pf="cw" min="20" max="82" value="${c.cw}"></label>` + num94('ch', 'Cao (mm)', c.ch, 8) : ''}
   <label>Cách in<select data-pf="layout">${opt94([['roll', 'Cuộn tem (1 tem/trang)'], ['sheet', 'Tờ A4 (lưới tem)']], c.layout)}</select></label>${c.layout === 'sheet' ? num94('cols', 'Số cột', c.cols, 1) + num94('gap', 'Khoảng cách (mm)', c.gap) + num94('margin', 'Lề (mm)', c.margin) : ''}
   <label>Mã<select data-pf="ctype">${opt94([['bar', 'Mã vạch'], ['qr', 'QR Code'], ['none', 'Không']], c.ctype)}</select></label><label>Căn nội dung<select data-pf="align">${opt94([['left', 'Trái'], ['center', 'Giữa'], ['right', 'Phải']], c.align)}</select></label>${num94('font', 'Cỡ chữ (px)', c.font, 6)}${num94('ox', 'Lệch ngang (mm)', c.ox, -20)}${num94('oy', 'Lệch dọc (mm)', c.oy, -20)}</div>
   <div class="og">${ck94('shop', 'Tên cửa hàng', c.shop)}${ck94('name', 'Tên sản phẩm', c.name)}${ck94('code', 'Mã sản phẩm', c.code)}${ck94('price', 'Giá bán', c.price)}${ck94('warranty', 'Bảo hành', c.warranty)}${can('label_cost') ? ck94('cost', 'Giá nhập', c.cost) : ''}</div>
   ${items.length === 1 ? num94('qty', 'Số tem', items[0].qty, 1) : `<small class="note">${items.reduce((s, x) => s + x.qty, 0)} tem / ${items.length} sản phẩm</small>`}<small class="note">Máy in tem 365B: chiều rộng cuộn 20–82 mm, tốc độ danh định 127 mm/giây. Chọn driver máy in 365B trong Windows; tốc độ thực tế do driver/máy in điều khiển.</small>`;
  const pv = showPreview94('Xem trước tem', ctl(), () => labelHTML94(items, c), el => {
    const k = el.dataset.pf;
    if (k === 'qty') { items[0].qty = Math.max(1, Number(el.value) || 1); return; }
    c[k] = el.type === 'checkbox' ? el.checked : (['cw', 'ch', 'cols', 'gap', 'margin', 'font', 'ox', 'oy'].includes(k) ? Number(el.value) : el.value);
    if(k==='cw') c.cw=Math.max(20,Math.min(82,c.cw||50));
    if (k === 'size' && SIZES94[c.size]) [c.cw, c.ch] = SIZES94[c.size];
    S.label94 = { ...c }; persist94();
    if (['size', 'layout'].includes(k)) pv.el.querySelector('.optbody').innerHTML = ctl();
  }, { onPrint: () => audit94('In tem sản phẩm', '', items.map(x => x.p.name + ' ×' + x.qty).join('; ').slice(0, 200)) });
}
const temRows94 = () => {
  const q = tm94.q.toLowerCase();
  return P.filter(p => p.active && (tm94.cat==='all' || p.cat===tm94.cat) && (!q || [p.name, p.code, p.model, p.cat, p.brand].join(' ').toLowerCase().includes(q))).slice(0, 150)
    .map(p => `<div class="item"><div><b>${esc(p.name)}</b><small>${esc(p.code || p.id)} · ${fmt(p.retail)} · tồn ${p.stock}</small></div><input type="number" min="0" class="qty94" data-id="${esc(p.id)}" value="${tm94.qty[p.id] || ''}" placeholder="0" aria-label="Số tem" style="width:84px;margin:0" data-nodirty="1"></div>`).join('') || 'Không có sản phẩm.';
};
SUB94.tem94 = async () => `<h2>IN TEM SẢN PHẨM</h2><div class="row"><input id="tq94" placeholder="Tìm tên hoặc mã sản phẩm…" value="${esc(tm94.q)}" data-nodirty="1"><button class="sec fit" data-a="tem94low">Chọn hàng sắp hết</button></div><label>Lọc danh mục</label><select id="tcat94" data-nodirty="1"><option value="all">Tất cả danh mục</option>${[...new Set(P.map(p=>p.cat).filter(Boolean))].map(c=>`<option ${tm94.cat===c?'selected':''}>${esc(c)}</option>`).join('')}</select><div class="card" id="tlist94">${temRows94()}</div><button data-a="tem94go" style="width:100%;position:sticky;bottom:70px">Xem trước và in (<span id="tcnt94">${Object.values(tm94.qty).reduce((a, b) => a + b, 0)}</span> tem)</button>`;
document.addEventListener('change', e => { if(e.target.id==='tcat94'){tm94.cat=e.target.value;$('#tlist94').innerHTML=temRows94();} });
document.addEventListener('input', e => {
  if (e.target.id === 'tq94') { tm94.q = e.target.value; $('#tlist94').innerHTML = temRows94(); }
  else if (e.target.classList && e.target.classList.contains('qty94')) { const n = Math.max(0, Math.floor(Number(e.target.value) || 0)); n ? tm94.qty[e.target.dataset.id] = n : delete tm94.qty[e.target.dataset.id]; $('#tcnt94').textContent = Object.values(tm94.qty).reduce((a, b) => a + b, 0); }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
  if (a === 'tem94go') openLabels94(Object.entries(tm94.qty).map(([id, qty]) => ({ p: P.find(x => x.id === id), qty })).filter(x => x.p));
  else if (a === 'tem94one') { sheet(); const p = P.find(x => x.id === b.dataset.id); if (p) openLabels94([{ p, qty: 1 }]); }
  else if (a === 'tem94low') { const { out, low } = stockAlerts94(); [...out, ...low].forEach(p => tm94.qty[p.id] = 1); $('#tlist94').innerHTML = temRows94(); $('#tcnt94').textContent = Object.values(tm94.qty).reduce((x, y) => x + y, 0); }
});
