// SmartPark admin console
const root = $("#root");
const GREEN = [
  "Active",
  "Available",
  "Confirmed",
  "Successful",
  "On shift",
  "Success",
  "Open",
];
const AMBER = [
  "Pending",
  "Reserved",
  "Late",
  "Overstay",
  "Scheduled",
  "Paused",
  "Locked",
  "Full",
  "Invited",
];
const REDS = [
  "Failed",
  "Cancelled",
  "Lost ticket",
  "Maintenance",
  "Blacklisted",
  "Closed",
  "Occupied",
];
const BLUE = ["VIP", "Corporate", "Monthly Pass"];
const pill = (t) =>
  `<span class="pill ${GREEN.includes(t) ? "green" : AMBER.includes(t) ? "amber" : REDS.includes(t) ? "red" : BLUE.includes(t) ? "blue" : "grey"}">${esc(t)}</span>`;
const isoish = (s) => /^\d{4}-\d\d-\d\dT/.test(s || "");
const dur = (h) => `${h} ${h === 1 ? "hour" : "hours"}`;
const m0 = (n) =>
  "$" +
  Number(n).toLocaleString("en-US", {
    maximumFractionDigits: 2,
    minimumFractionDigits: Number(n) % 1 ? 2 : 0,
  });
const num = (n) => Number(n).toLocaleString("en-US");
const optsLots = async () =>
  (await api("/api/admin/lots")).map((l) => [l.id, l.name]);
const optsCust = async () =>
  (await api("/api/admin/customers")).rows.map((c) => [
    c.id,
    `${c.name} · ${c.plate || ""}`,
  ]);
const MEMB = ["Regular", "Monthly Pass", "VIP", "Corporate"];
const localNow = () => {
  const d = new Date(Date.now() + 36e5);
  d.setMinutes(0, 0, 0);
  return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
};

const ICONS = {
  dashboard:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
  lots: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  slots:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  customers:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="7" r="4"/><path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/><path d="M19 8v6M22 11h-6"/></svg>',
  reservations:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
  sessions:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  payments:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
  staff:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/></svg>',
  users:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  coupons:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1"/></svg>',
  gate: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 18h18M5 18V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v11"/><path d="M9 11h6"/></svg>',
  cashier:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
};

