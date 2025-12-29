# API Cho Website Gia Phả Online

## 5.1. **API cho Tài khoản người dùng**

### **POST /auth/register**: Đăng ký tài khoản mới
- **Input**: 
  - `username`
  - `email`
  - `password`
  - `full_name`
- **Output**: Thông báo thành công hoặc lỗi

### **POST /auth/login**: Đăng nhập người dùng và trả về JWT
- **Input**: 
  - `email`
  - `password`
- **Output**: JWT token

### **POST /auth/logout**: Đăng xuất người dùng (xóa token trên client)
- **Input**: Không có
- **Output**: Thông báo thành công

### **PUT /user/update**: Cập nhật thông tin người dùng
- **Input**: 
  - `full_name`
  - `avatar_url` 
  - (cập nhật mật khẩu nếu cần)
- **Output**: Thông báo thành công

### **DELETE /user/delete**: Xóa tài khoản người dùng
- **Input**: Không có
- **Output**: Thông báo thành công

---

## 5.2. **API cho Gia phả**

### **POST /family/create**: Tạo gia đình mới
- **Input**: 
  - `family_name`
- **Output**: Thông báo thành công, `family_id`

### **GET /family/:id**: Lấy thông tin gia đình
- **Input**: 
  - `family_id`
- **Output**: Thông tin gia đình, danh sách thành viên

### **PUT /family/:id/update**: Cập nhật thông tin gia đình
- **Input**: 
  - `family_name`
- **Output**: Thông báo thành công

### **DELETE /family/:id/delete**: Xóa gia đình
- **Input**: 
  - `family_id`
- **Output**: Thông báo thành công

---

## 5.3. **API cho Thành viên**

### **POST /member/create**: Thêm thành viên mới vào gia đình
- **Input**: 
  - `family_id`
  - `full_name`
  - `date_of_birth`
  - `gender`
  - `occupation`
  - `relationship`
  - `photo_url`
  - `parent_id`
  - `order_of_birth`
- **Output**: Thông báo thành công, `member_id`

### **GET /member/:id**: Lấy thông tin thành viên
- **Input**: 
  - `member_id`
- **Output**: Thông tin thành viên

### **PUT /member/:id/update**: Cập nhật thông tin thành viên
- **Input**: 
  - `full_name`
  - `date_of_birth`
  - `gender`
  - `occupation`
  - `relationship`
  - `photo_url`
- **Output**: Thông báo thành công

### **DELETE /member/:id/delete**: Xóa thành viên
- **Input**: 
  - `member_id`
- **Output**: Thông báo thành công

---

## 5.4. **API cho Kết nối gia đình**

### **POST /family-connection/create**: Tạo kết nối giữa hai gia đình (vợ chồng, anh chị em)
- **Input**: 
  - `user_id_1`
  - `user_id_2`
  - `relationship`
- **Output**: Thông báo thành công

### **GET /family-connection/:user_id**: Lấy thông tin kết nối của người dùng
- **Input**: 
  - `user_id`
- **Output**: Danh sách các gia đình đã kết nối

---

## 5.5. **API cho Phân quyền người dùng**

### **POST /permission/grant**: Cấp quyền cho người dùng đối với gia phả
- **Input**: 
  - `user_id`
  - `family_id`
  - `permission`
- **Output**: Thông báo thành công

### **GET /permission/:user_id**: Lấy danh sách quyền của người dùng
- **Input**: 
  - `user_id`
- **Output**: Danh sách quyền
