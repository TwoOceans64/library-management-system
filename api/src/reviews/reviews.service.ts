import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  private async ensureBook(bookId: number) {
    const book = await this.prisma.book.findUnique({
      where: { id: bookId },
      select: { id: true },
    });
    if (!book) throw new NotFoundException(`Book ${bookId} not found`);
  }

  async findForBook(bookId: number) {
    await this.ensureBook(bookId);
    const reviews = await this.prisma.review.findMany({
      where: { bookId },
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { email: true } } },
    });
    // Only the part of the email before the @ is exposed
    return reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
      userId: r.userId,
      reviewer: r.user.email.split('@')[0],
    }));
  }

  // One review per user per book: posting again updates the existing review
  async upsert(bookId: number, userId: number, dto: CreateReviewDto) {
    await this.ensureBook(bookId);
    return this.prisma.review.upsert({
      where: { bookId_userId: { bookId, userId } },
      update: { rating: dto.rating, comment: dto.comment ?? null },
      create: { bookId, userId, rating: dto.rating, comment: dto.comment },
    });
  }

  async remove(id: number, user: { id: number; role: Role }) {
    const review = await this.prisma.review.findUnique({ where: { id } });
    if (!review) throw new NotFoundException(`Review ${id} not found`);
    if (review.userId !== user.id && user.role !== Role.LIBRARIAN) {
      throw new ForbiddenException('You can only delete your own reviews');
    }
    return this.prisma.review.delete({ where: { id } });
  }
}
