// Marks today in the opening-hours table and says whether the shop is open now.
// The times come from the table in index.html, so there is only one place to edit.
(() => {
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const mins = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
  const say = (t) => { const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}${m ? "." + String(m).padStart(2, "0") : ""}${h < 12 ? "am" : "pm"}`; };

  const hours = {};
  document.querySelectorAll(".hours tr[data-day]").forEach((row) => { hours[row.dataset.day] = row; });

  function update() {
    // Saintfield time, wherever the visitor is
    const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London", weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date()).map((p) => [p.type, p.value]));
    const day = DAYS.indexOf(parts.weekday);
    const now = Number(parts.hour) * 60 + Number(parts.minute);

    Object.values(hours).forEach((row) => row.classList.toggle("today", Number(row.dataset.day) === day));

    const status = document.getElementById("status");
    const { open, close } = hours[day].dataset;
    const isOpen = Boolean(open) && now >= mins(open) && now < mins(close);
    status.className = "status " + (isOpen ? "open" : "shut");
    if (isOpen) { status.textContent = `Open now until ${say(close)}`; return; }
    if (open && now < mins(open)) { status.textContent = `Opens today at ${say(open)}`; return; }
    for (let i = 1; i <= 7; i++) {
      const next = hours[(day + i) % 7];
      if (next.dataset.open) {
        status.textContent = `Closed now. Opens ${i === 1 ? "tomorrow" : DAYS[(day + i) % 7]} at ${say(next.dataset.open)}`;
        return;
      }
    }
  }
  update();
  setInterval(update, 60000);
})();
