# Cấu Trúc Thư Mục Dự Án

## /family-tree-app

### /backend                  # Backend Node.js (Express.js)
- **/config**               # Cấu hình môi trường, cơ sở dữ liệu, Redis, JWT, v.v.
  - `db.js`             # Kết nối cơ sở dữ liệu (MySQL)
  - `redis.js`          # Kết nối Redis
  - `jwt.js`            # Xác thực JWT
  - `config.js`         # Cấu hình chung cho ứng dụng
  
- **/controllers**          # Các controller xử lý API
  - `authController.js`   # API đăng ký, đăng nhập, logout
  - `familyController.js` # API quản lý gia đình
  - `memberController.js` # API quản lý thành viên gia đình
  - `connectionController.js` # API kết nối gia đình
  - `permissionController.js` # API phân quyền

- **/middlewares**          # Các middleware (bảo mật, xác thực)
  - `authMiddleware.js`   # Middleware xác thực người dùng với JWT
  - `permissionMiddleware.js` # Middleware kiểm tra quyền truy cập
  - `errorMiddleware.js`  # Xử lý lỗi toàn cục

- **/models**               # Mô hình dữ liệu cho cơ sở dữ liệu (Sequelize ORM)
  - `userModel.js`        # Mô hình người dùng
  - `familyModel.js`      # Mô hình gia đình
  - `memberModel.js`      # Mô hình thành viên gia đình
  - `connectionModel.js`  # Mô hình kết nối gia đình
  - `permissionModel.js`  # Mô hình phân quyền

- **/routes**               # Các route API
  - `authRoutes.js`       # Routes liên quan đến đăng nhập, đăng ký
  - `familyRoutes.js`     # Routes liên quan đến gia đình
  - `memberRoutes.js`     # Routes liên quan đến thành viên gia đình
  - `connectionRoutes.js` # Routes liên quan đến kết nối gia đình
  - `permissionRoutes.js` # Routes phân quyền

- **/services**             # Các dịch vụ hỗ trợ (ví dụ: logic xử lý nghiệp vụ, gửi email)
  - `jwtService.js`       # Dịch vụ xử lý JWT
  - `emailService.js`     # Dịch vụ gửi email (nếu cần)

- **/utils**                # Các công cụ tiện ích (ví dụ: kiểm tra đầu vào, xác thực)
  - `validate.js`         # Kiểm tra dữ liệu đầu vào

- `app.js`                 # Khởi tạo ứng dụng Express
- `server.js`             # Chạy server, kết nối các thành phần

---

### /frontend                 # Frontend React.js
- **/public**               # Các tệp tĩnh (HTML, hình ảnh)
  - `index.html`          # Tệp HTML chính
  
- **/src**                  # Các mã nguồn React
  - **/api**              # Các hàm gọi API
    - `api.js`            # Các hàm xử lý yêu cầu đến backend
  - **/assets**           # Tệp hình ảnh, icon, video
  - **/components**       # Các component chung
    - `Header.js`         # Header chung
    - `MemberCard.js`     # Component hiển thị thành viên gia đình
    - `FamilyTree.js`     # Component cây gia phả
    - `LoginForm.js`      # Component đăng nhập
  - **/pages**            # Các trang chính
    - `Home.js`           # Trang chủ
    - `Login.js`          # Trang đăng nhập
    - `Family.js`         # Trang gia đình
    - `Member.js`         # Trang thành viên
    - `Profile.js`        # Trang thông tin người dùng
  - **/redux**            # Quản lý trạng thái với Redux
    - `actions.js`        # Các action của Redux
    - `reducer.js`        # Các reducer của Redux
    - `store.js`          # Store của Redux
  - **/styles**           # Các file CSS hoặc styled-components
    - `App.css`           # Các kiểu chung cho ứng dụng
  - `App.js`              # Component chính của ứng dụng
  - `index.js`            # Khởi tạo ứng dụng React
  - `serviceWorker.js`    # Service worker (nếu cần)

- `package.json`          # Quản lý các dependencies của frontend
- `.env`                  # Các biến môi trường frontend (API base url, v.v.)

---

### /config                   # Các cấu hình chung cho dự án (ví dụ: cho DevOps, CI/CD)
- `.env`                  # Các biến môi trường cho backend
- `.gitignore`             # Các tệp và thư mục không cần thiết trong Git

---

### /scripts                  # Các script hỗ trợ phát triển, triển khai
- `seedDatabase.js`       # Script khởi tạo dữ liệu mẫu (seed) cho cơ sở dữ liệu

---

### Các tệp cấu hình

- `Dockerfile`            # Dockerfile cho backend
- `docker-compose.yml`    # Docker Compose cho toàn bộ ứng dụng
- `package.json`          # Quản lý các dependencies của backend (Node.js)
- `README.md`             # Tài liệu hướng dẫn sử dụng và phát triển
- `.gitignore`            # Các tệp và thư mục không cần thiết trong Git

---

## Giải Thích Các Thư Mục Chính

### /backend:
Chứa mã nguồn cho phần backend, bao gồm các controller, routes, model, service, middleware và các tệp cấu hình như Redis, JWT.

- **config/**: Cấu hình môi trường, kết nối cơ sở dữ liệu, Redis và JWT.
- **controllers/**: Chứa các logic xử lý các API endpoint.
- **models/**: Chứa các mô hình dữ liệu dùng để tương tác với cơ sở dữ liệu (MySQL).
- **routes/**: Các route API mà frontend sẽ gọi.
- **middlewares/**: Các middleware bảo mật, xác thực và kiểm tra quyền truy cập.

### /frontend:
Chứa mã nguồn cho phần frontend sử dụng React.js.

- **api/**: Các hàm xử lý việc gọi API từ backend.
- **components/**: Các component tái sử dụng được trên nhiều trang.
- **pages/**: Các trang chính của ứng dụng (Home, Login, Family, Profile...).
- **redux/**: Quản lý trạng thái ứng dụng với Redux.
- **styles/**: Chứa các tệp CSS hoặc cấu hình styled-components.
- **App.js**: Component chính chứa toàn bộ ứng dụng.

### /config:
Các tệp cấu hình chung cho dự án như `.env` cho các biến môi trường.

### /scripts:
Các script hỗ trợ phát triển, chẳng hạn như `seedDatabase.js` để thêm dữ liệu mẫu vào cơ sở dữ liệu khi triển khai ban đầu.

### Các công cụ được sử dụng:
- **Backend**: Node.js, Express.js, Sequelize (ORM), Redis (cache), MySQL (DB), JWT (xác thực).
- **Frontend**: React.js, Redux (quản lý trạng thái), Axios (gọi API), TailwindCSS hoặc Styled Components (kiểu dáng).
- **DevOps**: Docker, Docker Compose, CI/CD.
- **Bảo mật**: JWT (xác thực), Helmet.js (bảo mật), Redis (session management).

## Lợi ích của cấu trúc này:
- **Modular**: Dự án được chia thành các module rõ ràng (controller, routes, models, views).
- **Dễ bảo trì và mở rộng**: Bạn có thể dễ dàng mở rộng ứng dụng khi có thêm tính năng hoặc yêu cầu.
- **Quản lý trạng thái hiệu quả**: Redux giúp bạn quản lý trạng thái toàn cục của ứng dụng React.
- **Scalability**: Docker giúp bạn dễ dàng triển khai và mở rộng ứng dụng khi cần thiết.

Đây là một cấu trúc dự án mẫu cho một ứng dụng gia phả online, giúp bạn tổ chức mã nguồn tốt hơn và dễ dàng quản lý khi dự án phát triển.
