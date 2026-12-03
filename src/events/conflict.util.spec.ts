import { findConflicts, TimeInterval } from './conflict.util';

const span = (id: string, startTime: string, endTime: string): TimeInterval => ({
  id,
  startTime,
  endTime,
});

describe('findConflicts', () => {
  it('returns nothing when every interval is disjoint', () => {
    const events = [span('a', '09:00', '10:00'), span('b', '10:00', '11:00'), span('c', '11:00', '12:00')];
    expect(findConflicts(events)).toEqual([]);
  });

  it('treats back-to-back events as non-conflicting', () => {
    expect(findConflicts([span('a', '09:00', '10:00'), span('b', '10:00', '10:30')])).toEqual([]);
  });

  it('detects a simple overlap', () => {
    const [pair] = findConflicts([span('a', '09:00', '10:30'), span('b', '10:00', '11:00')]);
    expect([pair[0].id, pair[1].id]).toEqual(['a', 'b']);
  });

  it('detects containment as a conflict', () => {
    const pairs = findConflicts([span('outer', '09:00', '12:00'), span('inner', '10:00', '10:30')]);
    expect(pairs).toHaveLength(1);
    expect(pairs[0][0].id).toBe('outer');
  });

  it('emits every pair in a three-way overlap', () => {
    const pairs = findConflicts([
      span('a', '09:00', '11:00'),
      span('b', '09:30', '10:30'),
      span('c', '10:00', '12:00'),
    ]);
    expect(pairs).toHaveLength(3);
  });

  it('ignores order of input', () => {
    const shuffled = [span('b', '10:00', '11:00'), span('a', '09:00', '10:30')];
    const pairs = findConflicts(shuffled);
    expect(pairs).toHaveLength(1);
    expect(pairs[0][0].id).toBe('a');
  });

  it('closes an interval before opening the next window', () => {
    const pairs = findConflicts([
      span('morning', '08:00', '09:00'),
      span('later', '09:00', '10:00'),
      span('also-later', '09:30', '11:00'),
    ]);
    expect(pairs).toHaveLength(1);
    expect([pairs[0][0].id, pairs[0][1].id]).toEqual(['later', 'also-later']);
  });

  it('scales to many events without pair explosion', () => {
    const events: TimeInterval[] = [];
    for (let hour = 0; hour < 24; hour += 1) {
      for (let minute = 0; minute < 60; minute += 30) {
        const start = `${String(hour).padStart(2, '0')}:${minute === 0 ? '00' : '30'}`;
        const endMinute = minute + 30;
        const end =
          endMinute === 60
            ? `${String(hour + 1).padStart(2, '0')}:00`
            : `${String(hour).padStart(2, '0')}:30`;
        events.push(span(`${hour}-${minute}`, start, end));
      }
    }
    expect(findConflicts(events)).toEqual([]);
  });
});
