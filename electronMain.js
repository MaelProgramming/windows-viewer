const { app, BrowserWindow, ipcMain } = require("electron");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

let win;
let viewer;

function createWindow() {
  win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"), // __dirname est mieux que process.cwd()
    },
  });

  win.loadFile("index.html");

  // Lance le programme C viewer.exe
  const exePath = path.join(__dirname, "viewer.exe");
  viewer = spawn(exePath);

  // Récupère les logs du processus C
  viewer.stdout.on("data", (data) => {
    win.webContents.send("log", data.toString());
  });

  viewer.stderr.on("data", (data) => {
    console.error("Erreur viewer.exe:", data.toString());
  });

  viewer.on("exit", (code) => {
    console.log(`viewer.exe s'est arrêté avec le code ${code}`);
  });
}

// Gère les requêtes pour ajouter une app à bloquer
ipcMain.handle("addBlockedApp", (_, appName) => {
  if (!appName) return;
  if (!fs.existsSync("blocked.txt")) fs.writeFileSync("blocked.txt", "");
  const lines = fs.readFileSync("blocked.txt", "utf8").split(/\r?\n/);
  if (!lines.includes(appName)) {
    fs.appendFileSync("blocked.txt", `\n${appName}`);
  }
});

// Gère les requêtes pour supprimer une app bloquée
ipcMain.handle("removeBlockedApp", (_, appName) => {
  if (!fs.existsSync("blocked.txt")) return;
  let lines = fs.readFileSync("blocked.txt", "utf8").split(/\r?\n/);
  lines = lines.filter((l) => l.trim().toLowerCase() !== appName.toLowerCase());
  fs.writeFileSync("blocked.txt", lines.join("\n"));
});

app.whenReady().then(createWindow);
