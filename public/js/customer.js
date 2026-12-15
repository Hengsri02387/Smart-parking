// SmartPark customer app – hash-routed single page app
const view = $("#view"),
  tabsEl = $("#tabs"),
  topTabsEl = $("#topTabs");
const I = {
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>',
  ticket:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8a2 2 0 0 0 0 4v0a2 2 0 0 1 0 4V17a1.5 1.5 0 0 0 1.5 1.5h14A1.5 1.5 0 0 0 20.5 17v-1a2 2 0 0 1 0-4 2 2 0 0 0 0-4V7A1.5 1.5 0 0 0 19 5.5H5A1.5 1.5 0 0 0 3.5 7z"/><path d="M14 6v12" stroke-dasharray="2 2.5"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>',
  back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  chev: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  down: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  check:
    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
  clock:
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  car: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16v2m14-2v2M4 16h16v-4l-2-5H6l-2 5z"/><circle cx="8" cy="13.5" r=".6"/><circle cx="16" cy="13.5" r=".6"/></svg>',
  qr: '<svg width="88" height="88" viewBox="0 0 36 36" fill="none" aria-hidden="true"><rect width="36" height="36" rx="4" fill="#fff"/><path fill="#142B4A" d="M3 3h10v10H3V3zm2 2v6h6V5H5zm2 2h2v2H7V7zM23 3h10v10H23V3zm2 2v6h6V5h-6zm2 2h2v2h-2V7zM3 23h10v10H3V23zm2 2v6h6v-6H5zm2 2h2v2H7v-2zM15 5h2v2h-2V5zm4 0h2v4h-2V5zm-4 4h2v4h-2V9zm2 4h4v2h-4v-2zm-2 2h2v4h-2v-4zm4 2h4v2h-4v-2zm4-2h2v2h-2v-2zm2 2h2v4h-2v-4zm-4 4h2v2h-2v-2zm2 2h4v2h-4v-2zm-8 0h2v4h-2v-4zm-4 0h2v2h-2v-2zm-2 2h2v4h-2v-4zm4 2h4v2h-4v-2zm6 2h2v4h-2v-4zm4 2h4v4h-4v-4zm2-6h4v2h-4v-2zm-20-6h2v4H5v-4zm2 2h4v2H7v-2zm4-2h2v2h-2v-2z"/></svg>',
};
const STATUS = {
  confirmed: ["green", "Confirmed"],
  pending: ["amber", "Pending payment"],
  completed: ["grey", "Completed"],
  cancelled: ["red", "Cancelled"],
  expired: ["grey", "Expired"],
};
const METHODS = [
  ["KHQR", "Scan with any Cambodian bank app"],
  ["ABA Pay", "Pay in the ABA Mobile app"],
  ["Wing", "Pay with your Wing wallet"],
  ["Card", "Visa or Mastercard"],
  ["Cash at cashier", "Pay at the lot, within your hold time"],
];
let me = null,
  renderId = 0,
  tabState = "up",
  query = "";

const B = {
  get() {
    try {
      return JSON.parse(sessionStorage.sp_book || "{}");
    } catch {
      return {};
    }
  },
  set(o) {
    sessionStorage.sp_book = JSON.stringify({ ...B.get(), ...o });
  },
  clear() {
    sessionStorage.removeItem("sp_book");
  },
};
function arrivalOptions() {
  const d = new Date();
  d.setSeconds(0, 0);
  d.setMinutes(d.getMinutes() < 30 ? 30 : 60);
  const out = [];
  for (let i = 0; i < 20; i++) {
    out.push(new Date(d));
    d.setMinutes(d.getMinutes() + 30);
  }
  return out;
}
function booking() {
  const b = B.get();
  if (!b.arrival || new Date(b.arrival).getTime() < Date.now() - 15 * 60e3)
    B.set({ arrival: arrivalOptions()[0].toISOString() });
  if (!b.hours) B.set({ hours: 2 });
  return B.get();
}
const durLabel = (h) => (h === 1 ? "1 hour" : `${h} hours`);
const pill = (cls, t) => `<span class="pill ${cls}">${esc(t)}</span>`;
const resPill = (r) =>
  r.session && r.session.status === "Active"
    ? pill("blue", "Parked")
    : pill(...STATUS[r.status]);
const loading = () =>
  (view.innerHTML =
    '<div class="skel" style="height:34px;width:55%;margin:16px 0"></div><div class="skel" style="height:120px;margin-bottom:14px"></div><div class="skel" style="height:120px;margin-bottom:14px"></div>');
const fail = (e, retry = true) =>
  (view.innerHTML = `<div class="empty"><b>Something went wrong</b>${esc(e.message)}<br>${retry ? '<button class="btn primary" data-act="reload">Try again</button>' : ""}</div>`);

function stepper(step) {
  const items = [
    ["1", "Lot"],
    ["2", "Slot"],
    ["3", "Pay"],
    ["4", "Ticket"],
  ];
  return `<div class="stepper" aria-label="Booking progress">${items
    .map(([n, l], i) => {
      const idx = i + 1;
      const cls = idx < step ? "done" : idx === step ? "active" : "";
      return `${i ? '<span class="step-sep">›</span>' : ""}<span class="step-item ${cls}"><i>${idx < step ? "✓" : n}</i>${l}</span>`;
    })
    .join("")}</div>`;
}

function renderTabs(active) {
  const t = [
    ["find", "#/", "Find", I.pin],
    ["res", "#/reservations", "Reservations", I.cal],
    ["tix", "#/tickets", "Tickets", I.ticket],
    ["prof", "#/profile", "Profile", I.user],
  ];
  const html = t
    .map(
      ([k, h, l, ic]) =>
        `<a href="${h}" ${k === active ? 'aria-current="page"' : ""}>${ic}<span>${l}</span></a>`,
    )
    .join("");
  tabsEl.hidden = !active;
  tabsEl.innerHTML = html;
  if (topTabsEl) topTabsEl.innerHTML = html;
}
const shell = (html, { dock = false } = {}) => {
  view.className = "screen" + (dock ? " has-dock" : "");
  view.innerHTML = html;
  view.scrollTop = 0;
};

