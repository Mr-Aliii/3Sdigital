# 3S Digital — Swift Solid Stream Hub

Independent digital newsroom with a full **Admin CMS**, **PostgreSQL** database, and dynamic content management.

## Features

- Public news website (articles, authors, podcasts, search, newsletter)
- Admin dashboard at `/admin` with authentication
- CRUD for articles, authors, and podcasts
- Newsletter subscribers and contact form stored in PostgreSQL
- Demo content seeded from the original static data

## Prerequisites

- **Node.js** 20 or later
- **PostgreSQL** 15+ (local install or Docker)
- **npm** (or pnpm/yarn)

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy the example env file and edit your PostgreSQL connection:

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/3sdigital?schema=public"
ADMIN_EMAIL="admin@3sdigital.com"
ADMIN_PASSWORD="admin123"
```

### 3. Create the database

In PostgreSQL, create an empty database:

```sql
CREATE DATABASE "3sdigital";
```

Or with `psql`:

```bash
psql -U postgres -c "CREATE DATABASE \"3sdigital\";"
```

### 4. Run migrations and seed

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

This will:
- Create all tables (users, articles, authors, podcasts, etc.)
- Copy demo images to `public/images/`
- Seed 9 articles, 6 authors, 6 podcasts
- Create the admin user

### 5. Start development server

```bash
npm run dev
```

| URL | Description |
|-----|-------------|
| http://localhost:3000 | Public website |
| http://localhost:3000/admin | Admin dashboard |
| http://localhost:3000/admin/login | Admin login |

**Default admin credentials** (from `.env`):
- Email: `admin@3sdigital.com`
- Password: `admin123`

---

## Database Setup (Detailed)

### Local PostgreSQL (Windows)

1. Install PostgreSQL from https://www.postgresql.org/download/windows/
2. Note your `postgres` user password during setup
3. Open **pgAdmin** or **psql** and create database `3sdigital`
4. Set `DATABASE_URL` in `.env`:

```
postgresql://postgres:YOUR_PASSWORD@localhost:5432/3sdigital?schema=public
```

### Docker PostgreSQL

```bash
docker run --name 3sdigital-db -e POSTGRES_PASSWORD=password -e POSTGRES_DB=3sdigital -p 5432:5432 -d postgres:16
```

Then use:

```
DATABASE_URL="postgresql://postgres:password@localhost:5432/3sdigital?schema=public"
```

### Prisma commands

| Command | Description |
|---------|-------------|
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Run migrations (dev) |
| `npm run db:push` | Push schema without migration files |
| `npm run db:seed` | Seed demo data + admin user |
| `npm run db:studio` | Open Prisma Studio (DB GUI) |

---

## Important Packages

| Package | Purpose |
|---------|---------|
| `@tanstack/react-start` | Full-stack React framework (SSR + server functions) |
| `@tanstack/react-router` | File-based routing |
| `@tanstack/react-query` | Server state caching |
| `prisma` / `@prisma/client` | PostgreSQL ORM |
| `bcryptjs` | Admin password hashing |
| `slugify` | Auto-generate URL slugs |
| `zod` | Validation (forms + API) |
| `react-hook-form` | Form handling |
| `shadcn/ui` + Radix | UI components |

---

## Admin Dashboard

After logging in at `/admin/login`:

| Section | What you can do |
|---------|-----------------|
| **Dashboard** | Overview stats (articles, views, subscribers) |
| **Articles** | Create, edit, publish, archive, delete articles |
| **Breaking** | Manage homepage scrolling breaking news ticker |
| **Authors** | Add/remove journalists |
| **Podcasts** | Manage YouTube podcast episodes |
| **Newsletter** | View email subscribers |
| **Messages** | Read contact form submissions |

### Creating an article

1. Go to **Articles → New article**
2. Fill title, excerpt, body (paragraphs separated by blank lines)
3. Set category, author, image URL (e.g. `/images/news-politics.jpg`)
4. Set status to **Published** to show on the public site
5. Save — the story appears immediately on the homepage

---

## Project Structure

```
prisma/
  schema.prisma       # Database schema
  seed.ts             # Demo data seeder
src/
  routes/             # Public pages + admin routes
  routes/admin/       # Admin CMS pages
  fns/                # TanStack server functions (auth, public, admin)
    auth.ts
    public.ts
    admin.ts
    auth-middleware.server.ts
    auth.ts           # Login/logout
    public.ts         # Public data fetching
    admin.ts          # Protected CRUD operations
  lib/
    db.ts             # Prisma client
    types.ts          # Shared TypeScript types
  components/
    admin/            # Admin UI components
public/
  images/             # Article images (seeded from src/assets)
```

---

## Production Build

```bash
npm run build
npm run preview
```

Ensure `DATABASE_URL` is set in your production environment.

---

## Tech Stack

- React 19 + TypeScript
- TanStack Start / Router / Query
- PostgreSQL + Prisma
- Tailwind CSS 4 + shadcn/ui
- Vite 8 + Nitro

---

## Troubleshooting

**`Can't reach database server`**
- Check PostgreSQL is running
- Verify `DATABASE_URL` username, password, host, port, and database name

**`No published articles on homepage`**
- Run `npm run db:seed`
- Or publish articles from admin (status must be **Published**)

**Admin login fails**
- Re-run seed: `npm run db:seed`
- Check `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`

**Images not showing**
- Run seed to copy assets to `public/images/`
- Or use full image URLs in the admin form
