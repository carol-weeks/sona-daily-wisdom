// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Daily Wisdom for Linux: GTK 3, run with GJS. Copyright (C) 2026 Carol and Josh (jhdrummer3).
// A quote, a Bible verse, a word with its meaning and a joke every day, for
// blind and sighted people. The content and sounds are shared with the phone,
// Windows and web app (in ../www).
imports.gi.versions.Gtk = "3.0";
imports.gi.versions.Gdk = "3.0";
imports.gi.versions.Atk = "1.0";
const { Gtk, Gdk, GLib, Gio, Atk } = imports.gi;
const System = imports.system;
let Gst = null;
try { imports.gi.versions.Gst = "1.0"; Gst = imports.gi.Gst; Gst.init(null); } catch (e) { Gst = null; }

const APP_ID = "org.sona.DailyWisdom";
const NAME = "Sona Daily Wisdom";
const HERE = GLib.path_get_dirname(System.programPath || System.programInvocationName);
const WWW = GLib.getenv("SONA_WISDOM_WWW") || GLib.build_filenamev([HERE, "..", "www"]);
const SILENT = !!GLib.getenv("SONA_WISDOM_SILENT");   // tests: no speech, no sound
function readText(path) { const [, bytes] = GLib.file_get_contents(path); return new TextDecoder().decode(bytes); }
const NS = (0, eval)(["wisdom.js", "sounds.js"].map(f => readText(GLib.build_filenamev([WWW, f]))).join("\n;\n") +
  "\n;({ VERSION, QUOTES, VERSES, WORDS, JOKES, KINDS, KIND_IDS, HELP_TEXT, dayNumber, dayName, itemFor, itemText, orderFor, favId, parseFav, newSave, fixSave, visit, toggleFav, isFav, learnWord, statsLines, allTodayText, answer, isSafeLink, QUESTIONS, SONGS, ANIMALS, HOLIDAYS, nextDayFor, randomDay, meetAnimal, tasteFood, FOODS, markSeen, markAllToday, todayDone, todayLine, progressLines, SK })");

// ---- Settings and people ------------------------------------------------------------------------
const CONFIG_DIR = GLib.build_filenamev([GLib.get_user_config_dir(), "sona-daily-wisdom"]);
const PROFILES = GLib.build_filenamev([CONFIG_DIR, "profiles.json"]);
const DEFAULTS = { speech: true, speakMenus: null, autoRead: true, punchPause: false, rate: 165, sounds: true, effectsVolume: 80, music: false, musicVolume: 25, large: false, contrast: false };
function loadStore() { try { const st = JSON.parse(readText(PROFILES)); st.users = st.users || {}; return st; } catch (e) { return { last: null, users: {} }; } }
function saveStore(st) { try { GLib.mkdir_with_parents(CONFIG_DIR, 0o700); GLib.file_set_contents(PROFILES, JSON.stringify(st, null, 1)); GLib.chmod(PROFILES, 0o600); } catch (e) { /* not saved */ } }
function hashPin(pin, salt) { return GLib.compute_checksum_for_string(GLib.ChecksumType.SHA256, salt + ":" + pin, -1); }
function screenReaderRunning() { try { const [, out] = GLib.spawn_command_line_sync("pgrep -f -i -c /linda-|orca"); return parseInt(new TextDecoder().decode(out), 10) > 0; } catch (e) { return false; } }
function fillSettings(s) {
  s = s || {};
  for (const k in DEFAULTS) if (!(k in s)) s[k] = DEFAULTS[k];
  for (const k of Object.keys(s)) if (!(k in DEFAULTS)) delete s[k];
  // Reading each button as you move is on, unless a screen reader already does that.
  if (s.speakMenus === null) s.speakMenus = !screenReaderRunning();
  return s;
}

