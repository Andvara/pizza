import { useEffect, useMemo, useRef, useState } from "react";
import { distributeEvenly, formatAmount, initialCounts, initialEnabled, initialMaximum, recipes, type Ingredient } from "./recipes";
import { readLocal, saveLocal } from "./storage";

const planKey = "rezepte-rechner-plan";
const checksKey = "rezepte-rechner-shopping-checks";
const defaultPlan = { maximum: initialMaximum, enabled: initialEnabled, counts: initialCounts };

function readPlan(): typeof defaultPlan {
  const stored = readLocal(planKey, defaultPlan);
  if (!Number.isInteger(stored.maximum) || stored.maximum < 0 || stored.maximum > 999 || !stored.counts || !stored.enabled) {
    return defaultPlan;
  }
  const enabled = { ...initialEnabled, ...stored.enabled };
  const counts = { ...initialCounts, ...stored.counts };
  if (recipes.some(({ id }) => !Number.isInteger(counts[id]) || counts[id] < 0)
      || recipes.reduce((sum, { id }) => sum + counts[id], 0) > stored.maximum) {
    return { maximum: stored.maximum, enabled, counts: distributeEvenly(stored.maximum, enabled) };
  }
  return { maximum: stored.maximum, enabled, counts };
}

function getTotal(counts: Record<string, number>) {
  return recipes.reduce((total, { id }) => total + counts[id], 0);
}

function getShoppingList(counts: Record<string, number>) {
  const totals = new Map<string, Ingredient>();
  for (const recipe of recipes) {
    for (const ingredient of recipe.ingredients) {
      const key = `${ingredient.name}:${ingredient.unit}`;
      const amount = (totals.get(key)?.amount ?? 0) + ingredient.amount * counts[recipe.id];
      totals.set(key, { ...ingredient, amount });
    }
  }
  return [...totals.values()].filter(({ amount }) => amount > 0).sort((a, b) => b.amount - a.amount);
}

