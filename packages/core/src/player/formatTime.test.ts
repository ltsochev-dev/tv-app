import { expect, it } from 'vitest';
import { formatTime } from './formatTime';

it('formats playback times', () => {
  expect(formatTime(0)).toBe('0:00');
  expect(formatTime(65.9)).toBe('1:05');
  expect(formatTime(3665)).toBe('1:01:05');
  expect(formatTime(NaN)).toBe('0:00');
});
