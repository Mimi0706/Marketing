// Recherche de commune (autocomplétion) et calcul de distance, partagés par l'accueil et la page de recherche.
// Source : API officielle geo.api.gouv.fr (Etalab). Si elle ne répond pas, on se rabat sur les communes
// présentes dans les données des EHPAD.
(function (global) {
  "use strict";

  const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/\bsaint(e?)\b/g, "st$1").replace(/[-']/g, " ").replace(/\s+/g, " ").trim();
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Distance à vol d'oiseau en km (formule de haversine)
  function distanceKm(lat1, lon1, lat2, lon2) {
    const R = 6371, rad = Math.PI / 180;
    const dLat = (lat2 - lat1) * rad, dLon = (lon2 - lon1) * rad;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  // Communes de secours, déduites des EHPAD (position moyenne par commune)
  let localIndex = null;
  function buildLocalIndex() {
    if (localIndex || !global.EHPAD) return localIndex;
    const by = {};
    for (const e of global.EHPAD) {
      const m = /^(\d{5})\s+(.*)$/.exec(e.v || ""); if (!m) continue;
      const name = m[2].replace(/\s+CEDEX.*$/i, "").replace(/\s+\d+$/, "").trim();
      const k = norm(name);
      const c = (by[k] ||= { nom: name, cp: m[1], dep: e.d, lat: 0, lon: 0, n: 0 });
      c.lat += e.la; c.lon += e.lo; c.n++;
    }
    localIndex = Object.values(by).map(c => ({ nom: c.nom.toLowerCase().replace(/(^|[\s-])\S/g, x => x.toUpperCase()), cp: c.cp, dep: c.dep,
      lat: c.lat / c.n, lon: c.lon / c.n, key: norm(c.nom), n: c.n }));
    return localIndex;
  }

  async function searchCommunes(q) {
    q = q.trim();
    if (q.length < 2) return [];
    const isCp = /^\d{5}$/.test(q);
    const url = isCp
      ? `https://geo.api.gouv.fr/communes?codePostal=${q}&fields=nom,code,codesPostaux,centre,departement,population&limit=6`
      : `https://geo.api.gouv.fr/communes?nom=${encodeURIComponent(q)}&fields=nom,code,codesPostaux,centre,departement,population&boost=population&limit=6`;
    try {
      const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 4000);
      const res = await fetch(url, { signal: ctrl.signal }); clearTimeout(t);
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      return data.filter(c => c.centre).map(c => ({
        nom: c.nom, cp: isCp ? q : (c.codesPostaux || [])[0] || "", depNom: c.departement?.nom || "", depCode: c.departement?.code || "",
        lat: c.centre.coordinates[1], lon: c.centre.coordinates[0], pop: c.population,
      }));
    } catch {
      const idx = buildLocalIndex() || [], k = norm(q);
      return idx.filter(c => isCp ? c.cp === q : c.key.startsWith(k) || c.key.includes(" " + k))
        .sort((a, b) => b.n - a.n).slice(0, 6).map(c => ({ nom: c.nom, cp: c.cp, depNom: "", depCode: c.dep, lat: c.lat, lon: c.lon }));
    }
  }

  // Champ d'autocomplétion accessible (motif « combobox » ARIA)
  function attachCommuneSearch(input, list, { onPick, onClear } = {}) {
    let items = [], active = -1, timer, picked = null, seq = 0;
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("aria-controls", list.id);
    list.setAttribute("role", "listbox");

    const close = () => { list.hidden = true; input.setAttribute("aria-expanded", "false"); active = -1; };
    const label = c => `${c.nom}${c.cp ? ` (${c.cp})` : ""}`;
    function render() {
      if (!items.length) { list.innerHTML = `<li class="ac-empty">Aucune commune trouvée</li>`; list.hidden = false; return; }
      list.innerHTML = items.map((c, i) => `<li role="option" id="${list.id}-${i}" data-i="${i}" aria-selected="${i === active}">
        <b>${esc(c.nom)}</b> <span>${esc([c.cp, c.depNom].filter(Boolean).join(" · "))}</span></li>`).join("");
      list.hidden = false; input.setAttribute("aria-expanded", "true");
      input.setAttribute("aria-activedescendant", active >= 0 ? `${list.id}-${active}` : "");
    }
    function pick(i) {
      const c = items[i]; if (!c) return;
      picked = c; input.value = label(c); close(); onPick?.(c);
    }
    input.addEventListener("input", () => {
      picked = null; clearTimeout(timer);
      const q = input.value;
      if (!q.trim()) { close(); onClear?.(); return; }
      timer = setTimeout(async () => {
        const my = ++seq; const r = await searchCommunes(q);
        if (my !== seq) return;
        items = r; active = r.length ? 0 : -1; render();
      }, 200);
    });
    input.addEventListener("keydown", ev => {
      if (list.hidden) return;
      if (ev.key === "ArrowDown") { active = Math.min(items.length - 1, active + 1); render(); ev.preventDefault(); }
      else if (ev.key === "ArrowUp") { active = Math.max(0, active - 1); render(); ev.preventDefault(); }
      else if (ev.key === "Enter" && active >= 0) { pick(active); ev.preventDefault(); }
      else if (ev.key === "Escape") close();
    });
    list.addEventListener("mousedown", ev => { const li = ev.target.closest("[data-i]"); if (li) { ev.preventDefault(); pick(+li.dataset.i); } });
    input.addEventListener("blur", () => setTimeout(close, 150));
    return {
      get picked() { return picked; },
      // Si l'utilisateur a tapé une ville sans choisir de suggestion, on prend la plus pertinente
      async resolve() {
        if (picked) return picked;
        if (!input.value.trim()) return null;
        const r = await searchCommunes(input.value.replace(/\s*\(\d{5}\)\s*$/, ""));
        if (r[0]) { picked = r[0]; input.value = label(r[0]); }
        return picked;
      },
      set(c) { picked = c; input.value = c ? label(c) : ""; },
    };
  }

  global.Commune = { norm, distanceKm, searchCommunes, attachCommuneSearch };
})(window);