const PAGES = {
  lots: {
    t: "Parking Lots & Zones",
    s: "Manage lots, zones and opening hours",
    ep: "lots",
    table: "All lots",
    filter: ["Active", "Full", "Closed"],
    fkey: "status",
    stats: (r) => [
      ["Lots", r.length, "All locations"],
      ["Zones", r.reduce((a, x) => a + x.zones, 0), `Across ${r.length} lots`],
      [
        "Total slots",
        num(r.reduce((a, x) => a + x.slots, 0)),
        `${num(r.reduce((a, x) => a + x.free, 0))} free now`,
      ],
    ],
    cols: [
      ["Lot", (r) => esc(r.name), "b"],
      ["Zones", (r) => r.zones],
      ["Slots", (r) => r.slots],
      ["Open hours", (r) => esc(r.hours)],
      ["Rate / hour", (r) => money(r.rate)],
      ["Status", (r) => pill(r.status)],
    ],
    actions: (r) => [
      [r.status === "Closed" ? "Reopen" : "Close lot", "lotstatus"],
    ],
    add: {
      label: "+ Add lot",
      title: "Add lot",
      sub: "Set up a new parking location. Slots are created for you.",
      post: "lots",
      fields: [
        ["name", "Lot name", "text", "Enter lot name"],
        ["address", "Address", "text", "Enter street address"],
        ["hours", "Opening hours", "text", "06:00–22:00", "06:00–22:00"],
        ["rate", "Rate per hour ($)", "number", "1.00", "1"],
        [
          "zones",
          "Zones (comma separated)",
          "text",
          "Zone A, Zone B",
          "Zone A, Zone B",
        ],
        ["slots", "Total slots", "number", "60", "60"],
      ],
    },
  },
  slots: {
    t: "Smart Slots",
    s: "Live slot status from sensors & visual map",
    ep: "slots",
    server: true,
    table: "Slots",
    filter: ["Available", "Occupied", "Reserved", "Maintenance"],
    fkey: "status",
    stats: (r, d) => {
      const tot =
        d.counts.Available +
        d.counts.Occupied +
        d.counts.Reserved +
        d.counts.Maintenance;
      const pct = tot ? ((d.counts.Available / tot) * 100).toFixed(1) : "0.0";
      return [
        ["Available", num(d.counts.Available), `${pct}% of slots`],
        ["Occupied", num(d.counts.Occupied), "Sensor confirmed"],
        ["Reserved", d.counts.Reserved, "Held for arrivals"],
        ["Maintenance", d.counts.Maintenance, "Out of service"],
      ];
    },
    cols: [
      ["Slot", (r) => esc(r.code), "b"],
      ["Lot", (r) => esc(r.lot)],
      ["Type", (r) => esc(r.type)],
      ["Zone", (r) => esc(r.zone)],
      ["Sensor ID", (r) => esc(r.sensor)],
      ["Updated", (r) => esc(r.updated)],
      ["Status", (r) => pill(r.status)],
    ],
    actions: (r) =>
      r.status === "Maintenance"
        ? [["Restore", "slotok"]]
        : r.status === "Available"
          ? [["Maintenance", "slotmaint"]]
          : [],
    add: {
      label: "+ Add slot",
      title: "Add slot",
      sub: "Register a new slot and its sensor.",
      post: "slots",
      fields: [
        ["lotId", "Lot", "select", optsLots],
        ["zone", "Zone", "text", "Zone A"],
        ["code", "Slot code", "text", "A21"],
        [
          "type",
          "Type",
          "select",
          [
            ["Standard", "Standard"],
            ["EV Charging", "EV Charging"],
            ["VIP", "VIP"],
          ],
        ],
      ],
    },
  },
  customers: {
    t: "Vehicles & Customers",
    s: "Customer profiles and registered vehicles",
    ep: "customers",
    table: "Customers",
    filter: MEMB.concat("Blacklisted"),
    fkey: "membership",
    stats: (r, d) => [
      ["Customers", num(d.stats.customers), "Registered profiles"],
      ["Vehicles", num(d.stats.vehicles), "Saved plates"],
      ["Passes / VIP", d.stats.passes, "Monthly, VIP & Corporate"],
    ],
    cols: [
      ["Name", (r) => esc(r.name), "b"],
      ["Phone", (r) => esc(r.phone)],
      ["Plate", (r) => esc(r.plate)],
      ["Visits", (r) => r.visits],
      ["Membership", (r) => pill(r.membership)],
    ],
    add: {
      label: "+ Add customer",
      title: "Add customer",
      sub: "Create a customer profile with a registered vehicle.",
      post: "customers",
      fields: [
        ["name", "Full name", "text", "Sokha Chan"],
        ["phone", "Phone", "text", "+855 12 345 678"],
        ["plate", "Plate number", "text", "PP 2A-1234"],
        ["membership", "Membership", "select", MEMB.map((m) => [m, m])],
      ],
    },
  },
  reservations: {
    t: "Reservations",
    s: "Bookings made in the app and online",
    ep: "reservations",
    table: "Reservations",
    filter: ["Confirmed", "Pending", "Completed", "Cancelled", "Expired"],
    fkey: "status",
    stats: (r, d) => [
      ["Total", d.stats.today, "All statuses"],
      ["Confirmed", d.stats.confirmed, "Paid and held"],
      ["Pending", d.stats.pending, "Waiting for payment"],
    ],
    cols: [
      ["ID", (r) => esc(r.id), "b"],
      ["Customer", (r) => esc(r.customer)],
      ["Lot · slot", (r) => `${esc(r.lot)} · ${esc(r.code)}`],
      ["Arrival", (r) => when(r.arrival, true)],
      ["Duration", (r) => dur(r.hours)],
      ["Amount", (r) => money(r.amount)],
      ["Status", (r) => pill(r.status)],
    ],
    actions: (r) =>
      r.status === "Pending"
        ? [
            ["Confirm", "rconfirm"],
            ["Cancel", "rcancel"],
          ]
        : r.status === "Confirmed"
          ? [["Cancel", "rcancel"]]
          : [],
    add: {
      label: "+ New booking",
      title: "New booking",
      sub: "Book a slot for a customer. Marked as paid in cash.",
      post: "reservations",
      fields: [
        ["customerId", "Customer", "select", optsCust],
        ["lotId", "Lot", "select", optsLots],
        ["code", "Slot code", "text", "A07"],
        ["arrival", "Arrival", "datetime-local", "", localNow],
        ["hours", "Duration (hours)", "number", "2", "2"],
      ],
    },
  },
  sessions: {
    t: "Entry / Exit & Tickets",
    s: "Gate activity and parking sessions",
    ep: "sessions",
    table: "Parking sessions",
    filter: ["Active", "Overstay", "Completed", "Lost ticket"],
    fkey: "status",
    stats: (r, d) => [
      ["Entries", d.stats.entries, "All gates"],
      ["Completed", d.stats.exits, "Exited vehicles"],
      ["Overstay now", d.stats.overstay, "Needs attention"],
    ],
    cols: [
      ["Ticket", (r) => esc(r.id), "b"],
      ["Plate", (r) => esc(r.plate)],
      ["Entry", (r) => esc(r.entry)],
      ["Exit", (r) => esc(r.exit)],
      ["Gate", (r) => esc(r.gate)],
      ["Duration", (r) => esc(r.dur)],
      ["Session", (r) => pill(r.status)],
    ],
    actions: (r) =>
      r.status === "Active" ||
      r.status === "Overstay" ||
      r.status === "Lost ticket"
        ? [["Check out", "sexit"]]
        : [],
    add: {
      label: "+ Manual ticket",
      title: "Manual ticket",
      sub: "Issue a ticket for a vehicle entering without a booking.",
      post: "sessions",
      fields: [
        ["plate", "Plate number", "text", "PP 2A-1234"],
        [
          "gate",
          "Gate",
          "select",
          ["Gate 1", "Gate 2", "Gate 3"].map((g) => [g, g]),
        ],
        ["slot", "Slot (optional)", "text", "A07"],
        ["hours", "Hours paid", "number", "1", "1"],
      ],
    },
  },
  payments: {
    t: "Fees & Payments",
    s: "Invoices, payments and refunds (simulated demo)",
    ep: "payments",
    table: "Recent payments",
    filter: ["Successful", "Pending", "Failed", "Refunded"],
    fkey: "status",
    stats: (r, d) => [
      ["Revenue today", m0(d.stats.revenue), "Simulated total", "up"],
      ["Transactions", d.stats.tx, "Recorded invoices"],
      ["Refunds", m0(d.stats.refunds), `${d.stats.refundCount} refunded`],
    ],
    cols: [
      ["Invoice", (r) => esc(r.id), "b"],
      ["Reference", (r) => esc(r.ref)],
      ["Method", (r) => esc(r.method)],
      ["Amount", (r) => money(r.amount)],
      ["Time", (r) => esc(r.time)],
      ["Status", (r) => pill(r.status)],
    ],
    add: {
      label: "+ Record payment",
      title: "Record payment",
      sub: "Log a cash or manual payment against a ticket or booking.",
      post: "payments",
      fields: [
        ["ref", "Ticket or booking", "text", "T-88213"],
        [
          "method",
          "Method",
          "select",
          ["Cash", "KHQR", "ABA Pay", "Wing", "Card"].map((m) => [m, m]),
        ],
        ["amount", "Amount ($)", "number", "2.00"],
      ],
    },
  },
  staff: {
    t: "Staff",
    s: "Shifts, attendance and payroll",
    ep: "staff",
    table: "Today’s roster",
    filter: ["On shift", "Late", "Off"],
    fkey: "status",
    stats: (r, d) => [
      ["Staff", d.stats.total, "All roles"],
      ["On shift now", d.stats.onShift, "Active staff"],
      ["Late today", d.stats.late, "Check-in after 08:10"],
    ],
    cols: [
      ["Name", (r) => esc(r.name), "b"],
      ["Role", (r) => esc(r.role)],
      ["Lot", (r) => esc(r.lot)],
      ["Shift", (r) => esc(r.shift)],
      ["Check-in", (r) => esc(r.checkIn)],
      ["Status", (r) => pill(r.status)],
    ],
    actions: (r) =>
      r.status === "Off"
        ? [["Check in", "scheckin"]]
        : [["Check out", "scheckout"]],
    add: {
      label: "+ Add staff",
      title: "Add staff member",
      sub: "Add someone to the roster.",
      post: "staff",
      fields: [
        ["name", "Full name", "text", "Chenda Phal"],
        [
          "role",
          "Role",
          "select",
          ["Cashier", "Gate Operator", "Security", "Manager"].map((m) => [
            m,
            m,
          ]),
        ],
        ["lot", "Lot", "text", "Central Market Lot"],
        ["shift", "Shift", "text", "08:00–17:00", "08:00–17:00"],
      ],
    },
  },
  users: {
    t: "Users & Security",
    s: "Accounts, roles and login history",
    ep: "users",
    table: "Login history",
    filter: ["Success", "Failed", "Locked", "Invited"],
    fkey: "result",
    stats: (r, d) => [
      ["Successful logins", num(d.stats.active), "Recorded sessions"],
      ["Roles", d.stats.roles, "Admin, Staff, Customer"],
      ["Failed logins", d.stats.failed, "Security alerts"],
    ],
    cols: [
      ["User", (r) => esc(r.user), "b"],
      ["Role", (r) => esc(r.role)],
      ["IP address", (r) => esc(r.ip)],
      ["Time", (r) => (isoish(r.at) ? when(r.at, true) : esc(r.at))],
      ["Device", (r) => esc(r.device)],
      ["Result", (r) => pill(r.result)],
    ],
    add: {
      label: "+ Add user",
      title: "Add user",
      sub: "Invite a new staff or admin account.",
      post: "users",
      fields: [
        ["user", "Username", "text", "sokha.c"],
        ["role", "Role", "select", ["Staff", "Admin"].map((m) => [m, m])],
      ],
    },
  },
  coupons: {
    t: "Promotions",
    s: "Coupons, passes and extra services",
    ep: "coupons",
    table: "Coupons",
    filter: ["Active", "Scheduled", "Paused", "Expired"],
    fkey: "status",
    stats: (r, d) => [
      ["Active coupons", d.stats.active, "Running now"],
      ["Redeemed", d.stats.redeemed, "Total redemptions"],
      ["Scheduled / Expired", d.stats.expiring, "Non-active codes"],
    ],
    cols: [
      ["Code", (r) => esc(r.code), "b"],
      [
        "Discount",
        (r) =>
          r.kind === "percent"
            ? r.value + "% off"
            : r.kind === "freeHours"
              ? r.value + " free hours"
              : money(r.value) + " off",
      ],
      ["Valid", (r) => esc(r.valid)],
      ["Used", (r) => r.used],
      ["Applies to", (r) => esc(r.applies)],
      ["Status", (r) => pill(r.status)],
    ],
    actions: (r) =>
      r.status === "Active" || r.status === "Paused"
        ? [[r.status === "Active" ? "Pause" : "Resume", "cpause"]]
        : [],
    add: {
      label: "+ New coupon",
      title: "New coupon",
      sub: "Create a discount code customers can use at checkout.",
      post: "coupons",
      fields: [
        ["code", "Code", "text", "SUMMER10"],
        [
          "kind",
          "Type",
          "select",
          [
            ["percent", "Percent off"],
            ["flat", "Dollar amount off"],
            ["freeHours", "Free hours"],
          ],
        ],
        ["value", "Value", "number", "10"],
        ["valid", "Valid", "text", "01 Dec – 31 Dec"],
      ],
    },
  },
};
const NAV = [
  ["dashboard", "Dashboard"],
  ["lots", "Parking Lots & Zones"],
  ["slots", "Smart Slots"],
  ["customers", "Vehicles & Customers"],
  ["reservations", "Reservations"],
  ["sessions", "Entry / Exit & Tickets"],
  ["payments", "Fees & Payments"],
  ["staff", "Staff"],
  ["users", "Users & Security"],
  ["coupons", "Promotions"],
];
const OPS = [
  ["gate", "Gate operator"],
  ["cashier", "Cashier & shifts"],
];
let state = { q: "", f: "", lotId: "", slotView: "map" },
  current = "",
  rid = 0,
  rowsCache = [];