// ---- Speech and sound ------------------------------------------------------------------------------
class Speaker {
  constructor() { this.pipe = null; this.proc = null; if (SILENT) return; try { this.proc = Gio.Subprocess.new(["python3", GLib.build_filenamev([HERE, "speak_helper.py"])], Gio.SubprocessFlags.STDIN_PIPE); this.pipe = this.proc.get_stdin_pipe(); } catch (e) { this.proc = null; } }
  send(line) { if (!this.pipe) return; try { this.pipe.write_all(new TextEncoder().encode(line + "\n"), null); } catch (e) { this.pipe = null; } }
  say(text, urgent, rate) { this.send("SAY " + Math.round(rate || 165) + " " + (urgent ? 1 : 0) + " 0 " + String(text).replace(/\s+/g, " ")); }
  stop() { this.send("STOP"); }
  close() { this.stop(); if (this.proc) this.proc.force_exit(); }
}
class Audio {
  constructor(settings) {
    this.settings = settings; this.playing = new Set(); this.musicBin = null; this.song = null; this.wait = 0;
    this.dir = GLib.build_filenamev([GLib.get_user_cache_dir(), "sona-daily-wisdom", "sounds-" + NS.VERSION]);
    this.ok = Gst !== null && Gst.ElementFactory.find("playbin") !== null && !SILENT;
    this.maker = null;
    if (this.ok) { try { this.maker = Gio.Subprocess.new(["gjs", GLib.build_filenamev([HERE, "makesounds.js"]), this.dir, WWW], Gio.SubprocessFlags.NONE); } catch (e) { this.maker = null; } }
  }
  path(name) { return GLib.build_filenamev([this.dir, name + ".wav"]); }
  has(name) { return GLib.file_test(this.path(name), GLib.FileTest.EXISTS); }
  bin(name, vol) {
    const pb = Gst.ElementFactory.make("playbin", null); if (!pb) return null;
    pb.set_property("uri", GLib.filename_to_uri(this.path(name), null)); pb.set_property("volume", Math.max(0, Math.min(1.5, vol)));
    return pb;
  }
  // Players are kept and used again. A new GStreamer player for every sound keeps its files open
  // until JavaScript frees it, and a long session could run out of open files.
  play(name, vol) {
    if (!this.ok || !this.settings.sounds || this.playing.size > 12 || !this.has(name)) return;
    const idle = this.idle || (this.idle = []);
    let pb = idle.pop();
    if (!pb) {
      pb = Gst.ElementFactory.make("playbin", null); if (!pb) return;
      const bus = pb.get_bus(); bus.add_signal_watch();
      bus.connect("message", (_b, msg) => { if (msg.type === Gst.MessageType.EOS || msg.type === Gst.MessageType.ERROR) this.halt(pb); });
    }
    pb.set_property("uri", GLib.filename_to_uri(this.path(name), null)); pb.set_property("volume", Math.max(0, Math.min(1.5, (vol === undefined ? 1 : vol) * this.settings.effectsVolume / 100)));
    this.playing.add(pb); if (pb.set_state(Gst.State.PLAYING) === Gst.StateChangeReturn.FAILURE) this.halt(pb);
  }
  halt(pb) { if (!this.playing.has(pb)) return; pb.set_state(Gst.State.NULL); this.playing.delete(pb); if (this.idle.length < 12) this.idle.push(pb); }
  music(name) {
    if (!this.ok) return;
    if (this.song === name && this.musicBin) return;
    this.stopMusic(); this.song = name;
    if (!name || !this.settings.music) return;
    if (!this.has("music_" + name)) { if (!this.wait) this.wait = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 700, () => { this.wait = 0; const s = this.song; this.song = null; if (s) this.music(s); return false; }); return; }
    const pb = this.bin("music_" + name, this.settings.musicVolume / 100); if (!pb) return;
    const bus = pb.get_bus(); bus.add_signal_watch();
    bus.connect("message", (_b, msg) => { if (msg.type === Gst.MessageType.EOS) pb.seek_simple(Gst.Format.TIME, Gst.SeekFlags.FLUSH, 0); });
    this.musicBin = pb; this.musicBus = bus; pb.set_state(Gst.State.PLAYING);
  }
  musicVolume() { if (this.musicBin) this.musicBin.set_property("volume", this.settings.musicVolume / 100); }
  stopMusic() { if (this.musicBin) { this.musicBin.set_state(Gst.State.NULL); this.musicBus.remove_signal_watch(); this.musicBin = null; } }
  refreshMusic() { const s = this.song; this.stopMusic(); this.song = null; if (s) this.music(s); }
  stopAll() { for (const pb of [...this.playing]) this.halt(pb); this.stopMusic(); if (this.maker) this.maker.force_exit(); }
}

