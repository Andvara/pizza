export type Ingredient = { name: string; amount: number; unit: "g" | "Blätter" };
export type Recipe = { id: string; name: string; note: string; ingredients: Ingredient[] };

export const recipes: Recipe[] = [
  { id: "margerita", name: "Margeritha", note: "Der Klassiker", ingredients: [
    { name: "Tomatensauce", amount: 80, unit: "g" }, { name: "Käse", amount: 90, unit: "g" },
    { name: "Pecorino", amount: 25, unit: "g" }, { name: "Basilikum", amount: 5, unit: "Blätter" },
  ]},
  { id: "don-diablo", name: "Don Diablo", note: "Scharf & würzig", ingredients: [
    { name: "Tomatensauce", amount: 80, unit: "g" }, { name: "Käse", amount: 90, unit: "g" },
    { name: "Parmigiano", amount: 25, unit: "g" }, { name: "Chili-Honig", amount: 10, unit: "g" },
    { name: "Salame Picante", amount: 40, unit: "g" },
  ]},
  { id: "vegetariana", name: "Vegetariana", note: "Bunt & frisch", ingredients: [
    { name: "Tomatensauce", amount: 80, unit: "g" }, { name: "Käse", amount: 90, unit: "g" },
    { name: "Parmigiano", amount: 25, unit: "g" }, { name: "Champignons", amount: 40, unit: "g" },
    { name: "Cherry-Tomaten", amount: 40, unit: "g" }, { name: "Zwiebeln", amount: 30, unit: "g" },
    { name: "Basilikum", amount: 5, unit: "Blätter" },
  ]},
  { id: "buffala", name: "Buffala", note: "Cremig & fein", ingredients: [
    { name: "Tomatensauce", amount: 80, unit: "g" }, { name: "Käse", amount: 90, unit: "g" },
    { name: "Cherry-Tomaten", amount: 40, unit: "g" }, { name: "Prosciutto Crudo", amount: 40, unit: "g" },
    { name: "Rucola", amount: 5, unit: "g" }, { name: "Aceto", amount: 10, unit: "g" },
  ]},
  { id: "andrea", name: "Andrea", note: "Kräftig & pikant", ingredients: [
    { name: "Tomatensauce", amount: 80, unit: "g" }, { name: "Käse", amount: 90, unit: "g" },
    { name: "Pecorino", amount: 25, unit: "g" }, { name: "Salame Picante", amount: 40, unit: "g" },
    { name: "Sardellen", amount: 5, unit: "g" }, { name: "Gorgonzola", amount: 25, unit: "g" },
  ]},
  { id: "speciale", name: "Speciale", note: "Voll belegt", ingredients: [
    { name: "Tomatensauce", amount: 80, unit: "g" }, { name: "Käse", amount: 90, unit: "g" },
    { name: "Salame Picante", amount: 40, unit: "g" }, { name: "Schinken", amount: 40, unit: "g" },
    { name: "Champignons", amount: 40, unit: "g" }, { name: "Peperoni mild", amount: 25, unit: "g" },
  ]},
];

export const initialMaximum = 24;
export const initialEnabled = Object.fromEntries(recipes.map((recipe) => [recipe.id, true])) as Record<string, boolean>;

export const distributeEvenly = (maximum: number, enabled: Record<string, boolean>) => {
  const activeRecipes = recipes.filter((recipe) => enabled[recipe.id]);
  const baseAmount = activeRecipes.length ? Math.floor(maximum / activeRecipes.length) : 0;
  const remainder = activeRecipes.length ? maximum % activeRecipes.length : 0;

  return Object.fromEntries(recipes.map((recipe) => {
    const activeIndex = activeRecipes.findIndex((activeRecipe) => activeRecipe.id === recipe.id);
    const amount = activeIndex >= 0 ? baseAmount + (activeIndex < remainder ? 1 : 0) : 0;
    return [recipe.id, amount];
  })) as Record<string, number>;
};

export const initialCounts = distributeEvenly(initialMaximum, initialEnabled);

export const formatAmount = (amount: number, unit: Ingredient["unit"]) => {
  if (unit === "g" && amount >= 1000) return `${(amount / 1000).toLocaleString("de-DE", { maximumFractionDigits: 2 })} kg`;
  return `${amount.toLocaleString("de-DE")} ${unit}`;
};