// ---------- auth + shell ----------
async function boot() {
  try {
    await api("/api/admin/me");
    showApp();
  } catch {
    showLogin();
  }
}
function showLogin(msg) {
  root.innerHTML = `<div class="login"><form class="box" id="lf"><div class="brand"><div class="logo">P</div>SmartPark</div><h1>Admin sign in</h1><p class="mut" style="margin:0 0 20px">Manage lots, slots, bookings and payments.</p>
  <label class="field"><span>Username</span><input class="input" name="u" autocomplete="username" required autofocus></label><label class="field"><span>Password</span><input class="input" name="p" type="password" autocomplete="current-password" required></label>
  <p class="err" id="le" role="alert">${esc(msg || "")}</p><button class="btn primary block" style="margin-top:8px">Sign in</button><div class="hint">Demo login: <b>admin</b> / <b>admin123</b></div></form></div>`;
  $("#lf").onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    const b = $("button", f);
    b.disabled = true;
    try {
      await api("/api/admin/login", {
        method: "POST",
        body: { username: f.u.value, password: f.p.value },
      });
      showApp();
    } catch (er) {
      $("#le").textContent = er.message;
      b.disabled = false;
    }
  };
}
function showApp() {
  root.innerHTML = `<div class="shell"><aside class="side"><div class="brand"><div class="logo">P</div>SmartPark</div><nav aria-label="Admin">${NAV.map(([k, l]) => `<a href="#/${k}" data-k="${k}">${ICONS[k] || ""}${l}</a>`).join("")}<h6>Operations</h6>${OPS.map(([k, l]) => `<a href="#/${k}" data-k="${k}">${ICONS[k] || ""}${l}</a>`).join("")}</nav><div class="side-foot"><a href="/app" target="_blank">Customer App ↗</a><a href="/" target="_blank">Landing Page ↗</a></div></aside>
  <main class="main" id="main" tabindex="-1"></main></div>`;
  route();
}
window.addEventListener("hashchange", () => $("#main") && route());
function head(title, sub) {
  return `<div class="head"><div><h1>${esc(title)}</h1><p>${esc(sub)}</p></div><div class="who"><button id="whoBtn" aria-haspopup="menu" aria-expanded="false"><span class="dot">A</span>Admin</button></div></div>`;
}
document.addEventListener("click", async (e) => {
  const w = e.target.closest("#whoBtn");
  if (w) {
    const ex = $(".menu");
    if (ex) {
      ex.remove();
      w.setAttribute("aria-expanded", "false");
    } else {
      w.setAttribute("aria-expanded", "true");
      w.parentElement.insertAdjacentHTML(
        "beforeend",
        '<div class="menu" role="menu"><button role="menuitem" data-a="logout">Sign out</button></div>',
      );
    }
    return;
  }
  if (e.target.dataset.a === "logout") {
    await api("/api/admin/logout", { method: "POST" });
    showLogin();
    return;
  }
  const m = $(".menu");
  if (m) m.remove();
});
async function guard(fn) {
  try {
    return await fn();
  } catch (e) {
    if (e.status === 401) {
      showLogin("Your session ended. Sign in again.");
    } else toast(e.message, true);
  }
}

