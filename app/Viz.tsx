"use client";

import { useMemo, useState } from "react";

/* ---------- Shared helpers ---------- */

/* Round SVG coordinates so server and browser render identical markup. */
const r2 = (v: number) => Math.round(v * 100) / 100;

/* Seeded random numbers, so the server and the browser draw the same data. */
function rng(seed: number) {
  let s = seed >>> 0;
  const next = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const normal = (mean = 0, sd = 1) => {
    const u = Math.max(next(), 1e-9);
    const v = next();
    return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  return { next, normal };
}

function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  return (
    <label className="vz-slider">
      <span className="vz-slider-top">
        <span>{label}</span>
        <output>
          {format ? format(value) : value}
          {unit && <small> {unit}</small>}
        </output>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="vz-seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          className={value === o.value ? "on" : ""}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- Figure shell ---------- */

export function ProjectFigure({ viz, note }: { viz: React.ReactNode; note: string }) {
  return (
    <figure className="vz">
      <div className="vz-body">{viz}</div>
      <figcaption className="vz-note">{note}</figcaption>
    </figure>
  );
}

/* ---------- 1. Sepsis risk ---------- */

export function SepsisViz() {
  const [hr, setHr] = useState(88);
  const [rr, setRr] = useState(18);
  const [sbp, setSbp] = useState(118);
  const [temp, setTemp] = useState(37.0);
  const [lactate, setLactate] = useState(1.2);
  const [confused, setConfused] = useState(false);

  const flags = [
    { on: hr > 90, label: "HR > 90" },
    { on: rr >= 22, label: "RR ≥ 22" },
    { on: sbp <= 100, label: "SBP ≤ 100" },
    { on: temp > 38 || temp < 36, label: "Temp out of range" },
    { on: lactate >= 2, label: "Lactate ≥ 2" },
    { on: lactate >= 4, label: "Lactate ≥ 4", weight: 2 },
    { on: confused, label: "Altered mental status" },
  ];
  const points = flags.reduce((n, f) => n + (f.on ? f.weight ?? 1 : 0), 0);
  const risk = Math.round((points / 8) * 100);
  const tier = risk >= 50 ? "High" : risk >= 25 ? "Watch" : "Low";
  const tierClass = risk >= 50 ? "hot" : risk >= 25 ? "warm" : "cool";

  const steps = [
    { label: "Monitor vitals every hour", on: true },
    { label: "Draw lactate and blood cultures", on: risk >= 25 },
    { label: "Start broad-spectrum antibiotics", on: risk >= 50 },
    { label: "Give IV fluids", on: sbp <= 100 || lactate >= 4 },
    { label: "Request ICU review", on: risk >= 75 },
  ];

  const R = 54;
  const C = 2 * Math.PI * R;
  const arc = 0.75; // gauge covers three quarters of a circle

  return (
    <div className="vz-grid">
      <div className="vz-controls">
        <Slider label="Heart rate" unit="bpm" value={hr} min={50} max={150} onChange={setHr} />
        <Slider label="Respiratory rate" unit="/min" value={rr} min={8} max={40} onChange={setRr} />
        <Slider label="Systolic BP" unit="mmHg" value={sbp} min={60} max={160} onChange={setSbp} />
        <Slider
          label="Temperature"
          unit="°C"
          value={temp}
          min={34}
          max={41}
          step={0.1}
          onChange={setTemp}
          format={(v) => v.toFixed(1)}
        />
        <Slider
          label="Lactate"
          unit="mmol/L"
          value={lactate}
          min={0.5}
          max={8}
          step={0.1}
          onChange={setLactate}
          format={(v) => v.toFixed(1)}
        />
        <label className="vz-check">
          <input
            type="checkbox"
            checked={confused}
            onChange={(e) => setConfused(e.target.checked)}
          />
          Altered mental status
        </label>
      </div>

      <div className="vz-panel">
        <svg viewBox="0 0 160 140" className="vz-gauge" role="img" aria-label={`Risk ${risk}, ${tier}`}>
          <g transform="rotate(135 80 76)">
            <circle
              cx="80"
              cy="76"
              r={R}
              className="vz-track"
              strokeDasharray={`${C * arc} ${C}`}
            />
            <circle
              cx="80"
              cy="76"
              r={R}
              className={`vz-fill ${tierClass}`}
              opacity={risk === 0 ? 0 : 1}
              strokeDasharray={`${C * arc * (risk / 100)} ${C}`}
            />
          </g>
          <text x="80" y="80" className="vz-big">
            {risk}
          </text>
          <text x="80" y="98" className={`vz-small ${tierClass}`}>
            {tier.toUpperCase()} RISK
          </text>
        </svg>
        <ul className="vz-flags" aria-label="Active flags">
          {flags
            .filter((f) => f.on)
            .map((f) => (
              <li key={f.label}>{f.label}</li>
            ))}
          {points === 0 && <li className="none">No flags</li>}
        </ul>
        <ol className="vz-steps">
          {steps.map((s) => (
            <li key={s.label} className={s.on ? "on" : ""}>
              <span aria-hidden="true">{s.on ? "●" : "○"}</span>
              {s.label}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/* ---------- 2. Pediatric PT: parent app <-> therapist dashboard ---------- */

const DAYS = ["M", "T", "W", "T", "F"];

function initialProgress() {
  const r = rng(7);
  return Array.from({ length: 4 }, (_, w) =>
    Array.from({ length: 5 }, () => (w < 2 ? r.next() < 0.85 : w === 2 ? r.next() < 0.45 : false)),
  );
}

export function TherapyViz() {
  const [done, setDone] = useState<boolean[][]>(initialProgress);
  const [pulse, setPulse] = useState(0);

  function toggle(w: number, d: number) {
    setDone((prev) => prev.map((row, i) => (i === w ? row.map((v, j) => (j === d ? !v : v)) : row)));
    setPulse((p) => p + 1);
  }

  const perWeek = done.map((row) => row.filter(Boolean).length / row.length);
  const total = done.flat().filter(Boolean).length;
  const overall = Math.round((total / 20) * 100);
  let streak = 0;
  for (const v of [...done.flat()].reverse()) {
    if (v) streak++;
    else if (streak > 0) break;
  }

  return (
    <div className="vz-grid">
      <div className="vz-phone">
        <p className="vz-label">Parent app · tap a day</p>
        <div className="vz-cal">
          <span />
          {DAYS.map((d, i) => (
            <span key={i} className="vz-dayname">
              {d}
            </span>
          ))}
          {done.map((row, w) => (
            <div key={w} style={{ display: "contents" }}>
              <span className="vz-weekname">Wk {w + 1}</span>
              {row.map((v, d) => (
                <button
                  key={d}
                  type="button"
                  className={`vz-day ${v ? "on" : ""}`}
                  aria-pressed={v}
                  aria-label={`Week ${w + 1} ${DAYS[d]} ${v ? "done" : "not done"}`}
                  onClick={() => toggle(w, d)}
                >
                  {v ? "✓" : ""}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="vz-panel">
        <p className="vz-label">
          Therapist dashboard
          <span key={pulse} className={`vz-sync ${pulse ? "go" : ""}`}>
            synced
          </span>
        </p>
        <svg viewBox="0 0 240 120" className="vz-bars" role="img" aria-label="Weekly adherence">
          {[0, 0.5, 1].map((t) => (
            <line key={t} x1="34" x2="236" y1={100 - t * 84} y2={100 - t * 84} className="vz-gridline" />
          ))}
          {[0, 50, 100].map((t) => (
            <text key={t} x="28" y={104 - (t / 100) * 84} className="vz-axis" textAnchor="end">
              {t}%
            </text>
          ))}
          {perWeek.map((p, i) => {
            const h = Math.max(2, p * 84);
            const x = 46 + i * 48;
            return (
              <g key={i}>
                <rect x={x} y={100 - h} width="30" height={h} rx="4" className="vz-bar" />
                <text x={x + 15} y="114" className="vz-axis" textAnchor="middle">
                  Wk {i + 1}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="vz-stats">
          <div>
            <b>{overall}%</b>
            <span>adherence</span>
          </div>
          <div>
            <b>{total}/20</b>
            <span>sessions</span>
          </div>
          <div>
            <b>{streak}</b>
            <span>day streak</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 3. Oil from sparse mineral data ---------- */

const ZONES = [
  { c: 28, w: 4.5 },
  { c: 57, w: 3 },
  { c: 79, w: 6 },
];
const signal = (x: number) =>
  ZONES.reduce((s, z) => s + Math.exp(-((x - z.c) ** 2) / (2 * z.w ** 2)), 0);

export function OilViz() {
  const [spacing, setSpacing] = useState(12);
  const [threshold, setThreshold] = useState(0.5);

  const { samples, curve, pred, truth, recall, precision } = useMemo(() => {
    const r = rng(3);
    const samples: { x: number; y: number }[] = [];
    for (let x = 0; x <= 100; x += spacing) {
      samples.push({ x, y: Math.max(0, signal(x) + r.normal(0, 0.06)) });
    }
    if (samples[samples.length - 1].x < 100) {
      samples.push({ x: 100, y: Math.max(0, signal(100) + r.normal(0, 0.06)) });
    }
    const curve: { x: number; y: number }[] = [];
    for (let x = 0; x <= 100; x += 0.5) {
      const i = samples.findIndex((s) => s.x >= x);
      const b = samples[Math.max(i, 0)];
      const a = samples[Math.max(i - 1, 0)];
      const t = b.x === a.x ? 0 : (x - a.x) / (b.x - a.x);
      // Smoothstep interpolation stands in for the engineered high-res feature.
      const s = t * t * (3 - 2 * t);
      curve.push({ x, y: a.y + (b.y - a.y) * s });
    }
    const pred = curve.map((p) => p.y >= threshold);
    const truth = curve.map((p) => signal(p.x) >= 0.5);
    let tp = 0,
      fn = 0,
      fp = 0;
    pred.forEach((p, i) => {
      if (p && truth[i]) tp++;
      else if (!p && truth[i]) fn++;
      else if (p && !truth[i]) fp++;
    });
    return {
      samples,
      curve,
      pred,
      truth,
      recall: tp + fn ? Math.round((tp / (tp + fn)) * 100) : 0,
      precision: tp + fp ? Math.round((tp / (tp + fp)) * 100) : 0,
    };
  }, [spacing, threshold]);

  const W = 320,
    H = 150,
    L = 10,
    T = 18,
    PW = 300,
    PH = 92;
  const X = (x: number) => r2(L + (x / 100) * PW);
  const Y = (y: number) => r2(T + PH - (Math.min(y, 1.15) / 1.15) * PH);

  const spans = (mask: boolean[]) => {
    const out: [number, number][] = [];
    let start = -1;
    mask.forEach((m, i) => {
      if (m && start < 0) start = i;
      if ((!m || i === mask.length - 1) && start >= 0) {
        out.push([curve[start].x, curve[m ? i : i - 1].x]);
        start = -1;
      }
    });
    return out;
  };

  const path = curve.map((p, i) => `${i ? "L" : "M"}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join(" ");

  return (
    <div className="vz-stack">
      <svg viewBox={`0 0 ${W} ${H}`} className="vz-wide" role="img" aria-label="Oil probability along well depth">
        {spans(truth).map(([a, b], i) => (
          <rect key={`t${i}`} x={X(a)} y={T + PH + 6} width={r2(Math.max(1, X(b) - X(a)))} height="5" rx="2" className="vz-truth" />
        ))}
        {spans(pred).map(([a, b], i) => (
          <rect key={`p${i}`} x={X(a)} y={T} width={r2(Math.max(1, X(b) - X(a)))} height={PH} className="vz-zone" />
        ))}
        <line x1={L} x2={L + PW} y1={Y(threshold)} y2={Y(threshold)} className="vz-thresh" />
        <path d={path} className="vz-line" />
        {samples.map((s) => (
          <circle key={s.x} cx={X(s.x)} cy={Y(s.y)} r="2.6" className="vz-dot" />
        ))}
        <text x={L} y="11" className="vz-axis">
          Oil signal
        </text>
        <text x={L} y={H - 2} className="vz-axis">
          2,000 m
        </text>
        <text x={L + PW} y={H - 2} className="vz-axis" textAnchor="end">
          2,400 m
        </text>
        <text x={L + PW / 2} y={H - 2} className="vz-axis" textAnchor="middle">
          depth →
        </text>
      </svg>
      <div className="vz-legend">
        <span><i className="k-dot" /> mineral samples</span>
        <span><i className="k-line" /> engineered feature</span>
        <span><i className="k-zone" /> predicted oil</span>
        <span><i className="k-truth" /> true pay zone</span>
      </div>
      <div className="vz-row">
        <Slider
          label="Sample spacing"
          unit="m"
          value={spacing}
          min={4}
          max={25}
          onChange={setSpacing}
          format={(v) => String(v * 4)}
        />
        <Slider
          label="Prediction threshold"
          value={threshold}
          min={0.1}
          max={0.9}
          step={0.05}
          onChange={setThreshold}
          format={(v) => v.toFixed(2)}
        />
        <div className="vz-stats compact">
          <div>
            <b>{recall}%</b>
            <span>pay zone found</span>
          </div>
          <div>
            <b>{precision}%</b>
            <span>precision</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 4. Seyfert galaxies ---------- */

type Galaxy = { t: 1 | 2; lum: number; color: number; z: number };

function makeGalaxies(): Galaxy[] {
  const r = rng(42);
  return Array.from({ length: 140 }, (_, i) => {
    const t = (i % 2 === 0 ? 1 : 2) as 1 | 2;
    return t === 1
      ? { t, lum: r.normal(43.65, 0.38), color: r.normal(0.55, 0.13), z: Math.abs(r.normal(0.13, 0.05)) }
      : { t, lum: r.normal(43.05, 0.38), color: r.normal(0.8, 0.13), z: Math.abs(r.normal(0.08, 0.035)) };
  });
}

export function SeyfertViz() {
  const galaxies = useMemo(() => makeGalaxies(), []);
  const [axis, setAxis] = useState<"color" | "z">("color");
  const [cut, setCut] = useState(43.2);
  const [show, setShow] = useState({ 1: true, 2: true });

  const xr = axis === "color" ? [0.2, 1.2] : [0, 0.26];
  const yr = [42, 44.7];
  const W = 320,
    H = 190,
    L = 36,
    T = 10,
    PW = 274,
    PH = 150;
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const X = (v: number) => r2(L + clamp((v - xr[0]) / (xr[1] - xr[0])) * PW);
  const Y = (v: number) => r2(T + PH - clamp((v - yr[0]) / (yr[1] - yr[0])) * PH);

  const correct = galaxies.filter((g) => (g.lum >= cut ? 1 : 2) === g.t).length;
  const acc = Math.round((correct / galaxies.length) * 100);

  return (
    <div className="vz-stack">
      <div className="vz-row top">
        <Segmented
          label="X axis"
          value={axis}
          onChange={setAxis}
          options={[
            { value: "color", label: "Color (g − r)" },
            { value: "z", label: "Redshift" },
          ]}
        />
        <div className="vz-toggles">
          {([1, 2] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={show[t]}
              className={`vz-chip t${t} ${show[t] ? "" : "off"}`}
              onClick={() => setShow((s) => ({ ...s, [t]: !s[t] }))}
            >
              Type {t}
            </button>
          ))}
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="vz-wide" role="img" aria-label="Seyfert galaxy scatter plot">
        <rect x={L} y={T} width={PW} height={r2(Y(cut) - T)} className="vz-region t1" />
        <rect x={L} y={Y(cut)} width={PW} height={r2(T + PH - Y(cut))} className="vz-region t2" />
        {galaxies.map((g, i) =>
          show[g.t] ? (
            <circle
              key={i}
              cx={X(axis === "color" ? g.color : g.z)}
              cy={Y(g.lum)}
              r="2.4"
              className={`vz-pt t${g.t}`}
            />
          ) : null,
        )}
        <line x1={L} x2={L + PW} y1={Y(cut)} y2={Y(cut)} className="vz-thresh strong" />
        <text x={L + 5} y={r2(Y(cut) - 5)} className="vz-axis halo">
          ↑ Type 1
        </text>
        <text x={L + 5} y={r2(Y(cut) + 11)} className="vz-axis halo">
          ↓ Type 2
        </text>
        <line x1={L} x2={L} y1={T} y2={T + PH} className="vz-gridline" />
        <line x1={L} x2={L + PW} y1={T + PH} y2={T + PH} className="vz-gridline" />
        <text x={L - 4} y={T + 6} className="vz-axis" textAnchor="end">
          44.5
        </text>
        <text x={L - 4} y={T + PH} className="vz-axis" textAnchor="end">
          42
        </text>
        <text x="10" y={T + PH / 2} className="vz-axis" textAnchor="middle" transform={`rotate(-90 10 ${T + PH / 2})`}>
          log luminosity
        </text>
        <text x={L + PW / 2} y={H - 4} className="vz-axis" textAnchor="middle">
          {axis === "color" ? "g − r color (redder →)" : "redshift z (farther →)"}
        </text>
      </svg>
      <div className="vz-row">
        <Slider
          label="Luminosity cut"
          value={cut}
          min={42.3}
          max={44.3}
          step={0.05}
          onChange={setCut}
          format={(v) => v.toFixed(2)}
        />
        <div className="vz-stats compact">
          <div>
            <b>{acc}%</b>
            <span>classified correctly</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 5. Austin Energy: forecasts and anomaly flags ---------- */

const HOURS = 168; // one week, hourly

/* Typical building load: busy on weekday working hours, quiet at night and on weekends. */
function baseLoad(t: number) {
  const day = Math.floor(t / 24);
  const hour = t % 24;
  const weekday = day % 7 < 5;
  const occupied = Math.max(0, Math.sin((Math.PI * (hour - 6)) / 13));
  return 38 + (weekday ? 46 : 16) * occupied;
}

/* Hours where something unusual happened (HVAC left on overnight, a dip from an outage). */
const EVENTS: Record<number, number> = { 26: 24, 27: 28, 28: 26, 75: -22, 122: 30, 123: 27, 150: 22 };

function makeEnergy() {
  const r = rng(21);
  const actual: number[] = [];
  const arima: number[] = [];
  const transformer: number[] = [];
  for (let t = 0; t < HOURS; t++) {
    const truth = baseLoad(t) + r.normal(0, 1.5);
    actual.push(truth + (EVENTS[t] ?? 0));
    // ARIMA lags behind sharp changes and is noisier; the Transformer tracks the daily shape.
    arima.push(baseLoad(t - 1.6) + r.normal(0, 3.2));
    transformer.push(baseLoad(t) + r.normal(0, 1.1));
  }
  return { actual, arima, transformer };
}

export function EnergyViz() {
  const data = useMemo(() => makeEnergy(), []);
  const [model, setModel] = useState<"arima" | "transformer">("transformer");
  const [threshold, setThreshold] = useState(14);

  const pred = model === "arima" ? data.arima : data.transformer;
  const flagged = data.actual
    .map((a, i) => ({ i, a, off: a - pred[i] }))
    .filter((p) => Math.abs(p.off) > threshold);
  const normal = data.actual
    .map((a, i) => ({ a, p: pred[i], i }))
    .filter((d) => EVENTS[d.i] === undefined);
  const mape = Math.round(
    (normal.reduce((s, d) => s + Math.abs(d.a - d.p) / d.a, 0) / normal.length) * 1000,
  ) / 10;

  const W = 320,
    H = 150,
    L = 10,
    T = 18,
    PW = 300,
    PH = 108;
  const X = (i: number) => r2(L + (i / (HOURS - 1)) * PW);
  const Y = (v: number) => r2(T + PH - ((v - 22) / 80) * PH);
  const line = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${X(i)},${Y(v)}`).join(" ");
  const band =
    pred.map((v, i) => `${i ? "L" : "M"}${X(i)},${Y(v + threshold)}`).join(" ") +
    " " +
    pred
      .map((v, i) => `L${X(i)},${Y(v - threshold)}`)
      .reverse()
      .join(" ") +
    " Z";

  return (
    <div className="vz-stack">
      <div className="vz-row top">
        <Segmented
          label="Forecasting model"
          value={model}
          onChange={setModel}
          options={[
            { value: "arima", label: "ARIMA" },
            { value: "transformer", label: "Transformer" },
          ]}
        />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="vz-wide" role="img" aria-label="Energy use with forecast and flagged anomalies">
        <text x={L} y="9" className="vz-axis">
          Energy use, one building
        </text>
        <path d={band} className="vz-zone" />
        <path d={line(pred)} className="vz-line" />
        <path d={line(data.actual)} className="vz-actual" />
        {flagged.map((f) => (
          <circle key={f.i} cx={X(f.i)} cy={Y(f.a)} r="3" className="vz-flag" />
        ))}
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => (
          <text key={d} x={X(i * 24 + 12)} y={H - 4} className="vz-axis" textAnchor="middle">
            {d}
          </text>
        ))}
      </svg>
      <div className="vz-legend">
        <span><i className="k-actual" /> actual use</span>
        <span><i className="k-line" /> forecast</span>
        <span><i className="k-zone" /> normal range</span>
        <span><i className="k-flag" /> flagged anomaly</span>
      </div>
      <div className="vz-row">
        <Slider
          label="Anomaly threshold"
          unit="kWh"
          value={threshold}
          min={6}
          max={30}
          onChange={setThreshold}
        />
        <div className="vz-stats compact">
          <div>
            <b>{mape}%</b>
            <span>forecast error</span>
          </div>
          <div>
            <b>{flagged.length}</b>
            <span>anomalies flagged</span>
          </div>
        </div>
      </div>
    </div>
  );
}
