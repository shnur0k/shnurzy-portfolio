import { DIRECTIONS, LOGO_LABEL, LINKS, SERVICES, ABOUT } from "./data.js";
import { startGradient } from "./gradient.js";

const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
let REDUCED = motionPreference.matches;
try { REDUCED ||= localStorage.getItem("shnurzy-motion") === "paused"; } catch {}
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const outCubic = (x) => 1 - Math.pow(1 - x, 3);
const inCubic = (x) => x * x * x;
const outBack = (x) => { const c = 1.4; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const ICONS = {
  left: '<path d="M19 12H5m7-7-7 7 7 7"/>',
  right: '<path d="M5 12h14m-7-7 7 7-7 7"/>',
  external: '<path d="M7 17 17 7M7 7h10v10"/>',
  down: '<path d="M12 5v14m-7-7 7 7 7-7"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  play: '<path d="m8 5 11 7-11 7Z"/>',
};
const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name]}</svg>`;

const stage = $("stage"), ringEl = $("ring"), focusEl = $("focus"), focusLabel = $("focus-label"), hub = $("hub"), hubName = $("hub-name"), hubArrow = $("hub-arrow"), hubSpin = $("hub-spin");
const home = $("home"), page = $("page"), logo = $("logo"), sel = $("sel"), logoLabel = $("logo-label");

/* ---------- геометрия колеса ---------- */
let G = {};
function layout() {
  const W = innerWidth, H = innerHeight;
  const ch = Math.min(W * .74, H * .328), cw = ch * .75;
  const hubD = ch * .86, rh = hubD / 2, gap = Math.max(46, ch * .17);
  // карточки идут по эллипсу: b — высота дуги, a — её размах. На узком экране эллипс становится кругом
  const b = rh + gap + ch / 2, a = clamp(W * .314, b, b * 1.9), cx = W / 2, cy = H + rh * .05;
  // шаг равномерный по длине дуги, иначе на верхушке карточки слипались бы, а по бокам разъезжались
  const N = 720, arc = new Float32Array(N + 1);
  for (let i = 1; i <= N; i++) {
    const t0 = (i - 1) / N * Math.PI, t1 = i / N * Math.PI;
    arc[i] = arc[i - 1] + Math.hypot(a * (Math.sin(t1) - Math.sin(t0)), b * (Math.cos(t1) - Math.cos(t0)));
  }
  const stepArc = cw * 1.06;
  G = { W, H, cw, ch, a, b, cx, cy, rh, arc, stepArc, stepRad: stepArc / b };
  stage.style.setProperty("--cw", cw + "px"); stage.style.setProperty("--ch", ch + "px"); stage.style.setProperty("--hub", hubD + "px");
  hub.style.transform = `translate(${cx - rh}px, ${cy - rh}px)`;
  document.documentElement.style.setProperty("--hero", Math.max(110, cy - b - ch / 2) + "px");
}

/* ---------- состояние колеса ---------- */
const W_ = {
  level: 0, dir: null,      // 0 — направления, 1 — работы направления
  cards: [],                // { el, idx, ... } текущие карточки
  pos: 0, vel: 0, target: 0, skew: 0, // позиция в шагах карточек
  loop: true, min: 0, max: 0, n: 0,
  spin: 0, energy: 0,
  dragging: false, focusShown: -1,
};
let tweens = [];
function tween(ms, fn, done, delay = 0) { tweens.push({ t0: performance.now() + delay, ms: REDUCED ? 1 : ms, fn, done }); }

function dirLabel(d) { return d.works.length ? d.name.toLowerCase() : `${d.name.toLowerCase()} · скоро`; }
function coverHTML(item, kicker, sub) {
  const img = item.cover ? `<img src="${esc(item.cover)}" alt="" draggable="false">` : "";
  return `${img}<span class="in"><small>${kicker ? `<span>${esc(kicker)}</span><span>${esc(sub || "")}</span>` : ""}</small>
    <span><strong>${esc(item.name || item.title)}</strong>${item.cover || (item.works && item.works.length) ? "" : "<em>скоро</em>"}</span></span>`;
}
function makeCard(html, tone, label, hasImg) {
  const el = document.createElement("button");
  el.type = "button"; el.tabIndex = -1; el.className = `card t-${tone}${hasImg ? " has-img" : ""}`; el.innerHTML = html; el.setAttribute("aria-label", label);
  ringEl.appendChild(el);
  return el;
}
function buildDirections() {
  ringEl.innerHTML = "";
  W_.cards = DIRECTIONS.map((d, i) => ({
    el: makeCard(coverHTML(d), d.tone, `Направление: ${d.name}`, !!d.cover),
    idx: i, dir: d, fly: 0, spawn: 0, opacity: 1, label: dirLabel(d),
  }));
  W_.loop = true; W_.n = DIRECTIONS.length;
}

/* ---------- кадр ---------- */
function wrap(i) {
  if (!W_.loop) return i - W_.pos;
  const n = W_.n; let d = (i - W_.pos) % n;
  if (d > n / 2) d -= n; if (d < -n / 2) d += n;
  return d;
}
// точка на эллипсе для смещения d в карточках: положение и поворот по нормали к дуге
function onEllipse(d) {
  const s = Math.abs(d) * G.stepArc, arc = G.arc, N = arc.length - 1;
  let lo = 0, hi = N;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (arc[m] < s) lo = m; else hi = m; }
  const k = s >= arc[N] ? 1 : lo / N + (s - arc[lo]) / Math.max(1e-6, arc[hi] - arc[lo]) / N;
  const th = k * Math.PI, sn = Math.sin(th), cs = Math.cos(th), sign = d < 0 ? -1 : 1;
  return {
    x: G.cx + sign * G.a * sn, y: G.cy - G.b * cs, th,
    rot: sign * Math.atan2(sn / G.a, cs / G.b) * 180 / Math.PI,
  };
}
let hoverCard = null;
ringEl.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") hoverCard = e.target.closest(".card"); });
ringEl.addEventListener("pointerout", (e) => { if (e.pointerType === "mouse" && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(".card"))) hoverCard = null; });
function placeCard(c) {
  const d = wrap(c.idx) * (1 - c.spawn), p = onEllipse(d);
  const hovered = !REDUCED && hoverCard === c.el && !W_.dragging && !busy;
  c.el.tabIndex = c.idx === activeIndex() && !c.leaving ? 0 : -1;
  c.h = (c.h || 0) + ((hovered ? 1 : 0) - (c.h || 0)) * .16;
  const a = p.rot + (c.flyDir || 0) * c.fly * 34;
  const skew = REDUCED ? 0 : clamp(W_.skew, -18, 18);
  const vis = clamp((3 - p.th) / .35, 0, 1) * (1 - c.fly) * c.opacity;
  c.el.style.transform = `translate(${p.x - G.cw / 2}px, ${p.y - G.ch / 2}px) rotate(${a}deg) translateY(${-c.fly * G.H * .95 - c.h * G.ch * .045}px) scale(${(1 + c.h * .025).toFixed(4)}) skewX(${-skew}deg)`;
  c.el.style.opacity = vis;
  c.el.style.visibility = vis < .01 ? "hidden" : "visible";
  // порядок не зависит от наведения: центральная карточка всегда сверху
  c.el.style.zIndex = 100 - Math.round(Math.abs(d) * 4);
}
function activeIndex() {
  if (W_.loop) return ((Math.round(W_.pos) % W_.n) + W_.n) % W_.n;
  return clamp(Math.round(W_.pos), W_.min, W_.max);
}
function activeCard() { const i = activeIndex(); return W_.cards.find((c) => c.idx === i && !c.leaving); }

let labelText = "", labelTimer = 0;
function typeLabel(el, text, onDone, ms = 32) {
  clearInterval(el._t);
  if (REDUCED) { el.textContent = text; return; }
  let i = 0; el.classList.add("caret"); el.textContent = "";
  el._t = setInterval(() => {
    el.textContent = text.slice(0, ++i);
    if (i >= text.length) { clearInterval(el._t); el._t = 0; if (onDone) onDone(); }
  }, ms);
}
function updateFocus() {
  const c = activeCard();
  const calm = c && !W_.dragging && Math.abs(W_.vel) < .6 && Math.abs(W_.pos - W_.target) < .12 && !busy;
  if (!calm) { if (W_.focusShown !== -1) { focusEl.classList.remove("on"); W_.focusShown = -1; } return; }
  const p = onEllipse(wrap(c.idx));
  // рамка и ярлык двигаются вместе с карточкой, когда она приподнимается при наведении
  const h = c.h || 0;
  focusEl.style.transform = `translate(${p.x - G.cw / 2}px, ${p.y - G.ch / 2}px) rotate(${p.rot}deg) translateY(${-h * G.ch * .045}px) scale(${(1 + h * .025).toFixed(4)})`;
  const key = c.idx + 100 * W_.level;
  if (W_.focusShown !== key) {
    W_.focusShown = key; focusEl.classList.add("on");
    typeLabel(focusLabel, c.label);
  }
}

/* ---------- физика и главный цикл ---------- */
let mouse = { x: .7, y: .25, sx: .7, sy: .25 };
function logoZone() {
  const r = sel.getBoundingClientRect(), h = innerHeight;
  return [(r.left + r.width / 2) / innerWidth, 1 - (r.top + r.height * .62) / h, (r.width * .68) / h, (r.height * 1.05) / h];
}
const grad = startGradient($("paint"), () => ({ mx: mouse.sx, my: mouse.sy, spin: W_.spin, energy: W_.energy, logo: logoZone() }));
let prev = performance.now(), busy = false, hubDrawn = 0;
let covered = false, coverTimer = 0;
function setCovered(on) { covered = on; document.body.classList.toggle("covered", on); }
function loop(now) {
  // страница закрыла главный экран: считать и рисовать нечего, пока не закончатся запущенные переходы
  if (covered && !tweens.length) { prev = now; requestAnimationFrame(loop); return; }
  const dt = Math.min(.04, (now - prev) / 1000); prev = now;
  // таймлайны
  // done может запустить новые анимации, поэтому они копятся в свежем списке
  const running = tweens; tweens = [];
  const alive = running.filter((t) => {
    const p = clamp((now - t.t0) / t.ms, 0, 1);
    if (now < t.t0) return true;
    t.fn(p); if (p >= 1) { if (t.done) t.done(); return false; } return true;
  });
  tweens = alive.concat(tweens);
  if (!W_.dragging) {
    // пружина к ближайшей карточке
    const k = 90, c = 18;
    W_.vel += (k * (W_.target - W_.pos) - c * W_.vel) * dt;
    W_.pos += W_.vel * dt;
    if (!W_.loop) { if (W_.pos < W_.min - .4) W_.pos = W_.min - .4; if (W_.pos > W_.max + .4) W_.pos = W_.max + .4; }
  }
  // чем быстрее крутишь, тем сильнее наклон карточек и закрутка краски
  W_.skew += (W_.vel * 2.6 - W_.skew) * Math.min(1, dt * 14);
  W_.energy += (Math.min(1, Math.abs(W_.vel) / 7) - W_.energy) * Math.min(1, dt * (Math.abs(W_.vel) > 1 ? 7 : 1.6));
  W_.spin += W_.vel * dt * G.stepRad;
  mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 3.2);
  mouse.sy += (mouse.y - mouse.sy) * Math.min(1, dt * 3.2);
  W_.cards.forEach(placeCard);
  updateFocus();
  if (Math.abs(W_.spin - hubDrawn) > .0005) { hubDrawn = W_.spin; hubSpin.style.transform = `rotate(${W_.spin * 57.3}deg)`; }
  updateLogo(dt, now);
  if (!document.hidden && !(REDUCED && now > 3000 && !W_.dragging && Math.abs(W_.vel) < .01)) grad.frame(REDUCED ? 7 : now / 1000);
  requestAnimationFrame(loop);
}

/* ---------- уровни колеса ---------- */
function goDirection(dir, animate = true) {
  const chosen = W_.cards.find((c) => c.dir === dir);
  if (!chosen || W_.level === 1 || busy) return;
  busy = true; W_.level = 1; W_.dir = dir;
  hubName.textContent = "все"; hubArrow.innerHTML = icon("left"); $("hub-ring").classList.remove("frak"); $("hub-ring").removeAttribute("textLength"); $("hub-text").textContent = `${dir.code} · ${dir.name.toLowerCase()} · ${dir.code} · ${dir.name.toLowerCase()} · `;
  setTarget(chosen.idx, true);
  const others = W_.cards.filter((c) => c !== chosen);
  others.forEach((c, i) => {
    c.leaving = true; c.flyDir = Math.sign(wrap(c.idx)) || 1;
    tween(520, (p) => { c.fly = inCubic(p); }, null, animate ? Math.abs(wrap(c.idx)) * 28 : 0);
  });
  const finish = () => {
    others.forEach((c) => c.el.remove());
    // выбранная карточка становится нулём, работы расходятся из её боков в обе стороны
    const works = dir.works, left = Math.floor(works.length / 2);
    chosen.idx = 0; chosen.leaving = false; chosen.label = `${dir.name.toLowerCase()} · назад ко всем`; chosen.isDir = true; chosen.fly = 0;
    W_.loop = false; W_.pos = 0; W_.target = 0; W_.vel = 0;
    W_.min = -left; W_.max = works.length - left;
    const list = [chosen];
    works.forEach((w, i) => {
      const idx = i < left ? i - left : i - left + 1;
      const c = {
        el: makeCard(coverHTML(w, dir.code, w.year), w.tone, `Работа: ${w.title}`, !!w.cover),
        idx, work: w, dir, fly: 0, spawn: 1, opacity: 0, label: `${dir.code} · ${w.title.toLowerCase()}`,
      };
      list.push(c);
      tween(620, (p) => { c.spawn = 1 - outBack(p); c.opacity = clamp(p * 3, 0, 1); }, null, animate ? 90 + Math.abs(idx) * 80 : 0);
    });
    W_.cards = list;
    tween(animate ? 800 : 1, () => {}, () => { busy = false; });
  };
  tween(animate ? 720 : 1, () => {}, finish);
}
function goWheel(animate = true) {
  if (W_.level === 0 || busy) return;
  busy = true;
  const chosen = W_.cards.find((c) => c.isDir), dir = W_.dir;
  const works = W_.cards.filter((c) => c.work);
  setTarget(0, true);
  works.forEach((c) => tween(340, (p) => { c.spawn = inCubic(p); c.opacity = 1 - clamp((p - .6) / .4, 0, 1); }));
  tween(animate ? 380 : 1, () => {}, () => {
    works.forEach((c) => c.el.remove());
    const at = DIRECTIONS.indexOf(dir);
    const cards = DIRECTIONS.map((d, i) => {
      if (d === dir) { chosen.idx = i; chosen.isDir = false; chosen.label = dirLabel(d); return chosen; }
      return { el: makeCard(coverHTML(d), d.tone, `Направление: ${d.name}`, !!d.cover), idx: i, dir: d, fly: 1, spawn: 0, opacity: 1, flyDir: 1, label: dirLabel(d) };
    });
    W_.cards = cards; W_.loop = true; W_.n = DIRECTIONS.length; W_.pos = at; W_.target = at; W_.vel = 0; W_.level = 0; W_.dir = null;
    cards.forEach((c) => { if (c !== chosen) { c.flyDir = Math.sign(wrap(c.idx)) || 1; tween(560, (p) => { c.fly = 1 - outCubic(p); }, null, Math.abs(wrap(c.idx)) * 34); } });
    // фрактура уже моноширинного шрифта, поэтому на главной две полные фразы растягиваются ровно на весь круг
    hubName.textContent = "выбери"; hubArrow.textContent = "▲"; $("hub-ring").classList.add("frak"); $("hub-ring").setAttribute("textLength", "514"); $("hub-text").textContent = "portfolio · 2026 · open for projects · portfolio · 2026 · open for projects · ";
    tween(animate ? 720 : 1, () => {}, () => { busy = false; });
  });
}
function setTarget(i, exact) {
  if (!W_.loop) { W_.target = clamp(i, W_.min, W_.max); return; }
  // в петле идём кратчайшим путём
  const n = W_.n; let d = (i - W_.pos) % n; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
  W_.target = Math.round(W_.pos + d);
}

/* ---------- управление колесом ---------- */
let drag = null;
stage.addEventListener("pointerdown", (e) => {
  if (e.button || busy || e.target.closest("#hub-btn")) return;
  drag = { id: e.pointerId, x: e.clientX, last: e.clientX, t: performance.now(), v: 0, moved: false, pos0: W_.pos };
});
addEventListener("pointermove", (e) => {
  mouse.x = e.clientX / innerWidth; mouse.y = e.clientY / innerHeight;
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x;
  if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; W_.dragging = true; stage.classList.add("dragging"); try { stage.setPointerCapture(e.pointerId); } catch (err) {} }
  if (!drag.moved) return;
  const now = performance.now(), dt = Math.max(1, now - drag.t) / 1000, stepPx = G.stepArc;
  let p = drag.pos0 - dx / stepPx;
  if (!W_.loop) { // резинка на краях короткого колеса
    if (p < W_.min) p = W_.min - (W_.min - p) * .3; if (p > W_.max) p = W_.max + (p - W_.max) * .3;
  }
  const v = (-(e.clientX - drag.last) / stepPx) / dt;
  drag.v = drag.v * .7 + v * .3; W_.vel = drag.v;
  W_.pos = p; drag.last = e.clientX; drag.t = now;
});
function endDrag(e) {
  if (!drag || (e.pointerId !== undefined && e.pointerId !== drag.id)) return;
  const d = drag; drag = null;
  if (d.moved) {
    W_.dragging = false; stage.classList.remove("dragging");
    // бросок переводит ровно на одну карточку от той, с которой начали, иначе на тачскрине легко
    // проскочить нужную. Длинное ведение без броска просто останавливается на ближайшей.
    // Палец замер перед отпусканием — броска нет
    const v = performance.now() - d.t > 90 ? 0 : d.v;
    const start = Math.round(d.pos0), moved = W_.pos - start;
    const flick = Math.abs(v) > 1.6 && Math.abs(moved) > .15 && Math.sign(v) === Math.sign(moved);
    const t = !flick ? Math.round(W_.pos) : Math.abs(moved) < 1.5 ? start + Math.sign(moved) : (moved > 0 ? Math.ceil(W_.pos) : Math.floor(W_.pos));
    W_.target = W_.loop ? t : clamp(t, W_.min, W_.max);
    W_.vel = clamp(v, -3, 3);
    suppressClick = performance.now() + 60;
  }
}
addEventListener("pointerup", endDrag); addEventListener("pointercancel", endDrag);
let suppressClick = 0;
stage.addEventListener("click", (e) => {
  if (performance.now() < suppressClick || busy) return;
  const el = e.target.closest(".card"); if (!el) return;
  const c = W_.cards.find((x) => x.el === el); if (!c) return;
  if (Math.abs(wrap(c.idx)) > .5) { setTarget(c.idx); return; }   // сначала докручиваем к центру
  activate(c);
});
function activate(c) {
  if (W_.level === 0) { if (c.dir.works.length) location.hash = `#/d/${c.dir.id}`; }
  else if (c.isDir) location.hash = "#/";
  else location.hash = `#/w/${c.dir.id}/${c.work.id}`;
}
$("hub-btn").addEventListener("click", () => {
  if (W_.level === 1) location.hash = "#/";
  else { const c = activeCard(); if (c) activate(c); }
});
// колесо и тачпад: одно движение — одна карточка. Тачпад ещё долго шлёт затухающую инерцию, её игнорируем
const W_LOCK = { until: 0, last: 0, at: 0, acc: 0 };
stage.addEventListener("wheel", (e) => {
  if (e.ctrlKey) return; // Не перехватываем масштабирование браузера.
  e.preventDefault(); if (busy) return;
  const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY, size = Math.abs(raw), now = performance.now();
  const fresh = now - W_LOCK.at > 140, fading = size < W_LOCK.last;
  W_LOCK.last = size; W_LOCK.at = now;
  if (fresh) W_LOCK.acc = 0;
  if (now < W_LOCK.until || (!fresh && fading)) return;
  W_LOCK.acc += raw;
  if (Math.abs(W_LOCK.acc) < 40) return;
  const dir = Math.sign(W_LOCK.acc); W_LOCK.acc = 0; W_LOCK.until = now + 240;
  W_.target = W_.loop ? W_.target + dir : clamp(W_.target + dir, W_.min, W_.max);
}, { passive: false });
addEventListener("keydown", (e) => {
  if (!page.hidden) { if (e.key === "Escape") history.back(); return; }
  if (e.key === "ArrowRight") { W_.target = W_.loop ? W_.target + 1 : clamp(W_.target + 1, W_.min, W_.max); e.preventDefault(); }
  if (e.key === "ArrowLeft") { W_.target = W_.loop ? W_.target - 1 : clamp(W_.target - 1, W_.min, W_.max); e.preventDefault(); }
  if (e.key === "Enter" && document.activeElement && (document.activeElement === document.body)) { const c = activeCard(); if (c) activate(c); }
  if (e.key === "Escape" && W_.level === 1) location.hash = "#/";
});
// карточка в фокусе клавиатуры докручивается в центр
ringEl.addEventListener("focusin", (e) => { const c = W_.cards.find((x) => x.el === e.target); if (c && !e.target.matches(":hover")) setTarget(c.idx); });

