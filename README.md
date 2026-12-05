# Razor's Metaphorical Cup

A satirical, non-profit fan site tracking a "Metaphorical Cup" through the NHL regular season, inspired by Daryl "Razor" Reaugh on The Podman Rush.

**Rules:** the reigning Stanley Cup champion starts with the Cup. Any team that beats the holder in a regular-season game (regulation, OT or shootout) takes it. Whoever holds it when the regular season ends is the champion.

**Strongest defenders:** 1 point for each win while holding the Cup, 0.5 for losing it in OT or a shootout, 0 for a regulation loss.

## How it works
- `engine/fetch.py` downloads every club's schedule from the public NHL web API.
- `engine/cup.py` replays the season and writes `docs/cup.json`.
- `.github/workflows/update.yml` runs both every 3 hours and commits the result.
- `docs/` is the static site served by GitHub Pages.

Not affiliated with or endorsed by the NHL, its teams or Daryl Reaugh. Support the [NHL Foundation](https://www.nhl.com/foundation/donate).
