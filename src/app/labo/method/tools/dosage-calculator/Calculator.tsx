"use client";
/**
 * Dec 9 2026 — Javier: "we can implement this calculator" (reference: fifty410.com/tools/dosage-calculator).
 * A LABEL CHECK, never a dosing tool: the patient enters the concentration printed on the vial and the dose on the
 * prescription label, and sees the syringe units that dose works out to (units = dose mg ÷ mg/mL × 100 on a U-100
 * insulin syringe). If it does not match the label, the page tells them not to inject. Nothing is stored or sent.
 */
import { useMemo, useState } from "react";

const PRESETS = [
  { v: "sema-2.5", label: "Semaglutide · 2.5 mg/mL", mgml: 2.5 },
  { v: "sema-5", label: "Semaglutide · 5 mg/mL", mgml: 5 },
  { v: "tirz-10", label: "Tirzepatide · 10 mg/mL", mgml: 10 },
  { v: "tirz-20", label: "Tirzepatide · 20 mg/mL", mgml: 20 },
  { v: "custom", label: "Another concentration (type it in)", mgml: 0 },
];
const SYRINGES = [
  { v: 100, label: "1 mL · 100 units" },
  { v: 50, label: "0.5 mL · 50 units" },
  { v: 30, label: "0.3 mL · 30 units" },
];
const num = (s: string) => { const n = parseFloat(s.replace(",", ".")); return Number.isFinite(n) && n > 0 ? n : 0; };
const fmt = (n: number, d = 2) => (Math.round(n * 10 ** d) / 10 ** d).toString();

export default function Calculator() {
  const [preset, setPreset] = useState("");
  const [custom, setCustom] = useState("");
  const [dose, setDose] = useState("");
  const [cap, setCap] = useState(100);

  const mgml = preset === "custom" ? num(custom) : (PRESETS.find((p) => p.v === preset)?.mgml ?? 0);
  const mg = num(dose);
  const r = useMemo(() => {
    if (!mgml || !mg) return null;
    const ml = mg / mgml;
    return { ml, units: ml * 100 };
  }, [mgml, mg]);
  const over = r ? r.units > cap : false;
  const fill = r ? Math.min(r.units / cap, 1) : 0;

  return (
    <div className="dcalc">
      <div className="dcalc-in">
        <label className="field">
          <span>Concentration on your vial (mg/mL)</span>
          <select value={preset} onChange={(e) => setPreset(e.target.value)}>
            <option value="" disabled>Choose the concentration…</option>
            {PRESETS.map((p) => <option key={p.v} value={p.v}>{p.label}</option>)}
          </select>
        </label>
        {preset === "custom" && (
          <label className="field">
            <span>Concentration (mg per mL)</span>
            <input inputMode="decimal" placeholder="e.g. 2.5" value={custom} onChange={(e) => setCustom(e.target.value)} />
          </label>
        )}
        <label className="field">
          <span>Dose on your prescription label (mg)</span>
          <input inputMode="decimal" placeholder="e.g. 0.25" value={dose} onChange={(e) => setDose(e.target.value)} />
        </label>
        <label className="field">
          <span>Your syringe</span>
          <select value={cap} onChange={(e) => setCap(Number(e.target.value))}>
            {SYRINGES.map((s) => <option key={s.v} value={s.v}>{s.label}</option>)}
          </select>
        </label>
      </div>

      <div className="dcalc-out" aria-live="polite">
        <p className="k">Works out to</p>
        {r ? (
          <>
            <p className="dcalc-n">{fmt(r.units, 1)} <em>units</em></p>
            <p className="dcalc-ml">{fmt(r.ml, 3)} mL on a U-100 insulin syringe</p>
            {over && <p className="dcalc-warn">That is more than this syringe holds ({cap} units). Do not inject. Check your label and call your pharmacy.</p>}
          </>
        ) : (
          <p className="dcalc-ml">Enter the concentration and the dose to see the units.</p>
        )}
        <Syringe cap={cap} fill={fill} />
        <p className="dcalc-cap">Drawing for orientation only. It does not show every mark on your syringe.</p>
      </div>
    </div>
  );
}

function Syringe({ cap, fill }: { cap: number; fill: number }) {
  const x0 = 40, w = 400, step = cap === 30 ? 5 : 10;
  const ticks = Array.from({ length: cap / step + 1 }, (_, i) => i * step);
  return (
    <svg className="dcalc-syr" viewBox="0 0 520 90" role="img" aria-label={`Syringe filled to ${Math.round(fill * cap)} of ${cap} units`}>
      <line x1="0" y1="45" x2={x0} y2="45" stroke="currentColor" strokeWidth="2" opacity=".6" />
      <rect x={x0} y="28" width={w} height="34" rx="5" fill="none" stroke="currentColor" strokeWidth="2" opacity=".7" />
      <rect x={x0 + 1} y="29" width={Math.max(0, w * fill - 1)} height="32" rx="4" fill="var(--accent)" opacity=".55" />
      <rect x={x0 + w} y="24" width="10" height="42" rx="2" fill="currentColor" opacity=".5" />
      <line x1={x0 + w + 10} y1="45" x2="512" y2="45" stroke="currentColor" strokeWidth="6" opacity=".35" />
      {ticks.map((t) => {
        const x = x0 + (t / cap) * w, major = t % (step * 2) === 0 || t === cap;
        return (
          <g key={t}>
            <line x1={x} y1="62" x2={x} y2={major ? 72 : 68} stroke="currentColor" strokeWidth="1.2" opacity=".7" />
            {major && <text x={x} y="86" textAnchor="middle" fontSize="11" fill="currentColor" opacity=".75">{t}</text>}
          </g>
        );
      })}
    </svg>
  );
}