// ---- The window --------------------------------------------------------------------------------------
class Win {
  constructor(app) {
    this.store = loadStore(); this.user = null; this.signedIn = false;
    this.settings = fillSettings({}); this.guestSave = NS.newSave();
    this.speaker = new Speaker(); this.audio = new Audio(this.settings);
    this.today = NS.dayNumber();
    this.win = new Gtk.ApplicationWindow({ application: app, title: NAME, default_width: 900, default_height: 720 });
    this.css = new Gtk.CssProvider();
    Gtk.StyleContext.add_provider_for_screen(Gdk.Screen.get_default(), this.css, Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION);
    const outer = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL });
    this.stack = new Gtk.Stack({ vexpand: true });
    this.status = new Gtk.Label({ label: "", wrap: true, xalign: 0, margin: 8, selectable: true });
    this.status.get_style_context().add_class("status");
    outer.pack_start(this.stack, true, true, 0); outer.pack_start(this.status, false, false, 0);
    this.win.add(outer);
    this.win.connect("key-press-event", (_w, ev) => this.onKey(ev));
    this.win.connect("set-focus", (_w, widget) => this.onFocus(widget));
    this.win.connect("delete-event", () => { this.quit(); return false; });
    this.applyStyle();
    this.signInPage(true);
    this.win.show_all();
    this.audio.play("hello");
    // A new day at midnight brings a new set.
    this.clock = GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 30, () => { this.checkDay(); return true; });
  }
  say(text, urgent) {
    if (!text) return;
    this.status.set_text(text);
    if (this.settings.speech) this.speaker.say(text, urgent, this.settings.rate);
  }
  name(widget, name, desc) {
    const acc = widget.get_accessible();
    if (acc) { if (name) Atk.Object.prototype.set_name.call(acc, name); if (desc) Atk.Object.prototype.set_description.call(acc, desc); }
    if (desc) widget.set_tooltip_text(desc);
    return widget;
  }
  button(label, fn, desc, spoken) {
    const b = Gtk.Button.new_with_mnemonic(label);
    b.connect("clicked", () => { this.audio.play("click", 0.5); fn(); });
    this.name(b, spoken || label.replace(/_/g, ""), desc);
    return b;
  }
  label(text, cls, focusable) {
    const l = new Gtk.Label({ label: text, wrap: true, xalign: 0, selectable: !!focusable, can_focus: !!focusable });
    if (cls) for (const c of cls.split(" ")) l.get_style_context().add_class(c);
    if (focusable) this.name(l, text);
    return l;
  }
  page(id, title, widgets, focus) {
    if (this.punchTimer) { GLib.source_remove(this.punchTimer); this.punchTimer = 0; }
    const old = this.stack.get_child_by_name(id); if (old) this.stack.remove(old);
    const box = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 8, margin: 18 });
    box.pack_start(this.label(title, "title"), false, false, 0);
    for (const w of widgets) box.pack_start(w, false, false, 0);
    const scroll = new Gtk.ScrolledWindow({ hscrollbar_policy: Gtk.PolicyType.NEVER }); scroll.add(box);
    this.stack.add_named(scroll, id); scroll.show_all(); this.stack.set_visible_child_name(id);
    this.pageId = id; this.win.set_title(title + " - " + NAME);
    if (focus) { this.quiet = true; focus.grab_focus(); this.quiet = false; }
  }
  onFocus(widget) {
    if (!widget || this.quiet || !this.settings.speech || !this.settings.speakMenus) return;
    const acc = widget.get_accessible(); let text = acc ? Atk.Object.prototype.get_name.call(acc) || "" : "";
    if (widget instanceof Gtk.CheckButton) text += widget.get_active() ? ", on" : ", off";
    if (widget instanceof Gtk.Scale) text += ", " + Math.round(widget.get_value());
    const desc = acc ? Atk.Object.prototype.get_description.call(acc) : ""; if (desc) text += ". " + desc;
    if (text) { this.audio.play("click", 0.3); this.speaker.say(text, true, this.settings.rate); }
  }
  applyStyle() {
    const size = this.settings.large ? 24 : 17;
    const colors = this.settings.contrast
      ? "window, scrolledwindow, viewport, box, label { background: #000; color: #fff; } button { background: #000; color: #ff0; border: 3px solid #ff0; } button:focus { background: #ff0; color: #000; } button label { background: transparent; color: inherit; } .card { border: 3px solid #fff; }"
      : "window, viewport { background: #f4f1fb; color: #241a3a; } button { background: #ffffff; border: 2px solid #5b3fa8; border-radius: 14px; } button:focus { background: #e3d8ff; outline: 4px solid #1c71d8; } .status { background: #e6def8; } .card { background: #ffffff; border: 2px solid #5b3fa8; border-radius: 18px; } .foot { color: #4a3a6e; }";
    this.css.load_from_data(`* { font-size: ${size}px; } .title { font-size: ${size + 10}px; font-weight: bold; } button { padding: 10px; } .big { font-size: ${size + 4}px; font-weight: bold; } .head { font-size: ${size + 9}px; font-weight: bold; } .card { padding: 18px; } .foot { font-style: italic; } ${colors}`);
  }
  persist() { if (this.user) saveStore(this.store); }
  profile() { return this.user ? this.store.users[this.user] : null; }
  save() { const p = this.profile(); if (!p) { this.guestSave = NS.fixSave(this.guestSave); return this.guestSave; } p.save = NS.fixSave(p.save); return p.save; }
  entry(labelText, secret) {
    const box = new Gtk.Box({ spacing: 8 }), e = new Gtk.Entry({ visibility: !secret }), l = Gtk.Label.new_with_mnemonic(labelText);
    l.set_mnemonic_widget(e); this.name(e, labelText.replace(/_/g, "").replace(/:$/, ""));
    box.pack_start(l, false, false, 0); box.pack_start(e, true, true, 0); return [box, e];
  }
  checkDay() {
    const t = NS.dayNumber();
    if (t === this.today) return;
    this.today = t;
    if (this.signedIn) { const note = NS.visit(this.save(), t); this.persist(); if (this.pageId === "home") this.homePage("A new day has begun. " + note); }
  }
  // ---- sign in
  signInPage(first) {
    this.signedIn = false; this.audio.music("calm");
    const names = Object.keys(this.store.users).sort((a, b) => (b === this.store.last) - (a === this.store.last) || a.localeCompare(b));
    const people = names.map(n => this.button(n.replace(/_/g, "__"), () => this.signIn(n), (this.store.users[n].salt ? "Has a password. " : "") + "Streak " + NS.fixSave(this.store.users[n].save).streak, "Sign in as " + n));
    const fresh = this.button("_New person", () => this.newProfilePage(), "Make a profile to save your favorites and streak");
    this.page("signin", "Who is reading today?", [this.label(names.length ? "Choose your name. Your favorites, streak and settings are saved for you." : "Make a profile to save your favorites and streak, or continue as a guest."),
      ...people, fresh, this.button("Continue as a _guest", () => this.useProfile(null), "Nothing is saved"), this.button("_Help", () => this.helpPage(() => this.signInPage())), this.button("_Quit", () => this.quit())], people[0] || fresh);
    this.say((first ? "Welcome to " + NAME + "! " : "") + "Who is reading today? Choose your name, make a new profile, or continue as a guest. Use Tab or the arrow keys to move, and Enter to choose. Press F1 for help.");
  }
  signIn(name) {
    const u = this.store.users[name]; if (!u.salt) { this.useProfile(name); return; }
    const [box, e] = this.entry("_Password:", true);
    const ok = this.button("_Sign in", () => { if (hashPin(e.get_text(), u.salt) === u.hash) this.useProfile(name); else { this.audio.play("wrong"); this.say("That password is not right. Try again.", true); e.set_text(""); e.grab_focus(); } });
    e.connect("activate", () => ok.clicked());
    this.page("password", "Password for " + name, [box, ok, this.button("_Back", () => this.signInPage())], e);
    this.say("Type the password for " + name + ", then press Enter.", true);
  }
  newProfilePage(keepGuest) {
    const [nb, name] = this.entry("_Name:", false), [pb, pin] = this.entry("_Password (you can leave it empty):", true), [pb2, pin2] = this.entry("_Type the password again:", true);
    const make = this.button("_Make my profile", () => {
      const n = name.get_text().trim(); let err = "";
      if (!n) err = "Type your name first."; else if (n.length > 30) err = "Use a shorter name, 30 letters or fewer.";
      else if (Object.keys(this.store.users).some(k => k.toLowerCase() === n.toLowerCase())) err = "There is already a profile called " + n + ".";
      else if (pin.get_text() !== pin2.get_text()) err = "The two passwords are not the same.";
      if (err) { this.audio.play("wrong"); this.say(err, true); return; }
      const salt = pin.get_text() ? GLib.uuid_string_random() : "";
      this.store.users[n] = { salt: salt, hash: salt ? hashPin(pin.get_text(), salt) : "", settings: keepGuest && !this.user ? this.settings : fillSettings({}), save: keepGuest && !this.user ? this.guestSave : NS.newSave() };
      this.useProfile(n, true);
    });
    this.page("newprofile", "New profile", [nb, pb, pb2, make, this.button("_Back", () => this.signInPage())], name);
    this.say("Let's make your profile. Type your name. A password is only needed if you want one. Then press Make my profile.", true);
  }
  useProfile(name, fresh) {
    this.user = name; this.signedIn = true;
    if (name) { const u = this.store.users[name]; u.settings = fillSettings(u.settings); u.save = NS.fixSave(u.save); this.settings = u.settings; this.store.last = name; }
    else if (!fresh) { this.settings = fillSettings({}); this.guestSave = NS.newSave(); }
    this.today = NS.dayNumber();
    const note = NS.visit(this.save(), this.today);
    if (name) saveStore(this.store);
    this.audio.settings = this.settings; this.audio.refreshMusic(); this.applyStyle();
    this.homePage((name ? (fresh ? "Welcome, " + name + "!" : "Welcome back, " + name + "!") : "Hello, guest! Favorites won't be saved.") + " " + note);
  }
  // ---- home
  homePage(greet) {
    this.audio.music("calm");
    const s = this.save(), t = this.today, first = [], done = NS.todayDone(s, t);
    const cards = NS.KIND_IDS.map(k => {
      const k2 = NS.KINDS[k], it = NS.itemText(k, NS.itemFor(k, t));
      const read = done.indexOf(k) >= 0 ? " (read)" : "";
      const b = this.button("_" + k2.key + ". " + k2.name + read, () => this.cardPage(k, t), k === "joke" ? "Tap to hear today's joke" : k === "question" ? "Tap to answer today's question" : it.label + (it.label.length >= 40 ? "..." : ""), k2.key + ". " + k2.name + read);
      first.push(b); return b;
    });
    this.page("home", "Daily Wisdom for " + NS.dayName(t), [this.label((this.user ? this.user + ", your" : "Your") + " streak: " + s.streak + (s.streak === 1 ? " day." : " days in a row."), "big"), this.label(NS.todayLine(s, t)),
      ...cards, this.button("Hear _all of today", () => this.readAll(), "Key A"), this.button("My fa_vorites (" + s.favorites.length + ")", () => this.favPage(), "Key V"),
      this.button("My _progress", () => this.statsPage()), this.button("Sign in and save progre_ss", () => this.accountPage()), this.button("Se_ttings", () => this.settingsPage()),
      this.button("_Help", () => this.helpPage(() => this.homePage())), this.button(this.user ? "Sign _out" : "Sign _in", () => this.signInPage()), this.button("_Quit", () => this.quit())], first[0]);
    this.say((greet ? greet + " " : "") + "Today is " + NS.dayName(t) + ". Choose the quote, Bible verse, word, joke, question, song, animal, silly holiday or food of the day, or Hear all of today. Keys 1 to 9 open them. " + NS.todayLine(s, t), true);
  }
  readAll() { this.audio.play("chime"); this.say("Here is all of today. " + NS.allTodayText(this.today), true); const s = this.save(); s.jokesHeard += 1; NS.markAllToday(s, this.today); this.persist(); }
  // ---- a card: one quote, verse, word or joke
  cardPage(kind, day, note) {
    this.audio.music(null);
    const k = NS.KINDS[kind], idx = NS.itemFor(kind, day), it = NS.itemText(kind, idx), s = this.save();
    this.card = { kind: kind, day: day, idx: idx, it: it, shown: false };
    const title = day === this.today ? k.name : k.short + " for " + NS.dayName(day);
    const box = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 10 }); box.get_style_context().add_class("card");
    const head = this.label(it.head, "head", true); box.pack_start(head, false, false, 0);
    if (it.sub) box.pack_start(this.label(it.sub, "big", true), false, false, 0);
    if (it.def) box.pack_start(this.label(it.def, "big", true), false, false, 0);
    if (it.body) box.pack_start(this.label(it.body, "", true), false, false, 0);
    if (it.foot) box.pack_start(this.label(it.foot, "foot", true), false, false, 0);
    this.punchLabel = null;
    if (kind === "joke") { this.punchLabel = this.label("The punchline is hidden. Press Space or Show the punchline.", "big", true); box.pack_start(this.punchLabel, false, false, 0); }
    this.resultLabel = null; this.choiceBtns = [];
    if (kind === "question") {
      it.choices.forEach((c, n) => { const b = this.button("_" + (n + 1) + ". " + c.replace(/_/g, "__"), () => this.pick(n), "Key " + (n + 1), "Answer " + (n + 1) + ": " + c); this.choiceBtns.push(b); box.pack_start(b, false, false, 0); });
      this.resultLabel = this.label(s.answered.indexOf(idx) >= 0 ? "You have answered this one before. You can try again, but only your first answer counts." : "Choose 1, 2 or 3.", "big", true); box.pack_start(this.resultLabel, false, false, 0);
    }
    const read = this.button("_Read it again", () => this.readCard(), "Key R");
    const items = [box, read];
    if (kind === "joke") items.push(this.punchBtn = this.button("Show the _punchline", () => this.showPunch(), "Key Space"));
    if (kind === "word") items.push(this.button("_Spell the word", () => this.say("Spelled: " + it.spell, true), "Key S"));
    if (kind === "song") items.push(this.listenBtn = this.button("_Listen: open a YouTube search in your web browser", () => this.listen(), "Key L"));
    const fav = NS.isFav(s, kind, idx);
    const row = new Gtk.FlowBox({ selection_mode: Gtk.SelectionMode.NONE, max_children_per_line: 4, min_children_per_line: 2, homogeneous: true });
    for (const b of [this.button("_Next", () => this.move(1), "Right arrow or N"), this.button("P_revious", () => this.move(-1), "Left arrow or P"),
      this.button("_Today's", () => this.cardPage(kind, this.today), "Key T"), this.button("Random", () => this.randomCard(), "Key Z"),
      this.favBtn = this.button(fav ? "Remove from _favorites" : "Save to _favorites", () => this.toggleFav(), "Key F"), this.button("_Copy to share", () => this.copy(), "Key C"),
      this.button("_Back", () => this.homePage(), "Key Escape")]) row.add(b);
    items.push(row);
    this.page("card", title, items, kind === "joke" ? this.punchBtn : kind === "question" ? this.choiceBtns[0] : read);
    NS.markSeen(s, kind, idx, day === this.today ? this.today : null); this.persist();
    this.audio.play(k.sound);
    const intro = (note ? note + " " : "") + title + (fav ? ", one of your favorites" : "") + ". ";
    if (this.settings.autoRead) this.say(intro + it.speech + (kind === "joke" ? (this.settings.punchPause ? "" : " ... Press Space for the punchline.") : kind === "question" ? " ... Press 1, 2 or 3 to answer." : kind === "song" ? " ... Press L to listen." : ""), true);
    else this.say(intro + "Press R to hear it.", true);
    if (kind === "joke" && this.settings.punchPause && this.settings.autoRead) {
      const c = this.card;
      this.punchTimer = GLib.timeout_add(GLib.PRIORITY_DEFAULT, 3500 + it.speech.length * 40, () => { this.punchTimer = 0; if (this.card === c && this.pageId === "card") this.showPunch(); return false; });
    }
  }
  readCard() {
    const c = this.card; if (!c) return;
    this.say(c.it.speech + (c.kind === "joke" && c.shown ? " ... " + c.it.punchSpeech : ""), true);
  }
  showPunch() {
    const c = this.card; if (!c || c.kind !== "joke") return;
    if (!c.shown) { c.shown = true; const s = this.save(); s.jokesHeard += 1; this.persist(); }
    this.punchLabel.set_text(c.it.punch); this.name(this.punchLabel, c.it.punch);
    this.audio.play("rimshot");
    this.say(c.it.punchSpeech, true);
  }
  pick(n) {
    const c = this.card; if (!c || c.kind !== "question") return;
    const r = NS.answer(this.save(), c.idx, n); this.persist();
    c.done = true;
    this.resultLabel.set_text(r.text); this.name(this.resultLabel, r.text);
    this.audio.play(r.right ? "right" : "wrong");
    this.say((r.right ? "" : "You chose " + (n + 1) + ". ") + r.text + (r.first ? "" : " This one was answered before, so it does not change your score."), true);
  }
  listen() {
    const c = this.card; if (!c || c.kind !== "song" || !NS.isSafeLink(c.it.link)) return;
    const s = this.save(); s.songsPlayed += 1; this.persist();
    this.say("Opening a YouTube search for " + c.it.head + " in your web browser.", true);
    if (SILENT) return;
    try { Gtk.show_uri_on_window(this.win, c.it.link, Gdk.CURRENT_TIME); } catch (e) { this.say("Could not open the web browser. You can search the web for " + c.it.copy + ".", true); }
  }
  move(step) { if (this.card) this.cardPage(this.card.kind, this.card.day + step); }
  randomCard() {
    const c = this.card; if (!c) return;
    this.cardPage(c.kind, NS.randomDay(c.kind, c.day), "A random one.");
  }
  toggleFav() {
    const c = this.card; if (!c) return;
    const on = NS.toggleFav(this.save(), c.kind, c.idx); this.persist();
    this.favBtn.set_label(on ? "Remove from _favorites" : "Save to _favorites"); this.name(this.favBtn, on ? "Remove from favorites" : "Save to favorites", "Key F");
    this.audio.play(on ? "sparkle" : "unsave");
    this.say(on ? "Saved to your favorites." + (this.user ? "" : " Make a profile to keep them.") : "Removed from your favorites.", true);
  }
  copy() {
    const c = this.card; if (!c) return;
    Gtk.Clipboard.get(Gdk.atom_intern("CLIPBOARD", false)).set_text(c.it.copy + " (from " + NAME + ")", -1);
    this.audio.play("copy"); this.say("Copied. You can paste it into a message or email.", true);
  }
  // ---- favorites and progress
  favPage() {
    this.audio.music("calm");
    const s = this.save(), items = [];
    for (const id of s.favorites) {
      const f = NS.parseFav(id), it = NS.itemText(f.kind, f.index);
      items.push(this.button(NS.KINDS[f.kind].short + ": " + (f.kind === "word" ? it.head : it.label), () => this.openFav(f), "Opens it. You can remove it there."));
    }
    const back = this.button("_Back", () => this.homePage());
    this.page("favs", "My favorites", [this.label(items.length ? "You have " + items.length + " favorites. Choose one to open it." : "No favorites yet. On any card, choose Save to favorites, or press F.")].concat(items, [back]), items[0] || back);
    this.say(items.length ? "My favorites. You have " + items.length + ". Choose one to open it." : "You have no favorites yet. On any card, press F to save it here.", true);
  }
  openFav(f) {
    // Show it on the next day it comes round, so Next and Previous keep working.
    this.cardPage(f.kind, NS.nextDayFor(f.kind, f.index, this.today));
  }
  statsPage() {
    const lines = NS.statsLines(this.save(), this.today), back = this.button("_Back", () => this.homePage());
    this.page("stats", "My progress", lines.map(l => this.label(l)).concat([back]), back);
    this.say(lines.join(" "), true);
  }
  accountPage() {
    const s = this.save(), items = [];
    let text;
    if (this.user) {
      text = "You are signed in as " + this.user + ". Your favorites and streak save by themselves. " + s.favorites.length + " favorites, streak " + s.streak + ".";
      items.push(this.label(text), this.button("_Save now", () => { saveStore(this.store); this.audio.play("sparkle"); this.say("Saved!", true); }),
        this.button("_Change my password", () => this.passwordPage()), this.button("S_witch person", () => this.signInPage()), this.button("Make a _new profile", () => this.newProfilePage()));
    } else {
      text = "You are a guest, so your favorites are not saved yet. Make a profile to keep them.";
      items.push(this.label(text), this.button("_Make a profile and keep my favorites", () => this.newProfilePage(true)), this.button("Sign _in", () => this.signInPage()));
    }
    items.push(this.button("_Back", () => this.homePage()));
    this.page("account", "Sign in and save progress", items, items[1]);
    this.say("Sign in and save progress. " + text, true);
  }
  passwordPage() {
    const u = this.store.users[this.user];
    const [ob, old] = this.entry("_Old password:", true), [pb, pin] = this.entry("_New password (empty for none):", true), [pb2, pin2] = this.entry("_Type the new password again:", true);
    const ok = this.button("_Change password", () => {
      if (u.salt && hashPin(old.get_text(), u.salt) !== u.hash) { this.audio.play("wrong"); this.say("The old password is not right.", true); return; }
      if (pin.get_text() !== pin2.get_text()) { this.audio.play("wrong"); this.say("The two new passwords are not the same.", true); return; }
      u.salt = pin.get_text() ? GLib.uuid_string_random() : ""; u.hash = u.salt ? hashPin(pin.get_text(), u.salt) : "";
      saveStore(this.store); this.say(u.salt ? "Your new password is saved." : "Your password is removed.", true); this.accountPage();
    });
    this.page("password2", "Change my password", (u.salt ? [ob] : []).concat([pb, pb2, ok, this.button("_Back", () => this.accountPage())]), u.salt ? old : pin);
    this.say("Change your password. " + (u.salt ? "Type your old password first." : "Type a new password, twice."), true);
  }
  settingsPage() {
    const st = this.settings;
    const check = (label, key, after) => { const c = Gtk.CheckButton.new_with_mnemonic(label); c.set_active(!!st[key]); this.name(c, label.replace(/_/g, "")); c.connect("toggled", () => { st[key] = c.get_active(); this.persist(); if (after) after(); this.audio.play("click"); }); return c; };
    const scale = (label, key, lo, hi, after) => { const box = new Gtk.Box({ spacing: 8 }), sc = Gtk.Scale.new_with_range(Gtk.Orientation.HORIZONTAL, lo, hi, 5); sc.set_value(st[key]); sc.set_hexpand(true);
      const l = Gtk.Label.new_with_mnemonic(label); l.set_mnemonic_widget(sc); this.name(sc, label.replace(/_/g, "").replace(/:$/, ""));
      sc.connect("value-changed", () => { st[key] = Math.round(sc.get_value()); this.persist(); if (after) after(); }); box.pack_start(l, false, false, 0); box.pack_start(sc, true, true, 0); return box; };
    const first = check("_Voice (the app reads to you)", "speech");
    this.page("settings", "Settings", [first, check("Read each card _aloud when it opens", "autoRead"), check("Say the _punchline by itself after a short pause", "punchPause"),
      check("Read _buttons aloud as I move", "speakMenus"), scale("Voice _speed:", "rate", 90, 300),
      check("Sound _effects", "sounds"), scale("Effects _volume:", "effectsVolume", 0, 100), check("Calm _music", "music", () => this.audio.refreshMusic()), scale("M_usic volume:", "musicVolume", 0, 100, () => this.audio.musicVolume()),
      check("_Large text", "large", () => this.applyStyle()), check("_High contrast", "contrast", () => this.applyStyle()),
      this.label(this.user ? "Settings are saved for " + this.user + "." : "You are a guest: settings are not saved."), this.button("_Back", () => this.homePage())], first);
    this.say("Settings. Voice, reading, sounds, music and text size. Press Escape when you are done.", true);
  }
  helpPage(back) {
    this.helpBack = back;
    const b = this.button("_Back", back), l = this.label(NS.HELP_TEXT, "", true);
    this.page("help", "Help", [l, b], b);
    this.say("Help. Press Shift Tab to read it, or Escape to go back. " + NS.HELP_TEXT.split("\n\n").slice(1, 3).join(" "), true);
  }
  // ---- keys
  onKey(ev) {
    const name = Gdk.keyval_name(ev.get_keyval()[1]) || "", st = this.settings;
    if (name === "F1") { if (this.pageId !== "help") this.helpPage(this.signedIn ? () => this.homePage() : () => this.signInPage()); return true; }
    if (name === "F2") { st.speech = !st.speech; this.persist(); if (!st.speech) this.speaker.stop(); this.speaker.say(st.speech ? "Voice on." : "Voice off.", true, st.rate); return true; }
    if (name === "F3") { st.sounds = !st.sounds; this.persist(); this.say(st.sounds ? "Sound effects on." : "Sound effects off.", true); return true; }
    if (name === "F4") { st.music = !st.music; this.persist(); this.audio.refreshMusic(); this.say(st.music ? "Music on." : "Music off.", true); return true; }
    if (name === "Escape") {
      this.speaker.stop(); const id = this.pageId;
      if (id === "help") this.helpBack();
      else if (id === "password" || id === "newprofile") this.signInPage();
      else if (id === "password2") this.accountPage();
      else if (id !== "signin" && id !== "home") this.homePage();
      return true;
    }
    if (this.win.get_focus() instanceof Gtk.Entry) return false;
    if (ev.get_state()[1] & (Gdk.ModifierType.CONTROL_MASK | Gdk.ModifierType.MOD1_MASK)) return false;
    const k = name.length === 1 ? name.toLowerCase() : name;
    if (this.pageId === "home") {
      const kind = NS.KIND_IDS.find(x => NS.KINDS[x].key === k.replace("KP_", ""));
      if (kind) { this.audio.play("click", 0.5); this.cardPage(kind, this.today); return true; }
      if (k === "a") { this.readAll(); return true; }
      if (k === "v") { this.favPage(); return true; }
    }
    if (this.pageId === "card" && this.card) {
      const map = { r: () => this.readCard(), n: () => this.move(1), Right: () => this.move(1), p: () => this.move(-1), Left: () => this.move(-1),
        t: () => this.cardPage(this.card.kind, this.today), z: () => this.randomCard(), f: () => this.toggleFav(), c: () => this.copy(),
        s: () => { if (this.card.kind === "word") this.say("Spelled: " + this.card.it.spell, true); },
        l: () => { if (this.card.kind === "song") this.listen(); } };
      if (this.card.kind === "question" && /^(KP_)?[123]$/.test(k)) { this.pick(parseInt(k.replace("KP_", ""), 10) - 1); return true; }
      if (map[k]) { map[k](); return true; }
      if ((k === "space" || k === "Return" || k === "KP_Enter") && this.card.kind === "joke" && !this.card.shown) { this.showPunch(); return true; }
    }
    return false;
  }
  quit() { if (this.clock) GLib.source_remove(this.clock); this.clock = 0; this.audio.stopAll(); this.speaker.close(); this.persist(); this.win.destroy(); }
}

