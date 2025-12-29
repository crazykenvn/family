# Chức Năng Website Gia Phả Online

## 1. Tính năng tài khoản người dùng:
- **Đăng ký và đăng nhập**: Cho phép người dùng tạo tài khoản và đăng nhập vào hệ thống.
- **Quản lý tài khoản**: Người dùng có thể thay đổi mật khẩu, cập nhật thông tin cá nhân và xóa tài khoản.
- **Quản lý gia phả cá nhân**: Mỗi tài khoản sẽ có không gian riêng để lưu trữ gia phả.

## 2. Khai báo gia phả:
- **Tạo cây gia phả**: Cho phép người dùng khai báo các thành viên trong gia đình, liên kết họ với các mối quan hệ như cha mẹ, vợ chồng, con cái, anh chị em, v.v.
- **Thông tin về thành viên**: Cung cấp các thông tin cơ bản về mỗi thành viên như họ tên, ngày sinh, ngày mất, nghề nghiệp, địa chỉ, ảnh cá nhân, mối quan hệ trong gia đình.
- **Cập nhật và chỉnh sửa thông tin**: Người dùng có thể thêm mới, sửa đổi hoặc xóa các thành viên trong gia phả.

## 3. Kết nối gia đình giữa các người dùng:
- **Mối quan hệ giữa A và B**: Cho phép người dùng A và B xác định mối quan hệ gia đình để kết nối hai gia đình lại với nhau.
- **Kết nối gia phả**: Người dùng A và B có thể kết nối gia đình của mình với gia đình của người kia (ví dụ: vợ chồng, anh chị em).
- **Gợi ý kết nối**: Hệ thống có thể gợi ý kết nối gia phả dựa trên các thông tin có sẵn.

## 4. Hợp nhất gia phả thành một phả hệ lớn:
- **Kết hợp thông tin gia phả**: Sau khi kết nối, hệ thống tự động hợp nhất gia phả của hai người dùng, tạo ra một cây gia phả lớn hơn.
- **Quản lý mối quan hệ**: Đảm bảo các mối quan hệ giữa các thành viên trong gia phả được kết nối chính xác khi hợp nhất.

## 5. Chỉnh sửa và đồng bộ hóa gia phả chung:
- **Cập nhật gia phả chung**: Cho phép người dùng chỉnh sửa gia phả của riêng mình sau khi kết nối với người khác. Cập nhật thông tin cần được đồng bộ giữa các người dùng.
- **Quyền chỉnh sửa**: Người dùng có quyền chỉnh sửa gia đình của mình nhưng phải đảm bảo thông tin của gia đình còn lại không bị sai lệch.

## 6. Chia sẻ và mở rộng gia phả:
- **Chia sẻ gia phả**: Người dùng có thể chia sẻ gia phả của mình với người khác (có thể chọn chia sẻ công khai hoặc chỉ chia sẻ trong gia đình).
- **Mở rộng gia phả**: Sau khi kết nối gia đình, người dùng có thể tiếp tục kết nối với các gia đình khác để mở rộng phả hệ.

## 7. Tìm kiếm và lọc gia phả:
- **Tìm kiếm thành viên**: Người dùng có thể tìm kiếm các thành viên trong gia phả theo tên, năm sinh, hoặc các thông tin khác.
- **Lọc gia phả**: Lọc các thành viên theo mối quan hệ gia đình (ví dụ: tìm tất cả con cái của một người).

## 8. Bảo mật và phân quyền:
- **Xác thực người dùng**: Sử dụng OAuth hoặc JWT để bảo vệ tài khoản và các thông tin cá nhân.
- **Quyền truy cập**: Quản lý quyền truy cập của từng người dùng đối với các thành viên trong gia phả (ví dụ: quyền chỉnh sửa, quyền xem, v.v.).
- **Mã hóa thông tin**: Đảm bảo thông tin gia phả và tài khoản được bảo mật.
