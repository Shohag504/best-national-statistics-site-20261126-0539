// StatAtlas — a static national-statistics explorer.
// Hash-routed single page: #/ overview, #/rankings, #/country/<CODE>,
// #/compare, #/about. All data lives in data.js; nothing is fetched.
import { COUNTRIES, INDICATORS, META, byCode, valueOf, gdpPerCapita } from "./data.js";

const app = document.getElementById("app");

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function fmt(n, decimals = 0) {
  return Number(n).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

function fmtCompact(n) {
  if (n >= 1e12) return "$" + fmt(n / 1e12, 2) + "T";
  if (n >= 1e9) return "$" + fmt(n / 1e9, 1) + "B";
  if (n >= 1e6) return "$" + fmt(n / 1e6, 1) + "M";
  return "$" + fmt(n);
}

function indicator(key) {
  return INDICATORS.find((i) => i.key === key);
}

function displayValue(c, key) {
  const ind = indicator(key);
  const v = valueOf(c, key);
  if (key === "population") return fmt(v, 1) + "m";
  if (key === "gdp") return "$" + fmt(v) + "B";
  if (key === "gdpPerCapita") return "$" + fmt(v);
  if (key === "unemployment" || key === "internetUsers" || key === "literacy" || key === "gdpGrowth") return fmt(v, 1) + "%";
  if (key === "lifeExpectancy" || key === "medianAge") return fmt(v, 1) + " yrs";
  if (key === "co2PerCapita") return fmt(v, 1) + " t";
  return fmt(v, ind.decimals);
}

function rankOf(code, key) {
  const sorted = [...COUNTRIES].sort((a, b) => valueOf(b, key) - valueOf(a, key));
  return sorted.findIndex((c) => c.code === code) + 1;
}

function bestWorst(key) {
  const ind = indicator(key);
  const vals = COUNTRIES.map((c) => valueOf(c, key));
  if (ind.higherBetter === "high") return { best: Math.max(...vals), worst: Math.min(...vals) };
  if (ind.higherBetter === "low") return { best: Math.min(...vals), worst: Math.max(...vals) };
  return null;
}

/* ---------- SVG charts (no libraries) ---------- */
function barChart(rows, opts = {}) {
  // rows: [{label, value, display, color}]
  const width = 640;
  const rowH = 34;
  const height = rows.length * rowH + 16;
  const max = Math.max(...rows.map((r) => r.value));
  const labelW = 110;
  const valW = 90;
  const barW = width - labelW - valW - 16;
  let s = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(opts.aria || "Bar chart")}">`;
  rows.forEach((r, i) => {
    const y = 8 + i * rowH;
    const w = Math.max(2, (r.value / max) * barW);
    s += `<text x="0" y="${y + 15}" font-size="13" fill="#14213d">${esc(r.label)}</text>`;
    s += `<rect x="${labelW}" y="${y + 4}" width="${w}" height="16" rx="3" fill="${r.color || "#2f6fb2"}"/>`;
    s += `<text x="${labelW + w + 8}" y="${y + 17}" font-size="13" fill="#3d4a63">${esc(r.display)}</text>`;
  });
  return s + "</svg>";
}

function lineChart(points, opts = {}) {
  // points: [{year, value}]
  const width = 640, height = 260, padL = 56, padB = 30, padT = 30, padR = 14;
  const vals = points.map((p) => p.value);
  const min = Math.min(...vals), max = Math.max(...vals);
  const span = max - min || 1;
  const x = (i) => padL + (i * (width - padL - padR)) / (points.length - 1);
  const y = (v) => padT + (1 - (v - min) / span) * (height - padT - padB);
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const area = `${path} L${x(points.length - 1).toFixed(1)},${height - padB} L${x(0).toFixed(1)},${height - padB} Z`;
  let s = `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(opts.aria || "Line chart")}">`;
  [0.25, 0.5, 0.75].forEach((f) => {
    const gy = padT + f * (height - padT - padB);
    s += `<line x1="${padL}" y1="${gy}" x2="${width - padR}" y2="${gy}" stroke="#e8e4d8" stroke-width="1"/>`;
  });
  s += `<path d="${area}" fill="#2f6fb2" opacity="0.12"/>`;
  s += `<path d="${path}" fill="none" stroke="#0b6e4f" stroke-width="2.5"/>`;
  points.forEach((p, i) => {
    s += `<circle cx="${x(i)}" cy="${y(p.value)}" r="4" fill="#0b6e4f"/>`;
    s += `<text x="${x(i)}" y="${height - 8}" font-size="12" text-anchor="middle" fill="#6b7689">${p.year}</text>`;
    s += `<text x="${x(i)}" y="${y(p.value) - 10}" font-size="12" text-anchor="middle" fill="#14213d" font-weight="700">${esc(p.label)}</text>`;
  });
  return s + "</svg>";
}

