// V9.4 · Mật khẩu thiết bị của khách (Pattern 3x3 và PIN số).
// Bảo mật: mã hóa RSA-OAEP ngay trên máy. Khóa CÔNG KHAI nằm trong bản ghi '__meta' (mọi nhân viên dùng để GHI).
// Khóa RIÊNG được bọc bằng "mật khẩu bảo mật cửa hàng" (PBKDF2 + AES-GCM) - chỉ ai biết mật khẩu này và có quyền secret_view mới ĐỌC được.
// Mật khẩu được mã hóa trong store secrets; chỉ in trên bản nhận khi nhân viên có quyền xem và khách đã cung cấp.

const SEC_CLOSED94 = ['Đã giao máy', 'Đã hủy', 'Khách từ chối sửa', 'Không sửa được'];   // trạng thái kết thúc -> tự xóa mật khẩu
const te94 = new TextEncoder(), td94 = new TextDecoder();
const b64e = u => { const a = new Uint8Array(u); let s = ''; for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); };
const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
let privKey94 = null, privTimer94 = null, padCtl94 = null;

async function kdf94(pass, salt) {
  const k = await crypto.subtle.importKey('raw', te94.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
const meta94 = () => DB.get('secrets', '__meta');

async function setupSecret94(pass) {
  const pair = await crypto.subtle.generateKey({ name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt']);
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const wrapped = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await kdf94(pass, salt), await crypto.subtle.exportKey('pkcs8', pair.privateKey));
  const pub = await crypto.subtle.exportKey('spki', pair.publicKey);
  await DB.put('secrets', { id: '__meta', v: 1, pub: b64e(pub), salt: b64e(salt), iv: b64e(iv), priv: b64e(wrapped), ts: Date.now() });
}
async function unlockSecret94(pass) {
  const m = await meta94(); if (!m) throw new Error('Chưa thiết lập bảo mật mật khẩu thiết bị');
  let raw;
  try { raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(m.iv) }, await kdf94(pass, b64d(m.salt)), b64d(m.priv)); }
  catch (e) { throw new Error('Sai mật khẩu bảo mật cửa hàng'); }
  privKey94 = await crypto.subtle.importKey('pkcs8', raw, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['decrypt']);
  clearTimeout(privTimer94); privTimer94 = setTimeout(() => privKey94 = null, 300000);   // tự khóa lại sau 5 phút
}
async function encSecret94(obj) {
  const m = await meta94(); if (!m) throw new Error('Chủ cửa hàng chưa thiết lập bảo mật mật khẩu thiết bị (Quản lý > Bảo mật mật khẩu máy)');
  const pub = await crypto.subtle.importKey('spki', b64d(m.pub), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']);
  return b64e(await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, pub, te94.encode(JSON.stringify(obj))));
}
async function decSecret94(rec) {
  if (!privKey94) throw new Error('locked');
  return JSON.parse(td94.decode(await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, privKey94, b64d(rec.enc))));
}
// Hỏi mật khẩu bảo mật nếu chưa mở khóa. Trả về Promise<boolean>.
function askUnlock94() {
  if (privKey94) return Promise.resolve(true);
  return new Promise(res => {
    sheet(`<h2>Nhập mật khẩu bảo mật cửa hàng</h2><input id="su_p" type="password" autocomplete="off" data-nodirty="1" placeholder="Mật khẩu bảo mật cửa hàng"><div class="row"><button class="sec" data-a="su94cancel">Hủy</button><button data-a="su94ok">Mở khóa</button></div><small>Đây không phải mã PIN khóa ứng dụng.</small>`);
    const done = v => { document.removeEventListener('click', h, true); res(v); };
    const h = async e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'su94cancel' || a === 'close') { e.stopImmediatePropagation(); sheet(); done(false); }
      else if (a === 'su94ok') {
        e.stopImmediatePropagation();
        try { await unlockSecret94($('#su_p').value); sheet(); done(true); } catch (x) { toast(x.message); }
      }
    };
    document.addEventListener('click', h, true);
  });
}