// ---------- Find ----------
async function rFind(id) {
  const f = sessionStorage.sp_filter || "all";
  const hour = new Date().getHours(),
    greet =
      hour < 12
        ? "Good morning"
        : hour < 18
          ? "Good afternoon"
          : "Good evening";
  const first = me.name.split(" ").pop();
  const initials = me.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
  shell(`<div class="top"><div><p class="hello">${greet}, ${esc(first)}</p><h1>Find parking</h1></div><button class="avatar" data-go="#/profile" aria-label="Profile">${esc(initials)}</button></div>
  <div class="search"><input class="input" id="q" type="search" placeholder="Search lot, address, or zone..." aria-label="Search lot or zone" value="${esc(query)}"></div>
  <div class="chips" role="group" aria-label="Vehicle type">${[
    ["all", "All"],
    ["car", "Car"],
    ["motorbike", "Motorbike"],
    ["ev", "EV charging"],
    ["truck", "Truck"],
  ]
    .map(
      ([k, l]) =>
        `<button class="chip" aria-pressed="${f === k}" data-act="filter" data-v="${k}">${f === k ? I.check : ""}${l}</button>`,
    )
    .join("")}</div>
  <div class="sec"><h2>Nearby lots</h2><a href="#/map">View map</a></div><div class="lots-grid" id="lots"><div class="skel" style="height:130px"></div><div class="skel" style="height:130px"></div></div>`);
  let lots;
  try {
    lots = await api("/api/lots" + (f !== "all" ? "?type=" + f : ""));
  } catch (e) {
    return (
      id === renderId &&
      ($("#lots").innerHTML = `<div class="empty">${esc(e.message)}</div>`)
    );
  }
  if (id !== renderId) return;
  window._lots = lots;
  drawLots();
  $("#q").addEventListener("input", (e) => {
    query = e.target.value;
    drawLots();
  });
}
function drawLots() {
  const q = query.trim().toLowerCase(),
    el = $("#lots");
  if (!el) return;
  const list = (window._lots || []).filter(
    (l) =>
      !q ||
      (l.name + " " + l.address + " " + (l.zones || []).join(" "))
        .toLowerCase()
        .includes(q),
  );
  if (!list.length) {
    el.innerHTML = `<div class="empty" style="grid-column:1/-1"><b>No lots found</b>Try a different search or vehicle type.</div>`;
    return;
  }
  el.innerHTML = list
    .map((l) => {
      const pct = l.taken / Math.max(1, l.total),
        color =
          pct < 0.7
            ? "var(--green)"
            : pct < 0.95
              ? "var(--amber)"
              : "var(--red)";
      const p =
        l.free === 0
          ? pill("red", "Full")
          : pill(l.free / l.total > 0.25 ? "green" : "amber", l.free + " free");
      return `<button class="card lot ${l.free === 0 ? "dim" : ""}" data-act="openlot" data-id="${l.id}" data-full="${l.free === 0}" aria-label="${esc(l.name)}, ${l.free} free">
      <div class="r1"><b>${esc(l.name)}</b>${p}</div><div class="meta">${l.distance} km &nbsp;·&nbsp; ${money(l.rate)} / hour &nbsp;·&nbsp; ${esc(l.vehicles.join(", "))}</div>
      <div class="bar"><i style="width:${Math.round(pct * 100)}%;background:${color}"></i></div>
      <div class="cap"><span>${l.taken} of ${l.total} slots taken</span><span>${esc(l.hours)}</span></div></button>`;
    })
    .join("");
}

// ---------- Map ----------
const PINS = {
  central: [50, 48],
  riverside: [74, 30],
  airport: [24, 80],
  campus: [28, 24],
};
async function rMap(id) {
  shell(
    `<button class="back" data-go="#/">${I.back}Nearby lots</button><h1 style="margin-bottom:14px">Lot map</h1><div id="mapw"><div class="skel" style="height:330px"></div></div><div id="mapcard"></div>`,
  );
  let lots;
  try {
    lots = await api("/api/lots");
  } catch (e) {
    return fail(e);
  }
  if (id !== renderId) return;
  window._lots = lots;
  $("#mapw").innerHTML =
    `<div class="map"><svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true"><rect width="100" height="100" fill="#e8eef9"/><path d="M0 62 C30 55 55 70 100 52 L100 60 C58 78 30 63 0 70Z" fill="#cfe0f7"/><g stroke="#fff" stroke-width="2.4" fill="none"><path d="M0 40H100M0 85H100M35 0V100M70 0V100M0 10L100 92"/></g></svg>
  ${lots.map((l) => `<button class="pin ${l.free === 0 ? "red" : l.free / l.total > 0.25 ? "green" : "amber"}" style="left:${PINS[l.id] ? PINS[l.id][0] : 50}%;top:${PINS[l.id] ? PINS[l.id][1] : 50}%" data-act="pin" data-id="${l.id}" aria-pressed="false" aria-label="${esc(l.name)}"><span>${l.free === 0 ? "Full" : l.free + " free"}</span>${I.pin}</button>`).join("")}</div>`;
}
function showPin(idv) {
  const l = window._lots.find((x) => x.id === idv);
  $$(".pin").forEach((p) =>
    p.setAttribute("aria-pressed", p.dataset.id === idv),
  );
  $("#mapcard").innerHTML =
    `<div class="card"><div class="lot"><div class="r1" style="display:flex;justify-content:space-between"><b style="font-size:16px">${esc(l.name)}</b>${l.free === 0 ? pill("red", "Full") : pill("green", l.free + " free")}</div><div class="meta" style="margin-bottom:14px">${l.distance} km · ${money(l.rate)} / hour · ${esc(l.hours)}</div></div><button class="btn primary block" data-act="openlot" data-id="${l.id}" data-full="${l.free === 0}">Choose slot</button></div>`;
}