async function route() {
  const k = location.hash.replace(/^#\/?/, "") || "dashboard";
  const id = ++rid;
  current = k;
  $$(".side a[data-k]").forEach((a) =>
    a.dataset.k === k
      ? a.setAttribute("aria-current", "page")
      : a.removeAttribute("aria-current"),
  );
  const main = $("#main");
  state = {
    q: "",
    f: "",
    lotId: state.lotId || "central",
    slotView: state.slotView || "map",
  };
  document.title =
    "SmartPark Admin – " +
    ((PAGES[k] && PAGES[k].t) ||
      {
        dashboard: "Dashboard",
        gate: "Gate operator",
        cashier: "Cashier & shifts",
      }[k] ||
      "");
  main.innerHTML =
    '<div class="skel" style="height:40px;width:300px;margin-bottom:20px"></div><div class="skel" style="height:110px;margin-bottom:20px"></div><div class="skel" style="height:300px"></div>';
  await guard(async () => {
    if (k === "dashboard") await rDash(id);
    else if (k === "gate") await rGate(id);
    else if (k === "cashier") await rCashier(id);
    else if (PAGES[k]) await rTable(id, k);
    else location.hash = "#/dashboard";
  });
}

// ---------- dashboard ----------
async function rDash(id) {
  const d = await api("/api/admin/dashboard");
  if (id !== rid) return;
  const max = Math.max(1, ...d.history.map((h) => h[1]));
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const sc = d.statusCounts || {
    Available: d.available,
    Occupied: d.occupied,
    Reserved: d.reserved,
    Maintenance: 0,
  };
  const pctOf = (n) => (d.total ? ((n / d.total) * 100).toFixed(1) : "0");
  const deltaSign = d.revenueDelta >= 0 ? "+" : "";
  const deltaCls = d.revenueDelta >= 0 ? "up" : "down";
  $("#main").innerHTML =
    head("Dashboard", `${today}  ·  All lots (Live & Simulated Demo)`) +
    `
  <div class="stats">
    <div class="stat"><small>Total slots</small><b>${num(d.total)}</b><span>${d.lots} lots, ${d.zones} zones</span></div>
    <div class="stat"><small>Available now</small><b>${num(d.available)}</b><span>${pctOf(d.available)}% free</span></div>
    <div class="stat"><small>Occupancy</small><b>${d.occupancy}%</b><span>${num(d.occupied + d.reserved)} slots in use</span></div>
    <div class="stat"><small>Revenue today</small><b>${m0(d.revenueToday)}</b><span class="${deltaCls}">${deltaSign}${d.revenueDelta}% vs yesterday</span></div>
  </div>
  <div class="two">
    <div class="panel">
      <h2>Revenue, last 7 days <button class="btn" data-x="export" style="height:34px;font-size:13px">Export CSV</button></h2>
      <div class="chart" role="img" aria-label="Revenue by day">${d.history.map(([l, v]) => `<div><b>${m0(v)}</b><i style="height:${Math.max(8, Math.round((v / max) * 130))}px"></i>${l}</div>`).join("")}</div>
    </div>
    <div class="panel">
      <h2>Parking occupancy</h2>
      <div class="occ-stack" aria-label="Slot status breakdown">
        <span style="width:${pctOf(sc.Available)}%;background:var(--green)" title="Available: ${sc.Available}"></span>
        <span style="width:${pctOf(sc.Occupied)}%;background:var(--red)" title="Occupied: ${sc.Occupied}"></span>
        <span style="width:${pctOf(sc.Reserved)}%;background:var(--amber)" title="Reserved: ${sc.Reserved}"></span>
        <span style="width:${pctOf(sc.Maintenance)}%;background:var(--grey)" title="Maintenance: ${sc.Maintenance}"></span>
      </div>
      <div class="occ-legend">
        <div><span><i style="background:var(--green)"></i>Available</span><b>${sc.Available}</b></div>
        <div><span><i style="background:var(--red)"></i>Occupied</span><b>${sc.Occupied}</b></div>
        <div><span><i style="background:var(--amber)"></i>Reserved</span><b>${sc.Reserved}</b></div>
        <div><span><i style="background:var(--grey)"></i>Maintenance</span><b>${sc.Maintenance}</b></div>
      </div>
      ${d.zoneOcc.map(([n, p]) => `<div class="zb"><div class="t"><span>${esc(n)}</span><span>${p}%</span></div><div class="bar"><i style="width:${p}%;background:${p > 85 ? "var(--red)" : p > 60 ? "var(--amber)" : "var(--green)"}"></i></div></div>`).join("")}
    </div>
  </div>
  <div class="panel"><h2>Live entries &amp; exits <a href="#/sessions" style="font-size:13px">View all →</a></h2><div class="tw"><table><thead><tr><th>Entry</th><th>Plate</th><th>Slot</th><th>Gate</th><th>Duration</th><th>Status</th></tr></thead><tbody>${d.live.map((r) => `<tr><td>${esc(r.entry)}</td><td class="b">${esc(r.plate)}</td><td>${esc(r.slot)}</td><td>${esc(r.gate)}</td><td>${esc(r.dur)}</td><td>${pill(r.status)}</td></tr>`).join("")}</tbody></table></div></div>
  <div class="panel"><h2>Reservations breakdown</h2><div class="rc">${Object.entries(
    d.resCounts,
  )
    .map(([k, v]) => `<div><b>${v}</b><small>${k}</small></div>`)
    .join(
      "",
    )}</div><p class="note">Pending bookings hold their slot for 10 minutes while simulated payment completes.</p></div>`;
  $("[data-x=export]").onclick = () => {
    const csv = "Day,Revenue\n" + d.history.map((h) => h.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "revenue-7-days.csv";
    a.click();
    toast("Revenue exported as CSV.");
  };
}

// ---------- generic table pages ----------
async function rTable(id, k) {
  const P = PAGES[k];
  const epUrl =
    k === "slots" && state.lotId
      ? `${P.ep}?lotId=${encodeURIComponent(state.lotId)}`
      : P.ep;
  const [data, lots] = await Promise.all([
    api("/api/admin/" + epUrl),
    k === "slots" ? api("/api/admin/lots") : Promise.resolve(null),
  ]);
  if (id !== rid) return;
  const rows = Array.isArray(data) ? data : data.rows;
  rowsCache = rows;
  P._data = data;
  $("#main").innerHTML =
    head(P.t, P.s) +
    `<div class="stats" id="statsRow">${P.stats(rows, data)
      .map(
        ([l, v, s, c]) =>
          `<div class="stat"><small>${l}</small><b>${v}</b><span class="${c || ""}">${s}</span></div>`,
      )
      .join("")}</div>
  <div class="bar-t">
    <input class="input" id="q" type="search" placeholder="Search..." aria-label="Search">
    ${k === "slots" && lots ? `<select id="lotFilter" aria-label="Lot filter"><option value="">All lots</option>${lots.map((l) => `<option value="${esc(l.id)}" ${state.lotId === l.id ? "selected" : ""}>${esc(l.name)}</option>`).join("")}</select>` : ""}
    <select id="f" aria-label="Filter"><option value="">Filter: all</option>${P.filter.map((o) => `<option>${o}</option>`).join("")}</select>
    ${k === "slots" ? `<div class="view-seg" role="group" aria-label="Slot view"><button type="button" data-sv="map" aria-pressed="${state.slotView === "map"}">Slot Map</button><button type="button" data-sv="table" aria-pressed="${state.slotView === "table"}">Table</button></div>` : ""}
    <button class="btn primary" data-x="add">${P.add.label}</button>
  </div>
  <div class="panel" id="dataPanel"></div>`;
  drawRows(k);
  let tm;
  $("#q").oninput = (e) => {
    state.q = e.target.value;
    if (P.server) {
      clearTimeout(tm);
      tm = setTimeout(() => reloadServer(k), 220);
    } else drawRows(k);
  };
  $("#f").onchange = (e) => {
    state.f = e.target.value;
    P.server ? reloadServer(k) : drawRows(k);
  };
  if (k === "slots") {
    $("#lotFilter").onchange = (e) => {
      state.lotId = e.target.value;
      reloadServer(k);
    };
    $$("[data-sv]").forEach(
      (btn) =>
        (btn.onclick = () => {
          state.slotView = btn.dataset.sv;
          $$("[data-sv]").forEach((b) =>
            b.setAttribute("aria-pressed", b.dataset.sv === state.slotView),
          );
          drawRows(k);
        }),
    );
  }
  $("[data-x=add]").onclick = () => openAdd(k);
}
function drawRows(k) {
  const P = PAGES[k],
    q = state.q.toLowerCase();
  let rows = rowsCache;
  if (!P.server) {
    if (state.f) rows = rows.filter((r) => r[P.fkey] === state.f);
    if (q)
      rows = rows.filter((r) =>
        JSON.stringify(Object.values(r)).toLowerCase().includes(q),
      );
  }
  const panel = $("#dataPanel");
  if (k === "slots" && state.slotView === "map") {
    panel.innerHTML = `<h2>Visual Slot Map (${rows.length} shown)</h2>
    <div class="slot-legend">
      <span><i style="background:var(--green-soft);border:1px solid #86EFAC"></i>Available</span>
      <span><i style="background:var(--red-soft);border:1px solid #FCA5A5"></i>Occupied</span>
      <span><i style="background:var(--amber-soft);border:1px solid #FCD34D"></i>Reserved</span>
      <span><i style="background:var(--grey-soft);border:1px solid #CBD5E1"></i>Maintenance</span>
    </div>
    ${rows.length ? `<div class="admin-grid">${rows.map((r) => `<button class="aslot ${esc(r.status)}" data-slot-inspect="${esc(r.code)}" data-lot="${esc(r.lotId)}" title="${esc(r.lot)} · ${esc(r.zone)}">${esc(r.code)}<small>${esc(r.zone)}</small></button>`).join("")}</div>` : '<p class="mut" style="text-align:center;padding:24px 0">No slots match your filter.</p>'}`;
    return;
  }
  const span = P.cols.length + (P.actions ? 1 : 0);
  panel.innerHTML = `<h2>${P.table}</h2><div class="tw"><table><thead><tr>${P.cols.map((c) => `<th>${c[0]}</th>`).join("")}${P.actions ? "<th></th>" : ""}</tr></thead><tbody>
  ${
    rows.length
      ? rows
          .map(
            (r) =>
              `<tr>${P.cols.map((c) => `<td class="${c[2] || ""}">${c[1](r)}</td>`).join("")}${
                P.actions
                  ? `<td><div class="tact">${P.actions(r)
                      .map(
                        ([l, a]) =>
                          `<button data-row="${esc(r.id || r.code)}" data-lot="${esc(r.lotId || "")}" data-do="${a}">${l}</button>`,
                      )
                      .join("")}</div></td>`
                  : ""
              }</tr>`,
          )
          .join("")
      : `<tr><td colspan="${span}" class="empty-row">Nothing matches. Try a different search or filter.</td></tr>`
  }
  </tbody></table></div>`;
}
async function reloadServer(k) {
  const P = PAGES[k];
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.f) params.set(P.fkey, state.f);
  if (k === "slots" && state.lotId) params.set("lotId", state.lotId);
  const d = await guard(() => api(`/api/admin/${P.ep}?${params.toString()}`));
  if (!d || current !== k) return;
  rowsCache = d.rows;
  P._data = d;
  const sr = $("#statsRow");
  if (sr)
    sr.innerHTML = P.stats(d.rows, d)
      .map(
        ([l, v, s, c]) =>
          `<div class="stat"><small>${l}</small><b>${v}</b><span class="${c || ""}">${s}</span></div>`,
      )
      .join("");
  drawRows(k);
}
document.addEventListener("click", async (e) => {
  const ins = e.target.closest("[data-slot-inspect]");
  if (ins) {
    const r = rowsCache.find(
      (x) => x.code === ins.dataset.slotInspect && x.lotId === ins.dataset.lot,
    );
    if (!r) return;
    sheet(
      `<h3>Slot ${esc(r.code)}</h3><p class="sub">${esc(r.lot)} · ${esc(r.zone)}</p>
      <div class="kvl" style="margin-bottom:16px">
        <span class="mut">Status</span><b>${pill(r.status)}</b>
        <span class="mut">Type</span><b>${esc(r.type)}</b>
        <span class="mut">Sensor ID</span><b>${esc(r.sensor)}</b>
        <span class="mut">Last updated</span><b>${esc(r.updated)}</b>
      </div>
      <div class="row">
        <button class="btn" data-set-slot="available" data-lot="${esc(r.lotId)}" data-code="${esc(r.code)}">Set Available</button>
        <button class="btn" data-set-slot="occupied" data-lot="${esc(r.lotId)}" data-code="${esc(r.code)}">Set Occupied</button>
        <button class="btn danger" data-set-slot="maintenance" data-lot="${esc(r.lotId)}" data-code="${esc(r.code)}">Maintenance</button>
      </div>`,
      { center: true },
    );
    return;
  }
  const ss = e.target.closest("[data-set-slot]");
  if (ss) {
    await guard(async () => {
      await api(`/api/admin/slots/${ss.dataset.lot}/${ss.dataset.code}`, {
        method: "PATCH",
        body: { status: ss.dataset.setSlot },
      });
      closeSheet();
      toast("Slot updated.");
      reloadServer("slots");
    });
    return;
  }
  const b = e.target.closest("[data-do]");
  if (!b) return;
  const row = b.dataset.row,
    a = b.dataset.do;
  await guard(async () => {
    const map = {
      lotstatus: () => {
        const r = rowsCache.find((x) => x.id === row);
        return api("/api/admin/lots/" + row, {
          method: "PATCH",
          body: { status: r.status === "Closed" ? "Active" : "Closed" },
        });
      },
      slotmaint: () =>
        api(`/api/admin/slots/${b.dataset.lot}/${row}`, {
          method: "PATCH",
          body: { status: "maintenance" },
        }),
      slotok: () =>
        api(`/api/admin/slots/${b.dataset.lot}/${row}`, {
          method: "PATCH",
          body: { status: "available" },
        }),
      rconfirm: () =>
        api("/api/admin/reservations/" + row, {
          method: "PATCH",
          body: { status: "confirmed" },
        }),
      rcancel: () =>
        api("/api/admin/reservations/" + row, {
          method: "PATCH",
          body: { status: "cancelled" },
        }),
      sexit: () =>
        api("/api/admin/sessions/" + row, {
          method: "PATCH",
          body: { action: "exit" },
        }),
      scheckin: () =>
        api("/api/admin/staff/" + row, {
          method: "PATCH",
          body: { action: "checkin" },
        }),
      scheckout: () =>
        api("/api/admin/staff/" + row, {
          method: "PATCH",
          body: { action: "checkout" },
        }),
      cpause: () => api("/api/admin/coupons/" + row, { method: "PATCH" }),
    };
    b.disabled = true;
    await map[a]();
    toast("Updated.");
    route();
  });
});
async function openAdd(k) {
  const A = PAGES[k].add;
  const fields = await Promise.all(
    A.fields.map(async (f) => {
      let o = f[3];
      if (f[2] === "select") o = typeof o === "function" ? await o() : o;
      return [f[0], f[1], f[2], o, typeof f[4] === "function" ? f[4]() : f[4]];
    }),
  );
  sheet(
    `<form id="af"><h3>${A.title}</h3><p class="sub">${A.sub}</p>${fields.map(([n, l, t, o, d]) => `<label class="field"><span>${l}</span>${t === "select" ? `<select class="input" name="${n}">${o.map(([v, lab]) => `<option value="${esc(v)}">${esc(lab)}</option>`).join("")}</select>` : `<input class="input" name="${n}" type="${t}" placeholder="${esc(o || "")}" value="${esc(d || "")}" ${t === "number" ? 'step="any" min="0"' : ""}>`}</label>`).join("")}<p class="err" id="ae" role="alert"></p>
  <div class="row"><button type="button" class="btn" data-x="cancel">Cancel</button><button class="btn primary">Save</button></div></form>`,
    { center: true },
  );
  $("#af [data-x=cancel]").onclick = closeSheet;
  $("#af").onsubmit = async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    if (body.arrival) body.arrival = new Date(body.arrival).toISOString();
    const btn = $("#af .primary");
    btn.disabled = true;
    try {
      await api("/api/admin/" + A.post, { method: "POST", body });
      closeSheet();
      toast("Saved.");
      route();
    } catch (er) {
      if (er.status === 401) {
        closeSheet();
        showLogin("Your session ended. Sign in again.");
      } else {
        $("#ae").textContent = er.message;
        btn.disabled = false;
      }
    }
  };
}

