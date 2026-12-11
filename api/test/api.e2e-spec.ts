import {
  afterAll, beforeAll, beforeEach, describe, expect, it, jest,
} from '@jest/globals';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

// The whole API is started for real (guards, pipes, controllers, JWT), but the
// database is replaced by a mock so the tests are fast and need no network.
process.env.JWT_SECRET = 'e2e-test-secret';

type AnyFn = (...args: any[]) => any;
const fn = () => jest.fn<AnyFn>();

const prisma = {
  user: { findUnique: fn(), create: fn() },
  genre: { findUnique: fn() },
  book: { findUnique: fn(), findMany: fn(), count: fn(), create: fn() },
  review: {
    groupBy: fn(), findMany: fn(), findUnique: fn(), upsert: fn(), delete: fn(),
  },
  booking: { findFirst: fn(), create: fn(), findMany: fn() },
  borrowRequest: { findMany: fn() },
  $transaction: fn(),
};

const PASSWORD = 'Password123!';
let users: { id: number; email: string; password: string; role: string }[] = [];

function setupDefaults() {
  prisma.user.findUnique.mockImplementation(
    async (args: any) => users.find((u) => u.email === args.where.email) ?? null,
  );
  prisma.user.create.mockImplementation(async (args: any) => ({
    id: 50,
    role: 'PATRON',
    ...args.data,
  }));
  prisma.$transaction.mockImplementation(async (ops: any) => Promise.all(ops));
  prisma.review.groupBy.mockResolvedValue([]);
}