// ---------- Choose slot ----------
async function rLot(id, lotId) {
  const b0 = booking();
  if (b0.lotId !== lotId) B.set({ lotId, code: null, zone: null, resId: null });
  const b = B.get();
  shell(
    `<div class="skel" style="height:24px;width:50%;margin-bottom:12px"></div><div class="skel" style="height:300px"></div>`,
  );
  let lot, data;
  try {
    [lot, data] = await Promise.all([
      api("/api/lots/" + lotId),
      api(
        `/api/lots/${lotId}/slots?arrival=${encodeURIComponent(b.arrival)}&hours=${b.hours}`,
      ),
    ]);
  } catch (e) {
    return fail(e);
  }
  if (id !== renderId) return;
  const zone = (
    data.zones.find((z) => z.name === b.zone) ||
    data.zones.find((z) => z.free > 0) ||
    data.zones[0]
  ).name;
  const selected = data.slots.find(
    (s) => s.code === b.code && s.state === "available",
  );
  if (!selected && b.code) B.set({ code: null });
  window._slots = { lot, data, zone };
  shell(
    `<button class="back" data-go="#/">${I.back}Find parking</button>
  ${stepper(2)}
  <h1 style="font-size:24px">${esc(lot.name)}</h1>
  <button class="when" data-act="when">${I.clock}<span>${when(b.arrival)} &nbsp;·&nbsp; ${durLabel(b.hours)}</span>${I.down}</button>
  <div class="chips" role="tablist" aria-label="Zones">${data.zones.map((z) => `<button class="chip" role="tab" aria-selected="${z.name === zone}" ${z.name === zone ? 'aria-pressed="true"' : ""} data-act="zone" data-v="${esc(z.name)}">${esc(z.name)} · ${z.free} free (${money(z.rate)}/hr)</button>`).join("")}</div>
  <div class="legend">
    <span><i style="background:var(--green-soft);border:1px solid #86EFAC"></i>Available</span>
    <span><i style="background:var(--red-soft);border:1px solid #FCA5A5"></i>Occupied</span>
    <span><i style="background:var(--amber-soft);border:1px solid #FCD34D"></i>Reserved</span>
    <span><i style="background:var(--grey-soft);border:1px solid #CBD5E1"></i>Maintenance</span>
    <span><i style="background:var(--blue-soft);border:1px solid #93C5FD"></i>Yours</span>
  </div>
  <div class="grid" id="grid"></div>`,
    { dock: true },
  );
  drawGrid();
  let dock = $("#dock");
  if (!dock) {
    dock = document.createElement("div");
    dock.id = "dock";
    dock.className = "dock";
    $(".app-shell").appendChild(dock);
  }
  drawDock();
}
function drawGrid() {
  const { data, zone } = window._slots,
    b = B.get();
  $("#grid").innerHTML = data.slots
    .filter((s) => s.zone === zone)
    .map((s) => {
      const cls =
        s.state === "available" ? (b.code === s.code ? "sel" : "") : s.state;
      const label =
        s.state === "available"
          ? "Available"
          : s.state === "yours"
            ? "Booked by you"
            : s.state;
      const tag =
        s.type !== "Standard"
          ? s.type === "EV Charging"
            ? "EV"
            : s.type
          : s.state === "maintenance"
            ? "Maint"
            : "";
      return `<button class="slot ${cls}" ${s.state === "available" ? "" : 'aria-disabled="true"'} data-act="slot" data-code="${esc(s.code)}" aria-label="Slot ${esc(s.code)}, ${esc(s.zone)}, ${esc(s.type)}, ${label}" aria-pressed="${b.code === s.code}">${esc(s.code)}${tag ? `<small>${esc(tag)}</small>` : ""}</button>`;
    })
    .join("");
}
function drawDock() {
  const dock = $("#dock");
  if (!dock) return;
  const b = B.get(),
    { data } = window._slots;
  const s = data.slots.find((x) => x.code === b.code),
    z = s && data.zones.find((z) => z.name === s.zone);
  dock.innerHTML = `<div class="dock-in">${
    s
      ? `<div class="l">
    <div>
      <b>Slot ${esc(s.code)}</b>
      <div class="dock-meta">${pill("green", "Available")} <span>${esc(s.zone)} · ${esc(s.type)}</span></div>
    </div>
    <div style="text-align:right"><b>${money(z.rate * b.hours)}</b><br><span>${money(z.rate)}/hr × ${b.hours}h</span></div>
  </div><button class="btn primary block" data-act="tosummary">Continue to payment</button>`
      : `<div class="l"><div><b>Select an available slot</b><br><span>Tap any green parking space above</span></div></div><button class="btn primary block" disabled>Continue to payment</button>`
  }</div>`;
}
function whenSheet() {
  const b = B.get(),
    opts = arrivalOptions();
  sheet(`<h3>Arrival and duration</h3><p class="sub">Slots are held for you from your arrival time.</p>
  <label class="field"><span>Arrival</span><select class="input" id="wa">${opts.map((d) => `<option value="${d.toISOString()}" ${Math.abs(d - new Date(b.arrival)) < 6e4 ? "selected" : ""}>${when(d)}</option>`).join("")}</select></label>
  <label class="field"><span>Duration</span><select class="input" id="wh">${[1, 2, 3, 4, 6, 8, 10, 12].map((h) => `<option value="${h}" ${h === b.hours ? "selected" : ""}>${durLabel(h)}</option>`).join("")}</select></label>
  <div class="row"><button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="applywhen">Show slots</button></div>`);
}

