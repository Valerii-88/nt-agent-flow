import test from "node:test";
import assert from "node:assert/strict";
import { scenario, snapshot } from "./src/model.ts";
for (const retry of [false, true])
  test("cycle with retry=" + retry, () => {
    const events = scenario(retry);
    assert.equal(events.length, retry ? 20 : 18);
    const last = snapshot(events, events.length - 1);
    assert.equal(last.files.size, 11);
    assert.deepEqual([...last.results.keys()], ["G1", "G2", "G3", "G1+", "G4"]);
    assert.ok([...last.results.values()].every((e) => !e.fail));
    assert.equal(last.files.get("05_final_report.json").body.verified, true);
    for (const p of ["debug", "p1", "p2"]) {
      const plan = last.files.get("03_plan_" + p + ".json").body;
      assert.equal(plan.requests / plan.duration, plan.tps);
      assert.equal(
        last.files.get("04_jenkins_" + p + ".json").body.params.tps,
        plan.tps,
      );
    }
    assert.equal(snapshot(events, 0).files.size, 0);
  });
test("rewind to rejected build restores original parameters", () => {
  const events = scenario(true);
  const i = events.findIndex((e) => e.fail);
  for (const [step, tps] of [
    [i + 2, 198],
    [i, 200],
  ]) {
    const s = snapshot(events, step);
    assert.equal(s.files.get("04_jenkins_p1.json").body.params.tps, tps);
    assert.equal(!!s.results.get("G3").fail, step === i);
    assert.ok(!s.files.has("05_final_report.json"));
  }
});
