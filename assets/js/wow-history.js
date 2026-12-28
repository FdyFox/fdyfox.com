(() => {
  const panel = document.querySelector(".wow-history");
  const rows = JSON.parse(panel.dataset.history);
  const select = panel.querySelector("select");
  const svg = panel.querySelector("svg");
  const list = panel.querySelector("ol");
  const selected = panel.querySelector(".history-selected");
  let dots = [];
  const metrics = [row => row.level, row => row.quests];

  for (const [key, title] of [["skills", "Berufe"], ["rep", "Ruf"]]) {
    const group = document.createElement("optgroup");
    group.label = title;
    const source = key === "skills" ? rows.slice(-1) : rows;
    const names = new Set(source.flatMap(row => Object.keys(row[key])));
    for (const name of [...names].sort((a, b) => a.localeCompare(b, "de"))) {
      group.append(new Option(name));
      metrics.push(row => row[key][name]);
    }
    if (names.size) select.append(group);
  }

  function pick(dot) {
    for (const d of dots) d.element.classList.toggle("active", d === dot);
    selected.textContent = dot.text;
  }

  function draw() {
    const read = metrics[select.selectedIndex];
    const points = [];
    for (const row of rows) {
      const raw = read(row);
      if (raw == null) continue;
      const point = {
        date: row.date.split("-").reverse().join("."),
        time: Date.parse(row.date), value: raw, label: raw
      };
      if (Array.isArray(raw)) {
        // Jede Rufstufe ist gleich hoch, der Füllstand liegt dazwischen.
        const [tier, value, max, standing] = raw;
        point.value = tier + (max ? value / max : 0);
        point.label = standing + (max ? ' (' + value + '/' + max + ')' : '');
      }
      points.push(point);
    }
    dots = [];
    selected.textContent = "";
    svg.replaceChildren();
    list.replaceChildren();
    const range = panel.querySelector(".history-range");
    const dates = panel.querySelector(".history-dates");
    dates.replaceChildren();
    svg.style.display = points.length > 1 ? "block" : "none";
    panel.querySelector("details").hidden = points.length < 2;
    if (!points.length) {
      range.textContent = "Keine Messwerte vorhanden.";
      return;
    }
    const first = points[0], last = points.at(-1);
    range.textContent = points.length === 1 ? first.label + " · erster Stand am " + first.date
      : first.label + " → " + last.label;
    if (points.length === 1) return;
    for (const p of [first, last]) {
      const span = document.createElement("span");
      span.textContent = p.date;
      dates.append(span);
    }
    const values = points.map(p => p.value);
    const low = Math.min(...values), high = Math.max(...values);
    const line = document.createElementNS(svg.namespaceURI, "polyline");
    svg.append(line);
    const coords = [];
    for (const p of points) {
      const x = 8 + 584 * (p.time - first.time) / (last.time - first.time);
      const y = high === low ? 77 : 142 - 130 * (p.value - low) / (high - low);
      coords.push(x + "," + y);
      const dot = document.createElementNS(svg.namespaceURI, "circle");
      dot.setAttribute("cx", x);
      dot.setAttribute("cy", y);
      dot.setAttribute("r", 5);
      const title = document.createElementNS(svg.namespaceURI, "title");
      title.textContent = p.date + " · " + p.label;
      dot.append(title);
      svg.append(dot);
      dots.push({ element: dot, x, text: title.textContent });
      const item = document.createElement("li");
      item.textContent = title.textContent;
      list.append(item);
    }
    line.setAttribute("points", coords.join(" "));
    list.scrollTop = 0;
    pick(dots.at(-1));
  }
  select.parentElement.hidden = false;
  select.addEventListener("change", draw);
  // Der nächstgelegene Punkt zählt, damit es auch mit dem Finger klappt.
  svg.addEventListener("click", event => {
    const box = svg.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width * 600;
    pick(dots.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));
  });
  draw();
})();