// ---------- Summary / pay ----------
async function rSummary(id) {
  const b = booking();
  if (!b.lotId || !b.code) return (location.hash = "#/");
  const lot =
    (window._slots && window._slots.lot) || (await api("/api/lots/" + b.lotId));
  const sl =
    window._slots && window._slots.data.slots.find((s) => s.code === b.code);
  const zone = b.zone || (sl && sl.zone) || lot.zones[0].name;
  if (!b.vehicleId) B.set({ vehicleId: me.vehicles[0].id });
  if (!b.method) B.set({ method: me.prefs.payment || "KHQR" });
  await drawSummary(id, lot, zone, sl);
}
async function drawSummary(id, lot, zone, sl, promoMsg) {
  const b = B.get();
  let q;
  try {
    q = await api("/api/quote", {
      method: "POST",
      body: {
        lotId: b.lotId,
        zone,
        hours: b.hours,
        promo: b.promo || "",
        arrival: b.arrival,
      },
    });
  } catch (e) {
    return fail(e);
  }
  if (id !== renderId) return;
  if (q.error && b.promo) {
    B.set({ promo: "" });
    promoMsg = { bad: q.error };
    q = await api("/api/quote", {
      method: "POST",
      body: { lotId: b.lotId, zone, hours: b.hours, arrival: b.arrival },
    });
  }
  window._sum = { lot, zone, q };
  const type = sl ? sl.type : b.type || "Standard";
  shell(`<button class="back" data-go="#/lot/${b.lotId}">${I.back}Choose slot</button>
  ${stepper(3)}
  <h1 style="font-size:24px;margin-bottom:14px">Review &amp; pay</h1>
  <div class="card"><div class="kv"><span>Lot</span><span>${esc(lot.name)}</span></div><div class="kv"><span>Slot</span><span>${esc(b.code)} · ${esc(zone)}${type !== "Standard" ? " · " + esc(type) : ""}</span></div>
  <div class="kv"><span>Arrival</span><span>${when(b.arrival)}</span></div><div class="kv"><span>Duration</span><span>${durLabel(b.hours)}</span></div>
  <div class="kv"><span>Vehicle</span><span><select id="veh" aria-label="Vehicle">${me.vehicles.map((v) => `<option value="${v.id}" ${v.id === b.vehicleId ? "selected" : ""}>${esc(v.plate)} (${esc(v.type)})</option>`).join("")}</select></span></div></div>
  <div class="card"><div class="field" style="margin:0"><span style="font-size:12.5px;font-weight:600;display:block;margin-bottom:6px">Promo code</span>
  <div class="promo"><input class="input" id="promo" placeholder="e.g. WELCOME10" value="${esc(b.promo || "")}" maxlength="16" autocomplete="off"><button class="btn" data-act="promo">Apply</button></div></div>
  <div class="promo-hints"><button type="button" data-act="usepromo" data-v="WELCOME10">WELCOME10</button><button type="button" data-act="usepromo" data-v="MALL2H">MALL2H</button><button type="button" data-act="usepromo" data-v="WEEKEND15">WEEKEND15</button></div>
  ${q.promo ? `<p class="ok">${I.check} ${esc(q.promo.code)} applied: ${esc(q.promo.label)}</p>` : ""}${promoMsg && promoMsg.bad ? `<p class="err">${esc(promoMsg.bad)}</p>` : ""}</div>
  <div class="card"><div class="kv"><span>${money(q.rate)} × ${durLabel(q.hours)}</span><span>${money(q.subtotal)}</span></div>${q.discount ? `<div class="kv"><span>Discount</span><span style="color:var(--green)">−${money(q.discount)}</span></div>` : ""}<div class="total"><span>Total</span><span>${money(q.total)}</span></div></div>
  <h2 style="margin:18px 0 10px;font-size:16px">Simulated payment method</h2><div role="radiogroup" aria-label="Payment method">${METHODS.map(([m, d]) => `<button class="pay" role="radio" aria-checked="${b.method === m}" data-act="method" data-v="${m}"><span class="dot"></span><span>${m}<small>${d}</small></span></button>`).join("")}</div>
  <div class="demo-note"><b>Academic Demo:</b> Payments are simulated and no real money is transferred. Your slot is held for 10 minutes while you confirm.</div>
  <button class="btn primary block" id="paybtn" data-act="pay">${b.method === "Cash at cashier" ? "Reserve · pay at cashier" : "Pay & confirm"} · ${money(q.total)}</button>`);
}
async function doPay() {
  const btn = $("#paybtn"),
    b = B.get();
  btn.disabled = true;
  btn.textContent = "Processing…";
  try {
    let rid = b.resId;
    if (!rid) {
      const r = await api("/api/reservations", {
        method: "POST",
        body: {
          lotId: b.lotId,
          code: b.code,
          arrival: b.arrival,
          hours: b.hours,
          vehicleId: b.vehicleId,
          promo: b.promo || "",
        },
      });
      rid = r.id;
      B.set({ resId: rid });
    }
    const r = await api(`/api/reservations/${rid}/pay`, {
      method: "POST",
      body: { method: b.method },
    });
    B.clear();
    sessionStorage.removeItem("sp_cache");
    toast(
      r.status === "confirmed"
        ? "Payment simulated. Your slot is booked!"
        : "Slot reserved. Pay at the cashier within 10 minutes.",
    );
    location.hash = "#/ticket/" + rid;
  } catch (e) {
    if (e.status === 409 || e.status === 410) {
      B.set({ resId: null, code: null });
      toast(e.message, true);
      location.hash = "#/lot/" + b.lotId;
    } else {
      toast(e.message, true);
      btn.disabled = false;
      btn.textContent = "Try again";
    }
  }
}

