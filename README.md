# Library Management System

A full-stack library application: patrons browse a catalogue, keep a reading list, book study spaces and review books, and librarians manage borrow requests and bookings. Built as the capstone for the Full Stack Software Development programme.

**Live app:** https://library-management-system-sand-beta.vercel.app
**Live API:** https://library-api-o0zz.onrender.com
**Repository:** https://github.com/TwoOceans64/library-management-system

> The API runs on a free Render instance that sleeps when idle. The first request after a quiet period can take up to a minute while the API and its Neon database wake up.

## Purpose

This project supports **SDG 4 (Quality Education)** and **SDG 10 (Reduced Inequalities)**.

Access to books and quiet places to study is unequal. A library system that is free to browse widens access to learning resources for people who cannot afford to buy books or do not have a quiet place to study. These features serve that purpose:

- **Free catalogue access:** anyone can browse, search, filter and sort the full catalogue without an account.
- **Reading list:** learners can collect the books they want to read, and the list is kept in the browser.
- **Space booking:** logged-in users reserve study spaces, and the server refuses overlapping bookings so a slot is fair for everyone.
- **Book reviews and star ratings (advanced feature):** readers help each other find good books through ratings and short reviews, so people can choose what to borrow without having to buy first.

## Features

**Patrons**
- Register and log in (JWT), with the session kept across page reloads
- Browse the catalogue with search by title or author, genre filter, sorting and pagination
- View a book's details, availability and reviews
- Add and remove books on a reading list, saved in `localStorage`
- Book a study space (protected page: space, date, start and end time)
- Rate and review books (one review per user per book, editable and deletable)
- Submit borrow requests through the API (`POST /borrow-requests`)

**Librarians**
- Create, update and delete books
- List, approve, reject and mark borrow requests as returned (admin API)
- Approving a request sets a 14-day due date, and late returns are fined 5 per day automatically
- View all bookings (admin API)
- Delete any review

**Advanced feature: book reviews and star ratings**
- Star rating (1 to 5) and optional comment on every book
- Average rating and review count on every book card and detail page
- Posting again updates your existing review
- Only the review's author or a librarian can delete a review
- Reviewers are shown by the part of their email before the `@`

## Tech stack

| Layer | Technology |
|---|---|
| API | NestJS, TypeScript, Passport JWT, class-validator, `@nestjs/throttler` |
| Database | PostgreSQL on Neon, Prisma ORM |
| Client | React 19, Vite, Tailwind CSS, React Router, axios |
| Tests | Jest and Supertest, with a mocked Prisma client |
| Hosting | Render (API), Vercel (client), Neon (database) |

## Screenshots

Taken on the live deployment.

| | |
|---|---|
| ![Catalogue with ratings](screenshots/docs/catalog.png) **Catalogue with star ratings** | ![Book detail and reviews](screenshots/docs/book-detail.png) **Book detail and reviews** |
| ![Login](screenshots/docs/login.png) **Login** | ![Reading list](screenshots/docs/reading-list.png) **Reading list** |
| ![Space booking](screenshots/docs/space-booking.png) **Space booking** | ![Mobile catalogue](screenshots/docs/mobile-catalog.png) **Responsive layout on a phone** |

**Space booking confirmation**

![Space booking confirmation](screenshots/docs/booking-confirmation.png)

Earlier work (Prisma Studio and catalogue filtering):

![Genre table](screenshots/genre.png)
![Book table](screenshots/books.png)
![All books, sorted by title](screenshots/client/all-books.png)
![Pagination: page 1 of 2](screenshots/client/page-1-of-2.png)

## Setup

You need Node.js 20 or newer and a PostgreSQL database (a free Neon project works).

**API**
1. `cd api`
2. `npm install`
3. Copy `.env.example` to `.env` and set:
   - `DATABASE_URL`: your PostgreSQL connection string
   - `JWT_SECRET`: a long random string, for example from `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
4. `npx prisma migrate dev`
5. `npx prisma db seed`
6. `npm run start:dev` (the API runs on `http://localhost:3000`)

**Client**
1. `cd client`
2. `npm install`
3. Create `client/.env` with `VITE_API_URL=http://localhost:3000`
4. `npm run dev` and open `http://localhost:5173`

Vite reads `VITE_API_URL` when it starts, so restart `npm run dev` after changing it.

**Sample accounts** (created by the seed, password `Password123!`, sample data only)

| Email | Role |
|---|---|
| `librarian@example.com` | LIBRARIAN |
| `patron@example.com` | PATRON |

The seed also creates 4 genres, 16 books and 8 sample reviews. It clears existing data first, so it can be run again.

## API endpoints

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Create a PATRON account, returns a JWT |
| POST | `/auth/login` | Public (rate-limited) | Returns a JWT |
| GET | `/users/profile` | Logged in | The authenticated user's profile |
| GET | `/genres`, `/genres/:id` | Public | List genres, one genre |
| POST, PATCH, DELETE | `/genres`, `/genres/:id` | Public | Create, update, delete a genre (delete blocked while it has books) |
| GET | `/books` | Public | List books with filtering, search, sorting, pagination, `averageRating` and `reviewCount` |
| GET | `/books/:id` | Public | One book with its rating |
| POST, PATCH, DELETE | `/books`, `/books/:id` | LIBRARIAN | Create, update, delete a book |
| GET | `/books/:bookId/reviews` | Public | Reviews for a book |
| POST | `/books/:bookId/reviews` | Logged in | Create or update your review (rating 1 to 5, optional comment) |
| DELETE | `/reviews/:id` | Author or LIBRARIAN | Delete a review |
| POST | `/borrow-requests` | Logged in | Create a borrow request |
| GET | `/admin/borrow-requests` | LIBRARIAN | List borrow requests |
| PATCH | `/admin/borrow-requests/:id` | LIBRARIAN | Update the status, and calculate the fine on a late return |
| POST | `/bookings` | Logged in | Book a space, refused with 409 if the slot overlaps |
| GET | `/admin/bookings` | LIBRARIAN | List all bookings |

