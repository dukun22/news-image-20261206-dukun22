# News Image 6 Dec 2026 — 45 stories, 13 regions, 15 scenes

![make.fun bounty](https://make.fun/badge/news-image-20261206.svg)
![rank](https://make.fun/badge/news-image-20261206/dukun22/news-image-20261206-dukun22/rank.svg)
![reward](https://make.fun/badge/news-image-20261206/dukun22/news-image-20261206-dukun22/reward.svg)

Entry for the [make.fun News Image bounty for Sunday 6 December 2026](https://make.fun/bounty/news-image-20261206).

One 1024×1024 poster summing up the day: a Bitcoin-crash data-chart lead
($52,853 → $45,500 → $40,907 low → $43,168), two illustrated leads (Fort Hood
firing-squad execution; Fujian tunnel fire, 26 dead), 12 feature cards and
30 one-line wire stories — 45 stories across 13 regions with 15 hand-drawn
SVG scenes, a 15-pin world map, UTC timeline, stats band, region chips,
date-check box, and a status badge (CONFIRMED / OFFICIAL / REPORTED / CLAIM)
on every story with its outlet named.

## Run

The poster is pre-rendered as `entry.png`. The entrypoint copies it to the
output directory:

```sh
node main.ts            # writes /output/entry.png
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```

To rebuild the poster from `stories.json` (needs a headless Chromium):

```sh
node render.mjs         # writes poster.svg and entry.png (1024×1024)
```

`stories.json` holds every story with region, status, source outlet and date.
