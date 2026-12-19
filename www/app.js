// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Daily Wisdom for phones (Android), Windows and web browsers (iPhone too).
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
// The quotes, verses, words, jokes and sounds are the same files the Linux app uses.
"use strict";
const NAME = "Sona Daily Wisdom";
const $ = id => document.getElementById(id);
const native = window.AppNative || null;
const KEY = "sonadailywisdom";
function load() { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.users) return v; } catch (e) { /* none yet */ } return { last: null, users: {} }; }
const P = load();
function persist() { if (!user) return; try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { say("Could not save. The storage for this app may be full.", true); } }
const DEFAULTS = { speech: true, autoRead: true, punchPause: false, rate: 1, sounds: true, effectsVolume: 80, music: false, musicVolume: 25, big: false, contrast: false };
function fillSettings(s) { s = s || {}; for (const k in DEFAULTS) if (!(k in s)) s[k] = DEFAULTS[k]; for (const k of Object.keys(s)) if (!(k in DEFAULTS)) delete s[k]; return s; }
let user = null, signedIn = false, S = fillSettings({}), guestSave = newSave(), today = dayNumber();
const prof = () => user ? P.users[user] : null;
function save() { const p = prof(); if (!p) { guestSave = fixSave(guestSave); return guestSave; } p.save = fixSave(p.save); return p.save; }
async function hashPin(pin, salt) {
  const text = salt + ":" + pin;
  if (window.crypto && crypto.subtle) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
  let h = 2166136261; for (const c of text) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return "f" + h.toString(16);
}

// ---- Speech: the device's voice reads to you (unless turned off).
let lastText = "", alt = false;
function say(text, urgent) {
  if (!text) return;
  lastText = text; alt = !alt;
  $("status").textContent = text + (alt ? "" : " ");
  if (!S.speech) return;
  if (native && native.speak) native.speak(text, S.rate, !!urgent);
  else if (window.speechSynthesis) { if (urgent) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = S.rate; u.lang = "en-US"; speechSynthesis.speak(u); }
}
function hush() { if (native && native.stop) native.stop(); else if (window.speechSynthesis) speechSynthesis.cancel(); }

// ---- Sound: effects made when first needed; the tune is made in the background.
let ac = null; const buffers = {}; let musicSrc = null, musicGain = null, song = null; const pending = {};
function audio() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: SK.SOUND_RATE }); } catch (e) { try { ac = new AudioContext(); } catch (e2) { ac = null; } } }
  if (ac && ac.state === "suspended") ac.resume();
  return ac;
}
function toBuffer(b) { const a = audio(); if (!a) return null; const buf = a.createBuffer(2, b.l.length, SK.SOUND_RATE); buf.copyToChannel(b.l, 0); buf.copyToChannel(b.r, 1); return buf; }
let worker = null;
try {
  const src = "var SKIT=(" + SonaSoundKit.toString() + ")();onmessage=function(e){var b=SKIT.makeMusic(e.data);postMessage({name:e.data,l:b.l,r:b.r},[b.l.buffer,b.r.buffer]);};";
  worker = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
  worker.onmessage = e => { buffers["m:" + e.data.name] = toBuffer(e.data); delete pending[e.data.name]; if (song === e.data.name) { song = null; music(e.data.name); } };
} catch (e) { worker = null; }
function play(name, vol) {
  if (!S.sounds) return; const a = audio(); if (!a) return;
  if (!buffers[name]) buffers[name] = toBuffer(SK.makeSound(name));
  if (!buffers[name]) return;
  const src = a.createBufferSource(); src.buffer = buffers[name];
  const g = a.createGain(); g.gain.value = (vol === undefined ? 1 : vol) * S.effectsVolume / 100;
  src.connect(g).connect(a.destination); src.start();
}
function stopMusic() { if (musicSrc) { try { musicSrc.stop(); } catch (e) { /* already stopped */ } musicSrc = null; } }
function music(name) {
  if (song === name && musicSrc) return;
  stopMusic(); song = name;
  if (!name || !S.music) return;
  const a = audio(); if (!a) return;
  const b = buffers["m:" + name];
  if (!b) { if (worker) { if (!pending[name]) { pending[name] = 1; worker.postMessage(name); } } else setTimeout(() => { if (song === name) { buffers["m:" + name] = toBuffer(SK.makeMusic(name)); song = null; music(name); } }, 400); return; }
  musicSrc = a.createBufferSource(); musicSrc.buffer = b; musicSrc.loop = true;
  musicGain = a.createGain(); musicGain.gain.value = S.musicVolume / 100;
  musicSrc.connect(musicGain).connect(a.destination); musicSrc.start();
}
function refreshMusic() { const s = song; stopMusic(); song = null; music(s); }
function applyLooks() { document.body.classList.toggle("contrast", !!S.contrast); document.body.classList.toggle("big", !!S.big); }