`GET /books` accepts `genreId`, `search`, `sortBy` (`title`, `author`, `isbn`, `totalCopies`, `availableCopies`), `page` and `limit` (default 10, maximum 100). The response has `data` and `meta` (`total`, `page`, `limit`, `totalPages`).

## Authentication and authorization

- Registration and login return a JWT signed with `JWT_SECRET`. Clients send it as `Authorization: Bearer <token>`.
- Passwords are hashed with bcrypt and are never returned.
- `JwtAuthGuard` verifies the token and `RolesGuard` checks the user's role against `@Roles()`. A missing or invalid token returns 401, and the wrong role returns 403. This covers creating, updating and deleting books and every `/admin/...` route.
- Bookings and borrow requests are saved under the logged-in user's id from the token.
- The admin lists return only the `id` and `email` of each user, never the password hash.
- `/auth/register` always creates a `PATRON`. The global `ValidationPipe` (`whitelist: true`) strips any role field.
- `/auth/login` allows 5 attempts per minute per IP, then returns 429.
- In production, CORS only accepts requests from the deployed client (`FRONTEND_URL`).

## Testing

The riskiest logic has unit tests, and the main flows have end-to-end tests. Both use a mocked Prisma client, so they are fast and need no database. From `api`:

```bash
npm test          # unit tests
npm run test:e2e  # end-to-end tests
```

**Results:** unit tests 6 suites and 26 tests, end-to-end tests 2 suites and 19 tests, all passing.

| Suite | What it protects |
|---|---|
| `fine-calculator.spec.ts` | On-time and late fines |
| `borrow-requests.service.spec.ts` | Missing request gives 404, approval sets the approval time and a 14-day due date (an existing one is kept), fine on late return, no fine on time, other status changes leave the fields alone |
| `bookings.service.spec.ts` | Overlapping bookings are refused and not saved, free slots are created, the overlap query is correct |
| `reviews.service.spec.ts` | One review per user per book, 404 for a missing book, email masking, delete allowed for the author and librarians only |
| `roles.guard.spec.ts` | Allows the right role, blocks the wrong role and requests without a user |
| `app.controller.spec.ts` | Default controller |
| `test/api.e2e-spec.ts` (e2e) | Starts the real API with a mocked database: register and login, wrong password gives 401, role checks on creating books, review validation and ownership, booking overlap gives 409, admin routes blocked for patrons |
| `test/app.e2e-spec.ts` (e2e) | The app starts and answers `GET /` |

The end-to-end tests found real problems that are now fixed: booking and borrow request creation did not require a login, the admin routes did not check for the librarian role, and the admin lists returned password hashes.

## Postman collection

Import `docs/postman_collection.json` into Postman for a request per endpoint of the Week 2 API. Run **Login (librarian)** first, because it stores the token used by the other requests.

## Schema decisions

- **`Book` references `Genre` by `genreId`** instead of embedding it. A genre is defined once, renaming it is one update, and the foreign key stops books pointing at a genre that does not exist.
- **`User.role` is a `Role` enum** (`PATRON` or `LIBRARIAN`), so Postgres and TypeScript reject any other value. It defaults to `PATRON`, the lowest privilege.
- **`Review` has a unique `(bookId, userId)`**, so the database itself guarantees one review per user per book.
- **`BorrowRequest` and `Booking` use status enums** (`BorrowStatus`, `BookingStatus`), and bookings are checked for overlap on the server before they are saved.

## Project structure

```
api/        NestJS API, Prisma schema, seed and tests
client/     React app (Vite)
docs/       Postman collection
screenshots/ Screenshots used in this README (screenshots/docs for the deployed app)
DEPLOYMENT.md, CONTRIBUTIONS.md
```

## Git workflow

Work in Week 6 was done on feature branches and merged into `main` through pull requests: `feature/reviews`, `feature/tests`, `feature/deploy-config`, `feature/vercel-config`, `fix/secure-routes-and-e2e`, `fix/borrow-due-date` and `docs/capstone-docs`. This was a solo project, so the pull requests were reviewed by the author.

## Known limitations

- There are no admin pages in the React client. Librarian features (approving requests, marking returns, viewing bookings) are available through the protected admin API.
- Genre create, update and delete endpoints are not yet restricted to librarians.
- The free hosting tiers sleep when idle, so the first request can be slow.

## Future improvements

- Admin pages in the client
- Email reminders for due dates
- Waitlist for unavailable books
- Online fine payments

## Author

Michaela, Full Stack Developer. See [CONTRIBUTIONS.md](CONTRIBUTIONS.md) and [DEPLOYMENT.md](DEPLOYMENT.md).