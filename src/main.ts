import { newGame, step, setRoute, cancelRoute, aspect, occupied, Train } from './engine';

const state = newGame();
let signalSelected = false;
const el = (id: string) => document.getElementById(id)!;

function place(t: Train) {
  const x = 10 + t.pos * 3;
  const end = t.branch === 'U' ? -40 : t.branch === 'L' ? 40 : 0;
  const y = 100 + end * Math.min(1, Math.max(0, (t.pos - 100) / 30));
  const name = t.dest === 'U' ? 'Upper' : 'Lower';
  return `<circle cx="${x}" cy="${y}" r="8" fill="blue"/>
    <text x="${x - 20}" y="${y - 14}">T${t.id} to ${name}</text>`;
}

function render() {
  for (const section of ['A', 'P', 'U', 'L'] as const) {
    const busy = occupied(state, section);
    el(`track-${section}`).setAttribute('stroke', busy ? 'red' : 'black');
    el(`track-${section}`).setAttribute('data-occupied', String(busy));
  }
  
  el('trains').innerHTML = state.trains.map(place).join('');
  el('signal').setAttribute('fill', aspect(state));
  el('signal').setAttribute('data-aspect', aspect(state));
  el('score').textContent = String(state.score);
    
  if (state.route) signalSelected = false;
  el('signal').setAttribute('stroke', signalSelected ? 'blue' : 'none');
  el('signal').setAttribute('stroke-width', '4');
}

const act = (id: string, fn: () => string) =>
  el(id).addEventListener('click', () => { el('message').textContent = fn(); render(); });

act('upper', () => setRoute(state, 'U'));
act('lower', () => setRoute(state, 'L'));
act('cancel', () => cancelRoute(state));

function chooseExit(line: 'U' | 'L') {
  if (!signalSelected) return 'Click the signal first';
  signalSelected = false;
  return setRoute(state, line);
}

act('signal', () => {
  if (state.route) return 'Refused: a route is already set';
  signalSelected = true;
  return 'Now click the Upper or Lower line';
});
act('exit-U', () => chooseExit('U'));
act('exit-L', () => chooseExit('L'));

setInterval(() => { step(state, 0.1); render(); }, 100);
render();