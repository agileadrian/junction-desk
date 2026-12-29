import { newGame, step, setRoute, cancelRoute, aspect, occupied, type Train } from './engine';
import layout from './layout.json';

const state = newGame(layout.lines.map(l => l.id));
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
  const x = 10 + t.pos * 3;
  const end = t.branch ? line(t.branch).y - 100 : 0;
  const y = 100 + end * Math.min(1, Math.max(0, (t.pos - 100) / 30));
  return `<circle cx="${x}" cy="${y}" r="8" fill="blue"/>
    <text x="${x - 20}" y="${y - 14}">T${t.id} to ${line(t.dest).name}</text>`;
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