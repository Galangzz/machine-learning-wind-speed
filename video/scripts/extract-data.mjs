// Extract every number the video shows from the repo's result files.
// Assertions run before writing so a changed result aborts the build instead
// of silently putting a stale number on screen.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../..');
const OUT = path.resolve(HERE, '../src/data');

const assert = (condition, message) => {
  if (!condition) {
    console.error(`ASSERTION FAILED: ${message}`);
    process.exit(1);
  }
};

const readCsv = (relativePath) => {
  const text = fs.readFileSync(path.join(REPO, relativePath), 'utf8').trim();
  const [headerLine, ...lines] = text.split(/\r?\n/);
  const header = headerLine.split(',').map((cell) => cell.trim());
  return lines.map((line) => {
    const cells = line.split(',').map((cell) => cell.trim());
    return Object.fromEntries(header.map((name, index) => [name, cells[index]]));
  });
};

const num = (value, what) => {
  const parsed = Number(value);
  assert(Number.isFinite(parsed), `${what} is not numeric: ${value}`);
  return parsed;
};

// --- metrics -------------------------------------------------------------
const testRows = readCsv('results/test_metrics.csv');
assert(testRows.length === 5, 'test_metrics.csv must have 5 model rows');

const models = testRows.map((row) => ({
  name: row.model,
  rmse: num(row.RMSE, `${row.model} RMSE`),
  mse: num(row.MSE, `${row.model} MSE`),
  mae: num(row.MAE, `${row.model} MAE`),
  r2: num(row.R2, `${row.model} R2`),
  rmseReductionPct: num(row.RMSE_reduction_pct, `${row.model} reduction`),
}));

const svr = models.find((model) => model.name === 'SVR');
const persistence = models.find((model) => model.name === 'Persistence');
assert(svr, 'SVR row missing from test_metrics.csv');
assert(persistence, 'Persistence row missing from test_metrics.csv');
assert(
  Math.abs(svr.rmse - 2.0042375495714886) < 1e-12,
  `SVR RMSE changed in results/: ${svr.rmse}`
);
assert(
  Math.abs(persistence.rmse - 2.6281947443838565) < 1e-12,
  `Persistence RMSE changed in results/: ${persistence.rmse}`
);

const metrics = {models, persistenceRmse: persistence.rmse};

// --- features ------------------------------------------------------------
const featureRows = readCsv('results/feature_importance.csv');
assert(featureRows.length === 16, 'feature_importance.csv must have 16 features');

const ranked = featureRows
  .map((row) => ({
    feature: row.feature,
    permutation: num(row.permutation_mean, `${row.feature} permutation`),
    std: num(row.permutation_std, `${row.feature} std`),
    impurity: num(row.rf_impurity, `${row.feature} impurity`),
    lrCoef: num(row.lr_coef, `${row.feature} lr coef`),
  }))
  .sort((a, b) => b.permutation - a.permutation);

assert(ranked[0].feature === 'wind_dir_sin', `top feature changed: ${ranked[0].feature}`);
assert(ranked[1].feature === 'wind_dir_cos', `rank 2 feature changed: ${ranked[1].feature}`);
assert(
  ranked[3].feature === 'temperature_50m',
  `the narration says temperature is rank 4, but rank 4 is ${ranked[3].feature}`
);

// --- errors --------------------------------------------------------------
const seasonRows = readCsv('results/error_by_season.csv').map((row) => ({
  season: row.season,
  model: row.model,
  rmse: num(row.RMSE, `${row.season} ${row.model} RMSE`),
  mae: num(row.MAE, `${row.season} ${row.model} MAE`),
  n: num(row.n, `${row.season} ${row.model} n`),
}));
const levelRows = readCsv('results/error_by_level.csv').map((row) => ({
  level: row.level,
  model: row.model,
  rmse: num(row.RMSE, `${row.level} ${row.model} RMSE`),
  mae: num(row.MAE, `${row.level} ${row.model} MAE`),
  n: num(row.n, `${row.level} ${row.model} n`),
}));
assert(seasonRows.length === 20, 'error_by_season.csv must have 4 seasons x 5 models');
assert(levelRows.length === 15, 'error_by_level.csv must have 3 levels x 5 models');

const errors = {
  bySeason: seasonRows,
  byLevel: levelRows,
  seasons: ['DJF', 'MAM', 'JJA', 'SON'],
  levels: ['low', 'mid', 'high'],
  models: ['SVR', 'Random Forest', 'Linear Regression', 'Fine Tree', 'Persistence'],
};

// --- daily series --------------------------------------------------------
const dailyRows = readCsv('data/processed/daily.csv');
assert(dailyRows.length === 1826, 'daily.csv row count changed');
const values = dailyRows.map((row) =>
  row.wind_speed_50m === '' || row.wind_speed_50m === undefined ? null : Number(row.wind_speed_50m)
);
assert(values.filter((value) => value !== null).length === 1826, 'daily wind speed has gaps');
const daily = {start: dailyRows[0].date, values};

// --- meta ----------------------------------------------------------------
const sanityRows = readCsv('results/sanity_check_metrics.csv');
const sanityLr = sanityRows.find((row) => row.model === 'Linear Regression');
assert(sanityLr, 'Linear Regression row missing from sanity_check_metrics.csv');
const sanityR2 = num(sanityLr.R2, 'sanity R2');
assert(
  Math.abs(sanityR2 - 0.48191231534910806) < 1e-12,
  `sanity R2 changed: ${sanityR2}`
);

const monthlyRows = readCsv('data/processed/monthly.csv');
assert(monthlyRows.length === 60, 'monthly.csv row count changed');
const monthly = {
  periods: monthlyRows.map((row) => row.month),
  values: monthlyRows.map((row) => num(row.wind_speed_50m, `${row.month} monthly mean`)),
};
assert(monthly.values.length === 60, 'monthly series must have 60 points');

const meta = {
  days: 1826,
  months: 60,
  features: 16,
  train: 1078,
  val: 365,
  test: 365,
  testsPassed: 15,
  paperR2: 0.97, // Altork (2025) reported value, not reproducible here
  sanityR2,
  // documented in report.md §4.4 and README.md
  splitNote: 'latih 2019–2021 · validasi 2022 · uji 2023',
};
assert(
  meta.train + meta.val + meta.test === 1808,
  'split sizes no longer match the 1.808 supervised rows in report.md §4.3'
);

// --- captured test output -------------------------------------------------
const pytestPath = path.resolve(HERE, '../public/data/pytest.txt');
assert(fs.existsSync(pytestPath), 'public/data/pytest.txt missing: capture real pytest output');
const pytestLines = fs.readFileSync(pytestPath, 'utf8').trim().split(/\r?\n/);
const passedLine = pytestLines.find((line) => /^\d+ passed/.test(line));
assert(passedLine, 'pytest.txt does not contain a "<n> passed" line');
const passedCount = Number(passedLine.match(/^(\d+) passed/)[1]);
assert(
  passedCount === 15,
  `the narration says "lima belas unit test" but the captured run reports ${passedCount}`
);

// --- write ---------------------------------------------------------------
fs.mkdirSync(OUT, {recursive: true});
const write = (name, value) =>
  fs.writeFileSync(path.join(OUT, name), `${JSON.stringify(value, null, 2)}\n`);

write('pytest.json', {lines: pytestLines});
write('monthly.json', monthly);

write('metrics.json', metrics);
write('features.json', {ranked});
write('errors.json', errors);
write('daily.json', daily);
write('meta.json', meta);

console.log(
  `metrics: ${models.length} models, features: ${ranked.length}, daily: ${values.length}, tests: ${meta.testsPassed}`
);
