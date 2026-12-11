import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { BorrowStatus } from '@prisma/client';
import { calculateFine } from './fine-calculator';

// How long a borrowed book can be kept, and the fine charged per late day
export const LOAN_PERIOD_DAYS = 14;
const FINE_PER_DAY = 5;
const DAY_MS = 24 * 60 * 60 * 1000;

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  create(userId: number, dto: CreateBorrowRequestDto) {
    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: dto.bookId,
      },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        // Only the fields a librarian needs: never the password hash
        user: { select: { id: true, email: true } },
        book: true,
      },
    });
  }

  async updateStatus(id: number, status: BorrowStatus) {
    const request = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException('Borrow request not found');
    }

    const now = new Date();
    let fineAmount = request.fineAmount;

    if (status === BorrowStatus.RETURNED && request.dueDate) {
      fineAmount = calculateFine(request.dueDate, now, FINE_PER_DAY);
    }

    // Approving a request starts the loan: record when, and set the due date
    // (an existing due date is kept)
    const approving = status === BorrowStatus.APPROVED;
    const dueDate = approving
      ? (request.dueDate ?? new Date(now.getTime() + LOAN_PERIOD_DAYS * DAY_MS))
      : undefined;

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status,
        approvedAt: approving ? now : undefined,
        dueDate,
        returnedAt: status === BorrowStatus.RETURNED ? now : undefined,
        fineAmount,
      },
    });
  }
}