describe('Library API (e2e, mocked database)', () => {
  let app: INestApplication;
  let patronToken: string;
  let librarianToken: string;

  const login = async (email: string, password = PASSWORD) =>
    request(app.getHttpServer()).post('/auth/login').send({ email, password });

  beforeAll(async () => {
    const hash = await bcrypt.hash(PASSWORD, 4);
    users = [
      { id: 7, email: 'patron@example.com', password: hash, role: 'PATRON' },
      { id: 1, email: 'librarian@example.com', password: hash, role: 'LIBRARIAN' },
    ];
    setupDefaults();

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    patronToken = (await login('patron@example.com')).body.access_token;
    librarianToken = (await login('librarian@example.com')).body.access_token;
  });

  beforeEach(() => {
    jest.resetAllMocks();
    setupDefaults();
  });

  afterAll(async () => {
    await app.close();
  });

  const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

  describe('authentication', () => {
    it('registers a new patron and returns a token', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'new@example.com', password: PASSWORD })
        .expect(201);

      expect(typeof res.body.access_token).toBe('string');
      expect(res.body.user.role).toBe('PATRON');
      expect(res.body.user).not.toHaveProperty('password');
      // The password is hashed before it is saved
      const saved = (prisma.user.create.mock.calls[0][0] as any).data;
      expect(saved.password).not.toBe(PASSWORD);
    });

    it('refuses to register an email that already exists', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'patron@example.com', password: PASSWORD })
        .expect(409);
    });

    it('logs in with the right password and returns a token', async () => {
      const res = await login('patron@example.com').then((r) => r);
      expect(res.status).toBe(200);
      expect(typeof res.body.access_token).toBe('string');
    });

    it('rejects a wrong password with 401', async () => {
      const res = await login('patron@example.com', 'wrong-password');
      expect(res.status).toBe(401);
    });
  });

  describe('books and roles', () => {
    const newBook = {
      title: 'Test Book',
      author: 'A. Author',
      isbn: '9780000000002',
      totalCopies: 2,
      genreId: 1,
    };

    it('lists books publicly, with rating fields', async () => {
      prisma.book.findMany.mockResolvedValue([
        { id: 1, title: 'Dune', genre: { id: 1, name: 'Science Fiction' } },
      ]);
      prisma.book.count.mockResolvedValue(1);

      const res = await request(app.getHttpServer()).get('/books').expect(200);

      expect(res.body.data[0]).toMatchObject({
        id: 1,
        averageRating: null,
        reviewCount: 0,
      });
      expect(res.body.meta.total).toBe(1);
    });

    it('rejects creating a book without a token (401)', async () => {
      await request(app.getHttpServer()).post('/books').send(newBook).expect(401);
    });

    it('rejects creating a book as a patron (403)', async () => {
      await request(app.getHttpServer())
        .post('/books')
        .set(auth(patronToken))
        .send(newBook)
        .expect(403);
      expect(prisma.book.create).not.toHaveBeenCalled();
    });

    it('lets a librarian create a book', async () => {
      prisma.genre.findUnique.mockResolvedValue({ id: 1 });
      prisma.book.create.mockResolvedValue({ id: 9, ...newBook });

      await request(app.getHttpServer())
        .post('/books')
        .set(auth(librarianToken))
        .send(newBook)
        .expect(201);
      expect(prisma.book.create).toHaveBeenCalled();
    });
  });

  describe('reviews', () => {
    it('requires a token to post a review (401)', async () => {
      await request(app.getHttpServer())
        .post('/books/1/reviews')
        .send({ rating: 5 })
        .expect(401);
    });

    it('rejects a rating outside 1 to 5 (400)', async () => {
      await request(app.getHttpServer())
        .post('/books/1/reviews')
        .set(auth(patronToken))
        .send({ rating: 9 })
        .expect(400);
      expect(prisma.review.upsert).not.toHaveBeenCalled();
    });

    it('saves a valid review for the logged-in user', async () => {
      prisma.book.findUnique.mockResolvedValue({ id: 1 });
      prisma.review.upsert.mockResolvedValue({ id: 3, rating: 5 });

      await request(app.getHttpServer())
        .post('/books/1/reviews')
        .set(auth(patronToken))
        .send({ rating: 5, comment: 'Great read' })
        .expect(201);

      expect(prisma.review.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { bookId_userId: { bookId: 1, userId: 7 } },
        }),
      );
    });

    it("stops a patron deleting someone else's review (403)", async () => {
      prisma.review.findUnique.mockResolvedValue({ id: 5, userId: 99 });

      await request(app.getHttpServer())
        .delete('/reviews/5')
        .set(auth(patronToken))
        .expect(403);
      expect(prisma.review.delete).not.toHaveBeenCalled();
    });
  });

  describe('space bookings', () => {
    const slot = {
      spaceId: 1,
      date: '2026-12-20',
      startTime: '2026-12-20T10:00:00.000Z',
      endTime: '2026-12-20T12:00:00.000Z',
    };

    it('requires a token to book a space (401)', async () => {
      await request(app.getHttpServer()).post('/bookings').send(slot).expect(401);
    });

    it('refuses an overlapping booking (409) and does not save it', async () => {
      prisma.booking.findFirst.mockResolvedValue({ id: 1 });

      await request(app.getHttpServer())
        .post('/bookings')
        .set(auth(patronToken))
        .send(slot)
        .expect(409);
      expect(prisma.booking.create).not.toHaveBeenCalled();
    });

    it('creates a booking when the slot is free', async () => {
      prisma.booking.findFirst.mockResolvedValue(null);
      prisma.booking.create.mockResolvedValue({ id: 2 });

      await request(app.getHttpServer())
        .post('/bookings')
        .set(auth(patronToken))
        .send(slot)
        .expect(201);
      expect(prisma.booking.create).toHaveBeenCalled();
    });
  });

  describe('admin routes', () => {
    it('blocks a patron from the borrow request list (403)', async () => {
      await request(app.getHttpServer())
        .get('/admin/borrow-requests')
        .set(auth(patronToken))
        .expect(403);
    });

    it('lets a librarian list borrow requests', async () => {
      prisma.borrowRequest.findMany.mockResolvedValue([]);

      await request(app.getHttpServer())
        .get('/admin/borrow-requests')
        .set(auth(librarianToken))
        .expect(200);
    });

    it('lets a librarian list bookings and blocks a patron', async () => {
      prisma.booking.findMany.mockResolvedValue([]);

      await request(app.getHttpServer())
        .get('/admin/bookings')
        .set(auth(librarianToken))
        .expect(200);
      await request(app.getHttpServer())
        .get('/admin/bookings')
        .set(auth(patronToken))
        .expect(403);
    });
  });
});