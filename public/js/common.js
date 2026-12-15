// Shared helpers & fluid spring UI engine
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const money = (n) => "$" + Number(n || 0).toFixed(2);
const pad = (n) => String(n).padStart(2, "0");
const hm = (d) => {
  d = new Date(d);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const sameDay = (a, b) =>
  new Date(a).toDateString() === new Date(b).toDateString();
function when(iso, short) {
  const d = new Date(iso),
    t = new Date(),
    tm = new Date(Date.now() + 864e5);
  const day = sameDay(d, t)
    ? "Today"
    : sameDay(d, tm)
      ? "Tomorrow"
      : d.toLocaleDateString("en-GB", {
          weekday: "short",
          day: "numeric",
          month: "short",
        });
  return short ? `${day} ${hm(d)}` : `${day}, ${hm(d)}`;
}
async function api(path, opts = {}) {
  const o = {
    method: opts.method || "GET",
    headers: {},
    credentials: "same-origin",
  };
  if (opts.body !== undefined) {
    o.headers["Content-Type"] = "application/json";
    o.body = JSON.stringify(opts.body);
  }
  let res;
  try {
    res = await fetch(path, o);
  } catch {
    throw Object.assign(
      new Error("Can’t reach the server. Check your connection and try again."),
      { status: 0 },
    );
  }
  let data = null;
  try {
    data = await res.json();
  } catch {}
  if (!res.ok)
    throw Object.assign(
      new Error((data && data.error) || `Request failed (${res.status})`),
      { status: res.status, data },
    );
  return data;
}
let toastTimer;
function toast(msg, bad) {
  let t = $("#toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    t.setAttribute("role", "status");
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.className = "on" + (bad ? " bad" : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.className = ""), 3200);
}

// Apple-style spring & gesture physics (damping ratio + response in seconds)
const reducedMotion = () =>
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const projectVelocity = (v, d = 0.998) => ((v / 1000) * d) / (1 - d);
const rubberband = (overshoot, dim, c = 0.55) =>
  (overshoot * dim * c) / (dim + c * Math.abs(overshoot));

function springValue({
  from,
  to,
  velocity = 0,
  damping = 1.0,
  response = 0.35,
  onUpdate,
  onDone,
}) {
  if (reducedMotion()) {
    onUpdate(to);
    onDone && onDone();
    return { cancel() {} };
  }
  const w0 = (2 * Math.PI) / Math.max(0.05, response);
  let x = from - to;
  let v = velocity;
  let last = performance.now();
  let raf = 0;
  let cancelled = false;

  const step = (now) => {
    if (cancelled) return;
    const dt = Math.min(0.032, (now - last) / 1000);
    last = now;
    const a = -w0 * w0 * x - 2 * damping * w0 * v;
    v += a * dt;
    x += v * dt;
    const cur = to + x;
    onUpdate(cur, v);
    if (Math.abs(x) < 0.35 && Math.abs(v) < 6) {
      onUpdate(to, 0);
      onDone && onDone();
      return;
    }
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return {
    get value() {
      return to + x;
    },
    get velocity() {
      return v;
    },
    cancel() {
      cancelled = true;
      cancelAnimationFrame(raf);
    },
  };
}

let activeSheet = null;
function sheet(html, { center = false, onClose } = {}) {
  closeSheet(true);
  const s = document.createElement("div");
  s.className = "scrim" + (center ? " center" : "");
  s.id = "sheetScrim";
  s.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${center ? "" : '<div class="sheet-grabber" aria-hidden="true"></div>'}${html}</div>`;
  document.body.appendChild(s);

  const el = $(".sheet", s);
  const state = {
    scrim: s,
    el,
    center,
    onClose,
    y: center ? 0 : Math.min(window.innerHeight * 0.6, 420),
    v: 0,
    opacity: 0,
    spring: null,
    closing: false,
    dragging: false,
    pts: [],
  };
  activeSheet = state;

  const apply = (y, op) => {
    state.y = y;
    state.opacity = op;
    s.style.opacity = String(Math.max(0, Math.min(1, op)));
    if (center) {
      const sc = 0.94 + 0.06 * Math.max(0, Math.min(1, op));
      el.style.transform = `scale(${sc.toFixed(4)})`;
    } else {
      el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
    }
  };

  const animateTo = (
    targetY,
    targetOp,
    { velocity = 0, damping = 1.0, response = 0.34, onDone } = {},
  ) => {
    if (state.spring) state.spring.cancel();
    if (reducedMotion()) {
      apply(targetY, targetOp);
      onDone && onDone();
      return;
    }
    const startY = state.y;
    const startOp = state.opacity;
    const span = Math.abs(targetY - startY) || 1;
    state.spring = springValue({
      from: startY,
      to: targetY,
      velocity,
      damping,
      response,
      onUpdate: (cur, v) => {
        state.v = v;
        const t = Math.max(0, Math.min(1, 1 - Math.abs(targetY - cur) / span));
        apply(cur, startOp + (targetOp - startOp) * t);
      },
      onDone: () => {
        state.v = 0;
        apply(targetY, targetOp);
        onDone && onDone();
      },
    });
  };

  state.dismiss = (vel = 0) => {
    if (state.closing) return;
    state.closing = true;
    const h = el.offsetHeight || 400;
    animateTo(center ? 0 : h + 40, 0, {
      velocity: vel,
      damping: 1.0,
      response: 0.26,
      onDone: () => {
        if (s.parentNode) s.remove();
        if (activeSheet === state) activeSheet = null;
        onClose && onClose();
      },
    });
  };

  apply(state.y, 0);
  animateTo(0, 1, { damping: 1.0, response: 0.34 });

  s.addEventListener("pointerdown", (e) => {
    if (e.target === s) state.dismiss();
  });

  if (!center) {
    let startY = 0,
      grabOffset = 0;
    const canDrag = (target) => {
      if (target.closest(".sheet-grabber")) return true;
      if (target.closest("input, select, textarea, button, a")) return false;
      return el.scrollTop <= 0;
    };
    el.addEventListener("pointerdown", (e) => {
      if (!canDrag(e.target)) return;
      if (state.spring) {
        state.spring.cancel();
        state.spring = null;
      }
      state.closing = false;
      state.dragging = true;
      startY = e.clientY;
      grabOffset = state.y;
      state.pts = [{ y: e.clientY, t: performance.now() }];
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener("pointermove", (e) => {
      if (!state.dragging) return;
      const now = performance.now();
      state.pts.push({ y: e.clientY, t: now });
      if (state.pts.length > 6) state.pts.shift();
      const raw = grabOffset + (e.clientY - startY);
      const h = el.offsetHeight || 400;
      const y = raw < 0 ? rubberband(raw, h) : raw;
      const op = raw < 0 ? 1 : Math.max(0.15, 1 - raw / (h * 1.15));
      apply(y, op);
    });
    const endDrag = () => {
      if (!state.dragging) return;
      state.dragging = false;
      let vel = 0;
      if (state.pts.length >= 2) {
        const first = state.pts[0],
          last = state.pts[state.pts.length - 1];
        const dt = (last.t - first.t) / 1000;
        if (dt > 0.005) vel = (last.y - first.y) / dt;
      }
      const h = el.offsetHeight || 400;
      const projected = state.y + projectVelocity(vel, 0.996);
      if (projected > h * 0.38 || (vel > 900 && state.y > 24)) {
        state.dismiss(vel);
      } else {
        animateTo(0, 1, {
          velocity: vel,
          damping: Math.abs(vel) > 300 ? 0.85 : 1.0,
          response: 0.32,
        });
      }
    };
    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);
  }

  const f = $("input,select,button", s);
  f && setTimeout(() => f.focus(), 40);
  return s;
}

function closeSheet(immediate = false) {
  if (!activeSheet) {
    const s = $("#sheetScrim");
    if (s) s.remove();
    return;
  }
  const st = activeSheet;
  if (immediate || reducedMotion()) {
    if (st.spring) st.spring.cancel();
    if (st.scrim.parentNode) st.scrim.remove();
    activeSheet = null;
    st.onClose && st.onClose();
    return;
  }
  st.dismiss();
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeSheet();
});