// ---------- gate operator ----------
async function rGate(id) {
  const log = await api("/api/admin/gate/log");
  if (id !== rid) return;
  $("#main").innerHTML =
    head(
      "Gate operator",
      "ANPR camera, ticket scans and manual barrier control",
    ) +
    `
  <div class="cols"><div><div class="panel"><h2>Live ANPR camera (Gate 1)</h2><div class="anpr"><span class="live">LIVE</span><div class="plate">PP-1234</div><small>ANPR feed · 98.4% confidence</small></div></div>
  <div class="panel"><h2>QR / barcode ticket scan</h2><div style="display:flex;gap:8px"><input class="input" id="tk" placeholder="SP-1120-0417" aria-label="Ticket code" autocomplete="off"><button class="btn primary" data-g="verify">Verify</button></div><div id="vr"></div></div>
  <div class="panel"><h2>Manual barrier control</h2><div style="display:flex;gap:10px"><button class="btn primary" style="flex:1" data-g="open">Open barrier</button><button class="btn" style="flex:1" data-g="close">Close barrier</button></div><p class="note">Operator: Sokha Dara · All overrides are logged.</p></div></div>
  <div><div class="alert red"><b>Plate mismatch alert (exit)</b><p>Ticket SP-1120-0047 is PP-1234, but exit scanned PP-9988.</p><div class="row"><button class="btn danger" data-g="note" data-n="Exit held and escalated: ticket SP-1120-0047 plate mismatch (PP-1234 vs PP-9988)">Hold &amp; escalate</button><button class="btn" data-g="note" data-n="Viewed entry photo for SP-1120-0047">View entry photo</button></div></div>
  <div class="alert amber"><b>Blacklist / unpaid fee warning</b><p>Plate PP-5678 owes $4.50 from 12 Nov.</p><div class="row"><button class="btn primary" data-g="collect">Collect $4.50 now</button><button class="btn" data-g="note" data-n="Entry denied for PP-5678 (unpaid fee $4.50)">Deny entry</button></div></div>
  <div class="alert blue"><b>Lost ticket verification</b><p>Verify the owner’s national ID and the entry plate photo, then charge the $5.00 lost-ticket fee.</p><div class="row"><button class="btn primary" data-g="lost">Verify ID &amp; issue exit</button></div></div>
  <div class="panel"><h2>Gate log</h2><ul class="log" id="gl">${logHtml(log)}</ul></div></div></div>`;
}
const logHtml = (l) =>
  l.length
    ? l
        .map((e) => `<li><time>${esc(e.time)}</time>${esc(e.text)}</li>`)
        .join("")
    : '<li class="mut">No gate activity yet.</li>';