// ---- Building pages -----------------------------------------------------------------------------
let backFn = null, pageId = "", punchTimer = 0;
function el(tag, props, kids) {
  const e = document.createElement(tag);
  for (const k in props || {}) { if (k === "text") e.textContent = props[k]; else if (k === "cls") e.className = props[k]; else e.setAttribute(k, props[k]); }
  for (const kid of kids || []) if (kid) e.appendChild(kid);
  return e;
}
function btn(label, fn, desc, aria) {
  const b = el("button", { type: "button", text: label });
  if (aria || desc) b.setAttribute("aria-label", (aria || label) + (desc ? ". " + desc : ""));
  b.addEventListener("click", () => { audio(); play("click", 0.5); fn(); });
  return b;
}
const p_ = (text, cls) => el("p", { text: text, cls: cls || "" });
function page(id, title, kids, focus, back) {
  if (punchTimer) { clearTimeout(punchTimer); punchTimer = 0; }
  pageId = id; backFn = back || null;
  const m = $("main"); m.innerHTML = "";
  const h = el("h1", { text: title, tabindex: "-1" }); m.appendChild(h);
  for (const k of kids) if (k) m.appendChild(k);
  document.title = title + " - " + NAME; (focus || h).focus(); window.scrollTo(0, 0);
}

// ---- Sign in --------------------------------------------------------------------------------------
function signInPage(first) {
  user = null; signedIn = false; music("calm");
  const names = Object.keys(P.users).sort((a, b) => (b === P.last) - (a === P.last) || a.localeCompare(b));
  const people = names.map(n => btn(n, () => signIn(n), (P.users[n].salt ? "Has a password. " : "") + "Streak " + fixSave(P.users[n].save).streak, "Sign in as " + n));
  const fresh = btn("New person", () => newPersonPage(), "Make a profile to save your favorites and streak");
  page("signin", "Who is reading today?", [p_(names.length ? "Choose your name. Your favorites, streak and settings are saved for you." : "Make a profile to save your favorites and streak, or continue as a guest."),
    ...people, fresh, btn("Continue as a guest", () => useProfile(null), "Nothing is saved"), btn("Help", () => helpPage(() => signInPage()))], people[0] || fresh);
  say((first ? "Welcome to " + NAME + "! " : "") + "Who is reading today? Choose your name, make a new profile, or continue as a guest.", true);
}
function signIn(n) {
  const u = P.users[n]; if (!u.salt) { useProfile(n); return; }
  const inp = el("input", { type: "password", id: "pw", autocomplete: "current-password" });
  const go = async () => { if (await hashPin(inp.value, u.salt) === u.hash) useProfile(n); else { play("wrong"); say("That password is not right. Try again.", true); inp.value = ""; inp.focus(); } };
  inp.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
  page("password", "Password for " + n, [el("label", { for: "pw", text: "Password" }), inp, btn("Sign in", go), btn("Back", () => signInPage())], inp, () => signInPage());
  say("Type the password for " + n + ", then press Sign in.", true);
}
function newPersonPage(keepGuest) {
  const name = el("input", { type: "text", id: "nm", maxlength: "30", autocomplete: "off" }), pw = el("input", { type: "password", id: "p1" }), pw2 = el("input", { type: "password", id: "p2" });
  const make = btn("Make my profile", async () => {
    const n = name.value.trim(); let err = "";
    if (!n) err = "Type your name first."; else if (Object.keys(P.users).some(k => k.toLowerCase() === n.toLowerCase())) err = "There is already a profile called " + n + "."; else if (pw.value !== pw2.value) err = "The two passwords are not the same.";
    if (err) { play("wrong"); say(err, true); return; }
    const salt = pw.value ? Math.random().toString(36).slice(2) + Date.now().toString(36) : "";
    const keep = keepGuest && !user;
    P.users[n] = { salt: salt, hash: salt ? await hashPin(pw.value, salt) : "", settings: keep ? S : fillSettings({}), save: keep ? guestSave : newSave() };
    user = n; persist(); useProfile(n, true);
  });
  page("newperson", "New profile", [el("label", { for: "nm", text: "Your name" }), name, el("label", { for: "p1", text: "Password (you can leave it empty)" }), pw, el("label", { for: "p2", text: "Type the password again" }), pw2, make, btn("Back", () => signInPage())], name, () => signInPage());
  say("Let's make your profile. Type your name. A password is only needed if you want one. Then press Make my profile.", true);
}
function useProfile(n, fresh) {
  user = n; signedIn = true;
  if (n) { const u = P.users[n]; u.settings = fillSettings(u.settings); u.save = fixSave(u.save); S = u.settings; P.last = n; }
  else { S = fillSettings({}); guestSave = newSave(); }
  today = dayNumber();
  const note = visit(save(), today); persist();
  applyLooks(); refreshMusic();
  homePage((n ? (fresh ? "Welcome, " + n + "!" : "Welcome back, " + n + "!") : "Hello, guest! Favorites won't be saved.") + " " + note);
}

