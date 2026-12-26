# Booking System

A full-stack booking application repository with a React client and a Node.js/Express server.

## Technology

- **Client:** React 19, Vite 8, Tailwind CSS 4, React Router 7, Zustand, React Hook Form, Axios, GSAP, and Socket.IO Client.
- **Server:** Node.js, Express 5, PostgreSQL, Socket.IO, JWT, bcrypt, Nodemailer, and Zod.
- **Database migrations:** SQL migrations managed through node-pg-migrate.

## Repository structure

- `client/` - React application.
- `server/` - API and real-time server.
- `server/migrations/` - database migration files.

## Getting started

Install root dependencies:

```bash
npm install
```

Install client and server dependencies:

```bash
npm install --prefix client
npm install --prefix server
```

Configure the server environment using `.env.example`, including database connection details, email settings, and a strong JWT secret.

Start the development client and server:

```bash
npm run dev
```

## Database

Run the server migration script from the server workspace after configuring the database:

```bash
npm run migrate --prefix server
```

## Quality checks

The client provides lint and build scripts:

```bash
npm run lint --prefix client
npm run build --prefix client
```

Add and maintain automated server tests as the API evolves. Never commit real environment files or production credentials.
