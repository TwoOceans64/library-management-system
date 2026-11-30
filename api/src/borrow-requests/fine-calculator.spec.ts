import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  it('returns 0 for an on-time return', () => {
    const dueDate = new Date('2026-01-10');
    const returnDate = new Date('2026-01-10');

    expect(calculateFine(dueDate, returnDate, 5)).toBe(0);
  });

  it('returns a fine for a late return', () => {
    const dueDate = new Date('2026-01-10');
    const returnDate = new Date('2026-01-13');

    expect(calculateFine(dueDate, returnDate, 5)).toBe(15);
  });
});