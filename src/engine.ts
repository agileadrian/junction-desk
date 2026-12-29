export type Train = { id: number; pos: number; dest: string; branch: string | null };
export type State = {
  lines: string[]; route: string | null; routeUsed: boolean; trains: Train[];
  score: number; nextId: number; sinceSpawn: number;
};

export const newGame = (lines = ['U', 'L']): State => ({
  lines, route: null, routeUsed: false, trains: [], score: 0, nextId: 1, sinceSpawn: 8,
});

// Track sections: A = approach, P = points, U/L = upper and lower lines
export function occupied(s: State, section: string): boolean {
  return s.trains.some(t => {
    if (section === 'A') return t.branch === null;
    if (section === 'P') return t.branch !== null && t.pos < 130;
    return t.branch === section && t.pos >= 130;
  });
}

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

export function step(s: State, dt: number): void {
  for (const t of s.trains) {
    const next = t.pos + 10 * dt;
    if (t.branch === null && next >= 100) {
      if (aspect(s) === 'green') {
        t.branch = s.route;
        t.pos = next;
        s.routeUsed = true;
      } else {
        t.pos = 100; // wait at the red signal
      }
    } else {
      t.pos = next;
    }
  }
  if (s.routeUsed && !occupied(s, 'P')) {
    s.route = null;
    s.routeUsed = false;
  }
  for (const t of s.trains.filter(t => t.pos >= 230)) {
    s.score += t.branch === t.dest ? 1 : -1;
  }
  s.trains = s.trains.filter(t => t.pos < 230);

  s.sinceSpawn += dt;
  if (s.sinceSpawn >= 8 && !occupied(s, 'A')) {
    const id = s.nextId++;
    s.trains.push({ id, pos: 0, dest: s.lines[(id - 1) % s.lines.length], branch: null });
    s.sinceSpawn = 0;
  }
}