/* ---------- Shared bits ---------- */
function countryCard(c) {
  return `<a class="country-card" href="#/country/${c.code}">
    <h3>${esc(c.name)}</h3>
    <div class="region">${esc(c.region)} · Capital ${esc(c.capital)}</div>
    <div class="mini-stats">
      <div><b>${fmt(c.population, 1)}m</b><span>Population</span></div>
      <div><b>$${fmt(c.gdp)}B</b><span>GDP</span></div>
      <div><b>${fmt(c.lifeExpectancy, 1)} yrs</b><span>Life expectancy</span></div>
      <div><b>$${fmt(gdpPerCapita(c))}</b><span>GDP per capita</span></div>
    </div>
  </a>`;
}

function rankingTable(key) {
  const ind = indicator(key);
  const sorted = [...COUNTRIES].sort((a, b) => valueOf(b, key) - valueOf(a, key));
  const max = valueOf(sorted[0], key);
  const rows = sorted.map((c, i) => {
    const v = valueOf(c, key);
    const pct = (v / max) * 100;
    return `<tr>
      <td><span class="rank-badge">${i + 1}</span></td>
      <td><a href="#/country/${c.code}">${esc(c.name)}</a></td>
      <td class="num"><strong>${displayValue(c, key)}</strong></td>
      <td class="bar-cell"><div class="bar-track"><div class="bar-fill${i === 0 ? " leader" : ""}" style="width:${pct.toFixed(1)}%"></div></div></td>
      <td><span class="year-tag">${ind.year}</span></td>
    </tr>`;
  }).join("");
  return `<table>
    <thead><tr><th>#</th><th>Country</th><th class="num">${esc(ind.label)} (${esc(ind.unit)})</th><th class="bar-cell">Share of leader</th><th>Year</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <p class="small">${esc(ind.about)} Source: see <a href="#/about">Sources</a>.</p>`;
}

function setNav(active) {
  document.querySelectorAll(".mainnav a").forEach((a) => {
    a.classList.toggle("active", a.dataset.nav === active);
  });
}

/* ---------- Views ---------- */
function viewHome() {
  setNav("home");
  const topGdp = [...COUNTRIES].sort((a, b) => b.gdp - a.gdp).slice(0, 5);
  const worldGdp = COUNTRIES.reduce((s, c) => s + c.gdp, 0);
  const worldPop = COUNTRIES.reduce((s, c) => s + c.population, 0);
  const longestLife = [...COUNTRIES].sort((a, b) => b.lifeExpectancy - a.lifeExpectancy)[0];
  const youngest = [...COUNTRIES].sort((a, b) => a.medianAge - b.medianAge)[0];
  app.innerHTML = `
    <p class="kicker">World Bank &amp; UN data · Updated ${esc(META.updated)}</p>
    <h1>National statistics, explored.</h1>
    <p class="lede">Population, GDP, life expectancy, jobs, internet use and more — for 12 countries covering 4.2 billion people. Rank them, open a country, or put up to three side by side.</p>
    <div class="grid grid-4">
      <div class="card"><div class="stat-label">Countries covered</div><div class="stat-big">12</div><div class="stat-note">Across 6 regions, 10 indicators each.</div></div>
      <div class="card"><div class="stat-label">Combined population</div><div class="stat-big">${fmt(worldPop, 1)}m</div><div class="stat-note">About half of the world's people, 2024.</div></div>
      <div class="card"><div class="stat-label">Combined GDP</div><div class="stat-big">$${fmt(worldGdp)}B</div><div class="stat-note">Nominal GDP, current US$, 2024.</div></div>
      <div class="card"><div class="stat-label">Longest life expectancy</div><div class="stat-big">${fmt(longestLife.lifeExpectancy, 1)} yrs</div><div class="stat-note"><a href="#/country/${longestLife.code}">${esc(longestLife.name)}</a>, 2023.</div></div>
    </div>
    <div class="grid grid-2" style="margin-top:16px">
      <section class="chart">
        <div class="chart-title">Largest economies by GDP, 2024</div>
        <div class="small">Nominal GDP, current US$ — World Bank WDI</div>
        ${barChart(topGdp.map((c, i) => ({ label: c.name, value: c.gdp, display: "$" + fmt(c.gdp) + "B", color: i === 0 ? "#0b6e4f" : "#2f6fb2" })), { aria: "Bar chart of the five largest economies by GDP in 2024" })}
        <div class="legend"><span><i style="background:#0b6e4f"></i>Leader</span><span><i style="background:#2f6fb2"></i>Other top five</span></div>
        <p><a class="btn secondary" href="#/rankings">See all rankings →</a></p>
      </section>
      <section class="card">
        <h3>Spotlight: ${esc(youngest.name)}</h3>
        <p>${esc(youngest.blurb)}</p>
        <div class="mini-stats">
          <div><b>${fmt(youngest.medianAge, 1)} yrs</b><span>Median age — youngest here</span></div>
          <div><b>${fmt(youngest.population, 1)}m</b><span>Population</span></div>
          <div><b>${fmt(youngest.gdpGrowth, 1)}%</b><span>GDP growth 2024</span></div>
        </div>
        <p style="margin-top:14px"><a class="btn" href="#/country/${youngest.code}">Open ${esc(youngest.name)} →</a> <a class="btn secondary" href="#/compare">Compare countries</a></p>
      </section>
    </div>
    <h2>All countries</h2>
    <div class="grid grid-3">${COUNTRIES.map(countryCard).join("")}</div>`;
}

