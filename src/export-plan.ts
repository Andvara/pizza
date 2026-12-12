import { formatAmount, recipes, type Ingredient } from "./recipes";

type ExportPlan = {
  maximum: number;
  counts: Record<string, number>;
  totalPizzas: number;
  shoppingList: Ingredient[];
};

export async function exportPlan({ maximum, counts, totalPizzas, shoppingList }: ExportPlan) {
  const remainingPizzas = maximum - totalPizzas;
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 18;
  let y = 20;

  const paintPageBackground = () => {
    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 0, pageWidth, pageHeight, "F");
  };

  const ensureSpace = (height: number) => {
    if (y + height <= pageHeight - 18) return;
    pdf.addPage();
    paintPageBackground();
    y = 20;
  };

  paintPageBackground();
  pdf.setFillColor(50, 37, 31);
  pdf.rect(0, 0, pageWidth, 38, "F");
  pdf.setTextColor(255, 194, 147);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(21);
  pdf.text("Pizza planen", margin, 18);
  pdf.setTextColor(244, 234, 217);
  pdf.setFontSize(10);
  pdf.setFont("helvetica", "normal");
  pdf.text("Pizza-Plan", margin, 27);
  pdf.text(new Date().toLocaleDateString("de-DE"), pageWidth - margin, 27, { align: "right" });

  y = 50;
  pdf.setTextColor(50, 37, 31);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(15);
  pdf.text("Planungsübersicht", margin, y);
  y += 9;
  pdf.setFontSize(11);
  pdf.setFont("helvetica", "normal");
  pdf.text(`Geplant: ${totalPizzas} von maximal ${maximum} Pizzen`, margin, y);
  y += 6;
  pdf.text(remainingPizzas ? `Noch zu vergeben: ${remainingPizzas}` : "Alle Pizzen sind verteilt.", margin, y);

  y += 13;
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(15);
  pdf.text("Pizzamengen", margin, y);
  y += 8;

  recipes.filter((recipe) => (counts[recipe.id] ?? 0) > 0).forEach((recipe) => {
    ensureSpace(9);
    pdf.setDrawColor(220, 214, 207);
    pdf.line(margin, y + 3, pageWidth - margin, y + 3);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10.5);
    pdf.text(recipe.name, margin, y);
    pdf.setFont("helvetica", "bold");
    pdf.text(`${counts[recipe.id] ?? 0} Stück`, pageWidth - margin, y, { align: "right" });
    y += 9;
  });

  y += 7;
  ensureSpace(18);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(15);
  pdf.text("Zutatenbedarf", margin, y);
  y += 8;

  shoppingList.forEach((item) => {
    ensureSpace(9);
    pdf.setDrawColor(220, 214, 207);
    pdf.line(margin, y + 3, pageWidth - margin, y + 3);
    pdf.setDrawColor(90, 82, 75);
    pdf.rect(margin, y - 3.8, 4, 4);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10.5);
    pdf.text(item.name, margin + 7, y);
    pdf.setFont("helvetica", "bold");
    pdf.text(formatAmount(item.amount, item.unit), pageWidth - margin, y, { align: "right" });
    y += 9;
  });

  const pageCount = pdf.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page);
    pdf.setTextColor(120, 112, 105);
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.text(`Seite ${page} von ${pageCount}`, pageWidth - margin, pageHeight - 10, { align: "right" });
  }

  const date = new Date().toLocaleDateString("sv-SE");
  pdf.save(`pizza-plan-${date}.pdf`);
}