async function refreshLog() {
  const l = await api("/api/admin/gate/log");
  const el = $("#gl");
  el && (el.innerHTML = logHtml(l));
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-g]");
  if (!b) return;
  const g = b.dataset.g;
  await guard(async () => {
    if (g === "verify") {
      const t = $("#tk").value.trim();
      if (!t) return toast("Enter or scan a ticket code first.", true);
      try {
        const r = await api("/api/admin/gate/verify", {
          method: "POST",
          body: { ticket: t },
        });
        $("#vr").innerHTML =
          `<div class="res ${r.ok ? "ok" : "no"}">${esc(r.message)}</div>`;
      } catch (er) {
        $("#vr").innerHTML = `<div class="res no">${esc(er.message)}</div>`;
      }
    } else if (g === "open" || g === "close") {
      await api("/api/admin/gate/barrier", {
        method: "POST",
        body: { action: g },
      });
      toast(g === "open" ? "Barrier opened." : "Barrier closed.");
    } else if (g === "note") {
      await api("/api/admin/gate/barrier", {
        method: "POST",
        body: { action: "note", note: b.dataset.n },
      });
      toast("Logged.");
    } else if (g === "collect") {
      await api("/api/admin/payments", {
        method: "POST",
        body: { ref: "PP-5678-FEE", method: "Cash", amount: 4.5 },
      });
      await api("/api/admin/gate/barrier", {
        method: "POST",
        body: {
          action: "note",
          note: "Collected $4.50 unpaid fee from PP-5678",
        },
      });
      toast("$4.50 collected and recorded.");
    } else if (g === "lost") {
      await api("/api/admin/payments", {
        method: "POST",
        body: { ref: "LOST-TICKET", method: "Cash", amount: 5 },
      });
      await api("/api/admin/gate/barrier", {
        method: "POST",
        body: {
          action: "note",
          note: "Lost ticket verified; $5.00 fee charged; exit issued",
        },
      });
      toast("Exit issued. $5.00 fee recorded.");
    }
    refreshLog();
  });
});