/* ---------- логотип ---------- */
/* Вход: один раз при загрузке рамка протягивается курсором. Чтобы убрать совсем, поставь false. */
const LOGO_INTRO = true;
/* Скорость входа: 1 — около секунды, 1.6 — около 1,7 секунды. Больше число — медленнее. */
const LOGO_INTRO_SLOW = 1.6;

const word = $("word"), handles = [...sel.querySelectorAll(".h")];
word.textContent = "";
const letters = [..."shnurzy"].map((ch) => { const s = document.createElement("span"); s.textContent = ch; word.appendChild(s); return { el: s }; });
const L = {
  sx: 1, sy: 1, vx: 0, vy: 0, sgnX: 1, sgnY: 1, hs: 1,
  grab: null, grabbedAt: 0, intro: null,
};
let pointerOn = false, pointerX = 0, pointerY = 0;
addEventListener("pointermove", (e) => { pointerOn = true; pointerX = e.clientX; pointerY = e.clientY; });
addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") pointerOn = false; });
addEventListener("pointercancel", () => { pointerOn = false; });
document.documentElement.addEventListener("mouseleave", () => { pointerOn = false; });

function setHandles(sc) { sel.style.setProperty("--hs", sc.toFixed(3)); }

function updateLogo(dt, now) {
  if (!page.hidden) return;
  if (L.intro) { playIntro(now); return; }
  const r = sel.getBoundingClientRect();
  const on = pointerOn && !L.grab && pointerX > r.left && pointerX < r.right && pointerY > r.top && pointerY < r.bottom;

  // секрет: рамку можно тянуть за углы, а после отпускания она пружинит обратно
  if (!L.grab) {
    L.vx += (170 * (1 - L.sx) - 12 * L.vx) * dt; L.sx += L.vx * dt;
    L.vy += (170 * (1 - L.sy) - 12 * L.vy) * dt; L.sy += L.vy * dt;
  }
  L.hs += ((on || L.grab ? 1.25 : 1) - L.hs) * Math.min(1, dt * 12);

  sel.style.setProperty("--s", "18deg");
  sel.style.setProperty("--sx", L.sx.toFixed(4)); sel.style.setProperty("--sy", L.sy.toFixed(4));
  // противоположный угол стоит на месте: сдвиг компенсирует растяжение от центра. Сам наклон всегда идёт вокруг центра
  sel.style.setProperty("--tx", (L.sgnX * (L.sx - 1) * sel.offsetWidth / 2).toFixed(2) + "px");
  sel.style.setProperty("--ty", (L.sgnY * (L.sy - 1) * sel.offsetHeight / 2).toFixed(2) + "px");
  setHandles(L.hs);
}

