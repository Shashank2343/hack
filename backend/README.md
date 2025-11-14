# Financial Intelligence — Demo Backend

This is a small demo Express backend implementing the API surface described by the frontend:

- Auth: register, login, logout (JWT, 30m expiry)
- Users: GET /me, PATCH /me, PATCH /me/consent
- Transactions: list, get by id, stats, confirm/reject

This backend uses MongoDB (via mongoose) for persistence and Cloudinary for receipt uploads.

Quick start

1. cd backend
2. npm install
3. create a `.env` file (or set env vars) — see `.env.example`
4. npm run dev

Server will run on http://localhost:4000 by default.

Notes
- Change `JWT_SECRET` via env to a secure value in production.
- Provide `MONGO_URI` to connect to MongoDB (Atlas or local). See `.env.example`.
- Cloudinary support: set `CLOUDINARY_URL` or the `CLOUDINARY_*` vars and uploads will be stored there.
