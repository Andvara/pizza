import { useEffect, useRef, useState } from "react";
import { DoughPlanner } from "./DoughPlanner";
import { PizzaPlanner } from "./PizzaPlanner";
import { doughDefaults, type DoughSettings } from "./dough";
import { formatAmount, recipes } from "./recipes";
import { readLocal, saveLocal } from "./storage";

const views = [
  { id: "pizzarechner", label: "Pizzarechner", title: "Pizza", action: "planen", detail: "Sorten und Stückzahlen für deinen Pizza-Abend festlegen." },
  { id: "teigplaner", label: "Teigplaner", title: "Teig", action: "berechnen", detail: "Mehl, Wasser, Salz und Hefe für deine Teiglinge berechnen." },
  { id: "rezepte", label: "Rezepte", title: "Pizza", action: "belegen", detail: "Die Zutaten für jede Sorte, jeweils für eine Pizza." },
] as const;

const doughKey = "make-la-pizza-dough";

function currentView() {
  return views.find(({ id }) => window.location.hash === `#${id}`) ?? views[0];
}

export function App() {
  const [view, setView] = useState(currentView);
  const [dough, setDough] = useState<DoughSettings>(() => ({
    ...doughDefaults,
    ...readLocal<Partial<DoughSettings>>(doughKey, {}),
  }));

  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusAfterTransfer = useRef(false);

  useEffect(() => {
    function syncView() {
      setView(currentView());
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", syncView);
    return () => window.removeEventListener("hashchange", syncView);
  }, []);

  useEffect(() => {
    saveLocal(doughKey, dough);
  }, [dough]);

  useEffect(() => {
    if (view.id === "teigplaner" && focusAfterTransfer.current) {
      focusAfterTransfer.current = false;
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [view]);

  function planDough(count: number) {
    focusAfterTransfer.current = true;
    setDough((previous) => ({ ...previous, count }));
    window.location.hash = "teigplaner";
  }

  return (
    <>
      <header className="site-header">
        <div className="frame header-inner">
          <a className="brand" href="#pizzarechner">
            <span className="brand-mark" aria-hidden="true">◕</span>
            Pizza planen
          </a>
          <a className="maker" href="https://pizza.make-la.de/">MAKE<span>:</span>LA</a>
        </div>
      </header>
      <main className="frame">
        <section className="hero" aria-labelledby="page-title">
          <div className="hero-copy">
            <h1 id="page-title" ref={headingRef} tabIndex={-1}>{view.title} <em>{view.action}</em></h1>
            <p>{view.detail}</p>
          </div>
        </section>

        <nav className="navigation" aria-label="Pizza-Planung">
          {views.map(({ id, label }) => (
            <a key={id} href={`#${id}`} aria-current={view.id === id ? "page" : undefined}>{label}</a>
          ))}
          <a className="external-link" href="https://andrey-pizza.web.app/" target="_blank" rel="noopener noreferrer"
            aria-label="PizzAndrey in einem neuen Tab öffnen" title="PizzAndrey (neuer Tab)">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M13 5H6a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7M15 5h4v4M19 5l-8 8" />
            </svg>
          </a>
        </nav>

        <PizzaPlanner hidden={view.id !== "pizzarechner"} onPlanDough={planDough} />
        {view.id === "teigplaner" && <DoughPlanner settings={dough} onChange={setDough} />}
        {view.id === "rezepte" && (
          <section className="recipe-grid" aria-label="Pizzarezepte">
            {recipes.map(({ id, name, note, ingredients }) => (
              <article className="panel recipe-panel" key={id}>
                <h2>{name}</h2>
                <p>{note}</p>
                <ul className="ingredient-list">
                  {ingredients.map(({ name, amount, unit }) => (
                    <li key={name}><span>{name}</span><strong>{formatAmount(amount, unit)}</strong></li>
                  ))}
                </ul>
              </article>
            ))}
          </section>
        )}
      </main>
      <footer className="frame site-footer">
        Pizzaplan, Einkaufsliste und Teigeinstellungen werden in diesem Browser gespeichert.
      </footer>
    </>
  );
}
