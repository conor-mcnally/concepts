// Day/evening switch, the open-now line, and the booking form.
// Opening times come from the table in index.html, so there is only one place to edit.
(() => {
  const EVENING_FROM = 17 * 60; // the page opens in its evening look from 5pm
  const LAST_BOOKING = 60;      // last bookable table, in minutes before closing
  const CLOSED_DATES = ["2026-12-25"]; // no bookings on these days
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const mins = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const say = (n) => { const h = Math.floor(n / 60), m = n % 60; return `${h % 12 || 12}${m ? "." + String(m).padStart(2, "0") : ""}${h < 12 ? "am" : "pm"}`; };

  // Ballynahinch time, wherever the visitor is
  function clock() {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London", weekday: "long", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    return { day: DAYS.indexOf(p.weekday), now: Number(p.hour) * 60 + Number(p.minute), date: `${p.year}-${p.month}-${p.day}` };
  }

  // ---- Day / evening ----
  function setService(name) {
    document.body.dataset.service = name;
    document.querySelectorAll("[data-set]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.set === name)));
  }
  document.querySelectorAll("[data-set]").forEach((b) => b.addEventListener("click", () => setService(b.dataset.set)));
  const asked = new URLSearchParams(location.search).get("show"); // ?show=day or ?show=evening, handy for demos
  setService(["day", "evening"].includes(asked) ? asked : clock().now >= EVENING_FROM ? "evening" : "day");

  // ---- Open now ----
  const hours = {};
  document.querySelectorAll(".hours tr[data-day]").forEach((row) => {
    hours[row.dataset.day] = { row, open: row.dataset.open && mins(row.dataset.open), close: row.dataset.close && mins(row.dataset.close) };
  });
  function update() {
    const { day, now } = clock();
    Object.entries(hours).forEach(([d, h]) => h.row.classList.toggle("today", Number(d) === day));
    const status = document.getElementById("status");
    const t = hours[day];
    if (t.open && now >= t.open && now < t.close) { status.textContent = `Open now until ${say(t.close)}`; return; }
    if (t.open && now < t.open) { status.textContent = `Opens today at ${say(t.open)}`; return; }
    for (let i = 1; i <= 7; i++) {
      const next = hours[(day + i) % 7];
      if (next.open) { status.textContent = `Closed now. Opens ${i === 1 ? "tomorrow" : DAYS[(day + i) % 7]} at ${say(next.open)}`; return; }
    }
  }
  update();
  setInterval(update, 60000);

  // ---- Booking form ----
  const form = document.getElementById("booking");
  const { date, time, people, name } = form.elements;
  const result = document.getElementById("result");
  const weekday = (iso) => new Date(iso + "T12:00:00Z").getUTCDay();
  const addDays = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

  function slots(iso) {
    const { open, close } = hours[weekday(iso)];
    const c = clock();
    const out = [];
    if (!open || CLOSED_DATES.includes(iso)) return out;
    for (let t = open; t <= close - LAST_BOOKING; t += 30) if (iso !== c.date || t > c.now) out.push(t);
    return out;
  }
  function fillTimes() {
    const free = date.value ? slots(date.value) : [];
    const before = time.value;
    time.replaceChildren(...(free.length ? free.map((t) => new Option(say(t), t)) : [new Option("No tables that day", "")]));
    if (free.some((t) => String(t) === before)) time.value = before;
  }
  const today = clock().date;
  date.min = today;
  date.max = addDays(today, 60);
  date.value = slots(today).length ? today : addDays(today, 1);
  fillTimes();
  date.addEventListener("change", fillTimes);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nice = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(date.value + "T12:00:00Z"));
    // Going live: send these details to the café here, then show the confirmation.
    result.textContent = `Preview only, nothing was sent. On the live site the café would get: ${name.value.trim()}, table for ${people.value}, ${nice} at ${say(Number(time.value))}. To book for real, ring 028 9756 1146.`;
  });
})();
