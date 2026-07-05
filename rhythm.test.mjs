import { test } from "node:test";
import assert from "node:assert/strict";
import { ema, clamp, layerGain, kickHit, hatHit, clapHit, shakerHit, shouldFill } from "./rhythm.mjs";

test("ema move em direção ao alvo", () => {
  assert.equal(ema(0, 1, 0.5), 0.5);
  assert.equal(ema(0, 0, 0.1), 0);
});

test("clamp limita aos extremos", () => {
  assert.equal(clamp(2, 0, 1), 1);
  assert.equal(clamp(-1, 0, 1), 0);
  assert.equal(clamp(0.5, 0, 1), 0.5);
});

test("layerGain: abaixo do início = 0", () => {
  assert.equal(layerGain(0.1, 0.2, 0.8), 0);
});
test("layerGain: acima do fim = 1", () => {
  assert.equal(layerGain(0.9, 0.2, 0.8), 1);
});
test("layerGain: meio = interpolação linear", () => {
  assert.ok(Math.abs(layerGain(0.5, 0.2, 0.8) - 0.5) < 1e-10);
});

test("kick toca nos tempos 0,4,8,12", () => {
  for (const s of [0, 4, 8, 12]) assert.ok(kickHit(s, 0.5), `step ${s}`);
});
test("kick não toca entre tempos em energia baixa", () => {
  assert.equal(kickHit(1, 0.2), null);
  assert.equal(kickHit(10, 0.2), null);
});
test("kick 'and' (step 10) só em energia alta", () => {
  assert.equal(kickHit(10, 0.5), null);
  assert.ok(kickHit(10, 0.7));
});
test("velocidade do kick sobe com energia", () => {
  assert.ok(kickHit(0, 1.0).velocity > kickHit(0, 0.0).velocity);
});

test("hat toca nas 8 as (step par) mesmo parado", () => {
  assert.ok(hatHit(0, 0));
  assert.ok(hatHit(2, 0));
});
test("hat 16 a (step ímpar) só em energia > 0.5", () => {
  assert.equal(hatHit(1, 0.3), null);
  assert.ok(hatHit(1, 0.7));
});
test("volume do hat sobe com energia", () => {
  assert.ok(hatHit(0, 0.8).velocity > hatHit(0, 0.0).velocity);
});

test("clap no backbeat 4 e 12 quando há energia", () => {
  assert.ok(clapHit(4, 0.5));
  assert.ok(clapHit(12, 0.5));
});
test("clap silencioso parado e fora do backbeat", () => {
  assert.equal(clapHit(4, 0.0), null);
  assert.equal(clapHit(0, 0.9), null);
});

test("shaker só entra em energia alta e em step ímpar", () => {
  assert.equal(shakerHit(1, 0.3), null);
  assert.ok(shakerHit(1, 0.9));
  assert.equal(shakerHit(0, 0.9), null);
});

const base = { stepsPerBar: 16, margin: 0.12, refractoryBars: 1 };

test("fill dispara no fim do compasso, com pico, fora do refratário", () => {
  assert.equal(shouldFill({ ...base, energyFast: 0.9, energySlow: 0.5, step: 15, lastFillStep: -99 }), true);
});
test("fill não dispara sem pico", () => {
  assert.equal(shouldFill({ ...base, energyFast: 0.55, energySlow: 0.5, step: 15, lastFillStep: -99 }), false);
});
test("fill não dispara fora do fim do compasso", () => {
  assert.equal(shouldFill({ ...base, energyFast: 0.9, energySlow: 0.5, step: 8, lastFillStep: -99 }), false);
});
test("fill respeita o refratário", () => {
  assert.equal(shouldFill({ ...base, energyFast: 0.9, energySlow: 0.5, step: 15, lastFillStep: 14 }), false);
});