// ---------- Bảng 9 điểm (Pattern) ----------
function padSvg94(seq, upTo) {
  const P = i => [50 + (i % 3) * 100, 50 + Math.floor(i / 3) * 100], n = upTo == null ? seq.length : upTo;
  let s = '<defs><marker id="ar94" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#d9603d"/></marker></defs>';
  for (let k = 1; k < n; k++) {
    const [x1, y1] = P(seq[k - 1] - 1), [x2, y2] = P(seq[k] - 1), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
    s += `<line x1="${x1 + ux * 20}" y1="${y1 + uy * 20}" x2="${x2 - ux * 26}" y2="${y2 - uy * 26}" stroke="#d9603d" stroke-width="7" stroke-linecap="round" marker-end="url(#ar94)"/>`;
  }
  for (let i = 0; i < 9; i++) {
    const [x, y] = P(i), idx = seq.slice(0, n).indexOf(i + 1);
    s += idx < 0 ? `<circle cx="${x}" cy="${y}" r="13" fill="#9FB4CC"/>` : `<circle cx="${x}" cy="${y}" r="24" fill="#223A5E"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-size="24" font-weight="700" fill="#fff" font-family="sans-serif">${idx + 1}</text>`;
  }
  return s;
}
// Tạo bảng vẽ trong phần tử host. ro=true: chỉ xem. Trả về {get,clear,play}
function pad94(host, o = {}) {
  let seq = [...(o.seq || [])], drawing = false, live = null, timer = null;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 300 300'); svg.setAttribute('class', 'pad94'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Bảng mật khẩu hình vẽ 3x3');
  host.innerHTML = ''; host.appendChild(svg);
  const draw = (upTo) => { svg.innerHTML = padSvg94(seq, upTo) + (live && seq.length ? `<line x1="${50 + ((seq[seq.length - 1] - 1) % 3) * 100}" y1="${50 + Math.floor((seq[seq.length - 1] - 1) / 3) * 100}" x2="${live[0]}" y2="${live[1]}" stroke="#d9603d" stroke-width="5" stroke-linecap="round" opacity=".5"/>` : ''); };
  const pt = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * 300 / r.width, (e.clientY - r.top) * 300 / r.height]; };
  const hit = ([x, y]) => { for (let i = 0; i < 9; i++) if (Math.hypot(x - (50 + (i % 3) * 100), y - (50 + Math.floor(i / 3) * 100)) < 36) return i + 1; return 0; };
  const add = n => {
    if (!n || seq.includes(n)) return;
    if (seq.length) {   // như Android: nối qua điểm ở giữa nếu chưa chọn
      const a = seq[seq.length - 1] - 1, b = n - 1, ar = Math.floor(a / 3), ac = a % 3, br = Math.floor(b / 3), bc = b % 3;
      if ((br - ar) % 2 === 0 && (bc - ac) % 2 === 0) { const mid = ((ar + br) / 2) * 3 + (ac + bc) / 2 + 1; if (mid !== a + 1 && mid !== n && !seq.includes(mid)) seq.push(mid); }
    }
    seq.push(n);
  };
  if (!o.ro) {
    svg.style.touchAction = 'none';
    svg.addEventListener('pointerdown', e => { e.preventDefault(); clearInterval(timer); svg.setPointerCapture(e.pointerId); seq = []; drawing = true; add(hit(pt(e))); live = pt(e); draw(); });
    svg.addEventListener('pointermove', e => { if (!drawing) return; live = pt(e); add(hit(live)); draw(); });
    const end = () => { if (!drawing) return; drawing = false; live = null; draw(); o.onChange && o.onChange([...seq]); };
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
  }
  draw();
  return {
    get: () => [...seq],
    clear() { seq = []; draw(); o.onChange && o.onChange([]); },
    play() { clearInterval(timer); let k = 0; draw(0); timer = setInterval(() => { k++; draw(k); if (k >= seq.length) clearInterval(timer); }, 650); }
  };
}

