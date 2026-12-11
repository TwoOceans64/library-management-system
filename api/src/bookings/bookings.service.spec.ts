import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { ConflictException } from '@nestjs/common';
import { BookingsService } from './bookings.service';

type AnyFn = (...args: any[]) => any;

describe('BookingsService.create', () => {
  let prisma: { booking: { findFirst: jest.Mock<AnyFn>; create: jest.Mock<AnyFn> } };
  let service: BookingsService;

  const dto = {
    spaceId: 2,
    date: '2026-12-15',
    startTime: '10:00',
    endTime: '12:00',
  } as any;

  beforeEach(() => {
    prisma = {
      booking: {
        findFirst: jest.fn<AnyFn>(),
        create: jest.fn<AnyFn>(),
      },
    };
    service = new BookingsService(prisma as any);
  });

  it('throws ConflictException and does not create when the slot overlaps', async () => {
    prisma.booking.findFirst.mockResolvedValue({ id: 99 });

    await expect(service.create(1, dto)).rejects.toBeInstanceOf(ConflictException);
    expect(prisma.booking.create).not.toHaveBeenCalled();
  });

  it('creates the booking when no overlapping booking exists', async () => {
    prisma.booking.findFirst.mockResolvedValue(null);
    prisma.booking.create.mockResolvedValue({ id: 5 });

    const result = await service.create(1, dto);

    expect(result).toEqual({ id: 5 });
    expect(prisma.booking.create).toHaveBeenCalledWith({
      data: {
        userId: 1,
        spaceId: 2,
        date: '2026-12-15',
        startTime: '10:00',
        endTime: '12:00',
      },
    });
  });

  it('checks for overlap on the same space using start < existing end and end > existing start', async () => {
    prisma.booking.findFirst.mockResolvedValue(null);
    prisma.booking.create.mockResolvedValue({ id: 5 });

    await service.create(1, dto);

    expect(prisma.booking.findFirst).toHaveBeenCalledWith({
      where: {
        spaceId: 2,
        AND: [{ startTime: { lt: '12:00' } }, { endTime: { gt: '10:00' } }],
      },
    });
  });
});