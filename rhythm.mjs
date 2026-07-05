// rhythm.mjs — lógica de decisão rítmica PURA (sem Tone, sem DOM).
// Testável com `node --test`.

export const ema = (prev, next, alpha) => prev + (next - prev) * alpha;

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

// Mapeia energia e∈[0,1] para ganho 0..1 dentro da janela [eStart, eFull].
export function layerGain(e, eStart, eFull) {
  if (e <= eStart) return 0;
  if (e >= eFull) return 1;
  return (e - eStart) / (eFull - eStart);
}

// Kick: four-on-the-floor (0,4,8,12) + "and" extra (step 10) em energia alta.
export function kickHit(step, e) {
  const s = step % 16;
  if (s % 4 === 0) return { velocity: 0.6 + e * 0.4 };
  if (e > 0.6 && s === 10) return { velocity: 0.4 + e * 0.3 };
  return null;
}

// Hats: 8 as sempre (baixo parado), abrindo p/ 16 as e mais volume com energia.
export function hatHit(step, e) {
  const s = step % 16;
  const gain = layerGain(e, 0.0, 0.8);
  if (s % 2 === 0) {
    const accent = s % 4 === 0 ? 1 : 0.7;
    return { velocity: (0.25 + 0.6 * gain) * accent, open: false };
  }
  if (e > 0.5) return { velocity: 0.3 * gain, open: e > 0.8 };
  return null;
}

// Clap/snare: backbeat (4,12), ganho proporcional à energia.
export function clapHit(step, e) {
  const s = step % 16;
  if ((s === 4 || s === 12) && e > 0.05) return { velocity: clamp(e, 0, 1) };
  return null;
}

// Shaker: camada de topo, só em energia alta, nos steps ímpares.
export function shakerHit(step, e) {
  const s = step % 16;
  const gain = layerGain(e, 0.55, 1.0);
  if (gain > 0 && s % 2 === 1) return { velocity: 0.4 * gain };
  return null;
}

// Decide se um fill deve disparar (no fim do compasso, em pico de energia,
// respeitando um refratário em compassos).
export function shouldFill({ energyFast, energySlow, step, lastFillStep, stepsPerBar, margin, refractoryBars }) {
  const atBarEnd = step % stepsPerBar === stepsPerBar - 1;
  const peak = energyFast - energySlow > margin;
  const cooled = step - lastFillStep >= refractoryBars * stepsPerBar;
  return atBarEnd && peak && cooled;
}