// ---------- Phiếu nhận máy gọn: chỉ lưu mật khẩu khi khách đồng ý ----------
function secretBlock94() {
  const ok = can('secret_write');
  return `<div class="card sec-consent94" style="margin:10px 0;padding:10px">
    <label class="ckl" style="font-weight:700"><input type="checkbox" id="sc_consent"> Khách hàng đồng ý lưu mật khẩu thiết bị</label>
    <div id="sc_fields" hidden>
      ${ok ? `<p class="note">Mật khẩu chỉ lưu khi khách đồng ý và được mã hóa trước khi lưu.</p>
        <label>Loại mật khẩu</label><select id="sc_kind"><option value="pin">Mật khẩu số</option><option value="text">Mật khẩu chữ và số</option><option value="pattern">Mật khẩu hình vẽ</option></select>
        <div id="sc_textwrap"><label id="sc_label">Mật khẩu số (4–16 chữ số)</label><input id="sc_value" type="password" inputmode="numeric" maxlength="16" autocomplete="off" placeholder="Nhập mật khẩu khách cung cấp"></div>
        <div id="sc_patternwrap" hidden><label>Vẽ mật khẩu theo thứ tự các điểm (ít nhất 4 điểm)</label><div id="sc_pad" class="padwrap94"></div><p class="note" id="sc_seq">Chưa vẽ mật khẩu hình.</p><button type="button" class="sec sm" data-a="sc94clear">Xóa nét vẽ</button></div>
        <small class="note">Không nhập nếu khách không cung cấp hoặc không đồng ý lưu.</small>` : '<p class="note">Tài khoản chưa được cấp quyền ghi mật khẩu thiết bị.</p>'}
    </div>
  </div>`;
}
function initPad94() {
  const kind = $('#sc_kind'), wrap = $('#sc_patternwrap'), text = $('#sc_textwrap'), host = $('#sc_pad');
  if (!kind || !wrap || !text || !host) return;
  const sync = () => {
    const pattern = kind.value === 'pattern';
    wrap.hidden = !pattern; text.hidden = pattern;
    if (pattern && !padCtl94) padCtl94 = pad94(host, { onChange: seq => { const out = $('#sc_seq'); if (out) out.textContent = seq.length ? 'Thứ tự điểm: ' + seq.join(' → ') : 'Chưa vẽ mật khẩu hình.'; } });
    if (!pattern) padCtl94 = null;
    const pin = kind.value === 'pin', label = $('#sc_label'), input = $('#sc_value');
    if (label) label.textContent = pin ? 'Mật khẩu số (4–16 chữ số)' : 'Mật khẩu chữ và số';
    if (input) { input.value = ''; input.inputMode = pin ? 'numeric' : 'text'; input.maxLength = pin ? 16 : 64; }
  };
  kind.addEventListener('change', sync); sync();
}
function readSecretForm94() {
  if (!$('#sc_consent')?.checked || !can('secret_write')) return null;
  const kind = $('#sc_kind')?.value || 'pin';
  if (kind === 'pattern') {
    const seq = padCtl94?.get() || [];
    if (seq.length < 4) throw new Error('Mật khẩu hình cần nối ít nhất 4 điểm');
    return { pattern: seq.join('-') };
  }
  const value = ($('#sc_value')?.value || '').trim();
  if (!value) return null;
  if (kind === 'pin') {
    if (!/^\d{4,16}$/.test(value)) throw new Error('Mật khẩu số cần từ 4 đến 16 chữ số');
    return { pin: value };
  }
  if (value.length > 64) throw new Error('Mật khẩu chữ và số tối đa 64 ký tự');
  return { password: value };
}

// Thay giao diện nhận máy cũ bằng biểu mẫu ngắn; giữ nguyên ID mà rSave gốc đang sử dụng.
const rForm94base = rForm;
rForm = function () {
  padCtl94 = null;
  const f = (i, l, t = 'text', extra = '') => `<label>${l}</label><input id="${i}" type="${t}" ${extra}>`;
  sheet(`<h2>Tiếp nhận máy sửa chữa</h2>
    ${f('r_c', 'Tên khách hàng *')}
    ${f('r_p', 'Số điện thoại', 'tel', 'inputmode="tel"')}
    ${f('r_m', 'Tên máy / dòng máy *', 'text', 'placeholder="Ví dụ: iPhone 13 Pro"')}
    <label>Lỗi cần sửa</label><textarea id="r_i" rows="2" placeholder="Khách mô tả lỗi cần sửa"></textarea>
    <label>Tình trạng máy khi nhận</label><textarea id="r_pre" rows="2" placeholder="Mô tả tình trạng bên ngoài hoặc hư hỏng có sẵn"></textarea>
    ${f('r_l', 'Tiền sửa dự kiến (đồng)', 'number', 'min="0" inputmode="numeric"')}
    ${f('r_d', 'Tiền đặt cọc (đồng)', 'number', 'min="0" inputmode="numeric"')}
    <label>Phương thức đặt cọc</label><select id="r_dm"><option value="cash">Tiền mặt</option><option value="transfer">Chuyển khoản</option></select>
    ${f('r_warranty', 'Bảo hành dự kiến (ngày)', 'number', 'min="0"')}
    <label>Ghi chú</label><textarea id="r_note" rows="2" placeholder="Thông tin cần lưu ý"></textarea>
    <p class="note" style="margin:4px 0">Mã phiếu và nhân viên tiếp nhận được ghi tự động: <b>${esc(ME())}</b>.</p>
    <input id="r_s" type="hidden" value=""><input id="r_checknote" type="hidden" value=""><input id="r_accessories" type="hidden" value="">
    ${secretBlock94()}
    <div class="row"><button class="sec" data-a="close">Hủy</button><button data-a="rsave">Lưu và in biên nhận</button></div>`);
  initPad94();
};