// ---------- Ticket ----------
async function rTicket(id, rid) {
  loading();
  let r;
  try {
    r = await api("/api/reservations/" + rid);
  } catch (e) {
    return fail(e, false);
  }
  if (id !== renderId) return;
  const active = r.status === "confirmed",
    pend = r.status === "pending",
    parked = r.session && r.session.status === "Active";
  shell(`<button class="back" data-go="#/reservations">${I.back}Reservations</button>
  ${(active || pend) && !parked ? stepper(4) : ""}
  <div class="top" style="align-items:center"><h1 style="font-size:24px">Digital ticket</h1>${resPill(r)}</div>
  <div class="ticket"><div class="hd"><small>${esc(r.lotName)}</small><div class="big">${esc(r.code)}</div><b>${esc(r.zone)}${r.slotType !== "Standard" ? " · " + esc(r.slotType) : ""}</b></div>
  <div class="bd"><div class="kv"><span>Arrival</span><span>${when(r.arrival)}</span></div><div class="kv"><span>Duration</span><span>${durLabel(r.hours)}</span></div><div class="kv"><span>Vehicle</span><span>${esc(r.plate)}</span></div><div class="kv"><span>Payment</span><span>${r.status === "pending" ? "Pending (" + esc(r.method) + ")" : money(r.amount) + " · " + esc(r.method) + " (Demo)"}</span></div></div>
  <div class="code">${I.qr}<b>${esc(r.ticket)}</b><small>Scan this code at Gate 1</small></div></div>
  ${pend ? `<div class="card" style="background:var(--amber-soft);border-color:#FCD34D"><b style="color:#92400E">Pay within <span data-count="down" data-t="${r.payBy}">--:--</span></b><div class="mut" style="margin-top:4px;color:#92400E">${money(r.amount)} due. The slot is released when time runs out.</div></div><button class="btn primary block" data-act="paypending" data-id="${r.id}" style="margin-bottom:10px">Simulate payment now · ${money(r.amount)}</button>` : ""}
  ${active && !parked ? `<button class="btn primary block" data-go="#/navigate/${r.id}" style="margin-bottom:10px">Navigate to slot &amp; check in</button>` : ""}
  ${parked ? `<button class="btn primary block" data-go="#/session/${r.id}" style="margin-bottom:10px">View active parking session</button>` : ""}
  ${(active || pend) && !parked ? `<button class="btn danger block" data-act="cancel" data-id="${r.id}">Cancel booking</button>` : ""}`);
  window._res = r;
}
function cancelSheet(r) {
  const early =
    r.status === "confirmed" && new Date(r.arrival) - Date.now() >= 3600e3;
  const msg =
    r.status === "pending"
      ? "Your slot will be released. You haven’t paid yet, so nothing is charged."
      : early
        ? `You’re cancelling more than 1 hour before arrival, so you’ll get 80% back (${money(r.amount * 0.8)}).`
        : "Cancelling less than 1 hour before arrival isn’t refundable under the 80% refund policy.";
  sheet(
    `<h3>Cancel this booking?</h3><p class="sub">${msg}</p><div class="row"><button class="btn" data-act="close">Keep booking</button><button class="btn danger" data-act="docancel" data-id="${r.id}">Cancel booking</button></div>`,
  );
}

// ---------- Navigate / session ----------
async function rNavigate(id, rid) {
  loading();
  let r;
  try {
    r = await api("/api/reservations/" + rid);
  } catch (e) {
    return fail(e, false);
  }
  if (id !== renderId) return;
  if (r.session && r.session.status === "Active")
    return (location.hash = "#/session/" + rid);
  shell(`<button class="back" data-go="#/ticket/${r.id}">${I.back}Ticket</button><h1 style="font-size:24px">Navigate to slot ${esc(r.code)}</h1><p class="mut" style="margin:4px 0 14px">${esc(r.lotName)} · ${esc(r.zone)}</p>
  <div class="map" style="height:190px"><svg viewBox="0 0 200 100" width="100%" height="100%" aria-label="Route from Gate 1 to slot ${esc(r.code)}"><rect width="200" height="100" fill="#eef2fb"/><g fill="#fff" stroke="#d4dcec"><rect x="20" y="14" width="70" height="30" rx="5"/><rect x="110" y="14" width="70" height="30" rx="5"/><rect x="20" y="58" width="70" height="28" rx="5"/><rect x="110" y="58" width="70" height="28" rx="5"/></g><path d="M8 50H100V29H150" stroke="#2563EB" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 6"/><circle cx="8" cy="50" r="5" fill="#2563EB"/><rect x="141" y="21" width="18" height="16" rx="4" fill="#16A34A"/><text x="150" y="33" font-size="8" font-weight="700" text-anchor="middle" fill="#fff">${esc(r.code)}</text></svg></div>
  <div class="card"><ol class="steps"><li><span class="n">1</span><div><b>Enter through Gate 1</b><span>Scan ticket ${esc(r.ticket)} at the barrier</span></div></li><li><span class="n">2</span><div><b>Head to ${esc(r.zone)}</b><span>Follow the blue directional signs</span></div></li><li><span class="n">3</span><div><b>Park in slot ${esc(r.code)}</b><span>Tap "I've arrived" to start your live timer</span></div></li></ol></div>
  <button class="btn primary block" data-act="arrive" data-id="${r.id}">I’ve arrived</button>`);
}
async function rSession(id, rid) {
  loading();
  let r;
  try {
    r = await api("/api/reservations/" + rid);
  } catch (e) {
    return fail(e, false);
  }
  if (id !== renderId) return;
  const s = r.session;
  if (!s) return (location.hash = "#/navigate/" + rid);
  const done = s.status === "Completed";
  shell(`<button class="back" data-go="#/reservations">${I.back}Reservations</button><div class="top" style="align-items:center"><h1 style="font-size:24px">${done ? "Session ended" : "Active session"}</h1>${done ? pill("grey", "Completed") : pill("blue", "Parked")}</div>
  <div class="card center" style="margin-top:14px"><div class="mut">Time parked</div><div class="timer" data-count="up" data-t="${s.entryAt}" ${done ? `data-end="${s.exitAt}"` : ""}>0:00:00</div>
  ${done ? "" : `<div id="left" data-count="left" data-t="${s.entryAt}" data-h="${r.hours}" class="mut" style="font-weight:600">&nbsp;</div><div id="overfee" data-count="overfee" data-t="${s.entryAt}" data-h="${r.hours}" class="mut" style="font-size:12.5px;margin-top:4px">&nbsp;</div>`}</div>
  <div class="card"><div class="kv"><span>Lot</span><span>${esc(r.lotName)}</span></div><div class="kv"><span>Slot</span><span>${esc(r.code)} · ${esc(r.zone)}</span></div><div class="kv"><span>Vehicle</span><span>${esc(r.plate)}</span></div><div class="kv"><span>Booked</span><span>${durLabel(r.hours)} · ${money(r.amount)}</span></div>${done && s.fee ? `<div class="kv"><span>Overtime fee</span><span style="color:var(--red)">${money(s.fee)}</span></div>` : ""}</div>
  <p class="mut" style="font-size:12.5px">Overtime is charged at $1.00 per hour after a 15-minute grace period.</p>
  ${done ? "" : `<button class="btn primary block" data-act="exit" data-id="${r.id}">Exit &amp; finish</button>`}`);
}

