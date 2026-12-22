TT MOBILE MANAGER V9.4.2 – GHI CHÚ PHÁT HÀNH

Nâng cấp dựa trên mã nguồn V9.4.1.

1. Phiếu nhận máy
- Rút gọn biểu mẫu: tên khách, số điện thoại, tên máy, lỗi cần sửa, tình trạng máy, tiền sửa dự kiến, tiền cọc, phương thức cọc, bảo hành dự kiến và ghi chú.
- Loại bỏ checklist kiểm tra camera, micro, loa, cảm biến và IMEI khỏi biểu mẫu tiếp nhận mới. Dữ liệu cũ không bị xóa.
- Mật khẩu thiết bị mặc định không lưu. Chỉ hiện trường nhập khi đánh dấu khách hàng đồng ý; hỗ trợ mật khẩu số 4–16 chữ số hoặc chữ/số. Mật khẩu vẫn dùng cơ chế mã hóa và phân quyền hiện có.
- Mật khẩu không tự động in lên biên nhận; nhân viên có quyền xem phải chủ động chọn in kèm.

2. Biên nhận sửa chữa
- Bố cục gọn hơn cho giấy nhiệt 80 mm; có tên cửa hàng TRẦN THANH, dòng dịch vụ, địa chỉ và điện thoại theo cấu hình in hiện có.
- Hiển thị thông tin khách, máy, tình trạng, lỗi sửa, ghi chú, tiền sửa dự kiến, tiền cọc, số còn lại và bảo hành dự kiến.
- Không hiển thị checklist kiểm tra thiết bị trên biên nhận mới.

3. In tem
- Giữ nguyên chức năng in tem và tùy chỉnh khổ rộng 20–82 mm của bản V9.4.1.

LƯU Ý KIỂM THỬ
- Đã kiểm tra cú pháp JavaScript bằng node --check và kiểm tra cấu trúc ZIP sau khi đóng gói.
- In qua hộp thoại in của hệ điều hành; chưa thử trực tiếp trên máy in RP80-USB 365B hoặc máy in tem 365B.
- Bộ kiểm thử trình duyệt giả lập cần jsdom và fake-indexeddb; nếu chưa cài các gói này thì chưa chạy được kiểm thử nghiệp vụ tự động.
- Giữ nguyên cấu trúc dữ liệu cũ; không có thao tác xóa dữ liệu hay yêu cầu xóa IndexedDB.
