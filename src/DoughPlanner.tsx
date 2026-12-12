import { useState } from "react";
import { calculateDough, doughLimits, type DoughSettings } from "./dough";

const presets = [8, 16, 24, 32, 40, 48, 56, 64];
const decimal = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const grams = (value: number) => `${decimal.format(value)} g`;

export function DoughPlanner({ settings, onChange }: { settings: DoughSettings; onChange: (value: DoughSettings) => void }) {
  const { count, hydration, yeast } = settings;
  const [countDraft, setCountDraft] = useState(String(count));
  const [yeastDraft, setYeastDraft] = useState(String(yeast));
  const result = calculateDough(settings);
  const details = [
    { name: "Mehl", ratio: "100 %", amount: result.flour },
    { name: "Wasser", ratio: `${decimal.format(hydration)} % Hydration`, amount: result.water },
    { name: "Salz", ratio: "30 g je kg Mehl", amount: result.salt },
    { name: "Hefe", ratio: `${decimal.format(yeast)} g je kg Mehl`, amount: result.yeast },
  ];

  function setCount(next: number) {
    setCountDraft(String(next));
    onChange({ ...settings, count: next });
  }

  return (
    <div className="workspace">
      <section className="panel dough-panel" aria-labelledby="dough-settings">
        <div className="section-title"><div><h2 id="dough-settings">Teig einstellen</h2><p>Grundrezept mit 1 kg Mehl für 6 Teiglinge.</p></div></div>
        <div className="dough-fields">
          <label className="number-field">
            <span>Anzahl Teiglinge</span>
            <span className="input-with-unit">
              <input type="number" min="1" max={doughLimits.count} inputMode="numeric" value={countDraft}
                onChange={(event) => {
                  const next = event.target.valueAsNumber;
                  setCountDraft(event.target.value);
                  if (Number.isInteger(next) && next >= 1 && next <= doughLimits.count) onChange({ ...settings, count: next });
                }}
                onBlur={() => setCountDraft(String(count))} />
              <span aria-hidden="true">Stück</span>
            </span>
          </label>
          <label className="number-field">
            <span>Hefe je kg Mehl</span>
            <span className="input-with-unit">
              <input type="number" min="0" max={doughLimits.yeast} step="0.1" inputMode="decimal" value={yeastDraft}
                onChange={(event) => {
                  const next = event.target.valueAsNumber;
                  setYeastDraft(event.target.value);
                  if (Number.isFinite(next) && next >= 0 && next <= doughLimits.yeast) onChange({ ...settings, yeast: next });
                }}
                onBlur={() => setYeastDraft(String(yeast))} />
              <span aria-hidden="true">g</span>
            </span>
          </label>
        </div>
        <div className="presets" role="group" aria-label="Anzahl der Teiglinge wählen">
          {presets.map((value) => <button key={value} aria-pressed={count === value} onClick={() => setCount(value)}>{value}</button>)}
        </div>
        <div className="hydration">
          <div className="hydration-heading"><label htmlFor="hydration">Hydration</label><strong>{decimal.format(hydration)} %</strong></div>
          <p>Wasseranteil bezogen auf die Mehlmenge.</p>
          <div className="hydration-controls">
            <button disabled={hydration <= doughLimits.minHydration} onClick={() => onChange({ ...settings, hydration: hydration - 0.5 })}
              aria-label="Hydration um 0,5 Prozentpunkte verringern">−</button>
            <input id="hydration" type="range" min={doughLimits.minHydration} max={doughLimits.maxHydration} step="0.5" value={hydration}
              aria-valuetext={`${decimal.format(hydration)} Prozent`}
              onChange={(event) => onChange({ ...settings, hydration: event.target.valueAsNumber })} />
            <button disabled={hydration >= doughLimits.maxHydration} onClick={() => onChange({ ...settings, hydration: hydration + 0.5 })}
              aria-label="Hydration um 0,5 Prozentpunkte erhöhen">+</button>
          </div>
        </div>
      </section>
      <section className="panel dough-result" aria-labelledby="dough-result">
        <div className="section-title"><div><h2 id="dough-result">Teigzutaten</h2><p aria-live="polite">{count} {count === 1 ? "Teigling" : "Teiglinge"} à {grams(result.ballWeight)}</p></div></div>
        <ul className="ingredient-list">
          {details.map(({ name, ratio, amount }) => (
            <li key={name}><span>{name}<small>{ratio}</small></span><strong>{grams(amount)}</strong></li>
          ))}
        </ul>
        <div className="dough-total"><span>Gesamtteig</span><strong>{grams(result.total)}</strong></div>
      </section>
    </div>
  );
}
