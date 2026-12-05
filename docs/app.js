const NAMES={ANA:"Anaheim Ducks",BOS:"Boston Bruins",BUF:"Buffalo Sabres",CGY:"Calgary Flames",CAR:"Carolina Hurricanes",CHI:"Chicago Blackhawks",COL:"Colorado Avalanche",CBJ:"Columbus Blue Jackets",DAL:"Dallas Stars",DET:"Detroit Red Wings",EDM:"Edmonton Oilers",FLA:"Florida Panthers",LAK:"Los Angeles Kings",MIN:"Minnesota Wild",MTL:"Montréal Canadiens",NSH:"Nashville Predators",NJD:"New Jersey Devils",NYI:"New York Islanders",NYR:"New York Rangers",OTT:"Ottawa Senators",PHI:"Philadelphia Flyers",PIT:"Pittsburgh Penguins",SJS:"San Jose Sharks",SEA:"Seattle Kraken",STL:"St. Louis Blues",TBL:"Tampa Bay Lightning",TOR:"Toronto Maple Leafs",UTA:"Utah Mammoth",VAN:"Vancouver Canucks",VGK:"Vegas Golden Knights",WSH:"Washington Capitals",WPG:"Winnipeg Jets"};
const nm=t=>NAMES[t]||t;
const TWO_WORD={CBJ:2,DET:2,TOR:2,VGK:2};
const nm2=t=>{const w=nm(t).split(" "),k=TWO_WORD[t]||1;return `${w.slice(0,-k).join(" ")}<br>${w.slice(-k).join(" ")}`;};
const LINKS = { podcast: "https://www.nhl.com/stars/multimedia/podcast/", x: "https://x.com/Razor5Hole" };
const logo = (t, cls = "logo") => `<img class="${cls}" src="https://assets.nhle.com/logos/nhl/svg/${t}_light.svg" alt="${nm(t)} logo" loading="lazy">`;
const fmtDate = d => new Date(d + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });
const $ = id => document.getElementById(id);

fetch("cup.json", { cache: "no-store" }).then(r => r.json()).then(d => {
  $("holder").innerHTML = `${logo(d.holder)}<span>${nm(d.holder)}</span>`;
  const last = d.history[d.history.length - 1];
  $("took").innerHTML = last
    ? `Took the Cup on ${new Date(last.date + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })} from the ${nm(last.from)}, <a href="${last.url}" target="_blank" rel="noopener">${last.score}${last.period === "REG" ? "" : " " + last.period}</a>.`
    : "Started the season with the Cup as the 2026 Stanley Cup champion.";
  $("reign").textContent = `Successful defenses this reign: ${d.reignDefenses}`;
  const n = d.nextChallenge;
  $("next").innerHTML = n ? `<div class="matchup"><span class="team">${logo(n.away)}<small>${nm2(n.away)}</small></span> @ <span class="team">${logo(n.home)}<small>${nm2(n.home)}</small></span></div>
    <p class="muted" style="text-align:center">${new Date(n.startUTC).toLocaleString(undefined,{weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}</p>
    <a class="btn" href="${n.url}" target="_blank" rel="noopener">Open NHL Gamecenter</a>`
    : `<p class="muted">No games left. The holder is the Metaphorical Cup Champion!</p>`;
  $("longest").innerHTML = d.longest.slice(0, 5).map(r =>
    `<li>${logo(r.team, "logo sm")} ${nm(r.team)}: ${r.defenses} defense${r.defenses === 1 ? "" : "s"}${r.end ? "" : " (current)"}</li>`).join("");
  $("defenders").innerHTML = d.strongestDefenders.slice(0, 5).map(t =>
    `<li>${logo(t.team, "logo sm")} ${nm(t.team)}: ${t.score} pts <span class="muted">(${t.defenses} W, ${t.otLosses} OT/SO L)</span></li>`).join("");
  $("challengers").innerHTML = (d.strongestChallengers || []).slice(0, 5).map(t =>
    `<li>${logo(t.team, "logo sm")} ${nm(t.team)}: ${Math.round(t.rate * 100)}% <span class="muted">(${t.takes} of ${t.chances})</span></li>`).join("");
  const reigns = {}; reigns[d.history.length ? d.history[0].from : d.holder] = 1;
  d.history.forEach(h => reigns[h.to] = (reigns[h.to] || 0) + 1);
  const all = Object.keys(NAMES).sort((a, b) => nm(a).localeCompare(nm(b)));
  const held = all.filter(t => reigns[t]), waiting = all.filter(t => !reigns[t]);
  $("held-count").textContent = `(${held.length})`; $("waiting-count").textContent = `(${waiting.length})`;
  $("held").innerHTML = held.map(t => `<li>${logo(t, "logo sm")}<span>${nm(t)}</span>${reigns[t] > 1 ? `<b class="x">×${reigns[t]}</b>` : ""}</li>`).join("");
  $("waiting").innerHTML = waiting.map(t => `<li>${logo(t, "logo sm")}<span>${nm(t)}</span></li>`).join("");
  $("history").innerHTML = d.history.slice().reverse().map(h =>
    `<li>${fmtDate(h.date)}: ${logo(h.to, "logo sm")} <b>${nm(h.to)}</b> took it from ${nm(h.from)} (<a href="${h.url}" target="_blank" rel="noopener">${h.score}${h.period === "REG" ? "" : " " + h.period}</a>)</li>`).join("")
    || "<li>Still with the 2026 champion.</li>";
  const c = d.history.length, ct = `The Cup has changed hands ${c} time${c === 1 ? "" : "s"} this season.`;
  $("changes").textContent = ct; $("changes-top").textContent = ct;
  $("updated").textContent = `Updated ${new Date(d.updated).toLocaleString()}.`;
});
$("podcast").href = LINKS.podcast; $("social-x").href = LINKS.x;

const box = $("tipbox");
document.addEventListener("click", e => {
  const t = e.target.closest(".tip");
  if (t && box.hidden || t && box.textContent !== t.dataset.tip) { box.textContent = t.dataset.tip; box.hidden = false; }
  else box.hidden = true;
});
