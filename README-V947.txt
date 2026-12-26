TT MOBILE MANAGER - PATCH V9.4.7

Mục tiêu: vá các chức năng còn thiếu trên nền mã nguồn hiện tại, không xây dựng lại ứng dụng.

Nội dung:
- Hoàn thiện vẽ mật khẩu hình 3x3, hiển thị thứ tự điểm, xóa nét vẽ và mã hóa khi khách tích đồng ý lưu.
- Giữ các lựa chọn mật khẩu số, chữ/số và hình vẽ; không lưu nếu khách không đồng ý.
- Biểu mẫu nhận máy gọn: khách hàng, số điện thoại, dòng máy, lỗi cần sửa, tình trạng máy, giá sửa, tiền cọc, bảo hành và ghi chú. Không hiển thị checklist camera/mic/loa/IMEI.
- Tăng cỡ chữ mặc định trên biên nhận lên tối thiểu 15px; làm nổi bật tên cửa hàng và tiêu đề.
- Giữ hai địa chỉ cửa hàng và trang điều chỉnh thông tin biên nhận.
- Nâng cache/version lên 9.4.7 / build 947.

Cài đặt: chép các file trong thư mục TT-Mobile-Manager-main vào thư mục gốc repository hiện tại, ghi đè file trùng tên, commit/push. Không xóa IndexedDB, không xóa repository.

Lưu ý kiểm thử: đã kiểm tra cú pháp JavaScript, các kiểm tra tĩnh và ZIP. Chưa xác nhận thao tác thực tế trên mọi trình duyệt, thiết bị hoặc máy in vật lý. In vẫn đi qua hộp thoại in/driver hệ điều hành; không có giao tiếp USB/LAN trực tiếp riêng trong trình duyệt.
