# JobTrack

JobTrack is a React + Vite frontend backed by the Express API and MongoDB Atlas.
It provides account registration and login, private job application tracking,
status updates, search, filters, and analytics based on the signed-in user's
saved applications.

## Local development

1. Configure `server/.env` with `MONGODB_URI`, `PORT`, `CLIENT_URL`, and a
   private `JWT_SECRET` of at least 32 characters. Generate a local secret with:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
   ```

   Keep the generated value in the ignored `server/.env`; never commit it.
2. In one terminal:

   ```powershell
   cd .\server
   npm install
   npm run dev
   ```

3. Optionally copy `client/.env.example` to `client/.env` and set
   `VITE_API_URL` if the API is not at `http://localhost:5000/api`.
4. In another terminal:

   ```powershell
   cd .\client
   npm install
   npm run dev
   ```

The frontend uses the real API and starts with an empty state; it does not seed
or display sample applications.

## API

- `POST /api/auth/register` — create an account and return a signed token.
- `POST /api/auth/login` — authenticate and return a signed token.
- `GET /api/auth/me` — return the authenticated account.
- `GET /api/applications` — list the account's applications; accepts `search`
  and `status` query parameters.
- `POST /api/applications` — create an application.
- `PATCH /api/applications/:id` — update an owned application.
- `DELETE /api/applications/:id` — delete an owned application.

Application records are scoped to their owner. Requests to application routes
require an `Authorization: Bearer <token>` header.
