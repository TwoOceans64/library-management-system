import {
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  async create(
    userId: number,
    dto: CreateBookingDto,
  ) {
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        AND: [
          {
            startTime: {
              lt: dto.endTime,
            },
          },
          {
            endTime: {
              gt: dto.startTime,
            },
          },
        ],
      },
    });

    if (conflict) {
      throw new ConflictException(
        'This space is already booked during that time.',
      );
    }

    return this.prisma.booking.create({
      data: {
        userId,
        spaceId: dto.spaceId,
        date: dto.date,
        startTime: dto.startTime,
        endTime: dto.endTime,
      },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: {
        // Only the fields a librarian needs: never the password hash
        user: { select: { id: true, email: true } },
        space: true,
      },
    });
  }
}