logo.addEventListener("pointerdown", (e) => {
  const h = e.target.closest(".h"); if (!h || logo.classList.contains("glitching")) return;
  e.preventDefault();
  const sgnX = h.classList.contains("tr") || h.classList.contains("br") ? 1 : -1, sgnY = h.classList.contains("bl") || h.classList.contains("br") ? 1 : -1;
  L.sgnX = sgnX; L.sgnY = sgnY;
  L.grab = { id: e.pointerId, x: e.clientX, y: e.clientY, sgnX, sgnY, w: sel.offsetWidth, h: sel.offsetHeight, sx: L.sx, sy: L.sy };
  L.vx = L.vy = 0;
  try { logo.setPointerCapture(e.pointerId); } catch (err) {}
});
addEventListener("pointermove", (e) => {
  const g = L.grab; if (!g || e.pointerId !== g.id) return;
  L.sx = clamp(g.sx + g.sgnX * (e.clientX - g.x) / g.w, .55, 1.9);
  L.sy = clamp(g.sy + g.sgnY * (e.clientY - g.y) / g.h, .55, 2.4);
  if (Math.abs(e.clientX - g.x) + Math.abs(e.clientY - g.y) > 5) L.grabbedAt = performance.now();
});
function dropHandle(e) { if (L.grab && e.pointerId === L.grab.id) L.grab = null; }
addEventListener("pointerup", dropHandle); addEventListener("pointercancel", dropHandle);

