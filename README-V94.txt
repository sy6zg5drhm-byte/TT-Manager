TT MOBILE MANAGER V9.4.0 - NÂNG CẤP
====================================
Nền tảng: PWA (HTML/JS thuần) chạy trên GitHub Pages, dữ liệu IndexedDB + đồng bộ Supabase. Không viết lại ứng dụng,
mọi chức năng V9.3 giữ nguyên; các tính năng mới là module riêng nạp sau v93.js.

1. CÀI ĐẶT / TRIỂN KHAI
-----------------------
a) Chép TOÀN BỘ thư mục này đè lên repo GitHub Pages hiện tại (giữ nguyên file cũ, thêm file mới), commit và push.
b) Nếu dùng đồng bộ Supabase: mở Supabase > SQL Editor, chạy upgrade-v94.sql MỘT LẦN (sau setup-v9, upgrade-v92, upgrade-v93).
   File chỉ thêm cột/hàm/quy tắc, không xóa hay sửa dữ liệu. Chạy lại nhiều lần vẫn an toàn.
   Chưa chạy SQL thì app vẫn dùng bình thường; chỉ phần phân quyền nhân viên, mật khẩu thiết bị và nhật ký KHÔNG đồng bộ giữa các máy.
c) Mở app trên từng máy. Máy đang chạy V9.3 tự nhận bản mới (cầu nối một lần), lần mở kế tiếp là V9.4.
   Dữ liệu IndexedDB được nâng cấp tại chỗ (v5 -> v6, chỉ thêm 2 kho 'secrets' và 'audit'); đã kiểm thử giữ nguyên phiếu, hàng hóa, cài đặt.

2. THIẾT LẬP LẦN ĐẦU (chủ cửa hàng)
-----------------------------------
- Quản lý > "Bảo mật mật khẩu máy khách": đặt MẬT KHẨU BẢO MẬT CỬA HÀNG (từ 8 ký tự). Không phải mã PIN khóa app.
  Mất mật khẩu này = không đọc lại được mật khẩu máy đã lưu (không có cách khôi phục, đó là chủ ý).
- Quản lý > Phân quyền nhân viên: cấp quyền xem mật khẩu thiết bị chỉ cho người cần. Quyền mặc định của nhân viên giữ như V9.3,
  riêng "xem mật khẩu thiết bị" và "in giá nhập lên tem" mặc định TẮT.
- In biên nhận lần đầu: sửa tên/địa chỉ/SĐT/điều khoản trong "Sửa nội dung mẫu" (điều khoản mặc định chỉ là mẫu, hãy chỉnh theo chính sách cửa hàng).

3. DANH SÁCH CHỨC NĂNG
----------------------
HOÀN THÀNH (đã kiểm thử trong trình duyệt giả lập):
 II  Cập nhật phiên bản: kiểm tra khi mở app, mỗi 30 phút và khi quay lại app; hộp thoại Cập nhật ngay / Để sau; bản bắt buộc;
     nội dung thay đổi; quản lý bằng version.json; báo lỗi và cho thử lại khi gián đoạn; không mất dữ liệu/đăng nhập.
 III Back/Esc: Back đóng hộp thoại > lùi màn hình > về Tổng quan > bấm Back 2 lần để thoát; Esc trên máy tính; nút Back trình duyệt;
     cảnh báo khi có dữ liệu chưa lưu và khi giỏ hàng chưa thanh toán.
 IV  Phiếu nhận máy: loại thiết bị, tình trạng, phụ kiện, IMEI, nhân viên nhận, ngày giờ; mật khẩu Pattern (3x3, đánh số, mũi tên, xóa/vẽ lại,
     phát lại thứ tự) và PIN 4-16 số (hiện/ẩn); mã hóa RSA-OAEP, cần khách đồng ý, chỉ người có quyền xem, tự xóa khi Đã giao/Đã hủy/Từ chối/Không sửa được.
     Tách "Máy chưa giao" (lọc theo 7 nhóm trạng thái, đổi trạng thái nhanh, màu nổi bật) và "Máy đã giao" (ngày nhận/xong/giao, chi phí, lịch sử thanh toán,
     nhân viên nhận/giao, tìm kiếm, in lại biên nhận).
 V   Giao diện: nút/thẻ 3D nhẹ (chỉ đổ bóng + transform, tắt khi hệ thống bật "giảm chuyển động"); điện thoại: nút lớn, chip cuộn ngang, không tràn ngang;
     máy tính (>=900px): menu trái, danh sách dạng bảng có tiêu đề cột, hộp thoại giữa màn hình, tìm kiếm/lọc/sắp xếp danh sách phiếu.
 VI  Cảnh báo tồn: banner trên Tổng quan, chấm đỏ ở nút Kho, màn riêng "Sắp hết" và "Hết hàng", lọc theo loại/nhóm, sắp xếp, chi tiết từng mặt hàng,
     âm thanh tùy chọn, chỉ báo khi mặt hàng MỚI chạm ngưỡng (không lặp). Điện thoại (hàng 1 chiếc) không bị cảnh báo.
 VII In tem: chọn nhiều sản phẩm/số lượng, xem trước, mã vạch Code128 hoặc QR, giá bán, giá nhập (cần quyền), bảo hành, căn trái/giữa/phải,
     lệch ngang/dọc, kích thước 30x20..70x40 hoặc tùy chọn, in cuộn hoặc lưới A4.
 VIII In biên nhận: đủ nội dung theo yêu cầu, QR mã phiếu, xem trước, in lại theo tìm kiếm, chọn khổ A4/A5/A6/80mm/58mm/tùy chọn,
     mẫu chỉnh được, in không đổi dữ liệu phiếu; mật khẩu máy chỉ in khi người có quyền tự chọn.
 IX  Phân quyền (9 quyền) + nhật ký thao tác (tạo phiếu, đổi trạng thái, giao máy, xem/sửa/xóa mật khẩu, in, đổi quyền) chỉ chủ xem, chỉ ghi thêm.

