(() => {
  'use strict';
  const nodes = document.querySelectorAll('[data-sn-standard-availability]');
  if (!nodes.length) return;
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date());
    const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const day = days.indexOf(values.weekday);
    if (day < 0) return;
    const minutes = Number(values.hour) * 60 + Number(values.minute);
    const openAt = value => value === 0 ? null : value === 6 ? 600 : 540;
    const closeAt = day === 6 ? 1020 : 1200;
    const open = openAt(day) !== null && minutes >= openAt(day) && minutes < closeAt;
    const ht = document.documentElement.lang === 'ht';
    let text;
    if (open) {
      text = ht ? 'Chwazi yon lè ki disponib pandan lè sèvis nou yo. Notarize kounye a disponib 24/7.'
        : 'Choose an available appointment during our service hours. Notarize now is available 24/7.';
    } else {
      let next = day;
      if (openAt(day) === null || minutes >= closeAt) do { next = (next + 1) % 7; } while (openAt(next) === null);
      const names = ht ? ['dimanch', 'lendi', 'madi', 'mèkredi', 'jedi', 'vandredi', 'samdi']
        : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const label = next === day ? (ht ? 'jodi a' : 'today') : names[next];
      const time = next === 6 ? '10 AM' : '9 AM';
      text = ht ? `Pwochen lè sèvis Estanda: ${label} a ${time}, lè Lès. Ou ka chwazi Sou demann 24/7.`
        : `Next Standard service hours: ${label} at ${time} Eastern. On-Demand is available 24/7.`;
    }
    for (const node of nodes) node.textContent = text;
  } catch { /* The static service-hours text remains accurate if Intl is unavailable. */ }
})();
