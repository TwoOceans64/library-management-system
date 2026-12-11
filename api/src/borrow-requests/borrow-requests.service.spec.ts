import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { NotFoundException } from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import {
  BorrowRequestsService,
  LOAN_PERIOD_DAYS,
} from './borrow-requests.service';

type AnyFn = (...args: any[]) => any;

const DAY = 24 * 60 * 60 * 1000;

describe('BorrowRequestsService.updateStatus', () => {
  let prisma: {
    borrowRequest: { findUnique: jest.Mock<AnyFn>; update: jest.Mock<AnyFn> };
  };
  let service: BorrowRequestsService;

  beforeEach(() => {
    prisma = {
      borrowRequest: { findUnique: jest.fn<AnyFn>(), update: jest.fn<AnyFn>() },
    };
    prisma.borrowRequest.update.mockResolvedValue({});
    service = new BorrowRequestsService(prisma as any);
  });

  const updateArg = () => prisma.borrowRequest.update.mock.calls[0][0] as any;

  it('throws NotFoundException when the request does not exist', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue(null);

    await expect(
      service.updateStatus(1, BorrowStatus.RETURNED),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.borrowRequest.update).not.toHaveBeenCalled();
  });

  it('charges a fine when the book is returned after the due date', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      dueDate: new Date(Date.now() - 3 * DAY),
      fineAmount: 0,
    });

    await service.updateStatus(1, BorrowStatus.RETURNED);

    expect(Number(updateArg().data.fineAmount)).toBeGreaterThan(0);
    expect(updateArg().data.status).toBe(BorrowStatus.RETURNED);
    expect(updateArg().data.returnedAt).toBeInstanceOf(Date);
  });

  it('charges no fine when the book is returned before the due date', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      dueDate: new Date(Date.now() + 3 * DAY),
      fineAmount: 0,
    });

    await service.updateStatus(1, BorrowStatus.RETURNED);

    expect(Number(updateArg().data.fineAmount)).toBe(0);
  });

  it('sets approvedAt and a due date when a request is approved', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      dueDate: null,
      fineAmount: 0,
    });

    await service.updateStatus(1, BorrowStatus.APPROVED);

    const { data } = updateArg();
    expect(data.status).toBe(BorrowStatus.APPROVED);
    expect(data.approvedAt).toBeInstanceOf(Date);
    const expected = Date.now() + LOAN_PERIOD_DAYS * DAY;
    expect(Math.abs(data.dueDate.getTime() - expected)).toBeLessThan(5000);
  });

  it('keeps an existing due date when a request is approved again', async () => {
    const existing = new Date('2026-12-31T00:00:00.000Z');
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      dueDate: existing,
      fineAmount: 0,
    });

    await service.updateStatus(1, BorrowStatus.APPROVED);

    expect(updateArg().data.dueDate).toEqual(existing);
  });

  it('does not set returnedAt, approvedAt or a due date for other status changes', async () => {
    prisma.borrowRequest.findUnique.mockResolvedValue({
      id: 1,
      dueDate: new Date(Date.now() - 3 * DAY),
      fineAmount: 0,
    });

    await service.updateStatus(1, BorrowStatus.REJECTED);

    const { data } = updateArg();
    expect(data.returnedAt).toBeUndefined();
    expect(data.approvedAt).toBeUndefined();
    expect(data.dueDate).toBeUndefined();
    expect(Number(data.fineAmount)).toBe(0);
  });
});