import { buildCueSheet, buildDuckEvents } from "../src/film/mix";
import { FILM } from "../src/film/audio";
import { CHAPTERS } from "../src/film/director";

const cues = buildCueSheet();
const byBus: Record<string, number> = {};
for (const c of cues) byBus[c.bus] = (byBus[c.bus] ?? 0) + 1;
const kinds: Record<string, number> = {};
for (const c of cues) kinds[c.kind] = (kinds[c.kind] ?? 0) + 1;
console.log("cues", cues.length, byBus, kinds);
console.log("span", cues[0].t.toFixed(2), "->", cues.at(-1)!.t.toFixed(2));
let worst = { t: 0, n: 0 };
for (let t = 0; t < FILM.duration; t += 5) {
  const n = cues.filter((c) => c.t >= t && c.t < t + 40).length;
  if (n > worst.n) worst = { t, n };
}
console.log("worst 40 s window:", worst.n, "cues starting at", worst.t);
console.log("first 40 s (build at play):", cues.filter((c) => c.t >= 0 && c.t < 40).length);
const duck = buildDuckEvents(FILM.duration, CHAPTERS);
console.log("duck events", duck.length, "first", duck[0], "last", duck.at(-1));
console.log("duration", FILM.duration, "chapters", CHAPTERS.length);