export function PizzaPlanner({ hidden, onPlanDough }: { hidden: boolean; onPlanDough: (count: number) => void }) {
  const [plan, setPlan] = useState(readPlan);
  const [checked, setChecked] = useState(() => readLocal<Record<string, boolean>>(checksKey, {}));
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState("");
  const [copyStatus, setCopyStatus] = useState<"copied" | "manual" | null>(null);
  const copyTimer = useRef<number | undefined>(undefined);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const { maximum, counts, enabled } = plan;
  const totalPizzas = getTotal(counts);
  const remaining = maximum - totalPizzas;
  const shoppingList = useMemo(() => getShoppingList(counts), [counts]);

  useEffect(() => {
    setStorageAvailable(saveLocal(planKey, plan));
  }, [plan]);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  function setMaximum(value: string) {
    const next = Math.max(0, Math.min(999, Number.parseInt(value, 10) || 0));
    setPlan((previous) => ({ ...previous, maximum: next, counts: distributeEvenly(next, previous.enabled) }));
  }

  function toggleRecipe(id: string) {
    setPlan((previous) => {
      const next = { ...previous.enabled, [id]: !previous.enabled[id] };
      return { ...previous, enabled: next, counts: distributeEvenly(previous.maximum, next) };
    });
  }

  function changeCount(id: string, delta: number) {
    setPlan((previous) => {
      if (!previous.enabled[id] || (delta > 0 && getTotal(previous.counts) >= previous.maximum)) return previous;
      const next = Math.max(0, previous.counts[id] + delta);
      return { ...previous, counts: { ...previous.counts, [id]: next } };
    });
  }

  function toggleIngredient(key: string) {
    const next = { ...checked, [key]: !checked[key] };
    setChecked(next);
    saveLocal(checksKey, next);
  }

  function shoppingMarkdown() {
    return shoppingList.map(({ name, amount, unit }) => {
      const mark = checked[`${name}:${unit}`] ? "x" : " ";
      return `- [${mark}] ${name} – ${formatAmount(amount, unit)}`;
    }).join("\n");
  }

  async function copyChecklist() {
    try {
      await navigator.clipboard.writeText(shoppingMarkdown());
    } catch {
      window.clearTimeout(copyTimer.current);
      setCopyStatus("manual");
      return;
    }
    window.clearTimeout(copyTimer.current);
    setCopyStatus("copied");
    copyTimer.current = window.setTimeout(() => setCopyStatus(null), 1500);
  }

  async function downloadPlan() {
    setExporting(true);
    setExportMessage("");
    try {
      const { exportPlan } = await import("./export-plan");
      await exportPlan({ maximum, counts, totalPizzas, shoppingList });
    } catch {
      setExportMessage("Das PDF konnte nicht erstellt werden. Bitte erneut versuchen.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="workspace" hidden={hidden}>
      <section className="panel pizza-panel" aria-labelledby="pizza-heading">
        <div className="section-title">
          <div><h2 id="pizza-heading">Pizzamengen</h2><p>Sorten auswählen und Stückzahlen verteilen.</p></div>
          <button className="text-button" onClick={() => setPlan((previous) => ({
            ...previous, counts: distributeEvenly(previous.maximum, previous.enabled),
          }))}>Gleichmäßig verteilen</button>
        </div>
        <div className="allocation">
          <label className="number-field">
            <span>Maximale Gesamtzahl</span>
            <span className="input-with-unit"><input type="number" min="0" max="999" inputMode="numeric" value={maximum}
              onChange={(event) => setMaximum(event.target.value)} /><span aria-hidden="true">Pizzen</span></span>
          </label>
          <div className="allocation-summary" aria-live="polite">
            <strong>{totalPizzas} von {maximum} verteilt</strong>
            <span>{remaining ? `Noch ${remaining} zu vergeben` : "Alle Pizzen verteilt"}</span>
          </div>
        </div>
        <ul className="pizza-list">
          {recipes.map(({ id, name, note }) => (
            <li className={enabled[id] ? "pizza-row" : "pizza-row excluded"} key={id}>
              <label className="pizza-choice">
                <input type="checkbox" checked={enabled[id]} onChange={() => toggleRecipe(id)} aria-label={`${name} einplanen`} />
                <span><strong>{name}</strong><small>{note}</small></span>
              </label>
              <div className="stepper">
                <button onClick={() => changeCount(id, -1)} disabled={!enabled[id] || counts[id] === 0} aria-label={`${name} reduzieren`}>−</button>
                <output aria-label={`Menge für ${name}`}>{counts[id]}</output>
                <button onClick={() => changeCount(id, 1)} disabled={!enabled[id] || remaining === 0} aria-label={`${name} erhöhen`}>+</button>
              </div>
            </li>
          ))}
        </ul>
        <button className="secondary-button transfer" disabled={totalPizzas === 0} onClick={() => onPlanDough(totalPizzas)}>
          Teig für {totalPizzas} {totalPizzas === 1 ? "Pizza" : "Pizzen"} berechnen <span aria-hidden="true">→</span>
        </button>
        {!storageAvailable && <p className="status-message" role="status">Dieser Browser konnte den Pizzaplan lokal nicht speichern.</p>}
      </section>

      <aside className="panel shopping-panel" aria-labelledby="shopping-heading">
        <div className="section-title">
          <div><h2 id="shopping-heading">Einkaufsliste</h2><p>Belag für {totalPizzas} {totalPizzas === 1 ? "Pizza" : "Pizzen"}</p></div>
          <div className="shopping-actions">
            <button type="button" className="primary-button" disabled={exporting} onClick={downloadPlan} aria-busy={exporting}
              aria-label="Plan als PDF laden" title={exporting ? "PDF wird erstellt …" : "Plan als PDF laden"}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8l6 6v3M14 2v6h6" />
                <path d="M17 13v8m-3-3 3 3 3-3" />
              </svg>
            </button>
            <button type="button" className="secondary-button" disabled={shoppingList.length === 0} onClick={copyChecklist}
              aria-label="Checkliste kopieren" title="Checkliste kopieren">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {copyStatus === "copied" ? (
                  <>
                    <rect x="4" y="4" width="16" height="16" rx="2" />
                    <path d="m8 12 3 3 5-6" />
                  </>
                ) : (
                  <>
                    <rect x="8" y="8" width="12" height="12" rx="2" />
                    <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>
        {exportMessage && <p className="status-message" role="status">{exportMessage}</p>}
        <span className="copy-announcement" role="status">
          {copyStatus === "copied" ? "Checkliste kopiert." : ""}
        </span>
        {shoppingList.length > 0 && copyStatus === "manual" && (
          <>
            <p className="status-message" role="status">Kopiere den Markdown-Text aus dem Feld.</p>
            <textarea className="markdown-copy" aria-label="Einkaufsliste als Markdown" readOnly rows={5}
              value={shoppingMarkdown()} onFocus={(event) => event.currentTarget.select()} />
          </>
        )}
        {shoppingList.length > 0 ? (
          <ul className="ingredient-list shopping-list">
            {shoppingList.map((item) => {
              const key = `${item.name}:${item.unit}`;
              return (
                <li key={key}>
                  <label>
                    <input type="checkbox" checked={Boolean(checked[key])} onChange={() => toggleIngredient(key)} />
                    <span>{item.name}</span>
                    <strong>{formatAmount(item.amount, item.unit)}</strong>
                  </label>
                </li>
              );
            })}
          </ul>
        ) : <p className="empty-state">Verteile Pizzamengen, um Zutaten zu berechnen.</p>}
      </aside>
    </div>
  );
}
