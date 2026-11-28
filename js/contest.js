document.addEventListener("DOMContentLoaded", async () => {
  await AstraAuth.ready;
  const selectedContest = AstraProblemSets.getSet("contest", new URLSearchParams(location.search).get("contest"));
  if (!selectedContest) return;

  const CONTEST_ID = selectedContest.id;
  const REGISTERED_KEY = AstraAuth.userKey("astra-registered-contests");
  const start = Date.parse(selectedContest.startsAt);
  const registrationDeadline = start - 5 * 60 * 1000;
  const end = start + selectedContest.duration * 60 * 1000;
  const btn = document.getElementById("registerBtn");
  const modal = document.getElementById("registerModal");
  const cancelBtn = document.getElementById("registerCancel");
  const confirmBtn = document.getElementById("registerConfirm");
  const toast = document.getElementById("registerToast");
  const title = document.getElementById("contestActionTitle");
  const description = document.getElementById("contestActionDescription");
  const workspaceLink = document.querySelector("[data-workspace-link]");
  if (!btn || !modal || !title || !description || !workspaceLink) return;

  function getRegistered() {
    try {
      const list = JSON.parse(localStorage.getItem(REGISTERED_KEY));
      return Array.isArray(list) ? list : [];
    } catch (error) { return []; }
  }

  function render() {
    const now = Date.now();
    const registered = AstraAuth.isLoggedIn() && getRegistered().includes(CONTEST_ID);
    const registrationOpen = now < registrationDeadline;
    const roundRunning = now >= start && now < end;
    btn.hidden = !registrationOpen;
    btn.disabled = registered;
    btn.textContent = registered ? "Registered ✓" : "Register for round";

    if (registrationOpen) {
      title.textContent = "Registration";
      description.textContent = "Register for the round, then open the workspace to prepare your solutions.";
    } else if (roundRunning) {
      title.textContent = "Round in progress";
      description.textContent = registered
        ? "The round is live. Open your workspace to solve its problems."
        : "Registration has closed. Practice opens after the round ends.";
    } else if (now < start) {
      title.textContent = "Registration closed";
      description.textContent = "This round starts soon. Practice opens after it ends.";
    } else {
      title.textContent = "Practice this round";
      description.textContent = "The round has ended. Open the workspace to solve its problems or start a virtual run.";
    }

    workspaceLink.textContent = now >= end ? "Open practice workspace" : "Open workspace";
    workspaceLink.classList.toggle("btn-primary", now >= end);
    workspaceLink.classList.toggle("btn-secondary", now < end);
  }

  btn.addEventListener("click", () => {
    if (Date.now() >= registrationDeadline) { render(); return; }
    if (!AstraAuth.requireLogin()) return;
    AstraUI.openDialog(modal, btn);
  });

  cancelBtn.addEventListener("click", () => AstraUI.closeDialog(modal));

  confirmBtn.addEventListener("click", () => {
    if (Date.now() >= registrationDeadline) {
      AstraUI.closeDialog(modal);
      render();
      return;
    }
    if (!AstraAuth.requireLogin()) return;
    const list = getRegistered();
    if (!list.includes(CONTEST_ID)) list.push(CONTEST_ID);
    try {
      localStorage.setItem(REGISTERED_KEY, JSON.stringify(list));
    } catch (error) { return; }

    AstraUI.closeDialog(modal);
    render();
    toast.hidden = false;
    setTimeout(() => (toast.hidden = true), 2500);
  });

  render();
  setInterval(render, 30000);
});
