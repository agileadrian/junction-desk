export type Entry = { enters: number; dest: string };
export type Train = { id: number; pos: number; dest: string; branch: string | null; due: number; speed: number };
export type State = {
  lines: string[]; route: string | null; routeUsed: boolean; trains: Train[];
  score: number; nextId: number; sinceSpawn: number;
  time: number; delay: number; last: string; timetable: Entry[] | null;
};

const JOURNEY = 23; // seconds to cross the screen without stopping
const MAX_SPEED = 10;
const POWER = 1.25; // how quickly a train speeds up
const BRAKE = 1.25; // how quickly it slows down
export const TRAIN_LENGTH = 15;

export const newGame = (lines = ['U', 'L'], timetable: Entry[] | null = null): State => ({
  lines, route: null, routeUsed: false, trains: [], score: 0, nextId: 1, sinceSpawn: 8,
  time: 0, delay: 0, last: '', timetable,
});

// Track sections: A = approach, P = points, then one for each line
export function occupied(s: State, section: string): boolean {
  return s.trains.some(t => {
    const tail = t.pos - TRAIN_LENGTH;
    if (section === 'A') return tail < 100;
    if (section === 'P') return t.branch !== null && tail < 130;
    return t.branch === section && t.pos >= 130;
  });
}

export const distant = (s: State): 'green' | 'yellow' =>
  aspect(s) === 'green' ? 'green' : 'yellow';

export const aspect = (s: State): 'green' | 'red' =>
  s.route && !occupied(s, 'P') && !occupied(s, s.route) ? 'green' : 'red';

export function setRoute(s: State, b: string): string {
  if (!s.lines.includes(b)) return 'Refused: no such line';
  if (s.route) return 'Refused: a route is already set';
  if (occupied(s, 'P')) return 'Refused: points are occupied';
  if (occupied(s, b)) return 'Refused: line is occupied';
  s.route = b;
  return 'Route set';
}

export function cancelRoute(s: State): string {
  if (occupied(s, 'A') || occupied(s, 'P')) return 'Refused: route is locked by a train';
  s.route = null;
  return 'Route cancelled';
}

function spawn(s: State): void {
  if (occupied(s, 'A')) return;
  const id = s.nextId;
  let dest = s.lines[(id - 1) % s.lines.length];
  let due = s.time + JOURNEY;
  if (s.timetable) {
    const entry = s.timetable[id - 1];
    if (!entry || s.time < entry.enters) return;
    dest = entry.dest;
    due = entry.enters + JOURNEY;
  } else if (s.sinceSpawn < 8) {
    return;
  }
  s.trains.push({ id, pos: 0, dest, branch: null, due, speed: MAX_SPEED });
  s.nextId++;
  s.sinceSpawn = 0;
}

export function step(s: State, dt: number): void {
  s.time += dt;
    for (const t of s.trains) {
    const held = t.branch === null && aspect(s) !== 'green';
    const limit = held ? Math.sqrt(2 * BRAKE * Math.max(0, 100 - t.pos)) : MAX_SPEED;
    t.speed = Math.min(MAX_SPEED, t.speed + POWER * dt, limit);
    let next = t.pos + t.speed * dt;
    if (t.branch === null && next >= 100) {
      if (aspect(s) === 'green') {
        t.branch = s.route;
        s.routeUsed = true;
      } else {
        next = 100; // stop at the red signal
        t.speed = 0;
      }
    }
    t.pos = next;
  }
  if (s.routeUsed && !occupied(s, 'P')) {
    s.route = null;
    s.routeUsed = false;
  }
  for (const t of s.trains.filter(t => t.pos >= 230)) {
    s.score += t.branch === t.dest ? 1 : -1;
    const seconds = Math.round(s.time - t.due);
    const late = seconds >= 5 ? seconds : 0; // under 5 seconds counts as on time
    s.delay += late;
    s.last = late ? `T${t.id} left ${late}s late` : `T${t.id} left on time`;
  }
  s.trains = s.trains.filter(t => t.pos < 230);

  s.sinceSpawn += dt;
  spawn(s);
}