/* вход ничего не блокирует: колесо можно крутить сразу */
function startIntro() {
  logo.classList.remove("pre");
  if (!LOGO_INTRO || REDUCED || !page.hidden) return;
  const box = document.createElement("span"); box.className = "intro-box"; box.setAttribute("aria-hidden", "true");
  const cur = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  cur.setAttribute("viewBox", "-1 -1 15 22"); cur.setAttribute("class", "intro-cursor"); cur.setAttribute("aria-hidden", "true");
  cur.innerHTML = '<path d="M0 0v16l4-3.5L7 19l2.4-1.1-3-6.4H12z" fill="#ff2a1f" stroke="#e8e6e1" stroke-width="1.2"/>';
  logo.append(box, cur);
  sel.style.borderColor = "transparent"; logoLabel.style.visibility = "hidden"; logoLabel.textContent = "";
  sel.style.setProperty("--s", "0deg"); setHandles(0);
  letters.forEach((l) => { l.el.style.opacity = 0; });
  L.intro = { t0: performance.now(), box, cur, w: sel.offsetWidth, h: sel.offsetHeight, typed: false };
}
function playIntro(now) {
  const I = L.intro, t = (now - I.t0) / 1000 / LOGO_INTRO_SLOW;
  const seg = (a, b) => clamp((t - a) / (b - a), 0, 1);
  const inOut = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const d = inOut(seg(0, .34));
  I.box.style.width = I.w * d + "px"; I.box.style.height = I.h * d + "px";
  I.box.style.opacity = t < .34 ? 1 : 0;
  const away = outCubic(seg(.34, .56));
  I.cur.style.transform = `translate(${I.w * d + away * I.w * .08}px, ${I.h * d + away * I.h * .22}px)`;
  I.cur.style.opacity = 1 - away;
  if (t >= .34) sel.style.borderColor = "";
  setHandles(outBack(seg(.3, .46)));
  letters.forEach((l, i) => {
    const e = outCubic(seg(.32 + i * .03, .54 + i * .03));
    l.el.style.opacity = e; l.el.style.top = `${(1 - e) * .25}em`;
  });
  sel.style.setProperty("--s", (18 * outBack(seg(.56, .8))).toFixed(2) + "deg");
  if (t >= .72 && !I.typed) { I.typed = true; logoLabel.style.visibility = ""; typeLabel(logoLabel, LOGO_LABEL, null, 17 * LOGO_INTRO_SLOW); }
  if (t >= 1.05) {
    I.box.remove(); I.cur.remove(); L.intro = null; L.hs = 1;
    letters.forEach((l) => { l.el.style.opacity = ""; l.el.style.top = ""; });
  }
}

