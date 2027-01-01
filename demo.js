// AvioWeave Growth demo: plain canvas-free DOM, no three.js needed -- this package is pure data/math.
import { plantState, phaseName } from './src/phenology.js';
import { climateShift, zoneName } from './src/climate.js';
import { stageAt, daysToYears, HUMAN_LIFE_STAGES, HONEYBEE_WORKER_LIFECYCLE } from './src/lifecycle.js';

// --- seasonal phenology panel -------------------------------------------------------------------------------
const SAMPLE_SPECIES = {
  key: 'sample-rosette-weed',
  colors: { spring: '#6a9a3a', summer: '#5a8a35', fall: ['#5a8a35', '#5a7a35'], winter: '#4f6a35', flower: '#f6c81a' },
  pheno: { bud: 60, leaf: 95, flower: [80, 145], seed: [95, 160], release: [100, 170], color: 340, peak: 360, drop: 365, winter: 'rosette' },
};
const rgbCss = (c) => `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`;

const doyEl = document.getElementById('doy'), zoneEl = document.getElementById('zone');
function renderPheno() {
  const doy = +doyEl.value, zone = +zoneEl.value;
  document.getElementById('doyLabel').textContent = doy;
  document.getElementById('zoneLabel').textContent = zoneName(zone);
  const climate = { zone };
  const s = plantState(SAMPLE_SPECIES, doy, 200, 0.5, {}, climate);
  const shift = climateShift(climate);
  document.getElementById('phenoReadout').innerHTML = `
    <span class="swatch" style="background:${rgbCss(s.leaf)}"></span>leaf color &middot;
    <b>${phaseName(s)}</b> &middot; present: ${s.present} &middot; form: ${s.form}<br>
    grow ${s.grow.toFixed(2)} &middot; flower ${s.flower.toFixed(2)} &middot; seed ${s.seed.toFixed(2)} &middot;
    fall-color progress ${s.progress.toFixed(2)} &middot; spring shift ${shift.spring.toFixed(1)}d / fall shift ${shift.fall.toFixed(1)}d`;
}
doyEl.addEventListener('input', renderPheno);
zoneEl.addEventListener('input', renderPheno);
renderPheno();

// --- lifecycle panels ----------------------------------------------------------------------------------------
function renderLifecycle({ ageInput, ageLabel, unit, config, ageYears, readoutEl, barEl, stagesEl }) {
  const raw = +ageInput.value;
  ageLabel.textContent = unit === 'days' ? raw.toFixed(1) : raw;
  const age = ageYears(raw);
  const r = stageAt(config, age);
  readoutEl.innerHTML = `<b>${r.stage}</b> (stage ${r.index + 1} of ${config.length}) &middot;
    maturity toward "${r.nextStage ?? '(final stage)'}" : <b>${(r.maturity * 100).toFixed(0)}%</b>`;
  barEl.style.width = `${Math.round(r.maturity * 100)}%`;
  stagesEl.innerHTML = config.map((s, i) => `<span class="${i === r.index ? 'active' : ''}">${s.name}</span>`).join('');
}

const humanAgeEl = document.getElementById('humanAge');
const renderHuman = () => renderLifecycle({
  ageInput: humanAgeEl, ageLabel: document.getElementById('humanAgeLabel'), unit: 'years',
  config: HUMAN_LIFE_STAGES, ageYears: (v) => v,
  readoutEl: document.getElementById('humanReadout'), barEl: document.getElementById('humanMaturityBar'),
  stagesEl: document.getElementById('humanStages'),
});
humanAgeEl.addEventListener('input', renderHuman);
renderHuman();

const beeAgeEl = document.getElementById('beeAge');
const renderBee = () => renderLifecycle({
  ageInput: beeAgeEl, ageLabel: document.getElementById('beeAgeLabel'), unit: 'days',
  config: HONEYBEE_WORKER_LIFECYCLE, ageYears: (days) => daysToYears(days),
  readoutEl: document.getElementById('beeReadout'), barEl: document.getElementById('beeMaturityBar'),
  stagesEl: document.getElementById('beeStages'),
});
beeAgeEl.addEventListener('input', renderBee);
renderBee();

window.demo = { renderPheno, renderHuman, renderBee };
