TT MOBILE MANAGER V9.4.1 – BIÊN NHẬN VÀ IN TEM
=================================================
Bản nâng cấp trực tiếp từ V9.4. Giữ nguyên các store IndexedDB, dữ liệu cũ, đăng nhập, đồng bộ và các module hiện có.

THAY ĐỔI
- Phiếu nhận máy có checklist kiểm tra phần cứng, ghi chú kiểm tra và phụ kiện; bỏ phần chụp ảnh khỏi form nhận máy.
- Nút Lưu và in biên nhận lưu phiếu trước, sau đó mở ngay màn hình xem trước/in. Nếu đóng/hủy in, phiếu đã lưu vẫn còn và có thể in lại từ danh sách.
- Mẫu biên nhận dùng tiêu đề SỬA CHỮA ĐIỆN THOẠI / TRẦN THANH / MUA BÁN - SỬA CHỮA - ÉP KÍNH; địa chỉ và điện thoại lấy từ cấu hình mẫu in. Bản giấy không in logo TT Mobile Manager, mã nội bộ, IMEI, tên nhân viên hoặc dữ liệu quản trị.
- Pattern 3x3 in bằng sơ đồ thứ tự điểm; hỗ trợ mật khẩu số và chữ/số. Dữ liệu mật khẩu vẫn mã hóa trong store secrets và giữ phân quyền. Không còn checkbox đồng ý nhập mật khẩu.
- Có mục IN TEM SẢN PHẨM riêng, tìm theo tên/mã, lọc danh mục, nhập số lượng tem từng sản phẩm, xem trước và in theo danh sách.
- Cấu hình RP80: giấy 80 mm, tốc độ danh định 250 mm/giây. Máy in tem 365B: chiều rộng 20–82 mm, tốc độ danh định 127 mm/giây.

LƯU Ý VẬN HÀNH
- In hiện dùng hộp thoại in của trình duyệt và driver Windows/Android đã cài. Chọn đúng RP80 hoặc 365B trong hộp thoại. Tốc độ danh định là thông số phần cứng, không phải lệnh điều khiển tốc độ từ trình duyệt.
- Địa chỉ và số điện thoại được nhập trong phần Sửa nội dung mẫu của cài đặt in.
- Nếu có mật khẩu, bản in trực tiếp từ luồng tiếp nhận sẽ kèm thông tin đã nhập. Cần hạn chế quyền truy cập máy in/phiếu giấy vì bản in chứa thông tin nhạy cảm. Phiếu in lại vẫn yêu cầu quyền xem/mở khóa như trước. Mật khẩu không tự xóa khi giao/hủy phiếu; chỉ xóa khi người có quyền chủ động chọn Xóa.
- Chưa thể xác nhận in thực tế trên máy RP80/365B nếu chưa có thiết bị và driver thật. Cần thử khổ giấy, lề và độ đậm trên từng máy trước khi dùng chính thức.

CẬP NHẬT
- Triển khai toàn bộ thư mục lên nơi đang host; không xóa dữ liệu trình duyệt hoặc cài lại app. Không chạy thao tác xóa IndexedDB.
- Không cần migration IndexedDB hay SQL mới cho thay đổi giao diện này.
