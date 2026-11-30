export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number,
): number {
  const msPerDay = 1000 * 60 * 60 * 24;

  const daysLate = Math.floor(
    (returnDate.getTime() - dueDate.getTime()) / msPerDay,
  );

  if (daysLate <= 0) {
    return 0;
  }

  return daysLate * ratePerDay;
}