# Family Tree

Repo này đang đi theo kiến trúc mới:
- `backend/`: Node.js (Express) REST API, dùng ES Modules (`import/export`)
- `frontend/`: React (skeleton UI để phát triển tiếp)
- `docker-compose.yml`: chạy MySQL + Redis + API cho môi trường local

## Yêu cầu
- Node.js >= 18 (máy bạn đang dùng Node 22 là OK)
- npm
- Docker Desktop (tuỳ chọn, nếu muốn chạy MySQL/Redis nhanh)

## Chạy backend (local)
1) Tạo file env:
   - copy `config/.env.example` -> `config/.env` và chỉnh `DB_URL`, `JWT_SECRET`...
2) Cài dependencies và chạy:
```bash
cd backend
npm install
npm run dev
```
Kiểm tra health: `http://localhost:4000/health`
Swagger UI: `http://localhost:4000/docs` (OpenAPI JSON: `/openapi.json`)

## Chạy bằng Docker Compose (khuyến nghị cho local)
```bash
docker compose up --build
```
API mặc định: `http://localhost:4000`

## Ghi chú về DB
Nếu bật `DB_SYNC=true` thì backend sẽ tự `sequelize.sync()` để tạo bảng (phù hợp giai đoạn đầu). Khi ổn định nên chuyển sang migrations.

## Legacy (không dùng cho kiến trúc mới)
Thư mục `api/` + `index.html` + `js/` + `css/` là phiên bản cũ chạy bằng file JSON (`api/data.json`). Bạn có thể giữ để tham khảo, nhưng không phải hướng triển khai tiếp.

## Các tính năng backend hiện tại (tóm tắt)
- Auth: register/login/logout (blacklist), refresh token (Redis), forgot/reset password, email verify (token qua email stub).
- Family/Member: CRUD + permission (view/edit/admin), propagate view khi các family thuộc cùng case.
- Connections: family connection + member link (request/accept/reject/cancel), merge case khi accept.
- Case: tree/graph endpoint theo case_id (families, members, family_connections, member_links).
- Validation: dùng Zod cho các endpoint create/auth cơ bản.
- Logging: pino + error handler; rate limit toàn cục; CORS allowlist qua env.