// ---------- Reservations / tickets ----------
async function rReservations(id) {
  loading();
  let list;
  try {
    list = await api("/api/reservations");
  } catch (e) {
    return fail(e);
  }
  if (id !== renderId) return;
  const up = list.filter(
      (r) =>
        r.status === "pending" ||
        r.status === "confirmed" ||
        (r.session && r.session.status === "Active"),
    ),
    past = list.filter((r) => !up.includes(r));
  const items =
    tabState === "up"
      ? up.sort((a, b) => new Date(a.arrival) - new Date(b.arrival))
      : past;
  shell(`<h1 style="margin:6px 0 16px">Reservations</h1><div class="seg" role="tablist"><button role="tab" aria-selected="${tabState === "up"}" data-act="rtab" data-v="up">Upcoming (${up.length})</button><button role="tab" aria-selected="${tabState === "past"}" data-act="rtab" data-v="past">Past (${past.length})</button></div>
  ${
    items.length
      ? items
          .map(
            (r) =>
              `<button class="card rcard" data-go="#/${r.session && r.session.status === "Active" ? "session" : "ticket"}/${r.id}"><div class="r1"><b>${esc(r.lotName)}</b>${resPill(r)}</div><div class="r2"><span>${esc(r.code)} · ${esc(r.zone)} · ${when(r.arrival, true)}</span><span>${money(r.amount)}</span></div><div class="r2" style="margin-top:4px"><span>${durLabel(r.hours)} · ${esc(r.plate)}</span><span style="color:var(--blue);font-weight:600">View →</span></div></button>`,
          )
          .join("")
      : `<div class="empty"><div class="ico">${I.cal}</div><b>${tabState === "up" ? "No upcoming bookings" : "No past bookings yet"}</b>${tabState === "up" ? "Find a lot and book a slot in a few taps." : "Finished bookings show up here."}${tabState === "up" ? '<br><button class="btn primary" data-go="#/">Find parking</button>' : ""}</div>`
  }`);
}
async function rTickets(id) {
  loading();
  let list;
  try {
    list = await api("/api/reservations");
  } catch (e) {
    return fail(e);
  }
  if (id !== renderId) return;
  const cur = list
    .filter(
      (r) =>
        r.status === "confirmed" ||
        r.status === "pending" ||
        (r.session && r.session.status === "Active"),
    )
    .sort((a, b) => new Date(a.arrival) - new Date(b.arrival))[0];
  if (cur)
    return (history.replaceState(null, "", "#/ticket/" + cur.id), route());
  shell(
    `<h1 style="margin:6px 0 16px">Tickets</h1><div class="empty"><div class="ico">${I.ticket}</div><b>No active tickets</b>Your digital ticket appears here once you book a slot.<br><button class="btn primary" data-go="#/">Find parking</button></div>`,
  );
}

// ---------- Profile ----------
function rProfile() {
  const initials = me.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
  shell(`<h1 style="margin:6px 0 16px">Profile</h1><div class="card" style="display:flex;gap:14px;align-items:center"><div class="avatar" style="width:56px;height:56px;font-size:18px">${esc(initials)}</div><div><b style="font-size:17px;color:var(--navy)">${esc(me.name)}</b><div class="mut">${esc(me.phone)}</div></div><span style="margin-left:auto">${pill("blue", me.membership)}</span></div>
  <div class="sec" style="margin-top:20px"><h2 style="font-size:16px">Saved vehicles</h2><button class="link" data-act="addveh">+ Add vehicle</button></div>
  <div class="card" style="padding:4px 16px">${me.vehicles.map((v) => `<div class="veh"><div class="ic">${I.car}</div><div><b>${esc(v.plate)}</b><span>${esc(v.type)}</span></div><button class="link" data-act="delveh" data-id="${v.id}" aria-label="Remove ${esc(v.plate)}" style="color:var(--red)">Remove</button></div>`).join("")}</div>
  <div class="card" style="padding:0 16px"><button class="row-i" data-act="paymeth">Default payment<span>${esc(me.prefs.payment)} ${I.chev}</span></button>
  <div class="row-i">Notifications<button class="switch" role="switch" aria-checked="${me.prefs.notifications}" aria-label="Notifications" data-act="notif"></button></div>
  <button class="row-i" data-act="lang">Language<span>${esc(me.prefs.language)} ${I.chev}</span></button><button class="row-i" data-act="help">Help &amp; support<span>${I.chev}</span></button></div>
  <button class="btn block" data-act="signout" style="margin-top:6px">Reset demo session</button>`);
}

