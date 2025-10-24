#define _WIN32_WINNT 0x0600
#include <windows.h>
#include <tlhelp32.h>
#include <stdio.h>
#include <string.h>

#define MAX_BLOCKED 100
#define MAX_NAME 260

char blockedApps[MAX_BLOCKED][MAX_NAME];
int blockedCount = 0;

// 🔹 Lit le fichier blocked.txt
void loadBlockedApps() {
    FILE *file = fopen("blocked.txt", "r");
    if (!file) {
        printf("[INFO] Aucun fichier blocked.txt trouvé, aucune app bloquée.\n");
        fflush(stdout);
        return;
    }

    blockedCount = 0;
    while (fgets(blockedApps[blockedCount], MAX_NAME, file)) {
        // Retire le saut de ligne
        blockedApps[blockedCount][strcspn(blockedApps[blockedCount], "\r\n")] = 0;
        if (strlen(blockedApps[blockedCount]) > 0) {
            printf("[LOAD] App bloquée : %s\n", blockedApps[blockedCount]);
            blockedCount++;
            if (blockedCount >= MAX_BLOCKED) break;
        }
    }
    fclose(file);
}

// 🔹 Vérifie si une app est bloquée
int isBlocked(const char *procName) {
    for (int i = 0; i < blockedCount; i++) {
        if (_stricmp(procName, blockedApps[i]) == 0)
            return 1;
    }
    return 0;
}

// 🔹 Vérifie si un processus est un processus système à ignorer
int isSystemProcess(const char *procName) {
    const char *systemList[] = {
        "svchost.exe", "dllhost.exe", "SearchFilterHost.exe",
        "SearchProtocolHost.exe", "conhost.exe", "services.exe",
        "lsass.exe", "wininit.exe", "winlogon.exe", "csrss.exe",
        "smss.exe", "System", "Registry"
    };
    int sysCount = sizeof(systemList) / sizeof(systemList[0]);
    for (int i = 0; i < sysCount; i++) {
        if (_stricmp(procName, systemList[i]) == 0)
            return 1;
    }
    return 0;
}

// 🔹 Ferme un processus par nom
void killProcess(const char *procName) {
    HANDLE hSnap = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0);
    if (hSnap == INVALID_HANDLE_VALUE) return;

    PROCESSENTRY32 entry;
    entry.dwSize = sizeof(PROCESSENTRY32);

    if (Process32First(hSnap, &entry)) {
        do {
            if (_stricmp(entry.szExeFile, procName) == 0) {
                HANDLE hProc = OpenProcess(PROCESS_TERMINATE, FALSE, entry.th32ProcessID);
                if (hProc != NULL) {
                    TerminateProcess(hProc, 0);
                    printf("[BLOCKED] %s fermé (PID %lu)\n", procName, entry.th32ProcessID);
                    fflush(stdout);
                    CloseHandle(hProc);
                }
            }
        } while (Process32Next(hSnap, &entry));
    }

    CloseHandle(hSnap);
}

// 🔹 Programme principal
int main() {
    printf("=== Surveillance des processus active ===\n");
    fflush(stdout);

    loadBlockedApps();

    while (1) {
        HANDLE hSnap = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0);
        if (hSnap == INVALID_HANDLE_VALUE) continue;

        PROCESSENTRY32 entry;
        entry.dwSize = sizeof(PROCESSENTRY32);

        if (Process32First(hSnap, &entry)) {
            do {
                if (!isSystemProcess(entry.szExeFile)) {
                    if (isBlocked(entry.szExeFile)) {
                        killProcess(entry.szExeFile);
                    } else {
                        printf("[RUNNING] %s (PID %lu)\n", entry.szExeFile, entry.th32ProcessID);
                        fflush(stdout);
                    }
                }
            } while (Process32Next(hSnap, &entry));
        }

        CloseHandle(hSnap);

        // Recharge le fichier toutes les 2 secondes pour prendre en compte les modifications
        loadBlockedApps();
        Sleep(2000);
    }

    return 0;
}