// ---- Home -------------------------------------------------------------------------------------------
function homePage(greet) {
  music("calm");
  const s = save(), done = todayDone(s, today), cards = KIND_IDS.map(k => {
    const it = itemText(k, itemFor(k, today));
    return btn(KINDS[k].key + ". " + KINDS[k].name + (done.indexOf(k) >= 0 ? " (read)" : ""), () => cardPage(k, today), k === "joke" ? "Tap to hear today's joke" : k === "question" ? "Tap to answer today's question" : it.label + (it.label.length >= 40 ? "..." : ""));
  });
  page("home", "Daily Wisdom for " + dayName(today), [p_((user ? user + ", your" : "Your") + " streak: " + s.streak + (s.streak === 1 ? " day." : " days in a row."), "big"), p_(todayLine(s, today)),
    ...cards, btn("Hear all of today", readAll, "Key A"), btn("My favorites (" + s.favorites.length + ")", favPage, "Key V"), btn("My progress", statsPage),
    btn("Sign in and save progress", accountPage), btn("Settings", settingsPage), btn("Help", () => helpPage(() => homePage())), btn(user ? "Sign out" : "Sign in", () => signInPage())], cards[0], () => signInPage());
  say((greet ? greet + " " : "") + "Today is " + dayName(today) + ". Choose the quote, Bible verse, word, joke, question, song, animal, silly holiday or food of the day, or Hear all of today. " + todayLine(s, today), true);
}
function readAll() { play("chime"); say("Here is all of today. " + allTodayText(today), true); const s = save(); s.jokesHeard += 1; markAllToday(s, today); persist(); }