function viewRankings() {
  setNav("rankings");
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  const key = indicator(params.get("indicator")) ? params.get("indicator") : "gdp";
  const chips = INDICATORS.map((i) => `<button class="chip" data-ind="${i.key}" aria-pressed="${i.key === key}">${esc(i.label)}</button>`).join("");
  app.innerHTML = `
    <h1>Rankings</h1>
    <p class="lede">Pick an indicator to rank all 12 countries. Higher is not always better — unemployment and CO2 per capita are shown high-to-low too, so read the note under each table.</p>
    <div class="chip-row" id="indicator-chips">${chips}</div>
    <h2 id="rank-title"></h2>
    <p><button class="btn secondary" id="csv-btn" type="button">Download this ranking as CSV</button></p>
    <div id="rank-table"></div>`;
  const render = (k) => {
    document.getElementById("rank-title").textContent = indicator(k).label + " — ranked, " + indicator(k).year;
    document.getElementById("rank-table").innerHTML = rankingTable(k);
    document.querySelectorAll("#indicator-chips .chip").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ind === k)));
    document.getElementById("csv-btn").onclick = () => downloadCsv(k);
  };
  const downloadCsv = (k) => {
    const ind = indicator(k);
    const sorted = [...COUNTRIES].sort((a, b) => valueOf(b, k) - valueOf(a, k));
    const lines = [`Rank,Country,${ind.label} (${ind.unit}),Year`];
    sorted.forEach((c, i) => lines.push(`${i + 1},"${c.name}",${valueOf(c, k)},${ind.year}`));
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `statatlas-ranking-${k}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  document.getElementById("indicator-chips").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (b) render(b.dataset.ind);
  });
  render(key);
}

function viewCountry(code) {
  setNav("home");
  const c = byCode(code);
  if (!c) {
    app.innerHTML = `<h1>Country not found</h1><p class="lede">We cover 12 countries. <a href="#/">Back to the overview</a>.</p>`;
    return;
  }
  const others = COUNTRIES.filter((x) => x.code !== c.code).slice(0, 3);
  const trend = c.gdpTrend.map((v, i) => ({ year: 2020 + i, value: v, label: "$" + fmt(v) + "B" }));
  const rows = INDICATORS.map((ind) => {
    const v = valueOf(c, ind.key);
    const bw = bestWorst(ind.key);
    const mark = bw && v === bw.best ? ' <span class="best">★ best in set</span>' : bw && v === bw.worst ? ' <span class="worst">lowest in set</span>' : "";
    return `<tr><td>${esc(ind.label)}</td><td class="num"><strong>${displayValue(c, ind.key)}</strong></td><td class="num">${esc(ind.unit)}</td><td><span class="year-tag">${ind.year}</span>${mark}</td><td>${esc(ind.about)}</td></tr>`;
  }).join("");
  app.innerHTML = `
    <p><a href="#/">← All countries</a></p>
    <p class="kicker">${esc(c.region)}</p>
    <h1>${esc(c.name)}</h1>
    <p class="lede">${esc(c.blurb)}</p>
    <div class="grid grid-4">
      <div class="card"><div class="stat-label">Population (2024)</div><div class="stat-big">${fmt(c.population, 1)}m</div><div class="stat-note">Rank #${rankOf(c.code, "population")} of 12</div></div>
      <div class="card"><div class="stat-label">GDP (2024)</div><div class="stat-big">$${fmt(c.gdp)}B</div><div class="stat-note">Rank #${rankOf(c.code, "gdp")} of 12</div></div>
      <div class="card"><div class="stat-label">GDP per capita (2024)</div><div class="stat-big">$${fmt(gdpPerCapita(c))}</div><div class="stat-note">Rank #${rankOf(c.code, "gdpPerCapita")} of 12</div></div>
      <div class="card"><div class="stat-label">Life expectancy (2023)</div><div class="stat-big">${fmt(c.lifeExpectancy, 1)} yrs</div><div class="stat-note">Rank #${rankOf(c.code, "lifeExpectancy")} of 12</div></div>
    </div>
    <div class="grid grid-2" style="margin-top:16px">
      <section class="chart">
        <div class="chart-title">GDP trend, 2020–2024</div>
        <div class="small">Nominal GDP, current US$ billion — World Bank WDI</div>
        ${lineChart(trend, { aria: `Line chart of ${c.name} GDP from 2020 to 2024`, yLabel: "US$ billion" })}
      </section>
      <section class="card">
        <h3>At a glance</h3>
        <p><strong>Capital:</strong> ${esc(c.capital)}<br><strong>Currency:</strong> ${esc(c.currency)}<br><strong>Region:</strong> ${esc(c.region)}</p>
        <p><strong>Median age:</strong> ${fmt(c.medianAge, 1)} years (${c.medianAge >= 40 ? "an older population" : c.medianAge < 30 ? "a young population" : "a middle-aged population"})<br>
        <strong>Unemployment:</strong> ${fmt(c.unemployment, 1)}% (2024)<br>
        <strong>Internet users:</strong> ${fmt(c.internetUsers, 1)}% of people (2023)<br>
        <strong>Adult literacy:</strong> ${fmt(c.literacy, 1)}%</p>
        <p><a class="btn" href="#/compare?c=${c.code}">Compare ${esc(c.name)} →</a></p>
      </section>
    </div>
    <h2>All indicators</h2>
    <table>
      <thead><tr><th>Indicator</th><th class="num">Value</th><th class="num">Unit</th><th>Year</th><th>What it measures</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <h2>Keep exploring</h2>
    <div class="grid grid-3">${others.map(countryCard).join("")}</div>`;
}

function viewCompare() {
  setNav("compare");
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  const initial = (params.get("c") || "").split(",").filter((x) => byCode(x)).slice(0, 3);
  const picked = new Set(initial.length ? initial : ["USA", "CHN", "IND"]);
  const options = COUNTRIES.map((c) => `<label style="display:block;margin:4px 0"><input type="checkbox" data-code="${c.code}" ${picked.has(c.code) ? "checked" : ""}> ${esc(c.name)}</label>`).join("");
  const render = () => {
    const list = [...picked].map(byCode);
    let body = "";
    if (list.length < 2) {
      body = `<div class="callout">Pick at least two countries to compare.</div>`;
    } else {
      const chartRows = list.map((c, i) => ({ label: c.name, value: c.gdp, display: "$" + fmt(c.gdp) + "B", color: ["#0b6e4f", "#2f6fb2", "#e07a2f"][i] }));
      const rows = INDICATORS.map((ind) => {
        const vals = list.map((c) => valueOf(c, ind.key));
        const bw = bestWorst(ind.key);
        const cells = list.map((c) => {
          const v = valueOf(c, ind.key);
          const cls = bw && v === bw.best ? ' class="best"' : bw && v === bw.worst ? ' class="worst"' : "";
          return `<td class="num"${cls}>${displayValue(c, ind.key)}</td>`;
        }).join("");
        return `<tr><td>${esc(ind.label)} <span class="year-tag">${ind.year}</span></td>${cells}</tr>`;
      }).join("");
      const head = list.map((c) => `<th class="num"><a href="#/country/${c.code}">${esc(c.name)}</a></th>`).join("");
      body = `
        <section class="chart" style="margin-top:16px">
          <div class="chart-title">GDP compared, 2024</div>
          ${barChart(chartRows, { aria: "Bar chart comparing GDP of the selected countries" })}
        </section>
        <h2>Side by side</h2>
        <table class="compare-table">
          <thead><tr><th>Indicator</th>${head}</tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <p class="small">Green = best in the whole 12-country set for that indicator; red = lowest. For unemployment and CO2 per capita, lower is better.</p>`;
    }
    document.getElementById("compare-body").innerHTML = body;
    document.querySelectorAll("#compare-picks input").forEach((cb) => { cb.checked = picked.has(cb.dataset.code); });
  };
  app.innerHTML = `
    <h1>Compare countries</h1>
    <p class="lede">Choose up to three countries and see every indicator side by side, with the best and worst in the set highlighted.</p>
    <div class="card" id="compare-picks">
      <h3>Pick countries (up to 3)</h3>
      <div class="grid grid-3">${options}</div>
    </div>
    <div id="compare-body"></div>`;
  document.getElementById("compare-picks").addEventListener("change", (e) => {
    const cb = e.target.closest("input[type=checkbox]");
    if (!cb) return;
    if (cb.checked) {
      if (picked.size >= 3) { cb.checked = false; alert("Compare up to three countries at a time."); return; }
      picked.add(cb.dataset.code);
    } else {
      picked.delete(cb.dataset.code);
    }
    render();
  });
  render();
}

function viewAbout() {
  setNav("about");
  app.innerHTML = `
    <h1>Sources &amp; method</h1>
    <p class="lede">StatAtlas is built from public statistics published by international organisations. Every figure on the site carries its reference year, and the site fetches nothing at run time — all data is in its own files.</p>
    <h2>Sources</h2>
    <ul class="source-list">
      ${META.sources.map((s) => `<li>${esc(s)}</li>`).join("")}
    </ul>
    <h2>How the numbers are handled</h2>
    <ul class="source-list">
      <li>GDP is nominal, in current US dollars (World Bank indicator NY.GDP.MKTP.CD, 2024).</li>
      <li>GDP per capita is computed here as GDP divided by mid-year population — it matches the World Bank's published per-capita series.</li>
      <li>Population and median age are UN World Population Prospects 2024 mid-year estimates.</li>
      <li>Life expectancy, internet users, CO2 per capita and literacy are the latest complete year each source publishes; the year is shown next to each value.</li>
      <li>Nigeria's 2024 nominal GDP in dollars fell sharply after the naira's devaluation — the figure is correct in dollars, not a data error.</li>
      <li>All values are rounded for display; ranks are computed from the rounded values shown.</li>
    </ul>
    <div class="callout"><strong>Not affiliated.</strong> StatAtlas is an independent explorer and is not affiliated with, endorsed by, or connected to the World Bank, the United Nations, the ILO or UNESCO.</div>
    <p><a class="btn" href="#/">Back to the overview</a></p>`;
}

/* ---------- Search ---------- */
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const q = searchInput.value.trim().toLowerCase();
  if (!q) return;
  const hit = COUNTRIES.find((c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase() === q || c.capital.toLowerCase().includes(q) || c.region.toLowerCase().includes(q));
  if (hit) {
    location.hash = "#/country/" + hit.code;
  } else {
    app.innerHTML = `<h1>No match for “${esc(searchInput.value.trim())}”</h1><p class="lede">We cover 12 countries: ${COUNTRIES.map((c) => esc(c.name)).join(", ")}. Try a country name, capital or region.</p><p><a class="btn" href="#/">Back to the overview</a></p>`;
  }
});

/* ---------- Router ---------- */
function route() {
  const raw = location.hash.replace(/^#\/?/, "");
  const [path] = raw.split("?");
  const parts = path.split("/").filter(Boolean);
  if (parts.length === 0) return viewHome();
  if (parts[0] === "rankings") return viewRankings();
  if (parts[0] === "country" && parts[1]) return viewCountry(parts[1].toUpperCase());
  if (parts[0] === "compare") return viewCompare();
  if (parts[0] === "about") return viewAbout();
  app.innerHTML = `<h1>Page not found</h1><p class="lede">That page does not exist. <a href="#/">Back to the overview</a>.</p>`;
}
window.addEventListener("hashchange", route);
route();
