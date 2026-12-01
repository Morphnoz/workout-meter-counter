const totalEl = document.getElementById("total");
const kmEl = document.getElementById("km");
const countEl = document.getElementById("count");
const recentEl = document.getElementById("recent");
const form = document.getElementById("form");
const nameInput = document.getElementById("name");
const metersInput = document.getElementById("meters");
const messageEl = document.getElementById("message");
const topEl = document.getElementById("top");
const resetButton = document.getElementById("reset");
const MEDALS = ["🥇", "🥈", "🥉"];

const fmt = new Intl.NumberFormat("sv-SE");
let shownTotal = 0;
let animFrame;

// Count up/down smoothly from the currently shown number to the new total
function animateTotal(target) {
  cancelAnimationFrame(animFrame);
  const start = shownTotal;
  const diff = target - start;
  if (diff === 0) return;
  const duration = Math.min(1500, 400 + Math.abs(diff) / 5);
  const t0 = performance.now();
  if (diff > 0) {
    totalEl.classList.remove("bump");
    void totalEl.offsetWidth;
    totalEl.classList.add("bump");
  }
  const step = (now) => {
    const p = Math.min(1, (now - t0) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    shownTotal = Math.round(start + diff * eased);
    totalEl.textContent = fmt.format(shownTotal);
    if (p < 1) animFrame = requestAnimationFrame(step);
  };
  animFrame = requestAnimationFrame(step);
}

function render(data) {
  animateTotal(data.total);
  kmEl.textContent = (data.total / 1000).toFixed(2);
  countEl.textContent = data.count;
  renderTop(data.top);

  recentEl.replaceChildren();
  if (data.recent.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "No rides yet – be the first!";
    recentEl.append(li);
    return;
  }
  for (const e of data.recent) {
    const li = document.createElement("li");
    const who = document.createElement("span");
    who.className = "who";
    who.textContent = e.name;
    const m = document.createElement("span");
    m.className = "m";
    m.textContent = `${fmt.format(e.meters)} m`;
    const time = document.createElement("span");
    time.className = "time";
    time.textContent = new Date(e.at).toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" });
    const del = document.createElement("button");
    del.className = "del";
    del.type = "button";
    del.title = "Remove this entry";
    del.textContent = "✕";
    del.addEventListener("click", () => removeEntry(e));
    li.append(who, m, time, del);
    recentEl.append(li);
  }
}

function renderTop(top) {
  topEl.replaceChildren();
  if (top.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "Enter your name when logging a ride to make the list!";
    topEl.append(li);
    return;
  }
  top.forEach((rider, i) => {
    const li = document.createElement("li");
    const medal = document.createElement("span");
    medal.className = "medal";
    medal.textContent = MEDALS[i];
    const who = document.createElement("span");
    who.className = "who";
    who.textContent = rider.name;
    const m = document.createElement("span");
    m.className = "m";
    m.textContent = `${fmt.format(rider.meters)} m · ${rider.rides} ${rider.rides === 1 ? "ride" : "rides"}`;
    li.append(medal, who, m);
    topEl.append(li);
  });
}

resetButton.addEventListener("click", async () => {
  if (!confirm("Reset the counter? This removes ALL rides and cannot be undone.")) return;
  const res = await fetch("/api/reset", { method: "POST" });
  render(await res.json());
  showMessage("Counter reset.", "ok");
});

function showMessage(text, kind) {
  messageEl.textContent = text;
  messageEl.className = `message ${kind}`;
}

async function refresh() {
  try {
    const res = await fetch("/api/total");
    render(await res.json());
  } catch {
    showMessage("Can't reach the server – is it running?", "err");
  }
}

async function removeEntry(entry) {
  if (!confirm(`Remove ${fmt.format(entry.meters)} m by ${entry.name}?`)) return;
  const res = await fetch(`/api/entries/${entry.id}`, { method: "DELETE" });
  render(await res.json());
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = form.querySelector("button[type=submit]");
  button.disabled = true;
  try {
    const res = await fetch("/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: nameInput.value, meters: metersInput.value }),
    });
    const data = await res.json();
    if (!res.ok) {
      showMessage(data.error, "err");
      return;
    }
    showMessage(`Added ${fmt.format(Math.round(metersInput.value))} m – great ride!`, "ok");
    nameInput.value = "";
    metersInput.value = "";
    render(data);
  } catch {
    showMessage("Something went wrong – try again.", "err");
  } finally {
    button.disabled = false;
    metersInput.focus();
  }
});

refresh();
// Keep the counter in sync if several browser windows are open
setInterval(refresh, 5000);
