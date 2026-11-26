const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const context = {
  window: {},
  console,
  Date,
  Math,
  RangeError
};

vm.createContext(context);

vm.runInContext(
  fs.readFileSync("js/scheduler.js", "utf8"),
  context
);

vm.runInContext(
  fs.readFileSync("js/csv.js", "utf8"),
  context
);

const schedule =
  context.window.RecallScheduler.schedule;

const initial = {
  repetitions: 0,
  interval: 0,
  easeFactor: 2.5
};

// SM-2 tests

assert.equal(
  schedule(initial, 5, Date.UTC(2026, 0, 1)).interval,
  1
);

assert.equal(
  schedule(
    {...initial, repetitions: 1, interval: 1},
    4,
    Date.UTC(2026, 0, 1)
  ).interval,
  6
);

assert.equal(
  schedule(
    {...initial, repetitions: 2, interval: 6},
    4,
    Date.UTC(2026, 0, 1)
  ).interval,
  15
);

assert.equal(
  schedule(initial, 1).repetitions,
  0
);

assert.throws(
  () => schedule(initial, 6),
  RangeError
);

// CSV tests

const csv =
  'deck,question,answer\n' +
  '"Web, Basics","What is HTML?","Markup language"';

const result =
  context.window.RecallCSV.parseCSV(csv);

assert.equal(result.cards.length, 1);

assert.equal(
  result.cards[0].deck,
  "Web, Basics"
);

assert.throws(
  () => context.window.RecallCSV.parseCSV(
    "question,answer\nQ,A"
  ),
  /Missing required column/
);

assert.throws(
  () => context.window.RecallCSV.parseCSV(
    'deck,question,answer\n"unclosed,Q,A'
  ),
  /unclosed quotation/
);

const escaped =
  context.window.RecallCSV.escapeCSV('a,"b"');

assert.equal(escaped, '"a,""b"""');

console.log("All RecallRocket unit tests passed.");