// ---- A card: one quote, verse, word or joke --------------------------------------------------------------
let card = null, punchP = null, favB = null;
function cardPage(kind, day, note) {
  music(null);
  const k = KINDS[kind], idx = itemFor(kind, day), it = itemText(kind, idx), s = save();
  card = { kind: kind, day: day, idx: idx, it: it, shown: false };
  const title = day === today ? k.name : k.short + " for " + dayName(day);
  const box = el("section", { cls: "card", "aria-label": k.short }, [el("p", { cls: "head", text: it.head }), it.sub ? p_(it.sub, "big") : null, it.def ? p_(it.def, "def") : null, it.body ? p_(it.body) : null, it.foot ? p_(it.foot, "foot") : null]);
  punchP = null;
  if (kind === "joke") { punchP = el("p", { cls: "big", text: "The punchline is hidden. Press Show the punchline.", "aria-live": "polite" }); box.appendChild(punchP); }
  let firstChoice = null; resultP = null;
  if (kind === "question") {
    const grp = el("div", { role: "group", "aria-label": "Choices" });
    it.choices.forEach((c, n) => { const b = btn((n + 1) + ". " + c, () => pick(n), "Key " + (n + 1)); b.className = "choice"; grp.appendChild(b); firstChoice = firstChoice || b; });
    resultP = el("p", { cls: "result", "aria-live": "polite", text: s.answered.indexOf(idx) >= 0 ? "You have answered this one before. You can try again, but only your first answer counts." : "Choose 1, 2 or 3." });
    box.appendChild(grp); box.appendChild(resultP);
  }
  const read = btn("Read it again", readCard, "Key R");
  const fav = isFav(s, kind, idx);
  favB = btn(fav ? "Remove from favorites" : "Save to favorites", toggleFavorite, "Key F");
  const row = el("div", { cls: "row" }, [btn("Next", () => move(1), "Right arrow or N"), btn("Previous", () => move(-1), "Left arrow or P"), btn("Today's", () => cardPage(kind, today), "Key T"),
    btn("Random", randomCard, "Key Z"), favB, btn("Copy to share", copyCard, "Key C"), navigator.share ? btn("Share", shareCard) : null, btn("Back", () => homePage(), "Escape")]);
  const punchB = kind === "joke" ? btn("Show the punchline", showPunch, "Space") : null;
  const listenB = kind === "song" ? btn("Listen: open a YouTube search", listen, "Key L") : null;
  page("card", title, [box, read, punchB, listenB, kind === "word" ? btn("Spell the word", () => say("Spelled: " + it.spell, true), "Key S") : null, row], punchB || firstChoice || read, () => homePage());
  markSeen(s, kind, idx, day === today ? today : null); persist();
  play(k.sound);
  const intro = (note ? note + " " : "") + title + (fav ? ", one of your favorites" : "") + ". ";
  if (S.autoRead) say(intro + it.speech + (kind === "joke" && !S.punchPause ? " ... Press Show the punchline when you are ready." : kind === "question" ? " ... Choose 1, 2 or 3." : kind === "song" ? " ... Choose Listen to hear it." : ""), true);
  else say(intro + "Press Read it again to hear it.", true);
  if (kind === "joke" && S.punchPause && S.autoRead) { const c = card; punchTimer = setTimeout(() => { punchTimer = 0; if (card === c && pageId === "card") showPunch(); }, 3500 + it.speech.length * 40 / S.rate); }
}
function readCard() { if (card) say(card.it.speech + (card.kind === "joke" && card.shown ? " ... " + card.it.punchSpeech : ""), true); }
function showPunch() {
  if (!card || card.kind !== "joke") return;
  if (!card.shown) { card.shown = true; const s = save(); s.jokesHeard += 1; persist(); }
  punchP.textContent = card.it.punch; play("rimshot"); say(card.it.punchSpeech, true);
}
let resultP = null;
function pick(n) {
  if (!card || card.kind !== "question") return;
  const r = answer(save(), card.idx, n); persist();
  resultP.textContent = r.text; play(r.right ? "right" : "wrong");
  say((r.right ? "" : "You chose " + (n + 1) + ". ") + r.text + (r.first ? "" : " This one was answered before, so it does not change your score."), true);
}
function listen() {
  if (!card || card.kind !== "song" || !isSafeLink(card.it.link)) return;
  const s = save(); s.songsPlayed += 1; persist();
  say("Opening a YouTube search for " + card.it.head + ".", true);
  if (native && native.openUrl) native.openUrl(card.it.link); else window.open(card.it.link, "_blank", "noopener");
}
function move(step) { if (card) cardPage(card.kind, card.day + step); }
function randomCard() { if (card) cardPage(card.kind, randomDay(card.kind, card.day), "A random one."); }
function toggleFavorite() {
  if (!card) return;
  const on = toggleFav(save(), card.kind, card.idx); persist();
  favB.textContent = on ? "Remove from favorites" : "Save to favorites"; favB.setAttribute("aria-label", favB.textContent + ". Key F");
  play(on ? "sparkle" : "unsave");
  say(on ? "Saved to your favorites." + (user ? "" : " Make a profile to keep them.") : "Removed from your favorites.", true);
}
function shareText() { return card.it.copy + " (from " + NAME + ")"; }
async function copyCard() {
  if (!card) return;
  const text = shareText(); let ok = false;
  try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(text); ok = true; } } catch (e) { ok = false; }
  if (!ok) { const t = el("textarea", { "aria-hidden": "true" }); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); try { ok = document.execCommand("copy"); } catch (e) { ok = false; } t.remove(); }
  if (ok) { play("copy"); say("Copied. You can paste it into a message or email.", true); } else { play("wrong"); say("This device would not let the app copy. " + text, true); }
}
function shareCard() { if (card && navigator.share) navigator.share({ title: NAME, text: shareText() }).catch(() => { /* closed */ }); }

