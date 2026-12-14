// node game.test.js
const assert = require('node:assert');
const { STAGES, MODES, newGame, tick, press } = require('./game.js');
const [WATCH, LEARN, SLOW, , FULL] = MODES;
const run = (g, secs, each = () => {}) => { for (let t = 0; t < secs && g.state !== 'win'; t += 1 / 60) { tick(g, 1 / 60); each(); } };

for (const stage of STAGES) {
  assert(stage.bars.slice(0, -1).every(b => /^[1-9]{8}$/.test(b)), 'checkpoints need 8 notes per bar');
  for (const mode of MODES) {
    const g = newGame(stage, mode);
    run(g, 120, () => { if (g.pos >= g.next) press(g, g.notes[g.next]); });
    assert.equal(g.state, 'win', `${stage.name} / ${mode.name} can be finished`);
    assert.equal(g.attempt, 1);
  }
}

// Learn waits forever, forgives wrong keys, moves on the right one
let g = newGame(STAGES[0], LEARN);
run(g, 60);
assert.equal(g.pos, 0);
assert.equal(press(g, 1), 'wrong');
assert.equal(g.state, 'play');
assert.equal(press(g, 5), 'hit');
run(g, 5);
assert.equal(g.pos, 1);

// Timed: a missed note crashes, then restarts at the current bar, not the beginning
g = newGame(STAGES[0], SLOW);
run(g, 60, () => { if (g.next < 11 && g.pos >= g.next) press(g, g.notes[g.next]); if (g.attempt === 2) g.state = 'win'; });
assert.equal(g.attempt, 2);
assert.equal(g.next, 8);

// Timed: wrong key on the beat crashes, noodling during the count-in does not
g = newGame(STAGES[0], FULL);
assert.equal(press(g, 1), 'free');
while (g.pos < 0) tick(g, 1 / 60);
assert.equal(press(g, 0), 'wrong');
assert.equal(g.state, 'crash');

// Watch ignores the player
g = newGame(STAGES[0], WATCH);
run(g, 1.5);
assert.equal(press(g, 1), 'free');
console.log('ok');
