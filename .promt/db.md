# Thiết Kế Cơ Sở Dữ Liệu

## 1.1. **User (Tài khoản người dùng)**

| Column       | Type          | Description                          |
|--------------|---------------|--------------------------------------|
| id           | UUID          | Primary key, sử dụng UUID            |
| username     | VARCHAR(255)   | Tên người dùng, duy nhất            |
| email        | VARCHAR(255)   | Email của người dùng, duy nhất      |
| password     | VARCHAR(255)   | Mật khẩu đã mã hóa                   |
| full_name    | VARCHAR(255)   | Họ và tên                           |
| avatar_url   | VARCHAR(255)   | Đường dẫn đến ảnh đại diện          |
| created_at   | TIMESTAMP      | Thời gian tạo tài khoản             |
| updated_at   | TIMESTAMP      | Thời gian cập nhật tài khoản        |

## 1.2. **Family (Gia đình)**

| Column       | Type          | Description                          |
|--------------|---------------|--------------------------------------|
| id           | UUID          | Primary key, sử dụng UUID            |
| user_id      | UUID          | Khóa ngoại, liên kết đến bảng User   |
| family_name  | VARCHAR(255)   | Tên gia đình                        |
| created_at   | TIMESTAMP      | Thời gian tạo gia đình              |
| updated_at   | TIMESTAMP      | Thời gian cập nhật gia đình         |

## 1.3. **Member (Thành viên)**

| Column         | Type                | Description                                 |
|----------------|---------------------|---------------------------------------------|
| id             | UUID                | Primary key, sử dụng UUID                   |
| family_id      | UUID                | Khóa ngoại, liên kết đến bảng Family        |
| full_name      | VARCHAR(255)         | Họ và tên                                   |
| date_of_birth  | DATE                | Ngày sinh                                   |
| date_of_death  | DATE                | Ngày mất (nếu có)                           |
| gender         | ENUM('male', 'female') | Giới tính                                |
| occupation     | VARCHAR(255)         | Nghề nghiệp                                 |
| address        | VARCHAR(255)         | Địa chỉ                                     |
| photo_url      | VARCHAR(255)         | Đường dẫn đến ảnh cá nhân                   |
| parent_id      | UUID                | Khóa ngoại, liên kết đến người làm cha mẹ    |
| order_of_birth | INT                 | Thứ tự sinh trong gia đình                 |
| relationship   | ENUM('parent', 'spouse', 'child', 'sibling') | Mối quan hệ trong gia đình    |
| created_at     | TIMESTAMP           | Thời gian thêm thành viên                   |
| updated_at     | TIMESTAMP           | Thời gian cập nhật thành viên               |

- **parent_id**: Trường này xác định ai là cha/mẹ của thành viên. Nếu không phải con cái, giá trị sẽ là `NULL`.
- **order_of_birth**: Thứ tự sinh của thành viên trong gia đình, dùng để xác định anh/chị/em (ví dụ: con đầu, con thứ).
- **relationship**: Xác định mối quan hệ với người khác trong gia đình (cha, mẹ, vợ, chồng, con, anh chị em).

## 1.4. **FamilyConnection (Kết nối gia đình)**

| Column         | Type       | Description                                      |
|----------------|------------|--------------------------------------------------|
| id             | UUID       | Primary key, sử dụng UUID                        |
| user_id_1      | UUID       | Khóa ngoại, liên kết đến bảng User (người dùng 1) |
| user_id_2      | UUID       | Khóa ngoại, liên kết đến bảng User (người dùng 2) |
| relationship   | ENUM('spouse', 'sibling') | Mối quan hệ giữa hai người dùng |
| created_at     | TIMESTAMP  | Thời gian tạo kết nối                            |

## 1.5. **Permission (Phân quyền người dùng)**

| Column         | Type       | Description                                       |
|----------------|------------|---------------------------------------------------|
| id             | UUID       | Primary key, sử dụng UUID                         |
| user_id        | UUID       | Khóa ngoại, liên kết đến bảng User                |
| family_id      | UUID       | Khóa ngoại, liên kết đến bảng Family              |
| permission     | ENUM('view', 'edit', 'admin') | Quyền truy cập (xem, chỉnh sửa, hoặc quản trị) |
| created_at     | TIMESTAMP  | Thời gian cấp quyền                               |
| updated_at     | TIMESTAMP  | Thời gian cập nhật quyền                          |
