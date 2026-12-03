/**
 * Conflict detection between time intervals on the same day.
 *
 * Sorting by start time and sweeping with a min-heap keyed on end time gives
 * every overlapping pair in O((n + k) log n) — n events, k conflicts —
 * instead of the naive O(n^2) pair scan. Events that merely touch
 * (`a.endTime === b.startTime`) do not conflict.
 */

export interface TimeInterval {
  id: string;
  startTime: string;
  endTime: string;
}

export type ConflictPair<T extends TimeInterval> = [open: T, next: T];

class MinHeap<T> {
  private readonly items: T[] = [];

  constructor(private readonly compare: (a: T, b: T) => number) {}

  get size(): number {
    return this.items.length;
  }

  peek(): T | undefined {
    return this.items[0];
  }

  /** Live view of every element currently in the heap. */
  values(): T[] {
    return this.items;
  }

  push(value: T): void {
    this.items.push(value);
    let index = this.items.length - 1;
    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (this.compare(this.items[index], this.items[parent]) >= 0) break;
      [this.items[index], this.items[parent]] = [this.items[parent], this.items[index]];
      index = parent;
    }
  }

  pop(): T | undefined {
    if (this.items.length === 0) return undefined;
    const [root] = this.items;
    const last = this.items.pop() as T;
    if (this.items.length === 0) return root;
    this.items[0] = last;
    let index = 0;
    for (;;) {
      const left = index * 2 + 1;
      const right = left + 1;
      let smallest = index;
      if (left < this.items.length && this.compare(this.items[left], this.items[smallest]) < 0) {
        smallest = left;
      }
      if (right < this.items.length && this.compare(this.items[right], this.items[smallest]) < 0) {
        smallest = right;
      }
      if (smallest === index) break;
      [this.items[index], this.items[smallest]] = [this.items[smallest], this.items[index]];
      index = smallest;
    }
    return root;
  }
}

export function findConflicts<T extends TimeInterval>(events: T[]): ConflictPair<T>[] {
  const sorted = [...events].sort(
    (a, b) => a.startTime.localeCompare(b.startTime) || a.endTime.localeCompare(b.endTime),
  );

  const active = new MinHeap<T>((a, b) => a.endTime.localeCompare(b.endTime));
  const pairs: ConflictPair<T>[] = [];

  for (const next of sorted) {
    while (active.size > 0 && (active.peek() as T).endTime <= next.startTime) {
      active.pop();
    }
    // Everything left in the heap ends after `next` starts, so every open
    // interval overlaps it (all share the same day).
    for (const open of active.values()) {
      pairs.push([open, next]);
    }
    active.push(next);
  }

  return pairs;
}

export function conflictingIds<T extends TimeInterval>(pairs: ConflictPair<T>[]): Set<string> {
  const ids = new Set<string>();
  for (const [a, b] of pairs) {
    ids.add(a.id);
    ids.add(b.id);
  }
  return ids;
}
