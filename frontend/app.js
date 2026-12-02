const $ = (s) => document.querySelector(s);
const state = { conveyors: [], processed: 0, log: [], bagCounter: 1 };
const presets = {
  demo: [
    { id: "C1", status: "available", flight: "", bags: ["BAG-101", "BAG-102"] },
    { id: "C2", status: "maintenance", flight: "", bags: [] },
    { id: "C3", status: "assigned", flight: "FLIGHT-88", bags: [] }
  ]
};
let toastTimer;

function log(message, icon = "↗") {
  const now = new Date();
  state.log.unshift({ message, icon, time: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }) });
  state.log = state.log.slice(0, 24);
}
function notify(message) {
  const node = $("#toast"); node.textContent = message; node.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => node.classList.remove("show"), 2400);
}
function statusLabel(c) { return c.status === "maintenance" ? "Maintenance" : c.status === "assigned" ? "Assigned · " + c.flight : "Available"; }
function render() {
  const totalBags = state.conveyors.reduce((sum, c) => sum + c.bags.length, 0);
  const available = state.conveyors.filter(c => c.status === "available").length;
  $("#metric-conveyors").textContent = state.conveyors.length;
  $("#metric-bags").textContent = totalBags;
  $("#metric-ready").textContent = available;
  $("#metric-processed").textContent = state.processed;
  $("#nav-count").textContent = state.conveyors.length;
  $("#conveyor-total").textContent = `${state.conveyors.length} units`;
  const grid = $("#conveyor-grid");
  if (!state.conveyors.length) {
    grid.innerHTML = `<div class="empty-track" style="position:static;grid-column:1/-1;padding:28px">No conveyors yet. Add one to start routing.</div>`;
  } else grid.innerHTML = state.conveyors.map((c, index) => {
    const css = c.status === "maintenance" ? "maintenance" : c.status === "assigned" ? "assigned" : "available";
    const actions = c.status === "maintenance"
      ? `<button class="mini-button" data-action="release-maint" data-index="${index}">End maintenance</button>`
      : c.status === "assigned"
        ? `<button class="mini-button" data-action="release-flight" data-index="${index}">Release flight</button>`
        : `<button class="mini-button" data-action="maintenance" data-index="${index}">Maintenance</button><button class="mini-button" data-action="assign" data-index="${index}">Assign flight</button>`;
    return `<article class="conveyor-card"><div class="card-head"><div><div class="unit-id">${escapeHtml(c.id)}</div><div class="unit-flight">${c.status === "assigned" ? "RESERVED FOR " + escapeHtml(c.flight) : "BAGGAGE BELT · TERMINAL A"}</div></div><span class="state-pill state-${css}">${statusLabel(c)}</span></div><div class="belt-wrap"><div class="belt-line"></div><div class="bag-track">${c.bags.length ? c.bags.slice(0, 7).map(b => `<span class="bag-chip">${escapeHtml(shortBag(b))}</span>`).join("") + (c.bags.length > 7 ? `<span class="bag-chip">+${c.bags.length - 7}</span>` : "") : `<span class="empty-track">BELT CLEAR</span>`}</div></div><div class="card-meta"><span class="queue-count"><b>${c.bags.length}</b> bags queued</span><div class="card-actions">${actions}<button class="mini-button" data-action="process" data-index="${index}" ${c.status !== "available" || !c.bags.length ? "disabled" : ""}>Process next</button></div></div></article>`;
  }).join("");
  $("#activity-list").innerHTML = state.log.length ? state.log.map(e => `<div class="activity-row"><span class="activity-mark">${e.icon}</span><span>${escapeHtml(e.message)}</span><time>${e.time}</time></div>`).join("") : `<div class="activity-empty">Your operations will appear here.</div>`;
}
function escapeHtml(text) { return String(text).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]); }
function shortBag(value) { return value.length > 10 ? value.slice(0, 9) + "…" : value; }
function routeBag(bag, flight) {
  const target = state.conveyors.map((c, index) => ({ c, index })).filter(x => x.c.status === "available").sort((a, b) => a.c.bags.length - b.c.bags.length || a.index - b.index)[0];
  if (!target) { notify("No available conveyor. Clear maintenance or release a flight."); log(`Could not route ${bag}: all conveyors unavailable.`, "!"); render(); return; }
  target.c.bags.push(bag); log(`${bag} for ${flight} routed to ${target.c.id}.`); render(); notify(`${bag} → ${target.c.id}`);
}
function processBag(index) {
  const c = state.conveyors[index];
  if (!c || c.status !== "available" || !c.bags.length) return;
  const bag = c.bags.shift(); state.processed++; log(`${bag} processed on ${c.id}.`, "✓"); render(); notify(`${bag} cleared on ${c.id}`);
}
function loadDemo() {
  state.conveyors = presets.demo.map(c => ({ ...c, bags: [...c.bags] })); state.processed = 0; state.bagCounter = 103;
  state.log = []; log("Fixed scenario loaded: C2 maintenance, C3 assigned to FLIGHT-88.", "✳");
  log("BAG-101 and BAG-102 routed to the only eligible belt, C1."); render(); notify("Fixed demo scenario is ready");
}
$("#bag-form").addEventListener("submit", event => {
  event.preventDefault(); const form = new FormData(event.currentTarget);
  routeBag(String(form.get("bag")).trim(), String(form.get("flight")).trim()); event.currentTarget.reset();
});
$("#conveyor-grid").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]"); if (!button) return;
  const c = state.conveyors[Number(button.dataset.index)]; if (!c) return;
  switch (button.dataset.action) {
    case "process": processBag(Number(button.dataset.index)); break;
    case "maintenance": c.status = "maintenance"; log(`${c.id} taken offline for maintenance.`, "⚙"); render(); notify(`${c.id} is under maintenance`); break;
    case "release-maint": c.status = "available"; log(`${c.id} maintenance complete; belt available.`, "✓"); render(); notify(`${c.id} is back online`); break;
    case "assign": { const flight = prompt(`Assign ${c.id} to which flight?`, "FLIGHT-88"); if (flight && flight.trim()) { c.status = "assigned"; c.flight = flight.trim().slice(0, 23); log(`${c.id} reserved for ${c.flight}.`, "↗"); render(); } break; }
    case "release-flight": c.status = "available"; log(`${c.id} released and available for routing.`, "✓"); c.flight = ""; render(); notify(`${c.id} is available`); break;
  }
});
$("#add-conveyor").addEventListener("click", () => $("#conveyor-dialog").showModal());
$("#conveyor-form").addEventListener("submit", event => {
  if (event.submitter?.value === "cancel") return;
  event.preventDefault(); const input = new FormData(event.currentTarget).get("id").trim();
  if (!input) return;
  if (state.conveyors.some(c => c.id.toLowerCase() === input.toLowerCase())) { notify("That conveyor ID already exists"); return; }
  if (state.conveyors.length >= 16) { notify("Maximum of 16 conveyors reached"); return; }
  state.conveyors.push({ id: input, status: "available", flight: "", bags: [] }); log(`${input} added to the conveyor network.`, "＋"); event.currentTarget.reset(); $("#conveyor-dialog").close(); render(); notify(`${input} added`);
});
$("#demo-button").addEventListener("click", loadDemo);
$("#clear-log").addEventListener("click", () => { state.log = []; render(); });
function tick() { $("#clock").textContent = `LOCAL · ${new Date().toLocaleTimeString([], { hour12: false })}`; }
tick(); setInterval(tick, 1000); loadDemo();