// ---------- Router ----------
async function route() {
  closeSheet();
  const d = $("#dock");
  if (d) d.remove();
  const id = ++renderId,
    h = location.hash.replace(/^#/, "") || "/",
    p = h.split("/").filter(Boolean);
  try {
    if (!me) me = await api("/api/me");
  } catch (e) {
    return fail(e);
  }
  const k = p[0] || "";
  const tab =
    {
      "": "find",
      map: "find",
      reservations: "res",
      tickets: "tix",
      profile: "prof",
    }[k] || null;
  renderTabs(tab);
  if (k === "") await rFind(id);
  else if (k === "map") await rMap(id);
  else if (k === "lot") await rLot(id, p[1]);
  else if (k === "summary") await rSummary(id);
  else if (k === "ticket") await rTicket(id, p[1]);
  else if (k === "navigate") await rNavigate(id, p[1]);
  else if (k === "session") await rSession(id, p[1]);
  else if (k === "reservations") await rReservations(id);
  else if (k === "tickets") await rTickets(id);
  else if (k === "profile") rProfile();
  else location.hash = "#/";
  document.title =
    "SmartPark – " +
    ({
      "": "Find parking",
      map: "Lot map",
      lot: "Choose slot",
      summary: "Review & pay",
      ticket: "Digital ticket",
      navigate: "Navigate",
      session: "Active session",
      reservations: "Reservations",
      tickets: "Tickets",
      profile: "Profile",
    }[k] || "Parking");
}
window.addEventListener("hashchange", route);

// ---------- Actions ----------
document.addEventListener("click", async (e) => {
  const g = e.target.closest("[data-go]");
  if (g) {
    location.hash = g.dataset.go;
    return;
  }
  const a = e.target.closest("[data-act]");
  if (!a) return;
  const act = a.dataset.act,
    v = a.dataset.v,
    aid = a.dataset.id;
  try {
    if (act === "close") closeSheet();
    else if (act === "reload") route();
    else if (act === "filter") {
      sessionStorage.sp_filter = v;
      route();
    } else if (act === "openlot") {
      if (a.dataset.full === "true")
        toast("This lot is full right now. Try another one nearby.", true);
      else location.hash = "#/lot/" + aid;
    } else if (act === "pin") showPin(aid);
    else if (act === "when") whenSheet();
    else if (act === "applywhen") {
      B.set({
        arrival: $("#wa").value,
        hours: Number($("#wh").value),
        code: null,
        resId: null,
      });
      closeSheet();
      route();
    } else if (act === "zone") {
      window._slots.zone = v;
      B.set({ zone: v });
      $$("[data-act=zone]").forEach((c) => {
        const on = c.dataset.v === v;
        c.setAttribute("aria-selected", on);
        c.setAttribute("aria-pressed", on);
      });
      drawGrid();
    } else if (act === "slot") {
      const s = window._slots.data.slots.find((x) => x.code === a.dataset.code);
      if (s.state === "available") {
        B.set({ code: s.code, zone: s.zone, type: s.type, resId: null });
        drawGrid();
        drawDock();
      } else
        toast(
          s.state === "yours"
            ? "You already booked this slot for that time."
            : `Slot ${s.code} is currently ${s.state}.`,
          true,
        );
    } else if (act === "tosummary") location.hash = "#/summary";
    else if (act === "usepromo") {
      $("#promo").value = v;
      $("[data-act=promo]").click();
    } else if (act === "promo") {
      const c = $("#promo").value.trim().toUpperCase();
      if (!c) return toast("Enter a promo code first.", true);
      B.set({ promo: c, resId: null });
      const { lot, zone } = window._sum;
      await drawSummary(
        renderId,
        lot,
        zone,
        window._slots &&
          window._slots.data.slots.find((s) => s.code === B.get().code),
      );
    } else if (act === "method") {
      B.set({ method: v });
      $$(".pay").forEach((p) =>
        p.setAttribute("aria-checked", p.dataset.v === v),
      );
      const q = window._sum.q;
      $("#paybtn").textContent =
        (v === "Cash at cashier"
          ? "Reserve · pay at cashier"
          : "Pay & confirm") +
        " · " +
        money(q.total);
    } else if (act === "pay") doPay();
    else if (act === "paypending") {
      a.disabled = true;
      await api(`/api/reservations/${aid}/pay`, {
        method: "POST",
        body: { method: me.prefs.payment || "KHQR" },
      });
      toast("Simulated payment received.");
      route();
    } else if (act === "cancel") cancelSheet(window._res);
    else if (act === "docancel") {
      const r = await api(`/api/reservations/${aid}/cancel`, {
        method: "POST",
      });
      closeSheet();
      toast(
        r.refund
          ? `Cancelled. ${money(r.refund)} will be refunded.`
          : "Booking cancelled.",
      );
      location.hash = "#/reservations";
      tabState = "past";
    } else if (act === "arrive") {
      a.disabled = true;
      try {
        await api(`/api/reservations/${aid}/arrive`, { method: "POST" });
        toast("Welcome! Your session has started.");
        location.hash = "#/session/" + aid;
      } catch (er) {
        a.disabled = false;
        throw er;
      }
    } else if (act === "exit") {
      a.disabled = true;
      const r = await api(`/api/reservations/${aid}/exit`, { method: "POST" });
      sheet(
        `<h3>Thanks for parking with us</h3><p class="sub">${r.fee ? `You stayed past your booked time. Overtime fee: <b>${money(r.fee)}</b>.` : "You left on time, so there’s no extra fee."} The barrier will open when you scan your ticket.</p><div class="row"><button class="btn primary" data-act="done">Done</button></div>`,
      );
    } else if (act === "done") {
      closeSheet();
      tabState = "past";
      location.hash = "#/reservations";
    } else if (act === "rtab") {
      tabState = v;
      route();
    } else if (act === "addveh")
      sheet(
        `<h3>Add a vehicle</h3><p class="sub">We’ll use it when you book.</p><label class="field"><span>Plate number</span><input class="input" id="vp" placeholder="PP 2A-1234" maxlength="13" autocomplete="off"></label><label class="field"><span>Type</span><select class="input" id="vt"><option>Car</option><option>Motorbike</option><option>EV</option><option>Truck</option></select></label><p class="err" id="ve"></p><div class="row"><button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="saveveh">Save</button></div>`,
      );
    else if (act === "saveveh") {
      try {
        await api("/api/me/vehicles", {
          method: "POST",
          body: { plate: $("#vp").value, type: $("#vt").value },
        });
        me = await api("/api/me");
        closeSheet();
        toast("Vehicle added.");
        rProfile();
      } catch (er) {
        $("#ve").textContent = er.message;
      }
    } else if (act === "delveh") {
      await api("/api/me/vehicles/" + aid, { method: "DELETE" });
      me = await api("/api/me");
      toast("Vehicle removed.");
      rProfile();
    } else if (act === "paymeth")
      sheet(
        `<h3>Default payment method</h3><p class="sub">Used for quick simulated payments.</p>${METHODS.slice(
          0,
          4,
        )
          .map(
            ([m]) =>
              `<button class="pay" role="radio" aria-checked="${me.prefs.payment === m}" data-act="setpay" data-v="${m}"><span class="dot"></span>${m}</button>`,
          )
          .join("")}`,
      );
    else if (act === "setpay") {
      await api("/api/me/prefs", { method: "PATCH", body: { payment: v } });
      me = await api("/api/me");
      closeSheet();
      rProfile();
    } else if (act === "notif") {
      await api("/api/me/prefs", {
        method: "PATCH",
        body: { notifications: !me.prefs.notifications },
      });
      me = await api("/api/me");
      rProfile();
      $("[data-act=notif]").focus();
    } else if (act === "lang")
      sheet(
        `<h3>Language</h3><p class="sub">Choose your preferred language.</p>${["English", "ខ្មែរ (Khmer)"].map((l) => `<button class="pay" role="radio" aria-checked="${me.prefs.language === l}" data-act="setlang" data-v="${l}"><span class="dot"></span>${l}</button>`).join("")}`,
      );
    else if (act === "setlang") {
      await api("/api/me/prefs", { method: "PATCH", body: { language: v } });
      me = await api("/api/me");
      closeSheet();
      toast(
        v === "English"
          ? "Language set to English."
          : "Khmer translations are coming soon. Staying in English for now.",
      );
      rProfile();
    } else if (act === "help")
      sheet(
        `<h3>Help &amp; support</h3><p class="sub">Lost ticket, wrong charge or a blocked gate? Our team is on shift 06:00–22:00.</p><div class="card"><div class="kv"><span>Call</span><span>+855 23 000 111</span></div><div class="kv"><span>Email</span><span>help@smartpark.example</span></div></div><div class="row"><button class="btn primary" data-act="close">Close</button></div>`,
      );
    else if (act === "signout") {
      B.clear();
      sessionStorage.clear();
      toast("Demo session reset.");
      location.hash = "#/";
    }
  } catch (er) {
    toast(er.message, true);
    const b = e.target.closest("button");
    if (b) b.disabled = false;
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "veh") B.set({ vehicleId: e.target.value, resId: null });
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.id === "promo")
    $("[data-act=promo]").click();
});

