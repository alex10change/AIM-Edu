/* Run: node tests/test-scoring.js */
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const root = path.join(__dirname, "..");
const src = [
  fs.readFileSync(path.join(root, "data/questions.js"), "utf8"),
  fs.readFileSync(path.join(root, "js/app.js"), "utf8"),
  "; module.exports = { AIM_QUESTIONS, AIM_NODES, AIM_ERRORS, aimCompute, aimCode };"
].join("\n");

const m = new module.constructor();
m._compile(src, "bundle.js");
const { AIM_QUESTIONS: Q, AIM_NODES: N, AIM_ERRORS: E, aimCompute, aimCode } = m.exports;

assert.strictEqual(Q.length, 20, "20 questions");
assert.strictEqual(N.length, 8, "8 nodes");

const counts = {};
Q.forEach(q => { counts[q.node] = (counts[q.node] || 0) + 1; });
Object.keys(counts).forEach(k => assert.ok(counts[k] >= 2, k + " has >=2 items"));

Q.forEach(q => {
  assert.strictEqual(q.options.map(o => o.k).join(""), "ABCD", "option keys " + q.id);
  const correct = q.options.find(o => o.k === q.answer);
  assert.ok(correct, "answer exists " + q.id);
  assert.ok(!correct.e, "correct option has no error code " + q.id);
  q.options.forEach(o => {
    if (o.k !== q.answer) {
      assert.ok(o.e && E[o.e], "wrong option has known error code " + q.id + o.k);
    }
  });
});

const all = {};
Q.forEach(q => { all[q.id] = q.answer; });
let r = aimCompute(all);
assert.strictEqual(r.correct, 20);
assert.strictEqual(r.firstWeak, null);
assert.ok(/^AIM-[0-9A-Z]{4}$/.test(aimCode(r)));

r = aimCompute({});
assert.strictEqual(r.correct, 0);
assert.strictEqual(r.firstWeak.node.id, "N1");

const w = { ...all };
w.q4 = "A"; // E04 base error
w.q5 = "A"; // E05
r = aimCompute(w);
assert.strictEqual(r.correct, 18);
assert.strictEqual(r.firstWeak.node.id, "N2");
assert.ok(r.topErrors.some(e => e.code === "E04"));

// Every node can be the first weak node if all earlier are solid and it is 0.
N.forEach((node, i) => {
  const a = { ...all };
  Q.filter(q => q.node === node.id).forEach(q => { a[q.id] = q.options.find(o => o.k !== q.answer).k; });
  const rr = aimCompute(a);
  assert.strictEqual(rr.firstWeak.node.id, node.id, "first weak " + node.id);
});

console.log("OK", { questions: Q.length, nodes: N.length, counts, answers: Q.reduce((d, q) => (d[q.answer] = (d[q.answer] || 0) + 1, d), {}) });
