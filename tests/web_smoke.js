// SPDX-License-Identifier: AGPL-3.0-or-later
// Tests the phone, Windows and web app on a hidden display: electron tests/web_smoke.js
// (WISDOM_URL: test the page from a web address). Speech is a list; sound is muted.
const { app, BrowserWindow } = require("electron");
const fs = require("fs"), os = require("os"), path = require("path");
app.commandLine.appendSwitch("mute-audio");
app.setPath("userData", fs.mkdtempSync(path.join(os.tmpdir(), "wisdom-")));
app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 420, height: 860, show: false });
  const errors = [];
  win.webContents.on("console-message", (e, level, message) => { const m = e.message || message, l = e.level !== undefined ? e.level : level; if (l === "error" || l === 3 || l === "warning" || l === 2) errors.push(m); });
  let out;
  try {
    if (process.env.WISDOM_URL) await win.loadURL(process.env.WISDOM_URL); else await win.loadFile(path.join(__dirname, "..", "www", "index.html"));
    out = await win.webContents.executeJavaScript(`(async () => {
      const tick = ms => new Promise(r => setTimeout(r, ms));
      const btns = () => [...document.querySelectorAll("#main button")];
      const go = t => { const b = btns().find(b => b.textContent === t) || btns().find(b => b.textContent.startsWith(t)); if (!b) throw new Error("no button " + t + " on " + document.title); b.click(); };
      const ok = (c, m) => { if (!c) throw new Error(m); };
      const said = []; window.speechSynthesis.speak = u => said.push(u.text); window.speechSynthesis.cancel = () => {};
      const key = k => document.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
      const saved = () => JSON.parse(localStorage.getItem("sonadailywisdom"));
      go("New person"); const ins = document.querySelectorAll("#main input"); ins[0].value = "Sam"; ins[1].value = ins[2].value = "pw1"; go("Make my profile"); await tick(300);
      ok(document.title.startsWith("Daily Wisdom for"), "signed in: " + document.title);
      ok(saved().users.Sam.save.streak === 1, "streak started");
      go("Sign out"); go("Sam"); document.querySelector("#main input").value = "nope"; go("Sign in"); await tick(200); ok(document.title.startsWith("Password"), "wrong password refused");
      document.querySelector("#main input").value = "pw1"; go("Sign in"); await tick(200);
      ok(document.title.startsWith("Daily Wisdom"), "signed in again");
      // Each of the four, with keys
      key("1"); ok(document.title.startsWith("Quote of the day"), "quote: " + document.title); ok(document.querySelector(".card .head").textContent.length > 5, "quote shown");
      const q1 = document.querySelector(".card .head").textContent;
      key("ArrowRight"); ok(document.title.startsWith("Quote for"), "next day quote"); ok(document.querySelector(".card .head").textContent !== q1, "next is different");
      key("t"); ok(document.querySelector(".card .head").textContent === q1, "today again");
      key("f"); ok(saved().users.Sam.save.favorites.length === 1, "favorite saved");
      key("Escape"); key("2"); ok(document.title.startsWith("Bible verse"), "verse"); ok(document.body.textContent.includes("(KJV)"), "KJV named");
      key("Escape"); key("3"); ok(document.title.startsWith("Word of the day"), "word"); key("s"); ok(said.some(t => t.startsWith("Spelled:")), "spelled");
      ok(saved().users.Sam.save.wordsLearned.length === 1, "word learned");
      key("Escape"); key("4"); ok(document.title.startsWith("Joke of the day"), "joke");
      ok(document.activeElement.textContent === "Show the punchline", "punchline button has focus");
      const hidden = document.querySelector(".card p.big").textContent; ok(/hidden/.test(hidden), "punchline hidden");
      document.activeElement.click(); ok(!/hidden/.test(document.querySelector(".card p.big").textContent), "punchline shown");
      ok(saved().users.Sam.save.jokesHeard === 1, "joke counted");
      key("z"); ok(document.title.startsWith("Joke for"), "random joke");
      const opened = []; window.open = u => { opened.push(u); return null; };
      key("Escape"); key("5"); ok(document.title.startsWith("Question of the day"), "question: " + document.title);
      const ch = [...document.querySelectorAll(".card button.choice")]; ok(ch.length === 3 && document.activeElement === ch[0], "three choices, first has focus");
      key("2"); ok(saved().users.Sam.save.questionsAnswered === 1, "question answered with a key");
      ok(/^(Right!|Not quite)/.test(document.querySelector(".card .result").textContent), "result shown");
      ch[0].click(); ok(saved().users.Sam.save.questionsAnswered === 1, "second answer not counted");
      key("Escape"); key("6"); ok(document.title.startsWith("Song of the day"), "song: " + document.title);
      key("l"); ok(opened.length === 1 && opened[0].startsWith("https://www.youtube.com/results?search_query="), "listen opens a YouTube search");
      ok(saved().users.Sam.save.songsPlayed === 1, "song counted");
      key("Escape"); key("7"); ok(document.title.startsWith("Animal of the day"), "animal: " + document.title); ok(saved().users.Sam.save.animalsMet.length === 1, "animal counted");
      key("Escape"); key("8"); ok(document.title.startsWith("Silly holiday of the day"), "holiday: " + document.title);
      const md = new Date(); const when = ["January","February","March","April","May","June","July","August","September","October","November","December"][md.getMonth()] + " " + md.getDate();
      ok(document.querySelector(".card").textContent.includes(when), "holiday is for today's date: " + when);
      key("ArrowRight"); ok(document.title.startsWith("Silly holiday for"), "next holiday");
      key("Escape"); key("9"); ok(document.title.startsWith("Food of the day"), "food: " + document.title); ok(saved().users.Sam.save.foodsTasted.length === 1, "food counted");
      key("Escape"); go("Hear all of today"); ok(said.some(t => t.startsWith("Here is all of today") && t.includes("Joke of the day")), "hear all");
      go("My favorites"); const favs = btns().filter(b => b.textContent.startsWith("Quote: ")); ok(favs.length === 1, "favorite listed"); favs[0].click();
      ok(document.querySelector(".card .head").textContent === q1, "favorite opens"); go("Remove from favorites"); ok(saved().users.Sam.save.favorites.length === 0, "favorite removed");
      go("Back"); go("My progress"); ok(document.body.textContent.includes("Words learned: 1"), "progress");
      ok(/Quotes read: \\d+ of/.test(document.body.textContent) && document.body.textContent.includes("The last 7 days"), "progress for every part"); go("Back");
      ok(/Today's progress: \\d of 9 read|all 9 read/.test(document.body.textContent), "home shows today's progress");
      ok(btns().some(b => / \\(read\\)$/.test(b.textContent)), "home marks read parts");
      go("Settings"); const c = document.querySelector("#s_contrast"); c.checked = true; c.dispatchEvent(new Event("change")); ok(document.body.classList.contains("contrast"), "contrast"); 
      const ar = document.querySelector("#s_autoRead"); ar.checked = false; ar.dispatchEvent(new Event("change")); go("Back");
      ok(saved().users.Sam.settings.contrast === true && saved().users.Sam.settings.autoRead === false, "settings saved");
      key("1"); ok(said[said.length - 1].includes("Press Read it again"), "no auto read when off"); key("Escape");
      go("Help"); ok(document.body.textContent.includes("King James"), "help"); go("Back");
      go("Sign out"); go("Continue as a guest"); key("4"); document.querySelector("h1").focus(); key(" "); ok(!/hidden/.test(document.querySelector(".card p.big").textContent), "space shows punchline");
      return "OK: all nine cards, favorites, progress, settings and sign in work; " + said.length + " messages spoken";
    })()`);
  } catch (e) { out = "FAIL " + e.message; }
  console.log(out);
  if (errors.length) console.log("Console problems:\n" + errors.join("\n"));
  app.exit(out.startsWith("OK") && !errors.length ? 0 : 1);
});