// live counters
const p2 = (n) => String(Math.floor(n)).padStart(2, "0");
setInterval(() => {
  $$("[data-count]").forEach((el) => {
    const t = new Date(el.dataset.t).getTime(),
      k = el.dataset.count;
    if (k === "down") {
      const s = Math.max(0, (t - Date.now()) / 1000);
      el.textContent = `${p2(s / 60)}:${p2(s % 60)}`;
      if (s <= 0 && !el._x) {
        el._x = 1;
        setTimeout(route, 800);
      }
    } else if (k === "up") {
      const end = el.dataset.end
        ? new Date(el.dataset.end).getTime()
        : Date.now();
      const s = Math.max(0, (end - t) / 1000);
      el.textContent = `${Math.floor(s / 3600)}:${p2((s % 3600) / 60)}:${p2(s % 60)}`;
    } else if (k === "left") {
      const mins = Number(el.dataset.h) * 60 - (Date.now() - t) / 60000;
      el.textContent =
        mins >= 0
          ? `${Math.floor(mins / 60)}h ${Math.floor(mins % 60)}m of booked time left`
          : `Over time by ${Math.ceil(-mins)} min (15 min grace)`;
      el.style.color = mins < 0 ? "var(--red)" : "";
    } else if (k === "overfee") {
      const over = Math.max(
        0,
        (Date.now() - t) / 60000 - Number(el.dataset.h) * 60 - 15,
      );
      const fee = over > 0 ? Math.ceil(over / 60) * 1.0 : 0;
      el.textContent =
        fee > 0
          ? `Estimated overtime fee: ${money(fee)}`
          : "Within booked time / grace period ($0.00 overtime)";
      el.style.color = fee > 0 ? "var(--red)" : "";
    }
  });
}, 1000);
route();
