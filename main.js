window.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("inputApp");
  const btnAdd = document.getElementById("btnAdd");
  const btnRemove = document.getElementById("btnRemove");
  const list = document.getElementById("blockedList");

  const refreshList = async () => {
    const res = await fetch("blocked.txt");
    const text = await res.text();
    const lines = text.split(/\r?\n/).filter(Boolean);
    list.innerHTML = lines.map(a => `<li>${a}</li>`).join("");
  };

  btnAdd.onclick = async () => {
    const name = input.value.trim();
    if (!name) return;
    await window.electronAPI.addBlockedApp(name);
    input.value = "";
    refreshList();
  };


  refreshList();
});