document.addEventListener('change', e => {
  if (e.target.id === 'sc_consent') {
    const box = $('#sc_fields'); if (box) box.hidden = !e.target.checked;
    if (!e.target.checked) { if ($('#sc_value')) $('#sc_value').value = ''; if (padCtl94) padCtl94.clear(); }
  }
  if (e.target.id === 'sc_kind') {
    const pin = e.target.value === 'pin';
    const label = $('#sc_label'), input = $('#sc_value');
    if (label) label.textContent = pin ? 'Mật khẩu số (4–16 chữ số)' : 'Mật khẩu chữ và số';
    if (input) { input.value = ''; input.inputMode = pin ? 'numeric' : 'text'; input.maxLength = pin ? 16 : 64; }
  }
});

// ---------- Lưu phiếu: giữ nguyên luồng lưu và nhật ký hiện có ----------
const rSave94base = rSave;
rSave = async function () {
  let sec = null;
  const x = { deviceType: 'Điện thoại', condition: ($('#r_pre')?.value || '').trim(), accessories: '' };
  try { sec = readSecretForm94(); } catch (e) { return toast(e.message); }
  let enc = null;
  if (sec) { try { enc = await encSecret94(sec); } catch (e) { return toast(e.message); } }
  const before = st.rid;
  await rSave94base();
  if (!st.rid || st.rid === before) return;
  const id = st.rid;
  try {
    await DB.tx(['repairs'], async h => { const r = await h.get('repairs', id); if (!r) return; Object.assign(r, x); h.put('repairs', r); });
    if (enc) await DB.put('secrets', { id, enc, kinds: [sec.pin ? 'pin' : '', sec.password ? 'password' : ''].filter(Boolean), ts: Date.now(), by: ME(), customerConsent: true });
    await audit94('Tạo phiếu nhận máy', id, sec ? 'khách đồng ý lưu mật khẩu thiết bị' : '');
    render();
    if (typeof openReceipt94 === 'function') await openReceipt94(id);
  } catch (e) { toast('Phiếu đã lưu nhưng chưa mở được bản in: ' + e.message); }
};

// ---------- Thẻ mật khẩu trong chi tiết phiếu ----------
async function secretCard94(r) {
  const rec = await DB.get('secrets', r.id), closed = SEC_CLOSED94.includes(r.status);
  let body, btn = '';
  if (rec && rec.enc) {
    body = `<p class="ok" style="margin:0">Đã ghi (${(rec.kinds || []).map(k => k === 'pattern' ? 'hình vẽ' : k === 'password' ? 'chữ và số' : 'mật khẩu số').join(' + ') || 'mật khẩu'}) · đã mã hóa · ${dt(rec.ts)} · ${esc(rec.by || '')}</p>`;
    if (can('secret_view')) btn += '<button class="sm" data-a="sec94view">Xem mật khẩu</button>';
    else body += '<p class="note" style="margin:4px 0 0">Bạn không có quyền xem. Liên hệ chủ cửa hàng.</p>';
    if (can('secret_write') && !closed) btn += '<button class="sec sm" data-a="sec94edit">Sửa</button>';
    if (can('secret_view') || isOwner94()) btn += '<button class="sec sm" data-a="sec94del">Xóa ngay</button>';
  } else if (rec && rec.purged) body = `<p class="note" style="margin:0">Mật khẩu đã được xóa lúc ${dt(rec.purged)} theo chính sách bảo mật.</p>`;
  else {
    body = '<p class="note" style="margin:0">Chưa ghi mật khẩu thiết bị.</p>';
    if (can('secret_write') && !closed) btn += '<button class="sec sm" data-a="sec94edit">Ghi mật khẩu</button>';
  }
  return `<div class="card" id="sec94card"><h3 style="margin-top:0">🔒 Mật khẩu thiết bị</h3>${body}<div class="row" style="margin-top:8px;flex-wrap:wrap">${btn}</div></div>`;
}