// ---------- cashier ----------
async function rCashier(id) {
  const c = await api("/api/admin/cashier");
  if (id !== rid) return;
  const closed = !c.open;
  $("#main").innerHTML =
    head(
      "Cashier & shifts",
      "Cash reconciliation, refunds and mall validation",
    ) +
    `
  <div class="cols"><div><div class="panel"><h2>Shift cash reconciliation ${closed ? '<span class="pill grey">Closed</span>' : '<span class="pill green">Open</span>'}</h2>
  <div class="kvl"><span class="mut">Opening float</span><b>${money(c.float)}</b><span class="mut">Cash collected (system)</span><b>${money(c.cashIn)}</b><span class="mut">Expected drawer total</span><b>${money(c.expected)}</b><span class="mut">Cash count variance</span><b style="color:${c.variance ? "var(--red)" : "var(--green)"}">${money(c.variance || 0)}</b></div>
  ${closed ? `<button class="btn primary block" style="margin-top:16px" data-c="open">Open new shift</button>` : `<label class="field" style="margin-top:16px"><span>Cash counted in drawer ($)</span><input class="input" id="cc" type="number" step="0.01" min="0" placeholder="${c.expected.toFixed(2)}"></label><button class="btn primary block" data-c="close">Close shift</button>`}</div>
  <div class="panel"><h2>Tenant / mall validation (2 hrs free)</h2><p class="mut" style="margin:0 0 10px">Enter the partner promo code from the store receipt.</p><div style="display:flex;gap:8px"><input class="input" id="vc" placeholder="MALL2H" autocomplete="off" aria-label="Promo code"><button class="btn primary" data-c="validate">Validate</button></div><div id="vm"></div></div></div>
  <div><div class="panel"><h2>Issue refund</h2><p class="mut" style="margin:0 0 12px">Cancelled more than 1 hour before start: 80% refund. A manager PIN is required.</p><label class="field"><span>Ticket</span><input class="input" id="rt" placeholder="SP-1120-0417"></label><label class="field"><span>Manager PIN</span><input class="input" id="rp" type="password" inputmode="numeric" maxlength="6" placeholder="••••" autocomplete="off"></label><button class="btn primary block" data-c="refund">Confirm 80% refund</button><div id="rm"></div><p class="note">Demo PIN: 1234</p></div>
  <div class="panel"><h2>Zone status quick toggles</h2><div class="zt">${c.zones.map((z) => `<button class="${z.status}" data-c="zone" data-z="${esc(z.name)}">${esc(z.name)}<small>${z.status}</small></button>`).join("")}</div><p class="note">Click a zone to cycle Active → Full → Closed.</p></div></div></div>`;
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-c]");
  if (!b) return;
  const c = b.dataset.c;
  await guard(async () => {
    if (c === "close") {
      const v = $("#cc").value;
      if (v === "") return toast("Enter the cash you counted.", true);
      await api("/api/admin/cashier/shift", {
        method: "POST",
        body: { action: "close", counted: v },
      });
      toast("Shift closed.");
      route();
    } else if (c === "open") {
      await api("/api/admin/cashier/shift", {
        method: "POST",
        body: { action: "open" },
      });
      toast("New shift opened.");
      route();
    } else if (c === "validate") {
      try {
        const r = await api("/api/admin/cashier/validate", {
          method: "POST",
          body: { code: $("#vc").value },
        });
        $("#vm").innerHTML = `<div class="res ok">${esc(r.message)}</div>`;
      } catch (er) {
        $("#vm").innerHTML = `<div class="res no">${esc(er.message)}</div>`;
      }
    } else if (c === "refund") {
      try {
        const r = await api("/api/admin/cashier/refund", {
          method: "POST",
          body: { ticket: $("#rt").value, pin: $("#rp").value },
        });
        $("#rm").innerHTML = `<div class="res ok">${esc(r.message)}</div>`;
      } catch (er) {
        $("#rm").innerHTML = `<div class="res no">${esc(er.message)}</div>`;
      }
    } else if (c === "zone") {
      await api("/api/admin/cashier/zone", {
        method: "PATCH",
        body: { zone: b.dataset.z },
      });
      route();
    }
  });
});
boot();