// A check for tests: open every page on a hidden screen, then quit.
function selfTest(w) {
  w.useProfile(null);
  for (const k of NS.KIND_IDS) { w.cardPage(k, w.today); w.move(1); w.move(-1); w.randomCard(); w.readCard(); }
  w.cardPage("joke", w.today); w.showPunch(); if (!w.card.shown) throw new Error("punchline not shown");
  w.cardPage("question", w.today); w.pick(0); if (w.save().questionsAnswered !== 1) throw new Error("answer not counted");
  w.cardPage("song", w.today); w.listen(); if (w.save().songsPlayed !== 1) throw new Error("listen not counted");
  w.cardPage("animal", w.today); if (w.save().animalsMet.length < 1) throw new Error("animal not counted");
  w.cardPage("food", w.today); if (w.save().foodsTasted.length < 1) throw new Error("food not counted");
  w.cardPage("holiday", w.today); w.randomCard(); w.cardPage("holiday", w.today); w.toggleFav(); w.openFav(NS.parseFav(w.save().favorites[0])); if (w.card.kind !== "holiday" || w.card.day !== w.today) throw new Error("holiday favorite opened the wrong day"); w.toggleFav();
  w.cardPage("quote", w.today); w.toggleFav(); if (w.save().favorites.length !== 1) throw new Error("favorite not saved");
  const f = NS.parseFav(w.save().favorites[0]); w.openFav(f); if (w.card.idx !== f.index) throw new Error("favorite opened the wrong one");
  w.copy(); w.readAll(); if (NS.todayDone(w.save(), w.today).length !== NS.KIND_IDS.length) throw new Error("hear all did not count all nine"); w.favPage(); w.statsPage(); w.accountPage(); w.settingsPage(); w.helpPage(() => {}); w.signInPage(); w.newProfilePage(); w.homePage();
  print("SELFTEST OK " + NS.QUOTES.length + " quotes, " + NS.VERSES.length + " verses, " + NS.WORDS.length + " words, " + NS.JOKES.length + " jokes, " + NS.QUESTIONS.length + " questions, " + NS.SONGS.length + " songs, " + NS.ANIMALS.length + " animals, " + NS.HOLIDAYS.length + " holidays, " + NS.FOODS.length + " foods");
  w.quit();
}
const app = new Gtk.Application({ application_id: APP_ID, flags: Gio.ApplicationFlags.FLAGS_NONE });
let main = null;
app.connect("activate", () => {
  if (main) { main.win.present(); return; }
  main = new Win(app);
  if (GLib.getenv("SONA_WISDOM_SELFTEST")) GLib.timeout_add(GLib.PRIORITY_DEFAULT, 500, () => { try { selfTest(main); } catch (e) { print("SELFTEST FAILED " + e + "\n" + e.stack); main.quit(); } return false; });
});
app.run([System.programInvocationName].concat(ARGV));
