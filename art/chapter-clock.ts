import type { RoomKey } from '../src/campaign';
import { chapterHour } from '../src/time-of-day';

export function clockHands(room: RoomKey) {
  const hour = chapterHour(room);
  return { short: ((hour % 12) * Math.PI) / 6, long: (hour % 1) * Math.PI * 2 };
}
