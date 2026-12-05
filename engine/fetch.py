"""Download every club's regular-season schedule and write a de-duplicated games.json."""
import json, sys, time, urllib.request
SEASON = sys.argv[2] if len(sys.argv) > 2 else "20262027"
TEAMS = "ANA BOS BUF CGY CAR CHI COL CBJ DAL DET EDM FLA LAK MIN MTL NSH NJD NYI NYR OTT PHI PIT SJS SEA STL TBL TOR UTA VAN VGK WSH WPG".split()
def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "metaphorical-cup-fan-site"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)
games = {}
for t in TEAMS:
    for g in get(f"https://api-web.nhle.com/v1/club-schedule-season/{t}/{SEASON}")["games"]:
        games[g["id"]] = g
    time.sleep(0.3)
json.dump(list(games.values()), open(sys.argv[1], "w"))
print(f"{len(games)} games")
