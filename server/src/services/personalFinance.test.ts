import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateActualBalance, calculateCoverage, calculateForecastBalance, calculateObligationPeriodTotals, generateOccurrences, obligationDueDate } from './personalFinance.js';

const date = (value: string) => new Date(`${value}T00:00:00.000Z`);
const keys = (values: Date[]) => values.map(value => value.toISOString().slice(0, 10));

test('daily recurrence includes both boundaries', () => {
  assert.deepEqual(keys(generateOccurrences('DAILY', {}, date('2026-11-06'), date('2026-11-08'))), ['2026-11-06', '2026-11-07', '2026-11-08']);
});

test('one-time recurrence uses the original start date, not the forecast window start', () => {
  assert.deepEqual(keys(generateOccurrences('ONCE', {}, date('2026-11-01'), date('2026-11-30'), date('2026-11-06'))), ['2026-11-06']);
  assert.deepEqual(keys(generateOccurrences('ONCE', {}, date('2026-11-07'), date('2026-11-30'), date('2026-11-06'))), []);
});


test('one-time obligation is due on its end date, not the start of its period', () => {
  assert.equal(keys([obligationDueDate('ONCE', date('2026-12-01'), date('2027-01-01'))])[0], '2027-01-01');
  assert.equal(keys([obligationDueDate('ONCE', date('2026-12-01'), null)])[0], '2026-12-01');
  assert.equal(keys([obligationDueDate('MONTHLY', date('2026-12-01'), date('2027-01-01'))])[0], '2026-12-01');
});

test('weekly recurrence supports a two-week interval and selected weekdays', () => {
  assert.deepEqual(
    keys(generateOccurrences('WEEKLY', { weekdays: [1, 5], intervalWeeks: 2 }, date('2026-11-02'), date('2026-11-22'), date('2026-11-02'))),
    ['2026-11-02', '2026-11-06', '2026-11-16', '2026-11-20'],
  );
});

test('weekly recurrence rejects invalid weekday values and intervals', () => {
  assert.throws(() => generateOccurrences('WEEKLY', { weekdays: [7] }, date('2026-11-01'), date('2026-11-30')), /Weekdays/);
  assert.throws(() => generateOccurrences('WEEKLY', { intervalWeeks: 0 }, date('2026-11-01'), date('2026-11-30')), /interval/);
});

test('twice monthly clamps dates to month end and removes duplicates', () => {
  assert.deepEqual(keys(generateOccurrences('TWICE_MONTHLY', { firstDay: 15, secondDay: 31 }, date('2026-02-01'), date('2026-02-28'))), ['2026-02-15', '2026-02-28']);
});

test('twice monthly rejects identical configured days', () => {
  assert.throws(() => generateOccurrences('TWICE_MONTHLY', { firstDay: 10, secondDay: 10 }, date('2026-11-01'), date('2026-11-30')), /different/);
});

test('monthly recurrence clamps a configured date to month end', () => {
  assert.deepEqual(keys(generateOccurrences('MONTHLY', { day: 31 }, date('2026-02-01'), date('2026-04-30'))), ['2026-02-28', '2026-03-31', '2026-04-30']);
});

test('yearly recurrence handles leap day by clamping in non-leap years', () => {
  assert.deepEqual(keys(generateOccurrences('YEARLY', { month: 2, day: 29 }, date('2025-01-01'), date('2028-12-31'))), ['2025-02-28', '2026-02-28', '2027-02-28', '2028-02-29']);
});

test('actual balance excludes planned income and allows a negative opening balance', () => {
  assert.equal(calculateActualBalance(1000, 5000, 2000), 4000);
  assert.equal(calculateActualBalance(-500, 0, 0), -500);
});

test('forecast adds planned income and subtracts unpaid obligations', () => {
  assert.equal(calculateForecastBalance(4000, 5000, 3000), 6000);
});

test('coverage reports shortfall and surplus', () => {
  assert.deepEqual(calculateCoverage(5000, 10000), { covered: false, difference: -5000, shortfall: 5000, surplus: 0 });
  assert.deepEqual(calculateCoverage(12000, 10000), { covered: true, difference: 2000, shortfall: 0, surplus: 2000 });
});

test('monthly obligation totals include only paid and unpaid occurrences due in the selected period', () => {
  assert.deepEqual(calculateObligationPeriodTotals([
    { status: 'PAID', plannedAmount: 1000, actualAmount: 1200 },
    { status: 'UPCOMING', plannedAmount: 2000 },
    { status: 'OVERDUE', plannedAmount: 500 },
    { status: 'PARTIAL', plannedAmount: 1000, actualAmount: 300 },
    { status: 'SKIPPED', plannedAmount: 900 },
  ]), { due: 4500, paid: 1300, unpaid: 3200 });
});

test('monthly obligation totals use planned amount when actual paid amount is absent', () => {
  assert.deepEqual(calculateObligationPeriodTotals([
    { status: 'PAID', plannedAmount: '750.50', actualAmount: null },
  ]), { due: 750.5, paid: 750.5, unpaid: 0 });
});


test('partial obligation payments reduce the unpaid forecast only by the remaining amount', () => {
  assert.deepEqual(calculateObligationPeriodTotals([
    { status: 'PARTIAL', plannedAmount: 100000, actualAmount: 35000 },
  ]), { due: 100000, paid: 35000, unpaid: 65000 });
});
