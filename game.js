// Rules and song data, no DOM. A classic script so index.html works from a double-click (file://).

// One digit per eighth note, one string per bar. 1=F4 2=G4 3=A4 4=B4 5=C5 6=D5 7=E5 8=F5 9=G5
const INTRO = ['59595959', '26262626', '37373737', '15151515'];
// shortcut: the recording has one extra sixteenth per bar here, add it once half-steps are supported
const MAIN = ['55555555', '54444444', '45555555', '56666666', '65555555', '54444444', '45555555', '56666677'];

const STAGES = [
  { name: 'Intro', bars: [...INTRO, '5'], tip: 'Low, high, low, high! Thumb on the low note, pinky on the high one. Keep that hand shape and slide it.' },
  { name: 'Main tune', bars: [...MAIN, '5'], tip: 'Lots of repeats, then a step to the key next door. Watch for the pillar that changes height!' },
  { name: 'Both together', bars: [...INTRO, ...MAIN, '5'], tip: 'Intro and main tune together. You already know every note!' },
];
const MODES = [
  { name: '👀 Watch', speed: 0.7, auto: true },
  { name: '🧠 Learn', speed: 0.6, waits: true },
  { name: '🐢 Slow', speed: 0.4 },
  { name: '🏃 Faster', speed: 0.7 },
  { name: '⚡ Full speed', speed: 1 },
];
const EIGHTHS_PER_SEC = (160 / 60) * 2; // the song is 160 BPM

function newGame(stage, mode) {
  const g = { notes: [...stage.bars.join('')].map(Number), mode, next: 0, attempt: 1 };
  toCheckpoint(g);
  return g;
}

// Back to the start of the current bar, with about 1.5 s to get ready at any speed.
function toCheckpoint(g) {
  g.next -= g.next % 8;
  g.pos = g.next - Math.ceil(g.mode.speed * 4) * 2;
  g.state = 'play';
}

// How far off (in eighths) a press may be. Never under 160 ms, so full speed stays fair for a kid.
const hitWindow = g => Math.max(0.6, 0.16 * EIGHTHS_PER_SEC * g.mode.speed);

function crash(g) {
  g.state = 'crash';
  g.crashLeft = 0.8;
}

function tick(g, dt) {
  if (g.state === 'crash') {
    g.crashLeft -= dt;
    if (g.crashLeft <= 0) { g.attempt++; toCheckpoint(g); }
    return;
  }
  if (g.state !== 'play') return;
  const step = dt * EIGHTHS_PER_SEC * g.mode.speed;
  if (g.mode.waits) {
    g.pos = Math.min(g.pos + step * Math.max(1, g.next - g.pos), g.next); // hurries if the player is ahead
  } else {
    g.pos += step;
    if (g.mode.auto) while (g.next < g.notes.length && g.pos >= g.next) g.next++;
    else if (g.next < g.notes.length && g.pos - g.next > hitWindow(g)) return crash(g);
  }
  if (g.next === g.notes.length && g.pos >= g.notes.length) g.state = 'win';
}

// key: 1-9, or 0 for a black key (never right in this song). Returns 'hit', 'wrong' or 'free'.
function press(g, key) {
  if (g.state !== 'play' || g.mode.auto || g.next === g.notes.length) return 'free';
  if (!g.mode.waits && Math.abs(g.next - g.pos) > hitWindow(g)) return 'free';
  if (key === g.notes[g.next]) { g.next++; return 'hit'; }
  if (!g.mode.waits) crash(g);
  return 'wrong';
}

if (typeof module !== 'undefined') module.exports = { STAGES, MODES, newGame, tick, press };
