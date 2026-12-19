// Day/evening switch and the open-now line.
// Opening times come from the table in index.html, so there is only one place to edit.
(() => {
  const EVENING_FROM = 17 * 60; // the page opens in its evening look from 5pm
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const mins = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const say = (n) => { const h = Math.floor(n / 60), m = n % 60; return `${h % 12 || 12}${m ? "." + String(m).padStart(2, "0") : ""}${h < 12 ? "am" : "pm"}`; };

  // Ballynahinch time, wherever the visitor is
  function clock() {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London", weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    return { day: DAYS.indexOf(p.weekday), now: Number(p.hour) * 60 + Number(p.minute) };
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
})();