function glitchLogo() {
  if (REDUCED || logo.classList.contains("glitching")) return;
  const rect = sel.getBoundingClientRect(), hBox = sel.offsetHeight + innerHeight * .08;
  const box = document.createElement("span"); box.className = "gl"; box.setAttribute("aria-hidden", "true");
  const build = (cls) => { const w = document.createElement("span"); w.className = "gl " + cls; const copy = sel.cloneNode(true); copy.removeAttribute("id"); copy.style.translate = sel.style.translate; w.appendChild(copy); box.appendChild(w); return w; };
  const ghost = build("ghost-red"); const bands = [];
  let y = -12, n = 0;
  while (y < 100 && n < 7) { const h = 9 + Math.random() * 22; const b = build(""); b.dataset.a = y; b.dataset.b = Math.min(115, y + h); bands.push(b); y += h; n++; }
  logo.appendChild(box); logo.classList.add("glitching");
  const seq = [0, 70, 150, 240, 310];
  seq.forEach((t, i) => setTimeout(() => {
    const off = rect.width * .09;
    ghost.style.transform = `translate(${(Math.random() - .3) * off}px, ${(Math.random() - .5) * 8}px)`;
    ghost.style.opacity = i % 2 ? .5 : .9;
    bands.forEach((b) => {
      b.style.clipPath = `polygon(-40% ${b.dataset.a}%, 140% ${b.dataset.a}%, 140% ${b.dataset.b}%, -40% ${b.dataset.b}%)`;
      b.style.transform = `translateX(${Math.random() < .6 ? (Math.random() - .5) * off * 1.7 : 0}px)`;
    });
  }, t));
  setTimeout(() => { box.remove(); logo.classList.remove("glitching"); }, 380);
}
function logoAction() {
  if (performance.now() - L.grabbedAt < 200) return;  // это было перетаскивание угла, а не клик
  glitchLogo();
  if (location.hash && location.hash !== "#/") location.hash = "#/";
}
logo.addEventListener("click", logoAction);
logo.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); logoAction(); } });