let secViewTimer94 = null;
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
  if (!['sec94view', 'sec94edit', 'sec94del', 'sec94save'].includes(a)) return;
  const id = st.rid;
  try {
    if (a === 'sec94view') {
      if (!can('secret_view')) return toast('Bạn không có quyền xem');
      if (!(await askUnlock94())) return;
      const rec = await DB.get('secrets', id); if (!rec || !rec.enc) return toast('Không có dữ liệu');
      const v = await decSecret94(rec); await audit94('Xem mật khẩu thiết bị', id);
      sheet(`<h2>Mật khẩu thiết bị</h2><p class="note">Tự ẩn sau 45 giây. Không chụp màn hình hoặc chia sẻ.</p>${v.pattern ? '<div id="vp_pad"></div><p style="text-align:center">Thứ tự: <b>' + esc(v.pattern.split('-').join(' → ')) + '</b></p><button class="sec sm" data-a="sc94playv" style="width:100%">Xem lại thứ tự</button>' : ''}${v.pin ? `<p>Mật khẩu số: <b id="vp_pin" style="font-size:24px;letter-spacing:3px" data-v="${esc(v.pin)}">••••</b> <button class="sec sm" data-a="vp94eye">Hiện</button></p>` : ''}${v.password ? `<p>Mật khẩu chữ và số: <b id="vp_text" data-v="${esc(v.password)}">••••</b> <button class="sec sm" data-a="vp94text">Hiện</button></p>` : ''}<button data-a="close" style="width:100%;margin-top:10px">Đóng</button>`);
      if (v.pattern) window.vpCtl94 = pad94($('#vp_pad'), { seq: v.pattern.split('-').map(Number), ro: true });
      clearTimeout(secViewTimer94); secViewTimer94 = setTimeout(() => { if ($('#vp_pad,#vp_pin,#vp_text')) sheet(); }, 45000);
    } else if (a === 'sec94edit') {
      if (!can('secret_write')) return toast('Bạn không có quyền ghi');
      sheet(`<h2>Mật khẩu thiết bị</h2>${secretBlock94()}<div class="row"><button class="sec" data-a="close">Hủy</button><button data-a="sec94save">Lưu</button></div>`);
      padCtl94 = null; initPad94();
    } else if (a === 'sec94save') {
      const sec = readSecretForm94(); if (!sec) return toast('Chưa nhập mật khẩu thiết bị');
      const enc = await encSecret94(sec);
      await DB.put('secrets', { id, enc, kinds: [sec.pattern ? 'pattern' : '', sec.pin ? 'pin' : '', sec.password ? 'password' : ''].filter(Boolean), ts: Date.now(), by: ME() });
      await audit94('Ghi/sửa mật khẩu thiết bị', id); sheet(); toast('Đã lưu (mã hóa)'); render();
    } else if (a === 'sec94del') {
      if (!confirm('Xóa vĩnh viễn mật khẩu thiết bị của phiếu này?')) return;
      await purgeSecret94(id, 'Xóa thủ công'); render();
    }
  } catch (x) { toast(x.message); }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  if (b.dataset.a === 'sc94clear') { padCtl94 && padCtl94.clear(); const out = $('#sc_seq'); if (out) out.textContent = 'Chưa vẽ mật khẩu hình.'; }
  if (b.dataset.a === 'sc94playv') window.vpCtl94 && window.vpCtl94.play();
  if (b.dataset.a === 'vp94eye' || b.dataset.a === 'vp94text') { const p = b.dataset.a === 'vp94eye' ? $('#vp_pin') : $('#vp_text'); const hid = p.textContent === '••••'; p.textContent = hid ? p.dataset.v : '••••'; b.textContent = hid ? 'Ẩn' : 'Hiện'; }
});

