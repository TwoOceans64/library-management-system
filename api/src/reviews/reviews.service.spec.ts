import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { ReviewsService } from './reviews.service';

type AnyFn = (...args: any[]) => any;

describe('ReviewsService', () => {
  let prisma: {
    book: { findUnique: jest.Mock<AnyFn> };
    review: {
      findMany: jest.Mock<AnyFn>;
      findUnique: jest.Mock<AnyFn>;
      upsert: jest.Mock<AnyFn>;
      delete: jest.Mock<AnyFn>;
    };
  };
  let service: ReviewsService;

  beforeEach(() => {
    prisma = {
      book: { findUnique: jest.fn<AnyFn>() },
      review: {
        findMany: jest.fn<AnyFn>(),
        findUnique: jest.fn<AnyFn>(),
        upsert: jest.fn<AnyFn>(),
        delete: jest.fn<AnyFn>(),
      },
    };
    service = new ReviewsService(prisma as any);
  });

  describe('upsert', () => {
    it('throws NotFoundException when the book does not exist', async () => {
      prisma.book.findUnique.mockResolvedValue(null);

      await expect(service.upsert(1, 7, { rating: 5 })).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prisma.review.upsert).not.toHaveBeenCalled();
    });

    it('upserts on the bookId_userId key so each user keeps one review per book', async () => {
      prisma.book.findUnique.mockResolvedValue({ id: 1 });
      prisma.review.upsert.mockResolvedValue({ id: 3 });

      await service.upsert(1, 7, { rating: 4, comment: 'Great' });

      expect(prisma.review.upsert).toHaveBeenCalledWith({
        where: { bookId_userId: { bookId: 1, userId: 7 } },
        update: { rating: 4, comment: 'Great' },
        create: { bookId: 1, userId: 7, rating: 4, comment: 'Great' },
      });
    });

    it('clears the comment on update when none is sent', async () => {
      prisma.book.findUnique.mockResolvedValue({ id: 1 });
      prisma.review.upsert.mockResolvedValue({ id: 3 });

      await service.upsert(1, 7, { rating: 2 });

      const arg = prisma.review.upsert.mock.calls[0][0] as any;
      expect(arg.update.comment).toBeNull();
    });
  });

  describe('findForBook', () => {
    it('only exposes the part of the email before the @', async () => {
      prisma.book.findUnique.mockResolvedValue({ id: 1 });
      prisma.review.findMany.mockResolvedValue([
        {
          id: 1,
          rating: 5,
          comment: null,
          createdAt: new Date('2026-12-01'),
          userId: 7,
          user: { email: 'patron@example.com' },
        },
      ]);

      const result = await service.findForBook(1);

      expect(result[0].reviewer).toBe('patron');
      expect(JSON.stringify(result)).not.toContain('@example.com');
    });
  });

  describe('remove', () => {
    const review = { id: 10, userId: 7 };

    it('throws NotFoundException when the review does not exist', async () => {
      prisma.review.findUnique.mockResolvedValue(null);

      await expect(
        service.remove(10, { id: 7, role: Role.PATRON }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('lets the author delete their own review', async () => {
      prisma.review.findUnique.mockResolvedValue(review);
      prisma.review.delete.mockResolvedValue(review);

      await service.remove(10, { id: 7, role: Role.PATRON });

      expect(prisma.review.delete).toHaveBeenCalledWith({ where: { id: 10 } });
    });

    it('blocks a different patron from deleting it', async () => {
      prisma.review.findUnique.mockResolvedValue(review);

      await expect(
        service.remove(10, { id: 8, role: Role.PATRON }),
      ).rejects.toBeInstanceOf(ForbiddenException);
      expect(prisma.review.delete).not.toHaveBeenCalled();
    });

    it('lets a librarian delete anyone’s review', async () => {
      prisma.review.findUnique.mockResolvedValue(review);
      prisma.review.delete.mockResolvedValue(review);

      await service.remove(10, { id: 1, role: Role.LIBRARIAN });

      expect(prisma.review.delete).toHaveBeenCalled();
    });
  });
});