// ---- Favorites, progress, account, settings, help --------------------------------------------------------------
function favPage() {
  music("calm");
  const s = save(), kids = s.favorites.map(id => { const f = parseFav(id), it = itemText(f.kind, f.index); return btn(KINDS[f.kind].short + ": " + (f.kind === "word" ? it.head : it.label), () => openFav(f), "Opens it. You can remove it there."); });
  const back = btn("Back", () => homePage());
  page("favs", "My favorites", [p_(kids.length ? "You have " + kids.length + " favorites. Choose one to open it." : "No favorites yet. On any card, choose Save to favorites.")].concat(kids, [back]), kids[0] || back, () => homePage());
  say(kids.length ? "My favorites. You have " + kids.length + ". Choose one to open it." : "You have no favorites yet. On any card, choose Save to favorites.", true);
}
function openFav(f) { cardPage(f.kind, nextDayFor(f.kind, f.index, today)); }
function statsPage() { const lines = statsLines(save(), today), back = btn("Back", () => homePage()); page("stats", "My progress", lines.map(l => p_(l)).concat([back]), back, () => homePage()); say(lines.join(" "), true); }
function accountPage() {
  const s = save(), kids = []; let text;
  if (user) {
    text = "You are signed in as " + user + ". Your favorites and streak save by themselves. " + s.favorites.length + " favorites, streak " + s.streak + ".";
    kids.push(p_(text), btn("Save now", () => { persist(); play("sparkle"); say("Saved!", true); }), btn("Change my password", passwordPage), btn("Switch person", () => signInPage()), btn("Make a new profile", () => newPersonPage()));
  } else {
    text = "You are a guest, so your favorites are not saved yet. Make a profile to keep them.";
    kids.push(p_(text), btn("Make a profile and keep my favorites", () => newPersonPage(true)), btn("Sign in", () => signInPage()));
  }
  kids.push(btn("Back", () => homePage()));
  page("account", "Sign in and save progress", kids, kids[1], () => homePage());
  say("Sign in and save progress. " + text, true);
}
function passwordPage() {
  const u = P.users[user], old = el("input", { type: "password", id: "op" }), p1 = el("input", { type: "password", id: "np1" }), p2 = el("input", { type: "password", id: "np2" });
  const go = async () => {
    if (u.salt && await hashPin(old.value, u.salt) !== u.hash) { play("wrong"); say("The old password is not right.", true); return; }
    if (p1.value !== p2.value) { play("wrong"); say("The two new passwords are not the same.", true); return; }
    u.salt = p1.value ? Math.random().toString(36).slice(2) + Date.now().toString(36) : ""; u.hash = u.salt ? await hashPin(p1.value, u.salt) : "";
    persist(); say(u.salt ? "Your new password is saved." : "Your password is removed.", true); accountPage();
  };
  page("password2", "Change my password", (u.salt ? [el("label", { for: "op", text: "Old password" }), old] : []).concat([el("label", { for: "np1", text: "New password (empty for none)" }), p1, el("label", { for: "np2", text: "Type the new password again" }), p2, btn("Change password", go), btn("Back", accountPage)]), u.salt ? old : p1, accountPage);
  say("Change your password. " + (u.salt ? "Type your old password first." : "Type a new password, twice."), true);
}
function settingsPage() {
  const keep = () => { persist(); applyLooks(); };
  const check = (label, key, after) => { const id = "s_" + key, c = el("input", { type: "checkbox", id: id }); c.checked = !!S[key]; c.addEventListener("change", () => { S[key] = c.checked; keep(); if (after) after(); play("click"); }); return el("label", { for: id }, [c, document.createTextNode(" " + label)]); };
  const range = (label, key, lo, hi, step, after) => { const id = "s_" + key, r = el("input", { type: "range", id: id, min: String(lo), max: String(hi), step: String(step) }); r.value = S[key]; r.addEventListener("change", () => { S[key] = parseFloat(r.value); keep(); if (after) after(); }); return el("label", { for: id }, [document.createTextNode(label + " "), r]); };
  const first = check("Voice (the app reads to you)", "speech");
  page("settings", "Settings", [first, check("Read each card aloud when it opens", "autoRead"), check("Say the punchline by itself after a short pause", "punchPause"), range("Voice speed", "rate", 0.5, 2, 0.1),
    check("Sound effects", "sounds"), range("Effects volume", "effectsVolume", 0, 100, 5), check("Calm music", "music", refreshMusic), range("Music volume", "musicVolume", 0, 100, 5, () => { if (musicGain) musicGain.gain.value = S.musicVolume / 100; }),
    check("Large text", "big"), check("High contrast", "contrast"),
    p_(user ? "Settings are saved for " + user + "." : "You are a guest: settings are not saved."), btn("Back", () => homePage())], first.querySelector("input"), () => homePage());
  say("Settings. Voice, reading, sounds, music and text size.", true);
}
function helpPage(back) {
  const b = btn("Back", back);
  page("help", "Help", HELP_TEXT.split("\n\n").map(t => el("p", { cls: "pagetext", text: t })).concat([b]), null, back);
  say("Help. " + HELP_TEXT.split("\n\n").slice(1, 3).join(" "), true);
}