/* ---------- страницы ---------- */
function workHTML(dir, w) {
  const gridView = location.hash.includes("view=grid");
  const backHref = gridView ? "#/grid" : `#/d/${dir.id}`;
  const suffix = gridView ? "?view=grid" : "";
  const i = dir.works.indexOf(w), next = dir.works[(i + 1) % dir.works.length];
  const renderBoards = (items) => items.map((b, n) => b.video
    ? `<figure class="board"><video src="${esc(b.video)}"${b.poster ? ` poster="${esc(b.poster)}"` : ""} controls muted loop playsinline preload="metadata" aria-label="${esc(w.title)}, видео"></video></figure>`
    : `<figure class="board"><img src="${esc(b.src)}" alt="${esc(w.title)}, артборд ${n + 1}" loading="lazy" decoding="async"></figure>`).join("");
  const boards = renderBoards(w.boards);
  const sections = (w.sections || []).map((section, i) => `<section class="case-section" id="chapter-${i}"><header><h2>${esc(section.title)}</h2><p>${esc(section.text)}</p></header><div class="boards${section.grid ? " grid" : ""}">${renderBoards(section.boards)}</div></section>`).join("");
  const meta = [["бренд", w.client], ["год", w.year], ["роль", w.role]].filter((m) => m[1]).map((m) => `<span><b>${m[0]}</b> ${esc(m[1])}</span>`).join("");
  const hero = w.hero || w.cover;
  const nextLink = next !== w
    ? `<a class="next" href="#/w/${dir.id}/${next.id}${suffix}"><small>следующая работа</small><b><span>${esc(next.title)}</span>${icon("right")}</b></a>`
    : `<a class="next" href="#/d/${dir.id}"><small>назад</small><b><span>${esc(dir.name)}</span>${icon("right")}</b></a>`;
  return `<article class="work">
    <div class="w-bar"><a class="back" href="${backHref}">${icon("left")}${gridView ? "все работы" : esc(dir.name.toLowerCase())}</a><span class="w-label">${esc(w.title.toLowerCase())}</span></div>
    <header class="w-hero">
      <div class="w-stick" id="w-stick">
        <div class="w-cover" id="work-cover"><img src="${esc(hero)}" alt="${esc(w.title)}"></div>
        <div class="work-title" id="work-title"><p>${esc(dir.name)} · ${esc(w.year || "")}</p><h1>${esc(w.title)}</h1></div>
        <span class="w-hint" id="w-hint">листай ${icon("down")}</span>
      </div>
    </header>
    <div class="pg">
      <div class="meta">${meta}</div>
      <section class="story">
        <article><span>01</span><div><h2>Задача</h2><p>${esc(w.task)}</p></div></article>
        <article><span>02</span><div><h2>Идея</h2><p>${esc(w.idea)}</p></div></article>
        <article><span>03</span><div><h2>Результат</h2><p>${esc(w.result)}</p></div></article>
      </section>
      ${w.book ? bookHTML(w.book) : ""}
      <section class="boards${w.grid ? " grid" : ""}" id="boards">${boards}</section>${sections}
    </div>
    <section class="cta">
      <div class="cta-in">
        <span class="sel" aria-hidden="true"><i class="h tl"></i><i class="h tr"></i><i class="h bl"></i><i class="h br"></i><span class="w">${[..."shnurzy"].map((ch) => `<span>${ch}</span>`).join("")}</span><span class="lab">open for projects</span></span>
        <h2>Нужно так же?</h2>
        <p>Напиши в Telegram и коротко расскажи о задаче. Сроки и цену обсудим там.</p>
        <a class="cta-btn" href="${esc(LINKS.telegram)}" target="_blank" rel="noopener">написать в telegram ${icon("external")}</a>
      </div>
      ${nextLink}
    </section>
  </article>`;
}
function gridHTML() {
  return `<article class="pg portfolio-grid"><header class="grid-heading"><div><span class="kicker">portfolio · shnurzy</span><h1>Все работы</h1></div><nav class="view-switch" aria-label="Вид портфолио"><a href="#/">колесо</a><a href="#/grid" aria-current="page">сетка</a></nav></header>${DIRECTIONS.filter(d => d.works.length).map(d => `<section class="grid-section"><h2>${esc(d.name)} <span>${String(d.works.length).padStart(2, "0")}</span></h2><div class="project-grid">${d.works.map(w => `<a class="project-tile" href="#/w/${d.id}/${w.id}?view=grid"><div class="tile-image"><img src="${esc(w.cover)}" alt="" loading="lazy" decoding="async" width="900" height="675"></div><div class="tile-caption"><h3>${esc(w.title)}</h3>${icon("right")}</div><p>${esc(w.role || d.name)}</p></a>`).join("")}</div></section>`).join("")}</article>`;
}
function aboutHTML() {
  const li = (arr) => arr.map((x) => `<li>${esc(x)}</li>`).join("");
  const chips = (arr) => arr.map((x) => `<span class="chip">${esc(x)}</span>`).join("");
  return `<article class="pg about">
    <span class="kicker">about · shnurzy</span>
    <h1 class="about-lead"><em>${esc(ABOUT.leadAccent)}</em>${esc(ABOUT.lead)}</h1>
    <div class="about-grid">
      <section><h2>что делаю</h2><ul class="services">${li(SERVICES)}</ul></section>
      <section><h2>опыт</h2><ol class="exp">${li(ABOUT.experience)}</ol></section>
    </div>
    <div class="about-grid about-small">
      <section><h2>инструменты</h2><div class="chips">${chips(ABOUT.tools)}</div>
        <h2 class="sub">нейросети в работе</h2><div class="chips dim">${chips(ABOUT.ai)}</div></section>
      <section><h2>образование</h2><ul class="edu">${li(ABOUT.education)}</ul></section>
    </div>
    <div class="contact"><a href="${esc(LINKS.telegram)}" target="_blank" rel="noopener">написать в telegram ${icon("external")}</a><a href="${esc(LINKS.instagram)}" target="_blank" rel="noopener">instagram</a><a href="${esc(LINKS.tiktok)}" target="_blank" rel="noopener">tiktok</a><a href="${esc(LINKS.behance)}" target="_blank" rel="noopener">behance</a></div>
  </article>`;
}

// артборды стоят на изгибе цилиндра: выпрямляются, когда доходят до центра экрана
let boardsEls = [];
function bendBoards() {
  const vh = innerHeight, mob = innerWidth < 760, max = REDUCED ? 0 : mob ? 14 : 26;
  boardsEls.forEach((b) => {
    const r = b.parentElement ? b.getBoundingClientRect() : null; if (!r) return;
    if (r.height > vh * .95 || r.bottom < -vh * .3 || r.top > vh * 1.3) { if (b.style.transform !== "none") b.style.transform = "none"; return; }
    const y = clamp((r.top + r.height / 2 - vh / 2) / vh, -1.2, 1.2);
    b.style.transform = `rotateX(${(-y * max).toFixed(2)}deg) translateZ(${(-Math.abs(y) * (mob ? 40 : 120)).toFixed(1)}px)`;
  });
}
// обложка при прокрутке сжимается из полного экрана в рамку
let Hs = null;
function heroTarget() {
  const W = innerWidth, H = innerHeight, g = Math.max(16, Math.min(40, W * .03));
  const w = W - 2 * g, h = Math.min(w * 9 / 16, H * .72);
  return { x: g, y: (H - h) / 2, w, h, r: Math.max(10, Math.min(18, W * .012)) };
}
function setupHero() {
  const cover = $("work-cover");
  if (!cover) { Hs = null; return; }
  Hs = { cover, img: cover.querySelector("img"), hint: $("w-hint"), stick: $("w-stick") };
  updateHero();
}
function updateHero() {
  if (!Hs) return;
  const p = clamp(page.scrollTop / (innerHeight * .75), 0, 1), e = p * p * (3 - 2 * p), T = heroTarget();
  const bottom = innerHeight - T.y - T.h, right = innerWidth - T.x - T.w;
  Hs.cover.style.clipPath = `inset(${(T.y * e).toFixed(1)}px ${(right * e).toFixed(1)}px ${(bottom * e).toFixed(1)}px ${(T.x * e).toFixed(1)}px round ${(T.r * e).toFixed(1)}px)`;
  Hs.img.style.transform = `scale(${(1.08 - .08 * e).toFixed(4)})`;
  Hs.hint.style.opacity = Math.max(0, 1 - e * 3.5);
  const title = $("work-title"); if (title) title.style.opacity = Math.max(0, 1 - e * 3.5);
}
let bendQueued = false;
page.addEventListener("scroll", () => {
  if (bendQueued) return;
  bendQueued = true;
  requestAnimationFrame(() => { bendQueued = false; bendBoards(); updateHero(); });
}, { passive: true });

