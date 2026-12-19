// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Daily Wisdom: checks the content, the daily choice, saving and the sounds.
// Run: node tests/test_wisdom.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ctx = {}; vm.createContext(ctx);
for (const f of ["wisdom.js", "sounds.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "www", f), "utf8"), ctx, { filename: f });
const W = vm.runInContext("({ QUOTES, VERSES, WORDS, JOKES, QUESTIONS, SONGS, ANIMALS, HOLIDAYS, FOODS, tasteFood, monthDay, nextDayFor, randomDay, meetAnimal, choices, answer, songLink, isSafeLink, KINDS, KIND_IDS, dayNumber, dayName, itemFor, itemText, orderFor, parseFav, newSave, fixSave, visit, toggleFav, isFav, learnWord, statsLines, allTodayText, SK })", ctx);
let fails = 0, checks = 0;
function ok(cond, msg) { checks++; if (!cond) { fails++; console.log("FAIL: " + msg); } }

// Content
for (const k of W.KIND_IDS) ok(W.KINDS[k].list.length >= 366, k + ": at least 366, one for every day of a leap year");
for (const k of W.KIND_IDS) {
  const list = W.KINDS[k].list, seen = new Set();
  list.forEach((e, i) => {
    const key = (k === "word" ? e[0] : e[0]).toLowerCase();
    ok(!seen.has(key), k + " " + i + " is a repeat: " + key); seen.add(key);
    ok(e.every(x => typeof x === "string" && x.trim() === x && x.length > 0), k + " " + i + " has an empty or untrimmed part");
    ok(e.length === ({ word: 5, question: 5, song: 4, animal: 5, holiday: 3, food: 4 }[k] || 2), k + " " + i + " has the wrong number of parts");
    const t = W.itemText(k, i);
    ok(t && t.speech && t.copy && t.head && t.label, k + " " + i + " text");
    ok(!/[<>]/.test(e.join(" ")), k + " " + i + " has < or >");
  });
}
W.VERSES.forEach((v, i) => ok(/^(\d )?[A-Z][a-z]+( of [A-Z][a-z]+)? \d+:\d+(-\d+)?$/.test(v[1]), "verse reference " + i + ": " + v[1]));
W.WORDS.forEach((w, i) => { ok(/^[a-z]+$/.test(w[0]), "word " + i + " letters"); ok(["noun", "verb", "adjective", "adverb"].includes(w[2]), "word " + i + " kind"); ok(/[.!?]$/.test(w[4]), "word " + i + " example ends"); });
W.JOKES.forEach((j, i) => ok(/[?.]$/.test(j[0]) || /\.\.\.$/.test(j[0]), "joke " + i + " setup ends"));
W.QUESTIONS.forEach((q, i) => {
  ok(/\?$/.test(q[0]), "question " + i + " ends with a question mark");
  ok(new Set(q.slice(1, 4).map(x => x.toLowerCase())).size === 3, "question " + i + " has three different choices");
  const c = W.choices(i); ok(c.list.length === 3 && c.list[c.right] === q[1], "question " + i + " right answer in place");
  ok(/[.!?]$/.test(q[4]), "question " + i + " fact ends");
  const t = W.itemText("question", i); ok(t.speech.includes("1. ") && t.speech.includes("3. "), "question " + i + " reads its choices");
});
const spots = [0, 0, 0]; W.QUESTIONS.forEach((q, i) => spots[W.choices(i).right]++);
ok(spots.every(n => n > W.QUESTIONS.length / 5), "right answers are spread over 1, 2 and 3: " + spots);
W.SONGS.forEach((g, i) => { ok(/[.!?]$/.test(g[3]), "song " + i + " fact ends"); ok(W.isSafeLink(W.songLink(i)), "song " + i + " link"); });
W.ANIMALS.forEach((a, i) => { ok(/[.!?]$/.test(a[4]), "animal " + i + " fact ends"); ok(/^(A|An|The) /.test(a[2]) && /\.$/.test(a[2]), "animal " + i + " has a definition"); const at = W.itemText("animal", i); ok(at.def && at.speech.includes(a[2]), "animal " + i + " definition is shown and read"); ok(/^[A-Z]/.test(a[1]), "animal " + i + " group"); });
W.FOODS.forEach((f, i) => { ok(/[.!?]$/.test(f[3]), "food " + i + " fact ends"); ok(/^[A-Z]/.test(f[1]), "food " + i + " kind"); });
ok(W.HOLIDAYS.length === 366, "a silly holiday for every date of a leap year");
W.HOLIDAYS.forEach((h, i) => ok(/^\d\d-\d\d$/.test(h[0]) && /[.!?]$/.test(h[2]), "holiday " + i + " format"));
ok(W.itemText("holiday", W.itemFor("holiday", W.dayNumber(new Date(2027, 0, 25)))).head === "Opposite Day", "Opposite Day is January 25");
ok(W.itemText("holiday", W.itemFor("holiday", W.dayNumber(new Date(2026, 4, 28)))).head === "National Hamburger Day", "Hamburger Day is May 28");
ok(W.itemText("holiday", W.itemFor("holiday", W.dayNumber(new Date(2028, 1, 29)))).head === "Leap Day", "Leap Day is February 29");
for (let y = 2026; y <= 2040; y++) { const a = W.dayNumber(new Date(y, 0, 1)), b = W.dayNumber(new Date(y, 11, 31)); for (let d = a; d <= b; d++) { const i = W.itemFor("holiday", d); if (!(i >= 0 && W.HOLIDAYS[i][0] === W.monthDay(d))) { ok(false, "holiday for " + W.monthDay(d) + " " + y); break; } } }
for (const k of W.KIND_IDS) for (const i of [0, 7, W.KINDS[k].list.length - 1]) ok(W.itemFor(k, W.nextDayFor(k, i, 20800)) === i, k + ": favorite " + i + " can be found");
for (const k of W.KIND_IDS) for (let n = 0; n < 30; n++) { const d = W.randomDay(k, 20800 + n); ok(W.itemFor(k, d) !== W.itemFor(k, 20800 + n), k + ": random gives a different one"); }
ok(!W.isSafeLink("https://example.com/") && !W.isSafeLink("javascript:alert(1)"), "only YouTube searches can be opened");

// The daily choice: same for a date, every item comes up once per round, and neighbors differ.
const t = W.dayNumber(new Date(2026, 11, 18));
ok(W.dayName(t) === "Friday, December 18, 2026", "day name: " + W.dayName(t));
ok(W.dayNumber(new Date(2026, 11, 18, 23, 59)) === t && W.dayNumber(new Date(2026, 11, 19, 0, 1)) === t + 1, "day changes at midnight");
for (const k of W.KIND_IDS.filter(k => k !== "holiday")) {
  const n = W.KINDS[k].list.length, got = new Set();
  for (let d = t; d < t + n; d++) got.add(W.itemFor(k, d));
  ok(got.size === n, k + ": every item comes once in " + n + " days");
  ok(W.itemFor(k, t) === W.itemFor(k, t + n), k + ": repeats after a full round");
  ok(W.itemFor(k, -5) >= 0 && W.itemFor(k, -5) < n, k + ": works for any day");
  let same = 0; for (let d = t; d < t + 60; d++) if (W.itemFor(k, d) === W.itemFor(k, d + 1)) same++;
  ok(same === 0, k + ": two days in a row are different");
}
ok(W.allTodayText(t).length > 100, "hear all of today");
// Every day of a year is different, in any year (2026 to 2040, leap years too), and across New Year.
for (let y = 2026; y <= 2040; y++) {
  const first = W.dayNumber(new Date(y, 0, 1)), last = W.dayNumber(new Date(y, 11, 31));
  for (const k of W.KIND_IDS) { const got = new Set(); for (let d = first; d <= last; d++) got.add(W.itemFor(k, d)); ok(got.size === last - first + 1, k + ": all " + (last - first + 1) + " days of " + y + " are different"); }
}
for (const k of W.KIND_IDS.filter(k => k !== "holiday")) for (let start = t - 400; start < t + 400; start += 37) { const got = new Set(); for (let d = start; d < start + 366; d++) got.add(W.itemFor(k, d)); ok(got.size === 366, k + ": any 366 days in a row are different"); }

// Saving, streaks and favorites
const s = W.newSave();
ok(/^Welcome!/.test(W.visit(s, t)) && s.streak === 1 && s.daysVisited === 1, "first visit");
ok(W.visit(s, t) === "" && s.daysVisited === 1, "same day again");
ok(/2 days in a row/.test(W.visit(s, t + 1)) && s.streak === 2, "next day streak");
W.visit(s, t + 5); ok(s.streak === 1 && s.bestStreak === 2 && s.daysVisited === 3, "missed days restart the streak");
ok(W.toggleFav(s, "joke", 3) === true && W.isFav(s, "joke", 3), "add favorite");
ok(W.toggleFav(s, "joke", 3) === false && !W.isFav(s, "joke", 3), "remove favorite");
W.toggleFav(s, "verse", 0); W.learnWord(s, 4); W.learnWord(s, 4);
ok(s.wordsLearned.length === 1, "a word counts once");
const back = W.fixSave(JSON.parse(JSON.stringify(s)));
ok(back.favorites[0] === "verse:0" && back.streak === 1, "save survives JSON");
const bad = W.fixSave({ favorites: ["verse:0", "verse:0", "nope:1", "joke:99999"], streak: "x", wordsLearned: [1, 1, "a"] });
ok(bad.favorites.length === 1 && bad.streak === 0 && bad.wordsLearned.length === 1, "broken save is repaired");
ok(W.fixSave(null).favorites.length === 0, "missing save");
W.meetAnimal(s, 3); W.meetAnimal(s, 3); ok(s.animalsMet.length === 1, "an animal counts once");
W.tasteFood(s, 2); W.tasteFood(s, 2); ok(s.foodsTasted.length === 1, "a food counts once");
ok(W.statsLines(s).length === 10, "progress lines");
const qi = 5, rc = W.choices(qi).right;
let a = W.answer(s, qi, (rc + 1) % 3); ok(!a.right && a.first && s.questionsAnswered === 1 && s.questionsRight === 0, "wrong answer counted");
a = W.answer(s, qi, rc); ok(a.right && !a.first && s.questionsAnswered === 1 && s.questionsRight === 0, "second try does not count");
a = W.answer(s, 6, W.choices(6).right); ok(a.right && s.questionsRight === 1 && /^Right!/.test(a.text), "right answer counted");
ok(W.fixSave(JSON.parse(JSON.stringify(s))).answered.length === 2, "answers saved");
// Opening a favorite finds the day it comes round
for (const k of W.KIND_IDS.filter(k => k !== "holiday")) { const o = W.orderFor(k), n = o.length, idx = 7, pos = o.indexOf(idx); ok(W.itemFor(k, t + ((pos - (t % n)) % n + n) % n) === idx, k + ": favorite day"); }

// Sounds: 24-bit, 48,000 Hz, stereo
for (const name of W.SK.SOUND_NAMES.concat(["music"])) {
  const b = name === "music" ? W.SK.makeMusic("calm") : W.SK.makeSound(name), wav = W.SK.wavBytes(b), v = new DataView(wav.buffer);
  ok(v.getUint16(22, true) === 2 && v.getUint32(24, true) === 48000 && v.getUint16(34, true) === 24, name + ": 24-bit 48 kHz stereo");
  let peak = 0; for (let i = 0; i < b.l.length; i++) peak = Math.max(peak, Math.abs(b.l[i]), Math.abs(b.r[i]));
  ok(peak > 0.02 && peak <= 0.951, name + ": loud enough and not clipped (" + peak.toFixed(3) + ")");
}
console.log(fails ? fails + " of " + checks + " checks failed" : "All " + checks + " checks passed");
process.exit(fails ? 1 : 0);