// ---- Keys (Windows, or a keyboard on a phone or tablet) -------------------------------------------------------
document.addEventListener("keydown", e => {
  wakeUp();
  if (e.key === "Escape") { hush(); if (backFn) { e.preventDefault(); backFn(); } return; }
  if (e.key === "F1") { e.preventDefault(); if (pageId !== "help") helpPage(signedIn ? () => homePage() : () => signInPage()); return; }
  if (e.key === "F2") { e.preventDefault(); S.speech = !S.speech; persist(); if (!S.speech) hush(); $("status").textContent = S.speech ? "Voice on." : "Voice off."; if (S.speech) say("Voice on.", true); return; }
  if (e.key === "F3") { e.preventDefault(); S.sounds = !S.sounds; persist(); say(S.sounds ? "Sound effects on." : "Sound effects off.", true); return; }
  if (e.key === "F4") { e.preventDefault(); S.music = !S.music; persist(); refreshMusic(); say(S.music ? "Music on." : "Music off.", true); return; }
  if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName) || e.ctrlKey || e.altKey || e.metaKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (pageId === "home") {
    const kind = KIND_IDS.find(x => KINDS[x].key === k);
    if (kind) { e.preventDefault(); play("click", 0.5); cardPage(kind, today); return; }
    if (k === "a") { e.preventDefault(); readAll(); return; }
    if (k === "v") { e.preventDefault(); favPage(); return; }
  }
  if (pageId === "card" && card) {
    const map = { r: readCard, n: () => move(1), ArrowRight: () => move(1), p: () => move(-1), ArrowLeft: () => move(-1), t: () => cardPage(card.kind, today), z: randomCard, f: toggleFavorite, c: copyCard,
      s: () => { if (card.kind === "word") say("Spelled: " + card.it.spell, true); }, l: () => { if (card.kind === "song") listen(); } };
    if (card.kind === "question" && /^[123]$/.test(k)) { e.preventDefault(); pick(parseInt(k, 10) - 1); return; }
    if (map[k]) { e.preventDefault(); map[k](); return; }
    if (k === " " && card.kind === "joke" && !card.shown && !(document.activeElement && document.activeElement.tagName === "BUTTON")) { e.preventDefault(); showPunch(); }
  }
});
// Phone browsers only speak after the first touch or key, so the first one repeats the welcome.
let firstTouch = true;
function wakeUp() { audio(); if (firstTouch) { firstTouch = false; play("hello"); if (!native && pageId === "signin" && lastText) say(lastText, true); } }
document.addEventListener("pointerdown", wakeUp, { once: true });
// A new day at midnight brings a new set.
setInterval(() => { const t = dayNumber(); if (t !== today) { today = t; if (signedIn) { const note = visit(save(), t); persist(); if (pageId === "home") homePage("A new day has begun. " + note); } } }, 30000);
// Android: the Back button, and leaving the app.
window.appBack = () => { if (backFn) { hush(); backFn(); return true; } return false; };
window.appPause = () => { persist(); stopMusic(); song = null; };

applyLooks();
signInPage(true);