const EASE_FLY = "cubic-bezier(.7,0,.18,1)";
function unghost() { W_.cards.forEach((c) => c.el.classList.remove("ghost")); }
function rectKeys(r, radius) { return { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", borderRadius: radius + "px" }; }

let videoWatch = null;
function watchVideos() {
  if (videoWatch) videoWatch.disconnect();
  const vids = page.querySelectorAll("video"); if (!vids.length) return;
  videoWatch = new IntersectionObserver((list) => list.forEach((e) => {
    if (e.isIntersecting && !REDUCED) { e.target.play().catch(() => {}); } else e.target.pause();
  }), { threshold: .35 });
  vids.forEach((v) => videoWatch.observe(v));
}
function openPage(html, flyFrom, heroSrc) {
  page.innerHTML = html; initBooks(); page.hidden = false; page.inert = false; home.inert = true; page.scrollTop = 0;
  watchVideos();
  boardsEls = [...page.querySelectorAll(".board")];
  bendBoards();
  setupHero();
  home.classList.add("away");
  document.title = (page.querySelector("h1") ? page.querySelector("h1").textContent + " · " : "") + "shnurzy";
  page.focus({ preventScroll: true });
  clearTimeout(coverTimer); coverTimer = setTimeout(() => setCovered(true), REDUCED ? 0 : 760);
  if (flyFrom && !REDUCED) {
    // карточка вылетает из колеса и разворачивается в обложку на весь экран
    const to = $("work-cover"), b = to.getBoundingClientRect(), a = flyFrom.getBoundingClientRect();
    const f = flyFrom.cloneNode(true); f.classList.add("fly"); f.classList.remove("ghost"); f.style.cssText = "";
    f.style.setProperty("--cw", G.cw + "px"); f.style.setProperty("--ch", G.ch + "px"); f.style.margin = 0;
    const big = document.createElement("img"); big.src = heroSrc; big.alt = ""; big.style.opacity = 0; f.appendChild(big);
    const r0 = G.cw * .05;
    document.body.appendChild(f); to.style.visibility = "hidden";
    flyFrom.classList.add("ghost"); busy = true;
    const anim = f.animate([rectKeys(a, r0), rectKeys(b, 0)], { duration: 680, easing: EASE_FLY, fill: "forwards" });
    big.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: .35 }, { opacity: 1, offset: .8 }, { opacity: 1, offset: 1 }], { duration: 680, fill: "forwards" });
    const inner = f.querySelector(".in"); if (inner) inner.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: "forwards" });
    void page.offsetWidth; page.classList.add("on");
    anim.onfinish = () => { to.style.visibility = ""; busy = false; f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: "forwards" }).onfinish = () => f.remove(); };
  } else { void page.offsetWidth; page.classList.add("on"); }
}
function closePage(backTo) {
  if (page.hidden) return;
  clearTimeout(coverTimer); setCovered(false);

  // при возврате обложка улетает обратно в свою карточку, если она ещё видна
  const c = backTo && W_.level === 1 ? W_.cards.find((x) => x.work === backTo) : null;
  let from = null;
  if (c && Hs && !REDUCED) {
    const T = heroTarget(), p = clamp(page.scrollTop / (innerHeight * .75), 0, 1), e = p * p * (3 - 2 * p), top = Hs.stick.getBoundingClientRect().top;
    from = { left: T.x * e, top: T.y * e + top, width: innerWidth + (T.w - innerWidth) * e, height: innerHeight + (T.h - innerHeight) * e, radius: T.r * e, src: Hs.img.src };
    if (from.top + from.height <= 0) from = null;
  }
  if (c) { W_.pos = W_.target = c.idx; W_.vel = 0; W_.skew = 0; W_.cards.forEach(placeCard); }

  page.inert = true; home.inert = false;
  page.classList.remove("on"); home.classList.remove("away");
  requestAnimationFrame(() => { if (home.inert) return; (activeCard()?.el || home).focus({ preventScroll: true }); });
  document.title = "shnurzy · дизайнер и художник";
  if (from) {
    const f = document.createElement("div"); f.className = "fly"; f.setAttribute("aria-hidden", "true");
    const im = document.createElement("img"); im.src = from.src; im.alt = ""; f.appendChild(im);
    document.body.appendChild(f); Hs.cover.style.visibility = "hidden";
    const to = c.el.getBoundingClientRect(); c.el.classList.add("ghost"); busy = true;
    const anim = f.animate([rectKeys(from, from.radius), rectKeys(to, G.cw * .05)], { duration: 620, easing: EASE_FLY, fill: "forwards" });
    anim.onfinish = () => { unghost(); busy = false; f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: "forwards" }).onfinish = () => f.remove(); };
  } else unghost();
  Hs = null;
  if (videoWatch) { videoWatch.disconnect(); videoWatch = null; }
  page.querySelectorAll("video").forEach((v) => v.pause());
  setTimeout(() => { if (!page.classList.contains("on")) { page.hidden = true; page.innerHTML = ""; boardsEls = []; } }, REDUCED ? 0 : 340);
}

