const { exec } = require("child_process");
const os = require("os");

// Liste tous les processus en cours
function listProcesses() {
    return new Promise((resolve, reject) => {
        let cmd = "";
        if (os.platform() === "win32") cmd = "tasklist";
        else if (os.platform() === "darwin") cmd = "ps -ax";
        else cmd = "ps -ef";

        exec(cmd, (error, stdout) => {
            if (error) reject(error);
            else resolve(stdout.split("\n"));
        });
    });
}

// Ferme un processus selon l'OS
function killProcess(name) {
    const cmd = os.platform() === "win32" ? `taskkill /IM ${name} /F` : `pkill ${name}`;
    exec(cmd, (err) => {
        if (err) console.error(`Impossible de fermer ${name}:`, err.message);
        else console.log(`${name} fermé`);
    });
}

module.exports = {
    listProcesses,
    killProcess
};