CHỜ CẤU HÌNH / CẦN BẠN XÁC NHẬN:
 - Máy in: chưa cố định. Hiện in qua hộp thoại in của hệ thống. Khi có thông số (ESC/POS, TSPL, Bluetooth/USB, khổ giấy, tem),
   thêm driver vào PRINT_DRIVERS94 trong print.js; mẫu in không phải làm lại.
 - Mẫu biên nhận/điều khoản: cần chủ cửa hàng rà soát nội dung pháp lý.

4. GIỚI HẠN CẦN BIẾT
--------------------
 - Chưa thử trên điện thoại Android thật, chưa thử với Supabase thật và chưa thử với máy in thật. Đã thử bằng trình duyệt giả lập (tools/tests).
   Hãy thử theo mục 5 trước khi dùng thật; riêng nút Back phải thử trên điện thoại vì hành vi phụ thuộc trình duyệt/Android.
 - Nhân viên là người chủ động đưa mật khẩu bảo mật cho ai được xem; hệ thống chặn đọc ở máy chủ (RLS) và ở giao diện.
 - Quyền "điều chỉnh tồn kho", "sửa phiếu", "in" được kiểm tra ở ứng dụng; máy chủ chỉ chặn cứng mật khẩu thiết bị và nhật ký.
 - Ứng dụng không có chức năng xóa phiếu (lịch sử cố định, giữ như V9.3); hủy phiếu qua trạng thái "Đã hủy".
 - Hủy/từ chối phiếu đã nhận cọc vẫn bị chặn như V9.3 (chưa có chức năng hoàn cọc).
 - Mật khẩu bảo mật cửa hàng không thể khôi phục. Khuyến nghị ghi lại ở nơi an toàn.
 - Danh sách sản phẩm trong Kho chưa có sắp xếp mới (chỉ có ở Phiếu sửa chữa và màn Cảnh báo tồn kho).

5. DANH SÁCH THỬ TRÊN THIẾT BỊ THẬT
-----------------------------------
 [ ] Cài PWA lên Android, tạo phiếu có Pattern + PIN, xem lại bằng tài khoản có/không có quyền.
 [ ] Bấm Back ở từng màn hình, trong hộp thoại đang nhập dở, ở màn hình chính (2 lần để thoát).
 [ ] Đăng nhập 2-3 máy, nhận máy ở máy A, xem mật khẩu ở máy B (chủ), kiểm tra nhân viên KHÔNG đọc được.
 [ ] Giao máy và kiểm tra mật khẩu tự xóa trên mọi máy.
 [ ] Hạ ngưỡng tồn của một mặt hàng rồi bán: kiểm tra banner, chấm đỏ, âm thanh (bật trong Quản lý).
 [ ] In thử biên nhận và tem trên máy in thật, chỉnh khổ/lệch cho khớp.
 [ ] Phát hành bản thử 9.4.1 (mục 6) và kiểm tra hộp thoại cập nhật.

6. PHÁT HÀNH BẢN CẬP NHẬT SAU NÀY
---------------------------------
   node tools/release.js 9.4.1 "Sửa lỗi A" "Thêm chức năng B"            (bản tùy chọn)
   node tools/release.js 9.5.0 "Bản quan trọng" --mandatory               (bản bắt buộc)
 Lệnh cập nhật đồng bộ update.js, sw.js, index.html và version.json. Sau đó push cả thư mục lên GitHub Pages.
 Máy người dùng sẽ hiện hộp thoại trong vài phút (GitHub Pages có bộ nhớ đệm ~10 phút). Quên chạy lệnh trên = máy khách không thấy bản mới.
 Cập nhật bị gián đoạn: bản cũ vẫn chạy bình thường, dữ liệu không đổi, lần mở sau sẽ hỏi lại.

7. THƯ VIỆN BÊN THỨ BA (đã nhúng sẵn, dùng offline)
---------------------------------------------------
 JsBarcode 3.x (MIT), qrcode-generator 1.x (MIT): thư mục lib/.
