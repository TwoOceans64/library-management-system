import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { BorrowStatus } from '@prisma/client';
import { calculateFine } from './fine-calculator';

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

    let fineAmount = request.fineAmount;

    if (
      status === BorrowStatus.RETURNED &&
      request.dueDate
    ) {
      fineAmount = calculateFine(
        request.dueDate,
        new Date(),
        5,
      );
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: {
        status,
        returnedAt:
          status === BorrowStatus.RETURNED
            ? new Date()
            : undefined,
        fineAmount,
      },
    });
  }
}