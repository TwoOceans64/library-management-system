# Contributions

This capstone was completed individually by **Michaela**. All the application code, tests, deployment and documentation are my own work, built over Weeks 1 to 6, and committed to this repository.

## Michaela: everything

**Week 1: data layer and catalogue API**
- Designed the Prisma schema (`User`, `Genre`, `Book`, `Review`) and wrote the seed
- Built the NestJS endpoints for books and genres, with search, filtering, sorting and pagination

**Week 2: authentication and authorization**
- Registration and login with bcrypt-hashed passwords and JWT
- `JwtAuthGuard`, `RolesGuard` and the `@Roles()` decorator for librarian-only routes
- Validation with DTOs and login rate limiting

**Week 3: React catalogue**
- Vite and Tailwind client with the catalogue, debounced search, genre filter, sorting, pagination and the book detail page
- Loading, error and empty states, and request cancellation with `AbortController`

**Week 4: client state layer**
- Login and register pages, `AuthContext`, `ProtectedRoute`
- Reading list context persisted to `localStorage`
- Space booking form (protected page)

**Week 5: transactional core**
- `BorrowRequest`, `Space` and `Booking` models and migrations
- Borrow request endpoints with the librarian-only status update and automatic late fines (`calculateFine`)
- Booking endpoint with a server-side overlap check, and protected admin routes

**Week 6: capstone**
- Advanced feature: book reviews and star ratings (API, seeded data, star components, review form, average ratings on cards)
- Unit tests with mocked Prisma for bookings, borrow requests, reviews and the roles guard (24 tests across 6 suites)
- Deployment: API on Render, client on Vercel, CORS restriction and a database connection retry
- README, DEPLOYMENT.md, this file and the screenshots

**Git practice:** from Week 6, work was done on feature branches and merged into `main` through pull requests (`feature/reviews`, `feature/tests`, `feature/deploy-config`, `feature/vercel-config`). Because this was a solo project, I reviewed the pull requests myself.

## Use of AI assistance

I used Claude as an AI assistant for guidance, code suggestions and drafting documentation. I ran, tested and checked the code in my own environment, made the integration decisions and fixed the problems that came up (for example restructuring `books.service.ts` and the Neon connection failures), and I take responsibility for the submitted work.