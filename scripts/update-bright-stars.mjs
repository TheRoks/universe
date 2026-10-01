import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = resolve(ROOT, 'src/data/brightStars.json');
const QUERY_URL = 'https://vizier.cds.unistra.fr/viz-bin/asu-tsv';
const SOURCE_URL = 'https://vizier.cds.unistra.fr/viz-bin/VizieR?-source=V%2F50%2Fcatalog';
const EXPECTED_ROWS = 9110;
const COLUMNS = ['HR', 'RAJ2000', 'DEJ2000', 'Vmag', 'pmRA', 'pmDE', 'Name'];

const parseNumber = (value) => {
  const normalized = value.trim().replace(/^"|"$/g, '');
  if (!normalized || normalized === '?') return null;
  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
};

const parseSexagesimal = (value, isRightAscension) => {
  const normalized = value.trim().replace(/^"|"$/g, '');
  const parts = normalized.split(/\s+/);
  if (parts.length !== 3) return null;

  const [first, minutes, seconds] = parts;
  const major = Number(first);
  const minute = Number(minutes);
  const second = Number(seconds);
  if (![major, minute, second].every(Number.isFinite)) return null;

  if (isRightAscension) return (major + minute / 60 + second / 3600) * 15;
  const sign = first.startsWith('-') ? -1 : 1;
  return sign * (Math.abs(major) + minute / 60 + second / 3600);
};

const fetchCatalog = async () => {
  const url = new URL(QUERY_URL);
  url.searchParams.set('-source', 'V/50/catalog');
  url.searchParams.set('-out', COLUMNS.join(','));
  url.searchParams.set('-out.max', 'unlimited');

  const response = await fetch(url, { headers: { accept: 'text/tab-separated-values' } });
  if (!response.ok) throw new Error(`VizieR request failed: ${response.status} ${response.statusText}`);
  const tsv = await response.text();
  const lines = tsv.split(/\r?\n/);
  const headerIndex = lines.findIndex((line) => line.trimStart().startsWith('HR\tRAJ2000\t'));
  if (headerIndex < 0) throw new Error('VizieR response did not contain the expected catalog columns.');

  const separatorIndex = lines.findIndex((line, index) => index > headerIndex && line.startsWith('----'));
  if (separatorIndex < 0) throw new Error('VizieR response did not contain the catalog row separator.');

  const rows = lines.slice(separatorIndex + 1)
    .filter((line) => line.trim() && !line.startsWith('#'))
    .map((line) => line.split('\t'));
  if (rows.length !== EXPECTED_ROWS) {
    throw new Error(`Expected ${EXPECTED_ROWS} VizieR catalog rows, received ${rows.length}.`);
  }

  return rows.flatMap((row) => {
    if (row.length < COLUMNS.length) return [];
    const [hrValue, raValue, decValue, magnitudeValue, pmRaValue, pmDecValue, nameValue] = row;
    const hr = parseNumber(hrValue);
    const raDeg = parseSexagesimal(raValue, true);
    const decDeg = parseSexagesimal(decValue, false);
    const magnitude = parseNumber(magnitudeValue);
    if (hr === null || raDeg === null || decDeg === null || magnitude === null) return [];
    if (raDeg < 0 || raDeg >= 360 || decDeg < -90 || decDeg > 90) return [];

    const name = nameValue.trim().replace(/^"|"$/g, '').trim();
    return [{
      hr,
      raDeg: Number(raDeg.toFixed(6)),
      decDeg: Number(decDeg.toFixed(6)),
      magnitude,
      pmRaArcsecPerYear: parseNumber(pmRaValue),
      pmDecArcsecPerYear: parseNumber(pmDecValue),
      ...(name ? { name } : {})
    }];
  });
};

const stars = await fetchCatalog();
if (stars.length < 8000) throw new Error(`Only ${stars.length} valid entries were parsed; refusing to replace the current catalog.`);

const catalog = {
  attribution: {
    title: 'Bright Star Catalogue, 5th Revised Edition (Hoffleit & Warren, 1991)',
    catalogueId: 'V/50',
    publisher: 'CDS Strasbourg / VizieR',
    sourceUrl: SOURCE_URL,
    retrievedAt: new Date().toISOString().slice(0, 10),
    sourceCoordinateFrame: 'FK5 J2000',
    sourceEpochJulianYear: 2000.0,
    properMotionUnits: 'arcseconds per Julian year; RA component includes cos(declination)',
    sourceRowCount: EXPECTED_ROWS,
    includedEntryCount: stars.length,
    acknowledgement: 'This work has made use of the VizieR catalogue access tool, CDS, Strasbourg, France (DOI: 10.26093/cds/vizier).'
  },
  stars
};

await mkdir(dirname(OUTPUT), { recursive: true });
await writeFile(OUTPUT, `${JSON.stringify(catalog)}\n`);
process.stdout.write(`Wrote ${stars.length} bright-star entries to ${OUTPUT}\n`);
