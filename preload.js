const { contextBridge, ipcRenderer } = require("electron");

// Expose les fonctions vers le renderer (index.html / main.js frontend)
contextBridge.exposeInMainWorld("electronAPI", {
  addBlockedApp: (appName) => ipcRenderer.invoke("addBlockedApp", appName),
  removeBlockedApp: (appName) => ipcRenderer.invoke("removeBlockedApp", appName),
});

// Écoute les logs envoyés depuis le processus principal (main.js)
ipcRenderer.on("log", (_, message) => {
  const logDiv = document.getElementById("log");
  if (logDiv) {
    const line = document.createElement("div");
    line.textContent = message.trim();
    logDiv.appendChild(line);
    logDiv.scrollTop = logDiv.scrollHeight;
  }
});
