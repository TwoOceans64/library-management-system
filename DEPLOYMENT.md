# Deployment

| Part | Host | URL |
|---|---|---|
| Client (`client/`) | Vercel | https://library-management-system-sand-beta.vercel.app |
| API (`api/`) | Render (free web service) | https://library-api-o0zz.onrender.com |
| Database | Neon (PostgreSQL) | not public |

Both services deploy automatically from the `main` branch of https://github.com/TwoOceans64/library-management-system. The live site is built from the same code as the repository.

## API (`api/`) on Render

1. Created a Render **Web Service** from the GitHub repo, branch `main`.
2. Settings:

| Setting | Value |
|---|---|
| Root Directory | `api` |
| Runtime | Node |
| Build Command | `npm install --include=dev && npx prisma generate && npm run build` |
| Start Command | `npm run start:prod` |
| Instance type | Free |

3. Environment variables (set in the Render dashboard, never committed):

| Key | Purpose |
|---|---|
| `DATABASE_URL` | Neon connection string |
| `JWT_SECRET` | Secret used to sign tokens, a different value from local development |
| `NODE_VERSION` | `24` |
| `FRONTEND_URL` | The Vercel URL, used to restrict CORS |

4. Checked the deployment by opening `/books?limit=2`, which returned books with `averageRating` and `reviewCount`.

## Client (`client/`) on Vercel

1. Imported the GitHub repo in Vercel with Root Directory `client` (framework: Vite, build `npm run build`, output `dist`).
2. Set the environment variable `VITE_API_URL` to the Render API URL, without a trailing slash. Vite reads it at build time, so the client is redeployed after changing it.
3. Added `client/vercel.json` with a rewrite to `index.html` so deep links work.
4. Added the Vercel URL to Render as `FRONTEND_URL` and let Render redeploy.

## Database

The app uses the Neon database that was used during development. The tables come from `prisma migrate dev` and the sample data from `npx prisma db seed`, so no migration or seed was needed during deployment. Production code only reads `DATABASE_URL` from the environment.

## Issues and how they were resolved

| Issue | Cause | Resolution |
|---|---|---|
| `Can't reach database server` (Prisma `P1001`) when starting the API or running the seed | The free Neon database sleeps when idle and the first connection can time out while it wakes | Retrying works. `PrismaService` now retries the connection 5 times, 3 seconds apart, so a cold database no longer crashes the API on startup |
| Browsers would accept API calls from any website | `app.enableCors()` allowed every origin | CORS is limited to the origins in `FRONTEND_URL`. When it is unset (local development), all origins are allowed |
| Refreshing a page such as `/books/3` would return 404 on Vercel | A single-page app has no server-side route for each URL | `vercel.json` rewrites all paths to `index.html` so React Router handles them |
| Prisma client missing at build time | `nest build` needs the generated Prisma client | The Render build command runs `npx prisma generate` before `npm run build`, and installs dev dependencies because the Nest and Prisma CLIs live there |
| Seed failed on foreign keys after Week 5 | Borrow requests and bookings reference books and users | The seed deletes reviews, borrow requests and bookings before books and users |

## Secrets

No secrets are committed. `.env` is ignored by git, and the database string and JWT secret exist only in the Render dashboard and on the developer's machine.

## Known behaviour on the free tiers

- Render's free instance sleeps after about 15 minutes without traffic. The first request afterwards can take up to a minute.
- Neon's free compute also sleeps when idle, which is why the connection retry exists.

## Redeploying

Merge a pull request into `main`. Render and Vercel both rebuild automatically. If `VITE_API_URL` or `FRONTEND_URL` changes, redeploy the other service so it picks up the new value.

## Verifying a deployment

1. Open the API URL with `/books?limit=2` and check that books and ratings are returned.
2. Open the client, check that the catalogue loads, and refresh on a book page.
3. Log in as the sample patron, post and delete a review.
4. Book a space, then try the same slot again and confirm it is refused.