/* ---------- маршруты: хэш работает и на бесплатном хостинге без настройки сервера ---------- */
let curWork = null, routeLater = 0;
function route(first) {
  const parts = (location.hash || "#/").split("?")[0].slice(2).split("/");
  const aliases = {
    "maru-logo": "maru", "maru-pack": "maru", "maru-brandbook": "maru", "maru-site": "maru", "maru-3d": "maru", "maru-motion": "maru",
    "kreader-logo": "kreader", "impulse-pack": "impulse", "fight-club-3d": "fight-club-book", "bmw-motion": "cars",
  };
  if (parts[0] === "w") {
    const id = aliases[parts[2]] || parts[2];
    const canonical = DIRECTIONS.find(d => d.works.some(w => w.id === id))?.id;
    if (canonical && (canonical !== parts[1] || id !== parts[2])) {
      location.replace(`#/w/${canonical}/${id}${location.hash.includes("view=grid") ? "?view=grid" : ""}`); return;
    }
  }
  if (parts[0] === "d" && ["logo", "packaging", "motion", "edit"].includes(parts[1])) {
    location.replace(parts[1] === "edit" ? "#/" : `#/d/${parts[1] === "motion" ? "3d" : "identity"}`); return;
  }
  if (parts[0] === "grid") { openPage(gridHTML()); document.querySelectorAll("[data-nav]").forEach(a => { const active = a.dataset.nav === "home"; a.classList.toggle("on", active); if (active) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); }); return; }
  if (busy && !first && parts[0] !== "w" && parts[0] !== "about") { clearTimeout(routeLater); routeLater = setTimeout(() => route(false), 120); return; }
  document.querySelectorAll("[data-nav]").forEach((a) => {
    const active = (a.dataset.nav === "about") === (parts[0] === "about");
    a.classList.toggle("on", active);
    if (active) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  if (parts[0] === "about") { curWork = null; openPage(aboutHTML()); return; }
  if (parts[0] === "w") {
    const dir = DIRECTIONS.find((d) => d.id === parts[1]); const w = dir && dir.works.find((x) => x.id === parts[2]);
    if (!dir || !w) { location.hash = "#/"; return; }
    let from = null;
    if (W_.level === 1 && W_.dir === dir && page.hidden) { const c = W_.cards.find((x) => x.work === w); if (c) from = c.el; }
    if (W_.level === 0) { goDirection(dir, false); }
    curWork = w;
    openPage(workHTML(dir, w), from, w.hero || w.cover);
    return;
  }
  closePage(parts[0] === "d" ? curWork : null);
  curWork = null;
  if (parts[0] === "d") {
    const dir = DIRECTIONS.find((d) => d.id === parts[1]);
    if (!dir || !dir.works.length) { location.hash = "#/"; return; }
    if (W_.level === 0) goDirection(dir, !first);
    // открыто другое направление: сначала собираем колесо обратно, потом открываем нужное
    else if (W_.dir !== dir) { goWheel(); clearTimeout(routeLater); routeLater = setTimeout(() => route(false), 120); }
    return;
  }
  if (W_.level === 1) goWheel();
}
addEventListener("hashchange", () => route(false));
addEventListener("resize", () => { layout(); if (!page.hidden) { setupHero(); bendBoards(); } });

/* ---------- зерно: 24 раза в секунду сдвигаем готовую текстуру, это дешевле, чем считать шум заново ---------- */
function startGrain() {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const x = c.getContext("2d"), d = x.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0);
  const url = `url(${c.toDataURL()})`, g = $("grain"); g.style.backgroundImage = url;
  document.documentElement.style.setProperty("--grain", url);
  setInterval(() => { if (covered || REDUCED) return; g.style.transform = `translate(${Math.floor(Math.random() * 256)}px, ${Math.floor(Math.random() * 256)}px)`; }, 1000 / 24);
}

// Одна и та же настройка управляет фоном, курсором, колесом и автозапуском видео.
function syncMotion() {
  document.documentElement.dataset.motion = REDUCED ? "paused" : "running";
  const button = $("motion-toggle");
  button.innerHTML = icon(REDUCED ? "play" : "pause");
  button.setAttribute("aria-pressed", String(REDUCED));
  button.setAttribute("aria-label", REDUCED ? "Включить анимацию" : "Приостановить анимацию");
  button.title = button.getAttribute("aria-label");
  if (REDUCED) {
    document.querySelectorAll(".caret").forEach(el => el.classList.remove("caret"));
    page.querySelectorAll("video").forEach(v => v.pause());
    grad.frame(7);
  }
  if (!page.hidden) { bendBoards(); watchVideos(); }
}
$("motion-toggle").addEventListener("click", () => {
  REDUCED = !REDUCED;
  try { localStorage.setItem("shnurzy-motion", REDUCED ? "paused" : "running"); } catch {}
  syncMotion();
});
motionPreference.addEventListener("change", e => { REDUCED = e.matches; syncMotion(); });
document.querySelector(".skip-link").addEventListener("click", e => {
  e.preventDefault();
  (page.hidden ? activeCard()?.el || home : page).focus({ preventScroll: true });
});

/* ---------- старт ---------- */
syncMotion();
startGrain();
$("tg").href = LINKS.telegram;
layout();
buildDirections();
W_.pos = 0; W_.target = 0;
route(true);
Promise.race([document.fonts.load('italic 900 100px "Inter Tight"'), new Promise((r) => setTimeout(r, 900))]).catch(() => {}).then(startIntro);
requestAnimationFrame(loop);
window.__site = { W: W_, go: (h) => { location.hash = h; }, G: () => G, L, letters, startIntro };

function bookHTML(book) {
 return `<section class="book-reader" tabindex="0" aria-label="Просмотр книги разворотами" data-pages='${esc(JSON.stringify(book.pages))}'>
 <div class="book-spread"></div><div class="book-controls"><button type="button" data-step="-1" aria-label="Предыдущий разворот">${icon("left")}</button><output aria-live="polite"></output><button type="button" data-step="1" aria-label="Следующий разворот">${icon("right")}</button><a href="${esc(book.pdf)}" target="_blank" rel="noopener">Открыть PDF ${icon("external")}</a></div></section>`;
}
function initBooks() {
 page.querySelectorAll('.book-reader').forEach(reader=>{
  const pages=JSON.parse(reader.dataset.pages), spreads=[[pages[0]]];
  for(let i=1;i<pages.length;i+=2) spreads.push(pages.slice(i,i+2));
  let index=0,start=null;
  const draw=()=>{
   const items=spreads[index];
   reader.querySelector('.book-spread').innerHTML=items.map((src,n)=>`<a href="${esc(src)}" target="_blank" rel="noopener"><img src="${esc(src)}" alt="Страница ${index===0?1:index*2+n}" decoding="async"></a>`).join('');
   reader.querySelector('output').textContent=index===0?`Обложка · 1 / ${pages.length}`:`${index*2}${items.length===2?'–'+(index*2+1):''} / ${pages.length}`;
   reader.querySelector('[data-step="-1"]').disabled=index===0;
   reader.querySelector('[data-step="1"]').disabled=index===spreads.length-1;
  };
  const move=n=>{index=Math.max(0,Math.min(spreads.length-1,index+n));draw();};
  reader.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>move(Number(b.dataset.step))));
  reader.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}});
  reader.addEventListener('touchstart',e=>{start=[e.touches[0].clientX,e.touches[0].clientY];},{passive:true});
  reader.addEventListener('touchend',e=>{if(!start)return;const dx=e.changedTouches[0].clientX-start[0],dy=e.changedTouches[0].clientY-start[1];if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy))move(dx<0?1:-1);start=null;},{passive:true});draw();
 });
}
