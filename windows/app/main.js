// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Daily Wisdom for Windows: shows the app in ../../mobile/www in a window that
// NVDA, JAWS and Narrator can read. It never loads anything from the internet;
// the Song of the day's Listen button opens a YouTube search in the web browser.
"use strict";
const { app, BrowserWindow, Menu, ipcMain, session, shell } = require("electron");
const path = require("path");
if (!app.requestSingleInstanceLock()) app.quit();
let win = null;
app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
ipcMain.on("reader", e => { e.returnValue = app.accessibilitySupportEnabled; });
app.whenReady().then(() => {
  session.defaultSession.webRequest.onBeforeRequest((d, done) => done({ cancel: !/^(file|blob|devtools):/.test(d.url) }));
  session.defaultSession.setPermissionRequestHandler((_w, _p, done) => done(false));
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: "&File", submenu: [{ role: "quit", label: "E&xit" }] },
    { role: "editMenu" },
    { label: "&View", submenu: [{ role: "zoomIn" }, { role: "zoomOut" }, { role: "resetZoom" }, { role: "togglefullscreen" }] }
  ]));
  win = new BrowserWindow({ width: 1000, height: 760, title: "Sona Daily Wisdom", icon: path.join(__dirname, "icon.ico"),
    webPreferences: { preload: path.join(__dirname, "preload.js"), sandbox: true, contextIsolation: true, nodeIntegration: false } });
  // Only the Song of the day's YouTube search may open, in the web browser.
  win.webContents.setWindowOpenHandler(({ url }) => { if (url.indexOf("https://www.youtube.com/results?search_query=") === 0) shell.openExternal(url); return { action: "deny" }; });
  win.webContents.on("will-navigate", e => e.preventDefault());
  win.loadFile(path.join(__dirname, "www", "index.html"));
});
app.on("window-all-closed", () => app.quit());
