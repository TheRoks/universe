"""Extract one WASP-18 b transit from NASA TESS GI Office's corrected CSV."""

import csv
import json
from math import hypot, isfinite, sqrt
from pathlib import Path
from statistics import mean, median, stdev
from sys import argv

PERIOD_DAYS = 0.941452433
REFERENCE_BTJD = 255.782941
MIDPOINT_BTJD = REFERENCE_BTJD + 1947 * PERIOD_DAYS
BIN_WIDTH_HOURS = 1 / 6
WINDOW_HOURS = 3.2

samples = []
with open(argv[1], newline="") as source:
    for row in csv.DictReader(source):
        if row["quality"] != "0":
            continue
        time, flux, error = (float(row[key] or "nan") for key in ("time", "flux", "flux_err"))
        relative = (time - MIDPOINT_BTJD) * 24
        if abs(relative) < WINDOW_HOURS and isfinite(flux) and isfinite(error) and error > 0:
            samples.append((relative, flux, error))

baseline = median(flux for hour, flux, _ in samples if abs(hour) > 1.7)
points = []
for index in range(39):
    start = -WINDOW_HOURS + index * BIN_WIDTH_HOURS
    group = [(hour, flux / baseline, error / baseline) for hour, flux, error in samples if start <= hour < start + BIN_WIDTH_HOURS]
    if len(group) < 3:
        continue
    hours, fluxes, errors = zip(*group)
    propagated = hypot(*errors) / len(errors)
    scatter = stdev(fluxes) / sqrt(len(fluxes))
    points.append([round(mean(hours), 5), round(mean(fluxes), 7), round(max(propagated, scatter), 7), len(group)])

output = {"midpointBtjd": round(MIDPOINT_BTJD, 9), "periodDays": PERIOD_DAYS, "points": points}
Path("src/data/wasp18Transit.json").write_text(json.dumps(output, indent=2) + "\n")
