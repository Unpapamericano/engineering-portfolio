import {summarizeCohort} from "./service-statistics.mjs";

const byId = id => document.getElementById(id);
const percent = new Intl.NumberFormat("en", {style: "percent", maximumFractionDigits: 1});
const formatRange = values => values.map(value => percent.format(value)).join(" to ");
const estimate = byId("estimate");
function showChart(id, title, rows) {
  const figure = byId(id);
  const container = figure.querySelector(".chart-rows");
  figure.querySelector("figcaption").textContent = title;
  container.replaceChildren();
  for (const [label, share, value] of rows) {
    const row = document.createElement("div");
    row.className = "chart-row";
    const name = document.createElement("span");
    name.textContent = label;
    const track = document.createElement("span");
    track.className = "chart-track";
    track.setAttribute("aria-hidden", "true");
    const fill = document.createElement("i");
    fill.style.width = String(share * 100) + "%";
    track.append(fill);
    const number = document.createElement("strong");
    number.textContent = value;
    row.append(name, track, number);
    container.append(row);
  }
  figure.hidden = false;
}
function updateSignals() {
  const option = byId("scenario").selectedOptions[0];
  byId("signals").textContent = `A: ${option.dataset.a}. B: ${option.dataset.b}.`;
}
function calculate() {
  const joint = byId("both");
  const total = byId("total").valueAsNumber;
  const a = byId("a").valueAsNumber;
  const b = byId("b").valueAsNumber;
  byId("buyers-chart").hidden = true;
  try {
    const stats = summarizeCohort(total, a, b, joint.value === "" ? null : joint.valueAsNumber);
    if (stats.joint === undefined) {
      byId("result").textContent = "Possible observed overlap: " + formatRange(stats.bounds) +
        ". Enter a matched count to estimate the association.";
      showChart("buyers-chart", "Possible share of buyers with both signals", [
        ["Minimum", stats.bounds[0], percent.format(stats.bounds[0])],
        ["Maximum", stats.bounds[1], percent.format(stats.bounds[1])],
      ]);
      return;
    }
    const both = joint.valueAsNumber;
    const groups = [["Both signals", both], ["A only", a - both], ["B only", b - both],
      ["Neither signal", (total - a) - (b - both)]];
    showChart("buyers-chart", "Buyer groups · " + total + " buyers in total",
      groups.map(([label, count]) => [label, count / total, count + " · " + percent.format(count / total)]));
    byId("result").textContent = [
      "Observed overlap: " + percent.format(stats.joint) + " (95% Wilson interval: " + formatRange(stats.interval) + ").",
      "B among buyers with A: " + (stats.conditional === null ? "undefined; no buyers with A." : percent.format(stats.conditional) + "."),
      "Binary correlation (phi): " + (stats.phi === null ? "undefined; a signal is constant." : stats.phi.toFixed(2) + "."),
    ].join("\n");
  } catch (error) {
    byId("result").textContent = error.message;
  }
}
updateSignals();
estimate.addEventListener("input", () => { byId("result").textContent = ""; byId("buyers-chart").hidden = true; });
byId("scenario").addEventListener("change", () => {
  for (const id of ["total", "a", "b", "both"]) byId(id).value = "";
  byId("result").textContent = "";
  byId("buyers-chart").hidden = true;
  updateSignals();
});
estimate.addEventListener("submit", event => { event.preventDefault(); calculate(); });
byId("example").addEventListener("click", () => {
  for (const [id, value] of Object.entries({total: 100, a: 40, b: 30, both: 20})) byId(id).value = value;
  calculate();
  byId("buyers-chart").querySelector("figcaption").prepend("Synthetic example · ");
  byId("result").textContent = "Synthetic example.\n" + byId("result").textContent;
});
byId("quote").addEventListener("input", () => { byId("price").textContent = ""; byId("price-chart").hidden = true; });
byId("quote").addEventListener("submit", event => {
  event.preventDefault();
  const labor = byId("hours").valueAsNumber * byId("rate").valueAsNumber;
  const expenses = byId("cost").valueAsNumber;
  const amount = labor + expenses;
  const money = new Intl.NumberFormat("en", {style: "currency", currency: byId("currency").value});
  if (Number.isFinite(amount)) {
    showChart("price-chart", "Fee breakdown · " + money.format(amount) + " before taxes",
      [["Work", labor], ["Expenses", expenses]].map(([label, value]) =>
        [label, amount > 0 ? value / amount : 0, money.format(value)]));
  } else {
    byId("price-chart").hidden = true;
  }
  byId("price").textContent = Number.isFinite(amount) ? "Indicative fee before taxes: " + money.format(amount) +
    ". Subject to the client’s agreement." : "Use a smaller amount.";
});
