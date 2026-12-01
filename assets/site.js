// Progressive enhancement only: the page reads fully without this file.
// 1. Sortable comparison table: header buttons are added here, since they would do nothing without script.
// 2. Video facade: nothing loads from YouTube until the viewer clicks play.
// 3. Email sign-up: keeps aria-invalid and the error link in step with :user-invalid, and stops double posts.
(() => {
  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
  const icon = '<svg class="sort-icon" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 2 10 8H2Z" fill="currentColor"/></svg>';

  for (const table of document.querySelectorAll("table[data-sortable]")) {
    const tbody = table.tBodies[table.tBodies.length - 1];
    const status = document.getElementById(table.dataset.status);
    const value = (row, i) => row.cells[i].dataset.value ?? row.cells[i].textContent.trim();

    const sortBy = (button) => {
      const th = button.closest("th");
      const dir = th.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
      for (const h of table.tHead.rows[0].cells) h.removeAttribute("aria-sort");
      th.setAttribute("aria-sort", dir);
      const i = th.cellIndex;
      const f = dir === "ascending" ? 1 : -1;
      const rows = [...tbody.rows].sort((a, b) =>
        f * (th.dataset.type === "number" ? value(a, i) - value(b, i) : collator.compare(value(a, i), value(b, i))));
      for (const row of rows) (tbody.moveBefore ? tbody.moveBefore(row, null) : tbody.append(row));
      if (status) status.textContent = `Sorted by ${button.textContent.trim()}, ${dir}, ${rows.length} rows`;
    };

    for (const th of table.tHead.rows[0].cells) {
      if (!th.dataset.type) continue;
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("commandfor", table.id);
      b.setAttribute("command", "--sort");
      b.setAttribute("aria-description", "Sortable");
      b.innerHTML = `<span>${th.innerHTML}</span>${icon}`;
      th.textContent = "";
      th.append(b);
    }
    table.addEventListener("command", (e) => { if (e.command === "--sort") sortBy(e.source); });
    if (!("commandForElement" in HTMLButtonElement.prototype)) {
      for (const b of table.tHead.querySelectorAll('button[command="--sort"]')) b.addEventListener("click", () => sortBy(b));
    }
  }

  for (const link of document.querySelectorAll("a[data-yt]")) {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const frame = document.createElement("iframe");
      frame.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(link.dataset.yt)}?autoplay=1&rel=0`;
      frame.title = link.dataset.title || "Video";
      frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      frame.allowFullscreen = true;
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      frame.width = 1280;
      frame.height = 720;
      link.replaceWith(frame);
      frame.focus();
    });
  }

  for (const form of document.querySelectorAll("form[data-signup]")) {
    const input = form.querySelector('input[type="email"]');
    const button = form.querySelector('button[type="submit"]');
    const hint = input.getAttribute("aria-describedby") || "";
    const sync = () => {
      let bad = false;
      try { bad = input.matches(":user-invalid"); } catch { bad = !input.validity.valid; }
      input.setAttribute("aria-invalid", bad ? "true" : "false");
      input.setAttribute("aria-describedby", bad ? `${hint} ${input.dataset.error}`.trim() : hint);
    };
    input.setAttribute("aria-invalid", "false");
    input.addEventListener("blur", sync);
    input.addEventListener("invalid", sync);
    input.addEventListener("input", () => { if (input.getAttribute("aria-invalid") === "true") sync(); });
    form.addEventListener("submit", () => { button.disabled = true; });  // fires only for a valid address
    addEventListener("pageshow", () => { button.disabled = false; });  // back from the service's page
  }
})();
