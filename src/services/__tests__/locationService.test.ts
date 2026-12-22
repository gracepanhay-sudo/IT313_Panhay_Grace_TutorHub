
import {
  calculateDistance,
  isWithinCheckInRange,
} from '../locationService';

describe('calculateDistance', () => {
  test('returns zero for the same location', () => {
    expect(calculateDistance(10, 10, 10, 10)).toBe(0);
  });

  test('calculates distance between two nearby locations', () => {
    const distance = calculateDistance(0, 0, 0, 0.001);

    expect(distance).toBeCloseTo(111.2, 0);
  });

  test('returns the same distance in reverse order', () => {
    const first = calculateDistance(10, 10, 10.001, 10.001);
    const second = calculateDistance(10.001, 10.001, 10, 10);

    expect(first).toBeCloseTo(second, 5);
  });

  test('detects distances greater than 200 meters', () => {
    const distance = calculateDistance(0, 0, 0, 0.003);

    expect(distance).toBeGreaterThan(200);
  });
});

describe('isWithinCheckInRange', () => {
  test('allows a distance of zero meters', () => {
    expect(isWithinCheckInRange(0)).toBe(true);
  });

  test('allows a distance below 200 meters', () => {
    expect(isWithinCheckInRange(150)).toBe(true);
  });

  test('allows exactly 200 meters', () => {
    expect(isWithinCheckInRange(200)).toBe(true);
  });

  test('rejects distances greater than 200 meters', () => {
    expect(isWithinCheckInRange(201)).toBe(false);
  });
});
