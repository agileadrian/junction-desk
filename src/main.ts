import { newGame, step, setRoute, cancelRoute, aspect, occupied, distant, TRAIN_LENGTH, type Train } from './engine';
import layout from './layout.json';
import timetable from './timetable.json';

const state = newGame(layout.lines.map(l => l.id), timetable.trains);
const clock = (s: number) =>
  `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let signalSelected = false;
const el = (id: string) => document.getElementById(id)!;
const line = (id: string) => layout.lines.find(l => l.id === id)!;

// Draw the junction from the layout file
el('track-P').setAttribute('d',
  layout.lines.map(l => `M310 100L397 ${100 + (l.y - 100) * 0.97}`).join(''));
el('lines').innerHTML = layout.lines.map(l => `
  <path id="track-${l.id}" d="M403 ${l.y}H700" stroke="black" stroke-width="5" fill="none"/>
  <text x="650" y="${l.y > 100 ? l.y + 25 : l.y - 10}">${l.name}</text>
  <rect id="exit-${l.id}" x="403" y="${l.y - 15}" width="297" height="30"
    fill="transparent" cursor="pointer"/>`).join('');
el('routes').innerHTML = layout.lines.map(l =>
  `<button id="route-${l.id}">Route to ${l.name}</button>`).join(' ');

function place(t: Train) {
  const end = t.branch ? line(t.branch).y - 100 : 0;
  const point = (p: number) =>
    [10 + p * 3, 100 + end * Math.min(1, Math.max(0, (p - 100) / 30))];
  const tail = t.pos - TRAIN_LENGTH;
  const bend = (p: number) => Math.min(t.pos, Math.max(tail, p));
  const body = [tail, bend(100), bend(130), t.pos].map(point).join(' ');
  const [x, y] = point(t.pos);
  return `<polyline points="${body}" stroke="blue" stroke-width="12" fill="none"/>
    <text x="${x - 45}" y="${y - 14}">T${t.id} to ${line(t.dest).name}</text>`;
}

function render() {
  if (state.route) signalSelected = false;
  el('trains').innerHTML = state.trains.map(place).join('');
  el('signal').setAttribute('fill', aspect(state));
  el('signal').setAttribute('data-aspect', aspect(state));
  el('signal').setAttribute('stroke', signalSelected ? 'blue' : 'none');
  el('signal').setAttribute('stroke-width', '4');
  el('score').textContent = String(state.score);
  for (const section of ['A', 'P', ...state.lines]) {
    const busy = occupied(state, section);
    el(`track-${section}`).setAttribute('stroke', busy ? 'red' : 'black');
    el(`track-${section}`).setAttribute('data-occupied', String(busy));
  }
  el('clock').textContent = clock(state.time);
  el('delay').textContent = String(state.delay);
  el('last').textContent = state.last;
  el('timetable').innerHTML = timetable.trains
    .map((t, i) => ({ ...t, id: i + 1 }))
    .filter(t => t.id >= state.nextId || state.trains.some(x => x.id === t.id))
    .map(t => `<li>T${t.id} to ${line(t.dest).name}, due ${clock(t.enters + 23)}</li>`)
    .join('') || '<li>Shift complete</li>';
  el('distant').setAttribute('fill', distant(state));
  el('distant').setAttribute('data-aspect', distant(state));
}

const act = (id: string, fn: () => string) =>
  el(id).addEventListener('click', () => { el('message').textContent = fn(); render(); });

function chooseExit(id: string) {
  if (!signalSelected) return 'Click the signal first';
  signalSelected = false;
  return setRoute(state, id);
}

for (const l of layout.lines) {
  act(`route-${l.id}`, () => setRoute(state, l.id));
  act(`exit-${l.id}`, () => chooseExit(l.id));
}
act('signal', () => {
  if (state.route) return 'Refused: a route is already set';
  signalSelected = true;
  return 'Now click a line';
});
act('cancel', () => cancelRoute(state));

setInterval(() => { step(state, 0.1); render(); }, 100);
render();