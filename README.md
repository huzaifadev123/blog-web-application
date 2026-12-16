# My Blog

A modern full-stack blog application for publishing stories, managing posts,
and building community conversations.

[![React](https://img.shields.io/badge/React-19-087ea4?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)](https://vite.dev/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)

## Overview

My Blog is a responsive publishing platform built with React and an Express
REST API. It supports rich story creation, public and authenticated blog
views, profile management, post likes, comments and replies, password reset,
and role-based content access.

## Features

- JWT authentication with access tokens and HTTP-only refresh cookies
- User registration, login, logout, session restoration, and profile updates
- Password-reset flow with SMTP email delivery and development OTP support
- Create, edit, and delete blog posts
- Multi-image posts and rich text content
- Public, authenticated-author, and owner-level post visibility
- Post status management: `New`, `Inactive`, and `Active`
- Likes, comments, and nested comment replies
- Responsive Material UI interface with route-level code splitting
- Server-side validation and API rate limiting
- Health check endpoint for deployment monitoring

## Tech Stack

### Frontend

- React 19
- Vite 8
- React Router
- Material UI and Emotion
- Tiptap rich text editor
- DOMPurify

### Backend

- Node.js
- Express 5
- MongoDB and Mongoose
- JSON Web Tokens
- bcryptjs
- Zod
- Nodemailer
- express-rate-limit

## Project Structure

```text
.
├── frontend/
│   ├── public/
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       └── utils/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── test/
│   ├── utils/
│   └── validations/
├── DEPLOYMENT.md
└── package.json
```

## Prerequisites

- Node.js 22.12 or newer
- npm
- MongoDB (local or hosted)
- An SMTP account if testing password reset emails

## Local Development

### 1. Clone the repository

```bash
git clone https://github.com/huzaifadev123/blog-web-application.git
cd blog-web-application
```

### 2. Install dependencies

Install the root, frontend, and backend dependencies:

```bash
npm install
npm install --prefix frontend
npm install --prefix backend
```

### 3. Configure the backend

Create `backend/.env` with the required values:

```dotenv
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/my-blog
JWT_ACCESS_SECRET=replace-with-a-long-random-secret
CORS_ORIGIN=http://localhost:5173

# Optional authentication settings
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES_DAYS=7
LOGIN_MAX_ATTEMPTS=5
LOGIN_LOCKOUT_MINUTES=15
DEV_PASSWORD_RESET_OTP=000000

# Optional SMTP configuration for password reset emails
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM=no-reply@example.com
```

`JWT_SECRET` is accepted as a legacy fallback for `JWT_ACCESS_SECRET`.
`DEV_PASSWORD_RESET_OTP=000000` is set automatically by the development npm
scripts, so SMTP is not required for local password-reset testing.

### 4. Start the application

From the repository root:

```bash
npm run dev
```

This starts:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- API health check: `http://localhost:5000/health`

You can also start each application separately:

```bash
npm run frontend
npm run backend
```

## Environment Variables

| Variable | Required | Description |
|---|---:|---|
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_ACCESS_SECRET` | Yes | Secret used to sign access and refresh tokens |
| `JWT_SECRET` | No | Legacy fallback secret |
| `PORT` | No | Backend port; defaults to `5000` |
| `CORS_ORIGIN` | Production | Comma-separated allowed frontend origins |
| `NODE_ENV` | Yes | Use `development` locally or `production` when deployed |
| `JWT_ACCESS_EXPIRES` | No | Access-token lifetime; defaults to `15m` |
| `JWT_REFRESH_EXPIRES_DAYS` | No | Refresh-cookie lifetime; defaults to `7` |
| `LOGIN_MAX_ATTEMPTS` | No | Login attempts allowed in the lockout window |
| `LOGIN_LOCKOUT_MINUTES` | No | Login rate-limit window |
| `DEV_PASSWORD_RESET_OTP` | Development | Fixed reset OTP; local development default is `000000` |
| `SMTP_HOST` | Password reset | SMTP server hostname |
| `SMTP_PORT` | No | SMTP port; defaults to `587` |
| `SMTP_USER` / `SMTP_PASSWORD` | Optional | SMTP credentials; set both or leave both empty |
| `SMTP_FROM` | Password reset | Verified sender address |
| `VITE_API_URL` | Production | Frontend API base URL including `/api` |

Do not commit `backend/.env` or production secrets. The repository ignores
environment and dependency directories.

## API Reference

The API is rooted at `/api`.

### Authentication

| Method | Endpoint | Description | Access |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register a user | Public |
| `POST` | `/api/auth/login` | Log in and receive an access token | Public |
| `POST` | `/api/auth/refresh` | Refresh the access token | Refresh cookie |
| `POST` | `/api/auth/logout` | Clear the refresh session | Public |
| `GET` | `/api/auth/me` | Get the current profile | Authenticated |
| `PUT` | `/api/auth/me` | Update the current profile | Authenticated |
| `POST` | `/api/auth/forgot-password` | Request a password-reset OTP | Public |
| `POST` | `/api/auth/reset-password` | Reset a password with an OTP | Public |

### Blogs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| `GET` | `/api/blogs` | List visible posts | Public/authenticated |
| `POST` | `/api/blogs` | Create a post | Authenticated |
| `PUT` | `/api/blogs/:id` | Edit a post | Author or owner |
| `DELETE` | `/api/blogs/:id` | Delete a post | Author or owner |
| `PUT` | `/api/blogs/:id/status` | Change post status | Owner |
| `POST` | `/api/blogs/:id/like` | Toggle a like | Authenticated |
| `POST` | `/api/blogs/:id/comments` | Add a comment | Authenticated |
| `POST` | `/api/blogs/:id/comments/:commentId/reply` | Reply to a comment | Authenticated |

### Health

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Basic backend liveness response |

## Testing

Run the backend test suite:

```bash
npm test --prefix backend
```

Run frontend static checks and a production build:

```bash
npm run lint --prefix frontend
npm run build --prefix frontend
```

## Deployment

The frontend and backend deploy as separate applications. The full production
configuration and post-deployment checklist are documented in
[DEPLOYMENT.md](./DEPLOYMENT.md).

Before deploying:

1. Create a restricted production MongoDB database.
2. Set the backend secrets and exact frontend CORS origin.
3. Build the frontend with `VITE_API_URL` set to the public API URL.
4. Deploy `frontend/dist/` to a static host with SPA route fallback.
5. Verify `GET /health` and exercise authentication and blog workflows.

## Security Notes

- Passwords are hashed with bcrypt.
- Refresh tokens are stored in HTTP-only cookies.
- Access tokens are short lived and can be refreshed through the API.
- API payloads are validated and the backend applies rate limiting.
- CORS origins should be explicitly configured in production.
- Never expose MongoDB credentials or JWT secrets to the frontend.

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a descriptive feature branch.
3. Make focused changes and add or update relevant tests.
4. Run lint, tests, and a frontend build before submitting.
5. Open a pull request describing the change and its verification.

## License

No license has currently been declared for this repository.
