# Các Thành Phần Công Nghệ Dự Định Sử Dụng

## 1. Backend:
- **Node.js**: Nền tảng JavaScript phía server, rất mạnh mẽ cho việc xây dựng ứng dụng web với hiệu suất cao.
- **Express.js**: Framework phổ biến cho Node.js, giúp bạn xây dựng API RESTful nhanh chóng và dễ dàng.
- **JWT (JSON Web Token)**: Dùng để xác thực người dùng (authentication) và bảo mật các endpoint API. JWT rất phù hợp cho các ứng dụng cần phân tách rõ ràng giữa frontend và backend.
- **Sequelize**: ORM (Object Relational Mapping) cho MySQL giúp bạn dễ dàng tương tác với cơ sở dữ liệu và quản lý các mối quan hệ giữa các bảng. Hỗ trợ migrations và query building.
- **Redis (cache)**: Dùng để cache các dữ liệu có thể tái sử dụng (ví dụ: thông tin người dùng, kết quả truy vấn), giúp cải thiện tốc độ phản hồi của API và giảm tải cho cơ sở dữ liệu.
- **MySQL (DB)**: Cơ sở dữ liệu quan hệ, giúp lưu trữ thông tin gia phả và các dữ liệu quan trọng.
- **Helmet.js**: Middleware bảo mật giúp bảo vệ ứng dụng khỏi các loại tấn công phổ biến như XSS, clickjacking, và SQL injection.
- **Cors**: Middleware hỗ trợ Cross-Origin Resource Sharing (CORS), cho phép API của bạn được truy cập từ các domain khác khi triển khai frontend và backend trên các server khác nhau.
- **Winston**: Một công cụ logging mạnh mẽ, giúp ghi lại log của hệ thống và xử lý lỗi hiệu quả, hữu ích cho việc debug và theo dõi ứng dụng.
- **Dotenv**: Quản lý các biến môi trường trong ứng dụng, giúp bảo mật các thông tin nhạy cảm như API keys, mật khẩu cơ sở dữ liệu, JWT secret, v.v.
- **Swagger**: Dùng để tự động tạo tài liệu API, giúp bạn và các nhà phát triển khác dễ dàng hiểu và kiểm thử API. Swagger UI cũng có thể giúp người dùng thử API trực tiếp từ giao diện.

## 2. Frontend:
- **React.js**: Thư viện JavaScript phổ biến giúp xây dựng giao diện người dùng động và tối ưu hóa hiệu suất với Virtual DOM.
- **Redux/Context API**: Quản lý trạng thái ứng dụng toàn cục. Redux sẽ là lựa chọn tốt nếu ứng dụng của bạn có nhiều trạng thái phức tạp và cần khả năng quản lý global state mạnh mẽ. Context API là một lựa chọn nhẹ nhàng hơn, nhưng vẫn có thể đáp ứng nhu cầu của ứng dụng nhỏ hơn.
- **React Router**: Dùng để quản lý các route trong ứng dụng React, giúp chuyển đổi giữa các trang và quản lý các route động.
- **Axios/Fetch**: Cả hai đều giúp bạn gửi yêu cầu HTTP từ frontend đến backend. Axios cung cấp nhiều tính năng bổ sung như tự động chuyển đổi dữ liệu JSON và cấu hình dễ dàng hơn so với Fetch.
- **TailwindCSS/StyledComponents**: TailwindCSS là một framework CSS tiện lợi với các lớp (classes) tiện dụng để thiết kế giao diện nhanh chóng. Styled Components giúp tạo các component với CSS trong JS, dễ dàng tùy biến các thành phần UI trong React.

## 3. DevOps/CI/CD:
- **Docker**: Containerize ứng dụng của bạn, giúp triển khai và chạy ứng dụng một cách đồng nhất trên mọi môi trường. Docker giúp bạn dễ dàng triển khai và phát triển ứng dụng trong môi trường phân tán, đồng thời hỗ trợ DevOps hiệu quả với CI/CD pipeline.

## 4. Bảo mật:
- **JWT (JSON Web Token)**: Cung cấp một phương thức bảo mật dễ sử dụng cho việc xác thực và phân quyền người dùng. JWT sẽ giúp bạn duy trì phiên đăng nhập mà không cần phải lưu trữ session trên server.
- **OAuth2**: Thực hiện xác thực qua các dịch vụ bên ngoài như Google, Facebook, v.v. OAuth2 là một phương thức rất phổ biến trong việc xác thực người dùng thông qua các nền tảng xã hội.
- **Helmet.js**: Cung cấp các biện pháp bảo mật HTTP headers, giúp bảo vệ ứng dụng khỏi các tấn công phổ biến.
- **Rate Limiting**: Giới hạn số lượng yêu cầu từ một địa chỉ IP nhất định trong một khoảng thời gian, bảo vệ API khỏi các cuộc tấn công DDoS.
- **bcrypt/argon2**: Dùng để mã hóa mật khẩu người dùng trước khi lưu vào cơ sở dữ liệu. Cả bcrypt và argon2 đều cung cấp độ bảo mật cao cho việc bảo vệ mật khẩu.
- **Redis (for session management)**: Sử dụng Redis để lưu trữ các session (nếu không sử dụng JWT), giúp tối ưu hiệu suất và bảo mật cho phiên làm việc của người dùng.
