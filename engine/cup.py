"""Razor's Metaphorical Cup engine.
Reads NHL regular-season games (api-web.nhle.com club-schedule-season format),
passes the cup to whoever beats the holder, and writes cup.json for the site."""
import json, sys
from datetime import datetime, timezone

START_HOLDER = "CAR"  # 2026 Stanley Cup champion
FINAL_STATES = {"FINAL", "OFF"}

def gamecenter_url(g):
    a, h = g["awayTeam"]["abbrev"].lower(), g["homeTeam"]["abbrev"].lower()
    y, m, d = g["gameDate"].split("-")
    return f"https://www.nhl.com/gamecenter/{a}-vs-{h}/{y}/{m}/{d}/{g['id']}"

def compute(games, start=START_HOLDER):
    games = sorted((g for g in games if g.get("gameType") == 2),
                   key=lambda g: (g["startTimeUTC"], g["id"]))
    holder, since = start, None
    reigns, defenders, history, challengers = [], {}, [], {}
    cur = {"team": holder, "start": None, "defenses": 0}
    nxt = None
    for g in games:
        teams = (g["homeTeam"]["abbrev"], g["awayTeam"]["abbrev"])
        if holder not in teams:
            continue
        if g.get("gameState") not in FINAL_STATES:
            nxt = nxt or g
            continue
        h, a = g["homeTeam"], g["awayTeam"]
        winner = h["abbrev"] if h["score"] > a["score"] else a["abbrev"]
        loser = a["abbrev"] if winner == h["abbrev"] else h["abbrev"]
        ptype = g.get("gameOutcome", {}).get("lastPeriodType") or \
                g.get("periodDescriptor", {}).get("periodType", "REG")
        opp = a["abbrev"] if h["abbrev"] == holder else h["abbrev"]
        c = challengers.setdefault(opp, {"chances": 0, "takes": 0})
        c["chances"] += 1
        if winner == opp: c["takes"] += 1
        d = defenders.setdefault(holder, {"defenses": 0, "otLosses": 0, "regLosses": 0})
        if winner == holder:
            d["defenses"] += 1
            cur["defenses"] += 1
            continue
        if ptype in ("OT", "SO"): d["otLosses"] += 1
        else: d["regLosses"] += 1
        cur.update(end=g["gameDate"], lostTo=winner, lostIn=ptype)
        reigns.append(cur)
        history.append({"date": g["gameDate"], "from": loser, "to": winner,
                        "score": f"{a['abbrev']} {a['score']} - {h['score']} {h['abbrev']}",
                        "period": ptype, "url": gamecenter_url(g)})
        holder = winner
        cur = {"team": holder, "start": g["gameDate"], "defenses": 0}
    reigns.append(cur)
    # longest holds: most consecutive successful defenses
    longest = sorted(reigns, key=lambda r: -r["defenses"])[:10]
    # strongest defenders: defenses + half credit for losing in OT/SO
    def score(t): return t["defenses"] + 0.5 * t["otLosses"]
    strongest = sorted(({"team": k, **v, "score": score(v)} for k, v in defenders.items()),
                       key=lambda t: (-t["score"], t["regLosses"]))
    strongest_ch = sorted(({"team": k, **v, "rate": round(v["takes"] / v["chances"], 3)}
                           for k, v in challengers.items()),
                          key=lambda t: (-t["rate"], -t["takes"], t["team"]))
    return {
        "updated": datetime.now(timezone.utc).isoformat(timespec="minutes"),
        "holder": holder,
        "reignDefenses": cur["defenses"],
        "nextChallenge": nxt and {
            "date": nxt["gameDate"], "startUTC": nxt["startTimeUTC"],
            "home": nxt["homeTeam"]["abbrev"], "away": nxt["awayTeam"]["abbrev"],
            "url": gamecenter_url(nxt)},
        "history": history, "longest": longest, "strongestDefenders": strongest, "strongestChallengers": strongest_ch,
    }

if __name__ == "__main__":
    games = json.load(open(sys.argv[1]))
    json.dump(compute(games), open(sys.argv[2], "w"), indent=2)