// Xóa = ghi đè bằng bản ghi rỗng (máy chủ không cho xóa dòng, nhưng nội dung mã hóa biến mất)
async function purgeSecret94(id, why) {
  await DB.put('secrets', { id, enc: null, purged: Date.now(), by: ME(), why });
  await audit94('Xóa mật khẩu thiết bị', id, why);
}
// Giữ nguyên dữ liệu mật khẩu sau khi giao/hủy phiếu theo yêu cầu; chỉ xóa khi người có quyền chủ động chọn Xóa.
let sweepAt94 = 0;
async function sweepSecrets94() { return; }

// ---------- Thiết lập của chủ cửa hàng (Quản lý) ----------
CARD94.push(async () => {
  const m = await meta94(), n = (await DB.all('secrets')).filter(s => s.id !== '__meta' && s.enc).length;
  if (!m) return isOwner94() ? `<div class="card"><h3 style="margin-top:0">🔒 Bảo mật mật khẩu máy khách</h3><p class="note">Cần thiết lập một lần để được ghi mật khẩu thiết bị. Chọn một mật khẩu bảo mật mạnh (từ 8 ký tự) và chỉ đưa cho người được phép xem. <b class="warn">Mất mật khẩu này thì không đọc lại được các mật khẩu máy đã lưu.</b></p><input id="sp_1" type="password" placeholder="Mật khẩu bảo mật cửa hàng" autocomplete="new-password" data-nodirty="1"><input id="sp_2" type="password" placeholder="Nhập lại" autocomplete="new-password" data-nodirty="1"><button data-a="sec94setup" style="width:100%">Thiết lập</button></div>` : `<div class="card"><h3 style="margin-top:0">🔒 Bảo mật mật khẩu máy khách</h3><p class="note">Chủ cửa hàng chưa thiết lập (hoặc máy này chưa đồng bộ xong).</p></div>`;
  return `<div class="card"><h3 style="margin-top:0">🔒 Bảo mật mật khẩu máy khách</h3><p class="ok" style="margin:0">Đã thiết lập mã hóa. Hiện có ${n} mật khẩu đang lưu.</p><p class="note">Mật khẩu được giữ lại kể cả khi phiếu đã giao/hủy; chỉ xóa khi chủ động chọn Xóa. Chỉ người có quyền "xem mật khẩu thiết bị" và biết mật khẩu bảo mật mới đọc được.</p>${isOwner94() && n ? '<button class="sec v8menu dng" data-a="sec94wipe">Xóa tất cả mật khẩu đang lưu</button>' : ''}</div>`;
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
  try {
    if (a === 'sec94setup') {
      const p1 = $('#sp_1').value, p2 = $('#sp_2').value;
      if (p1.length < 8) return toast('Mật khẩu bảo mật cần ít nhất 8 ký tự');
      if (p1 !== p2) return toast('Hai lần nhập chưa giống nhau');
      toast('Đang tạo khóa mã hóa…'); await setupSecret94(p1); await audit94('Thiết lập bảo mật mật khẩu máy'); toast('Đã thiết lập'); render();
    } else if (a === 'sec94wipe') {
      if (!confirm('Xóa TẤT CẢ mật khẩu máy khách đang lưu? Không thể khôi phục.')) return;
      for (const s of (await DB.all('secrets')).filter(s => s.id !== '__meta' && s.enc)) await purgeSecret94(s.id, 'Xóa hàng loạt');
      toast('Đã xóa'); render();
    }
  } catch (x) { toast(x.message); }
});

// ---------- Sau khi vẽ: chèn thẻ vào chi tiết phiếu, dọn mật khẩu hết hạn ----------
const render94sec = render;
render = async function (...a) {
  const r = await render94sec(...a);
  try {
    if (st.tab === 'sua' && st.rid && !document.getElementById('sec94card')) {
      const rep = await DB.get('repairs', st.rid);
      if (rep) $('#view').insertAdjacentHTML('beforeend', await secretCard94(rep));
    }
    sweepSecrets94();
  } catch (e) { console.warn(e); }
  return r;
};
document.addEventListener('visibilitychange', () => { if (document.hidden) privKey94 = null; });   // ẩn app -> khóa lại
